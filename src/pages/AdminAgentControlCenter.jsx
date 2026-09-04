import React, { useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Bot, Brain, Inbox, Activity, Layers3, ShieldCheck, ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const tone = (status) => {
  if (["active", "completed", "approved", "acted_on"].includes(status)) return "default";
  if (["pilot", "running", "in_progress"].includes(status)) return "secondary";
  if (["error", "rejected"].includes(status)) return "destructive";
  return "outline";
};

export default function AdminAgentControlCenter() {
  const { data: workspaces = [] } = useQuery({
    queryKey: ["agent-workspaces"],
    queryFn: () => base44.entities.AgentWorkspace.list("name", 100),
  });
  const { data: agents = [] } = useQuery({
    queryKey: ["agent-definitions"],
    queryFn: () => base44.entities.AgentDefinition.list("name", 200),
  });
  const { data: sources = [] } = useQuery({
    queryKey: ["agent-sources"],
    queryFn: () => base44.entities.AgentSourceRecord.list("-occurred_at", 200),
  });
  const { data: items = [] } = useQuery({
    queryKey: ["intelligence-items"],
    queryFn: () => base44.entities.IntelligenceItem.list("-created_date", 500),
  });
  const { data: runs = [] } = useQuery({
    queryKey: ["agent-runs"],
    queryFn: () => base44.entities.AgentRun.list("-started_at", 100),
  });

  const stats = useMemo(() => ({
    pilotAgents: agents.filter(a => a.status === "pilot" || a.status === "active").length,
    needsReview: items.filter(i => i.review_status === "needs_review" || i.review_status === "new").length,
    openActions: items.filter(i => ["todo", "in_progress", "waiting"].includes(i.action_status)).length,
    unprocessedSources: sources.filter(s => ["new", "review", "error"].includes(s.ingest_status)).length,
  }), [agents, items, sources]);

  const workspaceName = (key) => workspaces.find(w => w.workspace_key === key)?.name || key;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <Link to="/AdminDashboard" className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-black mb-4">
          <ArrowLeft className="w-4 h-4" /> Admin Dashboard
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-blue-600">Internal / Admin Only</p>
            <h1 className="text-3xl font-bold mt-1">GAINiverse Agent Control Center</h1>
            <p className="text-black/60 mt-2 max-w-3xl">
              One control layer for GAINPower.app, Democracy.University, RootsCamp, and Powerful IDEA Awards. Inputs stay reviewable; external actions remain human-approved.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-black/50"><ShieldCheck className="w-4 h-4" /> Admin-only data</div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Metric icon={Bot} label="Pilot/active agents" value={stats.pilotAgents} />
        <Metric icon={Brain} label="Needs review" value={stats.needsReview} />
        <Metric icon={Activity} label="Open actions" value={stats.openActions} />
        <Metric icon={Inbox} label="Sources waiting" value={stats.unprocessedSources} />
      </div>

      <Tabs defaultValue="review" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="review">Review Queue</TabsTrigger>
          <TabsTrigger value="sources">Sources</TabsTrigger>
          <TabsTrigger value="agents">Agents</TabsTrigger>
          <TabsTrigger value="workspaces">Workspaces</TabsTrigger>
          <TabsTrigger value="runs">Runs</TabsTrigger>
        </TabsList>

        <TabsContent value="review" className="space-y-3">
          {items.length === 0 ? <Empty text="No intelligence has been extracted yet. The structure is live and ready for intake." /> : items.map(item => (
            <Card key={item.id}>
              <CardContent className="p-4 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex gap-2 items-center flex-wrap">
                      <Badge variant="outline">{item.kind}</Badge>
                      <Badge variant={tone(item.review_status)}>{item.review_status}</Badge>
                      {item.action_status !== "none" && <Badge variant="secondary">{item.action_status}</Badge>}
                    </div>
                    <h3 className="font-semibold mt-2">{item.title}</h3>
                  </div>
                  <span className="text-xs text-black/45">{workspaceName(item.primary_workspace_key)}</span>
                </div>
                {item.detail && <p className="text-sm text-black/65">{item.detail}</p>}
                <div className="text-xs text-black/45 flex gap-3 flex-wrap">
                  {item.owner_name && <span>Owner: {item.owner_name}</span>}
                  {item.priority && <span>Priority: {item.priority}</span>}
                  {typeof item.confidence === "number" && <span>Confidence: {Math.round(item.confidence * 100)}%</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="sources" className="space-y-3">
          {sources.length === 0 ? <Empty text="No source records yet. Otter, email, manual notes, and other inputs will appear here." /> : sources.map(source => (
            <Card key={source.id}><CardContent className="p-4">
              <div className="flex justify-between gap-3 flex-wrap"><div><div className="flex gap-2 flex-wrap"><Badge variant="outline">{source.source_type}</Badge><Badge variant={tone(source.ingest_status)}>{source.ingest_status}</Badge><Badge variant="outline">{source.classification}</Badge></div><h3 className="font-semibold mt-2">{source.title}</h3>{source.source_summary && <p className="text-sm text-black/60 mt-1">{source.source_summary}</p>}</div>{source.occurred_at && <span className="text-xs text-black/45">{new Date(source.occurred_at).toLocaleString()}</span>}</div>
            </CardContent></Card>
          ))}
        </TabsContent>

        <TabsContent value="agents" className="grid md:grid-cols-2 gap-3">
          {agents.map(agent => <Card key={agent.id}><CardHeader className="pb-2"><div className="flex items-start justify-between gap-2"><CardTitle className="text-base">{agent.name}</CardTitle><Badge variant={tone(agent.status)}>{agent.status}</Badge></div></CardHeader><CardContent className="text-sm space-y-2"><p className="text-black/60">{agent.description}</p><div className="flex gap-2 flex-wrap"><Badge variant="outline">{agent.agent_type}</Badge><Badge variant="outline">{agent.autonomy}</Badge>{agent.requires_human_review && <Badge variant="secondary">human review</Badge>}</div><p className="text-xs text-black/45">{(agent.workspace_keys || []).map(workspaceName).join(" · ") || "Client-isolated template"}</p></CardContent></Card>)}
        </TabsContent>

        <TabsContent value="workspaces" className="grid md:grid-cols-2 gap-3">
          {workspaces.map(w => <Card key={w.id}><CardHeader className="pb-2"><div className="flex justify-between gap-2"><CardTitle className="text-base">{w.name}</CardTitle><Badge variant={tone(w.status)}>{w.status}</Badge></div></CardHeader><CardContent className="text-sm space-y-2"><p className="text-black/60">{w.description}</p><div className="flex gap-2 flex-wrap"><Badge variant="outline">{w.workspace_type}</Badge><Badge variant="outline">{w.political_context}</Badge><Badge variant="outline">{w.sensitivity}</Badge></div>{w.notes && <p className="text-xs text-black/45">{w.notes}</p>}</CardContent></Card>)}
        </TabsContent>

        <TabsContent value="runs" className="space-y-3">
          {runs.length === 0 ? <Empty text="No agent runs recorded yet." /> : runs.map(run => <Card key={run.id}><CardContent className="p-4 flex justify-between gap-4 flex-wrap"><div><div className="flex gap-2"><Badge variant="outline">{run.agent_key}</Badge><Badge variant={tone(run.status)}>{run.status}</Badge></div>{run.summary && <p className="text-sm text-black/60 mt-2">{run.summary}</p>}</div><div className="text-xs text-black/45">{run.items_created || 0} items · {run.review_required_count || 0} review</div></CardContent></Card>)}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Metric({ icon: Icon, label, value }) {
  return <Card><CardContent className="p-4"><div className="flex items-center gap-2 text-black/50 text-sm"><Icon className="w-4 h-4" />{label}</div><div className="text-3xl font-bold mt-2">{value}</div></CardContent></Card>;
}

function Empty({ text }) {
  return <div className="border border-dashed rounded-xl p-8 text-center text-black/50"><Layers3 className="w-8 h-8 mx-auto mb-3 opacity-50" /><p>{text}</p></div>;
}
