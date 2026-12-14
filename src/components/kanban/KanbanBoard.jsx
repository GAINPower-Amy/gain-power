import { useState, useEffect } from "react";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import { base44 } from "@/api/base44Client";
import CandidateCard from "./CandidateCard";

const STATUSES = [
  { key: "new", label: "New Applications", color: "bg-slate-100" },
  { key: "reviewing", label: "Reviewing", color: "bg-yellow-100" },
  { key: "interviewing", label: "Interviewing", color: "bg-blue-100" },
  { key: "offered", label: "Offer", color: "bg-green-100" },
  { key: "rejected", label: "Rejected", color: "bg-red-100" },
  { key: "hired", label: "Hired", color: "bg-emerald-100" },
];

export default function KanbanBoard({ jobId, orgId }) {
  const [applications, setApplications] = useState({});
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [jobId]);

  const loadData = async () => {
    setLoading(true);
    const [apps, tmpls] = await Promise.all([
      base44.functions
        .invoke("manageOrgApplications", { action: "list", org_id: orgId })
        .then((res) => (res?.data?.applications || []).filter((a) => a.job_id === jobId)),
      base44.entities.EmailTemplate.list()
    ]);
    
    const grouped = {};
    STATUSES.forEach(s => { grouped[s.key] = []; });
    apps.forEach(app => {
      if (grouped[app.status]) {
        grouped[app.status].push(app);
      }
    });
    
    setApplications(grouped);
    setTemplates(tmpls);
    setLoading(false);
  };

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const app = applications[source.droppableId][source.index];
    const newStatus = destination.droppableId;

    // Optimistic update
    const updated = { ...applications };
    
    // Deep clone the affected arrays to avoid mutating React state directly
    if (source.droppableId === destination.droppableId) {
      updated[source.droppableId] = [...applications[source.droppableId]];
      updated[source.droppableId].splice(source.index, 1);
      updated[destination.droppableId].splice(destination.index, 0, app);
    } else {
      updated[source.droppableId] = [...applications[source.droppableId]];
      updated[destination.droppableId] = [...applications[destination.droppableId]];
      updated[source.droppableId].splice(source.index, 1);
      updated[destination.droppableId].splice(destination.index, 0, app);
    }
    
    setApplications(updated);

    // Persist
    await base44.functions.invoke("manageOrgApplications", {
      action: "update",
      org_id: orgId,
      application_id: app.id,
      status: newStatus,
    });
  };

  if (loading) return <div className="text-center py-8 text-black/50">Loading candidates...</div>;

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 p-4 bg-white rounded-lg border border-black/10">
        {STATUSES.map(status => (
          <div key={status.key} className="flex flex-col h-full">
            <div className={`${status.color} rounded-t-lg p-3 border-b`}>
              <h3 className="font-semibold text-sm text-black">{status.label}</h3>
              <p className="text-xs text-black/50">{applications[status.key]?.length || 0}</p>
            </div>

            <Droppable droppableId={status.key} type="CANDIDATE">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex-1 p-2 rounded-b-lg transition-colors ${
                    snapshot.isDraggingOver ? "bg-black/5" : "bg-white"
                  }`}
                  style={{ minHeight: "400px" }}
                >
                  {applications[status.key]?.map((app, idx) => (
                    <CandidateCard key={app.id} candidate={app} index={idx} templates={templates} />
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}