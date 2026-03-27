import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slack, Link2, Unlink2, Eye, EyeOff } from "lucide-react";

export default function SlackIntegrationCard({ orgId, onUpdate }) {
  const [workspaces, setWorkspaces] = useState({});
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState({});

  useEffect(() => {
    loadWorkspaces();
  }, [orgId]);

  const loadWorkspaces = async () => {
    setLoading(true);
    const results = await base44.entities.SlackWorkspace.filter({ org_id: orgId });
    const byType = {};
    results.forEach(w => { byType[w.workspace_type] = w; });
    setWorkspaces(byType);
    setLoading(false);
  };

  const handleConnect = async (type) => {
    setConnecting(prev => ({ ...prev, [type]: true }));
    const botToken = prompt(`Enter your ${type === "internal" ? "Internal" : "Community"} Slack bot token (xoxb-...):\n\nGet this from: Slack App > OAuth & Permissions > Bot User OAuth Token`);
    if (botToken && botToken.startsWith("xoxb-")) {
      const workspaceId = prompt("Enter your Slack workspace ID (found in workspace URL):");
      if (workspaceId) {
        const newWorkspace = await base44.entities.SlackWorkspace.create({
          org_id: orgId,
          workspace_type: type,
          workspace_id: workspaceId,
          workspace_name: type === "internal" ? "Internal Team" : "Community",
          bot_token: botToken,
          is_active: true,
        });
        setWorkspaces(prev => ({ ...prev, [type]: newWorkspace }));
        onUpdate?.();
      }
    } else {
      alert("Bot token must start with 'xoxb-'");
    }
    setConnecting(prev => ({ ...prev, [type]: false }));
  };

  const handleDisconnect = async (type) => {
    if (workspaces[type] && confirm(`Disconnect ${type} Slack workspace?`)) {
      await base44.entities.SlackWorkspace.update(workspaces[type].id, { is_active: false });
      setWorkspaces(prev => ({ ...prev, [type]: null }));
      onUpdate?.();
    }
  };

  const handleUpdateChannels = async (type) => {
    const workspace = workspaces[type];
    if (!workspace) return;
    setLoading(true);
    const hiringChannel = prompt(`${type === "internal" ? "Internal" : "Community"} hiring channel (e.g., #hiring):`, workspace.hiring_channel_name || "");
    if (hiringChannel) {
      await base44.entities.SlackWorkspace.update(workspace.id, {
        hiring_channel_name: hiringChannel,
      });
    }
    const feedbackChannel = prompt(`${type === "internal" ? "Internal" : "Community"} feedback channel (e.g., #feedback):`, workspace.feedback_channel_name || "");
    if (feedbackChannel) {
      await base44.entities.SlackWorkspace.update(workspace.id, {
        feedback_channel_name: feedbackChannel,
      });
    }
    loadWorkspaces();
    setLoading(false);
    onUpdate?.();
  };

  if (loading) return <div className="text-sm text-black/50">Loading...</div>;

  return (
    <div className="space-y-4">
      {["internal", "community"].map(type => {
        const workspace = workspaces[type];
        const isConnecting = connecting[type];
        const label = type === "internal" ? "Internal Team (Paid)" : "Community (Free)";
        const desc = type === "internal" ? "Hiring & team updates" : "Feedback & community engagement";

        return (
          <div key={type} className="border border-black/10 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Slack className="w-5 h-5 text-black/60" />
                  <h3 className="font-semibold text-sm">{label}</h3>
                </div>
                <p className="text-xs text-black/50 mb-3">{desc}</p>

                {workspace && (
                  <div className="text-xs text-black/60 space-y-1">
                    {workspace.hiring_channel_name && (
                      <p>📋 {workspace.hiring_channel_name}</p>
                    )}
                    {workspace.feedback_channel_name && (
                      <p>💬 {workspace.feedback_channel_name}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {!workspace ? (
                  <Button
                    size="sm"
                    onClick={() => handleConnect(type)}
                    disabled={isConnecting}
                    className="gap-2"
                  >
                    <Link2 className="w-4 h-4" />
                    {isConnecting ? "Connecting..." : "Connect"}
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateChannels(type)}
                      className="text-xs"
                    >
                      Edit Channels
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDisconnect(type)}
                      className="text-xs text-red-600 hover:text-red-700"
                    >
                      <Unlink2 className="w-3 h-3" />
                      Disconnect
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}