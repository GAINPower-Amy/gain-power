import { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { base44 } from "@/api/base44Client";
import { Calendar, User, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { format } from "date-fns";

const STATUSES = [
  { key: "to_do", label: "To Do", color: "bg-slate-100", border: "border-slate-200" },
  { key: "in_progress", label: "In Progress", color: "bg-blue-50", border: "border-blue-200" },
  { key: "under_review", label: "Under Review", color: "bg-amber-50", border: "border-amber-200" },
  { key: "completed", label: "Completed", color: "bg-emerald-50", border: "border-emerald-200" },
];

export default function DeliverablesKanbanBoard({ projectId }) {
  const [deliverables, setDeliverables] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (projectId) {
      loadDeliverables();
    }
  }, [projectId]);

  const loadDeliverables = async () => {
    setLoading(true);
    const data = await base44.entities.Deliverable.filter({ project_id: projectId });
    
    const grouped = {};
    STATUSES.forEach(s => { grouped[s.key] = []; });
    data.forEach(d => {
      if (grouped[d.status]) {
        grouped[d.status].push(d);
      }
    });
    
    setDeliverables(grouped);
    setLoading(false);
  };

  const handleDragEnd = async (result) => {
    const { source, destination } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceStatus = source.droppableId;
    const destStatus = destination.droppableId;
    const item = deliverables[sourceStatus][source.index];

    // Optimistic update
    const updated = { ...deliverables };
    updated[sourceStatus].splice(source.index, 1);
    updated[destStatus].splice(destination.index, 0, item);
    setDeliverables(updated);

    // Persist
    await base44.entities.Deliverable.update(item.id, { 
      status: destStatus,
      completed_date: destStatus === "completed" ? new Date().toISOString() : null
    });
  };

  if (loading) return <div className="text-center py-12 text-black/50">Loading deliverables...</div>;

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-black/[0.02] rounded-xl border border-black/10">
        {STATUSES.map(status => (
          <div key={status.key} className="flex flex-col h-full bg-white rounded-lg border border-black/10 overflow-hidden shadow-sm">
            <div className={`${status.color} ${status.border} p-3 border-b flex items-center justify-between`}>
              <h3 className="font-semibold text-sm text-black">{status.label}</h3>
              <span className="text-xs font-medium text-black/50 bg-white px-2 py-0.5 rounded-full shadow-sm border border-black/5">
                {deliverables[status.key]?.length || 0}
              </span>
            </div>

            <Droppable droppableId={status.key} type="DELIVERABLE">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex-1 p-3 transition-colors ${
                    snapshot.isDraggingOver ? "bg-black/5" : "bg-transparent"
                  }`}
                  style={{ minHeight: "300px" }}
                >
                  {deliverables[status.key]?.map((deliverable, index) => (
                    <Draggable key={deliverable.id} draggableId={deliverable.id} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`mb-3 p-3 bg-white border rounded-lg shadow-sm transition-all ${
                            snapshot.isDragging ? "shadow-md scale-[1.02] border-[#bffa30] z-50" : "border-black/10 hover:border-black/20"
                          }`}
                          style={provided.draggableProps.style}
                        >
                          <h4 className="font-medium text-sm mb-1 leading-tight">{deliverable.title}</h4>
                          {deliverable.description && (
                            <p className="text-xs text-black/50 line-clamp-2 mb-3 leading-relaxed">{deliverable.description}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-3 text-[10px] text-black/40 mt-3 pt-2 border-t border-black/5">
                            {deliverable.due_date && (
                              <div className="flex items-center gap-1 font-medium">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(deliverable.due_date), "MMM d")}
                              </div>
                            )}
                            {deliverable.assigned_to && (
                              <div className="flex items-center gap-1 font-medium bg-black/5 px-1.5 py-0.5 rounded" title={deliverable.assigned_to}>
                                <User className="w-3 h-3" />
                                {deliverable.assigned_to.split("@")[0]}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </Draggable>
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