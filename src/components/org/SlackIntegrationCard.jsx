import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Slack, Link2, Unlink2 } from "lucide-react";

export default function SlackIntegrationCard({ orgId, onUpdate }) {
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);

  React.useEffect(() => {
    loadWorkspace();
  }, [orgId]);

  const loadWorkspace = async () => {
    setLoading(true);
    const workspaces = await base44.entities.SlackWorkspace.filter({ org_id: orgId });
    setWorkspace(workspaces[0] || null);
    setLoading(false);
  };

  const handleConnect = async () => {
    setConnecting(true);
    // In a real scenario, you'd open OAuth flow here
    // For now, this shows the UI flow
    const workspaceId = prompt("Enter your Slack workspace ID (or leave blank for demo):");
    if (workspaceId) {
      // This would normally come from OAuth
      const newWorkspace = await base44.entities.SlackWorkspace.create({
        org_id: orgId,
        workspace_id: workspaceId,
        workspace_name: "My Workspace",
        bot_token: "xoxb-demo-token",
        is_active: true,
      });
      setWorkspace(newWorkspace);
      onUpdate?.();
    }
    setConnecting(false);
  };

  const handleDisconnect = async () => {
    if (workspace && confirm("Disconnect Slack workspace?")) {
      await base44.entities.SlackWorkspace.update(workspace.id, { is_active: false });
      setWorkspace(null);
      onUpdate?.();
    }
  };

  const handleUpdateChannels = async () => {
    if (!workspace) return;
    const hiringChannel = prompt("Hiring channel name (e.g., #hiring):", workspace.hiring_channel_name || "");
    const feedbackChannel = prompt("Feedback channel name (e.g., #feedback):", workspace.feedback_channel_name || "");

    if (hiringChannel || feedbackChannel) {
      await base44.entities.SlackWorkspace.update(workspace.id, {
        hiring_channel_name: hiringChannel,
        feedback_channel_name: feedbackChannel,
      });
      setWorkspace(await base44.entities.SlackWorkspace.filter({ id: workspace.id })[0]);
      onUpdate?.();
    }
  };

  if (loading) return <div className="text-sm text-black/50">Loading...</div>;

  return (
    <div className="border border-black/10 rounded-xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Slack className="w-5 h-5 text-black/60" />
            <h3 className="font-semibold text-sm">Slack Integration</h3>
          </div>
          <p className="text-xs text-black/50 mb-4">
            {workspace ? `Connected to ${workspace.workspace_name}` : "Connect Slack to get notifications"}
          </p>

          {workspace && (
            <div className="text-xs text-black/60 space-y-1 mb-4">
              {workspace.hiring_channel_name && (
                <p>📋 Hiring: <strong>{workspace.hiring_channel_name}</strong></p>
              )}
              {workspace.feedback_channel_name && (
                <p>💬 Feedback: <strong>{workspace.feedback_channel_name}</strong></p>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {!workspace ? (
            <Button
              size="sm"
              onClick={handleConnect}
              disabled={connecting}
              className="gap-2"
            >
              <Link2 className="w-4 h-4" />
              {connecting ? "Connecting..." : "Connect"}
            </Button>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={handleUpdateChannels}
                className="text-xs"
              >
                Edit Channels
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleDisconnect}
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
}