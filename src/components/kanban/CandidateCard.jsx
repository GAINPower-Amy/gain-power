import { Draggable } from "@hello-pangea/dnd";
import { Mail, Phone, FileText } from "lucide-react";

export default function CandidateCard({ candidate, index }) {
  return (
    <Draggable draggableId={candidate.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`p-3 bg-white border rounded-lg mb-2 cursor-grab active:cursor-grabbing transition-all ${
            snapshot.isDragging ? "shadow-lg ring-2 ring-blue-400" : "shadow-sm hover:shadow-md"
          }`}
        >
          <h4 className="font-semibold text-sm text-black mb-1">{candidate.candidate_name}</h4>
          <p className="text-xs text-black/50 mb-2">{candidate.candidate_email}</p>
          
          {candidate.rating && (
            <div className="flex items-center gap-1 mb-2">
              <span className="text-xs font-semibold text-black/60">★ {candidate.rating}/5</span>
            </div>
          )}

          {candidate.notes && (
            <p className="text-xs text-black/60 mb-2 line-clamp-2">{candidate.notes}</p>
          )}

          <div className="flex items-center gap-3 text-xs text-black/40">
            {candidate.candidate_phone && (
              <div className="flex items-center gap-1">
                <Phone className="w-3 h-3" />
              </div>
            )}
            {candidate.resume_url && (
              <a href={candidate.resume_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-blue-600">
                <FileText className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}