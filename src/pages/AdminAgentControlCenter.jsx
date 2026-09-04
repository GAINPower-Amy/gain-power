import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Bot, Brain, Inbox, Activity, Layers3, ShieldCheck, ArrowLeft,
  CheckCircle2, XCircle, CircleCheckBig, ExternalLink, Clock3, AlertTriangle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const tone = (status) => {
  if (["active", "completed", "approved", "acted_on", "done"].includes(status)) return "default";
  if (["pilot", "running", "in_progress"].includes(status)) return "secondary";
  if (["error", "rejected"].includes(status)) return "destructive";
  return "outline";
};

const priorityRank = { urgent: 4, high: 3, medium: 2, low: 1 };

export default function AdminAgentControlCenter() {
  const queryClient = useQueryClient();
  const [workspaceFilter, setWorkspaceFilter] = useState("all");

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

  const updateItem = useMutation({
    mutationFn: ({ id, data }) => base44.entities.IntelligenceItem.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["intelligence-items"] }),
  });

  const processSource = useMutation({
    mutationFn: ({ id, force = false }) => base44.functions.invoke("processAgentSource", {
      source_id: id,
      force,
      trigger: "admin_agent_control_center",
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent-sources"] });
      queryClient.invalidateQueries({ queryKey: ["intelligence-items"] });
      queryClient.invalidateQueries({ queryKey: ["agent-runs"] });
    },
  });

  const stats = useMemo(() => ({
    pilotAgents: agents.filter(a => a.status === "pilot" || a.status === "active").length,
    needsReview: items.filter(i => i.review_status === "needs_review" || i.review_status === "new").length,
    openActions: items.filter(i => ["todo", "in_progress", "waiting"].includes(i.action_status)).length,
    unprocessedSources: sources.filter(s => ["new", "review", "error"].includes(s.ingest_status)).length,
  }), [agents, items, sources]);

  const workspaceName = (key) => workspaces.find(w => w.workspace_key === key)?.name || key;

  const visibleItems = useMemo(() => {
    const filtered = workspaceFilter === "all"
      ? items
      : items.filter(i => (i.workspace_keys || []).includes(workspaceFilter) || i.primary_workspace_key === workspaceFilter);
    return [...filtered].sort((a, b) => {
      const reviewA = ["new", "needs_review"].includes(a.review_status) ? 1 : 0;
      const reviewB = ["new", "needs_review"].includes(b.review_status) ? 1 : 0;
      if (reviewA !== reviewB) return reviewB - reviewA;
      const prio = (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0);
      if (prio !== 0) return prio;
      return new Date(b.created_date || 0) - new Date(a.created_date || 0);
    });
  }, [items, workspaceFilter]);

  const dailyBrief = useMemo(() => {
    return items
      .filter(i => ["todo", "in_progress", "waiting"].includes(i.action_status))
      .filter(i => i.review_status !== "rejected" && i.review_status !== "archived")
      .sort((a, b) => {
        const prio = (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0);
        if (prio !== 0) return prio;
        if (a.action_status === "waiting" && b.action_status !== "waiting") return 1;
        if (b.action_status === "waiting" && a.action_status !== "waiting") return -1;
        return new Date(b.created_date || 0) - new Date(a.created_date || 0);
      })
      .slice(0, 8);
  }, [items]);

  const setReview = (item, review_status) => {
    updateItem.mutate({ id: item.id, data: { review_status } });
  };

  const markDone = (item) => {
    updateItem.mutate({ id: item.id, data: { action_status: "done", review_status: "acted_on" } });
  };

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
              Your daily operating layer for GAINPower.app, Democracy.University, RootsCamp, and Powerful IDEA Awards. Inputs stay reviewable; consequential external actions remain human-approved.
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

      <Card className="border-blue-200 bg-blue-50/30">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] font-semibold text-blue-600">Daily Chief of Staff View</p>
              <CardTitle className="text-xl mt-1">What needs attention now</CardTitle>
            </div>
            <Badge variant="secondary">Top {dailyBrief.length}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {dailyBrief.length === 0 ? (
            <p className="text-sm text-black/55">No open actions are currently in the intelligence queue.</p>
          ) : dailyBrief.map((item, index) => (
            <div key={item.id} className="bg-white rounded-lg border p-3 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</div>
                <div className="min-w-0">
                  <div className="flex gap-2 items-center flex-wrap">
                    <span className="font-semibold text-sm">{item.title}</span>
                    <Badge variant={item.priority === "urgent" ? "destructive" : item.priority === "high" ? "secondary" : "outline"}>{item.priority || "medium"}</Badge>
                    {item.action_status === "waiting" && <Badge variant="outline"><Clock3 className="w-3 h-3 mr-1" />waiting</Badge>}
                  </div>
                  <p className="text-xs text-black/50 mt-1">{workspaceName(item.primary_workspace_key)}{item.owner_name ? ` · Owner: ${item.owner_name}` : ""}</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => markDone(item)} disabled={updateItem.isPending}>
                <CircleCheckBig className="w-4 h-4 mr-1" /> Done
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Tabs defaultValue="review" className="space-y-4">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="review">Review Queue</TabsTrigger>
          <TabsTrigger value="sources">Sources</TabsTrigger>
          <TabsTrigger value="agents">Agents</TabsTrigger>
          <TabsTrigger value="workspaces">Workspaces</TabsTrigger>
          <TabsTrigger value="runs">Runs</TabsTrigger>
        </TabsList>

        <TabsContent value="review" className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wide text-black/40 mr-1">Filter</span>
            <Button size="sm" variant={workspaceFilter === "all" ? "default" : "outline"} onClick={() => setWorkspaceFilter("all")}>All</Button>
            {workspaces.map(w => (
              <Button key={w.id} size="sm" variant={workspaceFilter === w.workspace_key ? "default" : "outline"} onClick={() => setWorkspaceFilter(w.workspace_key)}>{w.name}</Button>
            ))}
          </div>

          {visibleItems.length === 0 ? <Empty text="No intelligence matches this filter." /> : visibleItems.map(item => (
            <Card key={item.id} className={item.review_status === "needs_review" || item.review_status === "new" ? "border-amber-200" : ""}>
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex gap-2 items-center flex-wrap">
                      <Badge variant="outline">{item.kind}</Badge>
                      <Badge variant={tone(item.review_status)}>{item.review_status}</Badge>
                      {item.action_status !== "none" && <Badge variant={tone(item.action_status)}>{item.action_status}</Badge>}
                      {item.priority && <Badge variant={item.priority === "urgent" ? "destructive" : "outline"}>{item.priority}</Badge>}
                    </div>
                    <h3 className="font-semibold mt-2">{item.title}</h3>
                  </div>
                  <span className="text-xs text-black/45">{workspaceName(item.primary_workspace_key)}</span>
                </div>
                {item.detail && <p className="text-sm text-black/65">{item.detail}</p>}
                <div className="text-xs text-black/45 flex gap-3 flex-wrap">
                  {item.owner_name && <span>Owner: {item.owner_name}</span>}
                  {typeof item.confidence === "number" && <span>Confidence: {Math.round(item.confidence * 100)}%</span>}
                  {item.due_date && <span>Due: {new Date(item.due_date).toLocaleString()}</span>}
                </div>

                <div className="flex gap-2 flex-wrap pt-1">
                  {(item.review_status === "needs_review" || item.review_status === "new") && (
                    <>
                      <Button size="sm" onClick={() => setReview(item, "approved")} disabled={updateItem.isPending}>
                        <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setReview(item, "rejected")} disabled={updateItem.isPending}>
                        <XCircle className="w-4 h-4 mr-1" /> Reject
                      </Button>
                    </>
                  )}
                  {["todo", "in_progress", "waiting"].includes(item.action_status) && (
                    <Button size="sm" variant="secondary" onClick={() => markDone(item)} disabled={updateItem.isPending}>
                      <CircleCheckBig className="w-4 h-4 mr-1" /> Mark done
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="sources" className="space-y-3">
          {sources.length === 0 ? <Empty text="No source records yet. Otter, email, manual notes, and other inputs will appear here." /> : sources.map(source => (
            <Card key={source.id}><CardContent className="p-4">
              <div className="flex justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="outline">{source.source_type}</Badge>
                    <Badge variant={tone(source.ingest_status)}>{source.ingest_status}</Badge>
                    <Badge variant="outline">{source.classification}</Badge>
                  </div>
                  <h3 className="font-semibold mt-2">{source.title}</h3>
                  {source.source_summary && <p className="text-sm text-black/60 mt-1">{source.source_summary}</p>}
                  <div className="flex items-center gap-2 flex-wrap mt-2">
                    {source.external_url && (
                      <a href={source.external_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
                        Open source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {source.ingest_status === "new" || source.ingest_status === "error" || source.ingest_status === "review" ? (
                      <Button size="sm" variant="outline" onClick={() => processSource.mutate({ id: source.id })} disabled={processSource.isPending}>
                        <Bot className="w-4 h-4 mr-1" /> Process
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => processSource.mutate({ id: source.id, force: true })} disabled={processSource.isPending}>
                        Reprocess
                      </Button>
                    )}
                  </div>
                </div>
                {source.occurred_at && <span className="text-xs text-black/45">{new Date(source.occurred_at).toLocaleString()}</span>}
              </div>
            </CardContent></Card>
          ))}
        </TabsContent>

        <TabsContent value="agents" className="grid md:grid-cols-2 gap-3">
          {agents.map(agent => <Card key={agent.id}><CardHeader className="pb-2"><div className="flex items-start justify-between gap-2"><CardTitle className="text-base">{agent.name}</CardTitle><Badge variant={tone(agent.status)}>{agent.status}</Badge></div></CardHeader><CardContent className="text-sm space-y-2"><p className="text-black/60">{agent.description}</p><div className="flex gap-2 flex-wrap"><Badge variant="outline">{agent.agent_type}</Badge><Badge variant="outline">{agent.autonomy}</Badge>{agent.requires_human_review && <Badge variant="secondary">human review</Badge>}</div><p className="text-xs text-black/45">{(agent.workspace_keys || []).map(workspaceName).join(" · ") || "Client-isolated template"}</p></CardContent></Card>)}
        </TabsContent>

        <TabsContent value="workspaces" className="grid md:grid-cols-2 gap-3">
          {workspaces.map(w => <Card key={w.id}><CardHeader className="pb-2"><div className="flex justify-between gap-2"><CardTitle className="text-base">{w.name}</CardTitle><Badge variant={tone(w.status)}>{w.status}</Badge></div></CardHeader><CardContent className="text-sm space-y-2"><p className="text-black/60">{w.description}</p><div className="flex gap-2 flex-wrap"><Badge variant="outline">{w.workspace_type}</Badge><Badge variant="outline">{w.political_context}</Badge><Badge variant="outline">{w.sensitivity}</Badge></div>{w.notes && <p className="text-xs text-black/45 flex items-start gap-1"><AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />{w.notes}</p>}</CardContent></Card>)}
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
