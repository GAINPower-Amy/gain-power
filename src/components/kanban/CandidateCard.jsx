import { useState } from "react";
import { Draggable } from "@hello-pangea/dnd";
import { Phone, FileText, Send, MoreHorizontal, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export default function CandidateCard({ candidate, index, templates = [] }) {
  const [sending, setSending] = useState(false);

  const handleSendEmail = async (emailType, templateId = null) => {
    setSending(true);
    const toastId = toast.loading("Sending email...");
    try {
      await base44.functions.invoke("sendCandidateEmail", {
        application_id: candidate.id,
        email_type: emailType,
        template_id: templateId
      });
      toast.success("Email sent successfully!", { id: toastId });
    } catch (e) {
      toast.error("Failed to send email: " + e.message, { id: toastId });
    } finally {
      setSending(false);
    }
  };

  const handleOpenResume = async () => {
    try {
      const res = await base44.functions.invoke("getApplicationResumeUrl", { application_id: candidate.id });
      const url = res?.data?.signed_url;
      if (!url) throw new Error("Secure resume link unavailable");
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      toast.error(e.message || "Unable to open resume");
    }
  };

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
          <div className="flex justify-between items-start mb-1">
            <h4 className="font-semibold text-sm text-black">{candidate.candidate_name}</h4>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 -mr-1 -mt-1 text-black/40 hover:text-black">
                  {sending ? <Loader2 className="w-3 h-3 animate-spin" /> : <MoreHorizontal className="w-4 h-4" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5 text-xs font-semibold text-black/50 uppercase tracking-wider">Automated Outreach</div>
                {templates.map(tmpl => (
                  <DropdownMenuItem key={tmpl.id} onClick={() => handleSendEmail(null, tmpl.id)} className="cursor-pointer text-xs">
                    <Send className="w-3 h-3 mr-2 text-purple-500" /> {tmpl.name}
                  </DropdownMenuItem>
                ))}
                {templates.length > 0 && <div className="h-px bg-black/10 my-1 mx-2" />}
                <DropdownMenuItem onClick={() => handleSendEmail("acknowledgement")} className="cursor-pointer text-xs">
                  <Send className="w-3 h-3 mr-2" /> Send Acknowledgement
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSendEmail("interview")} className="cursor-pointer text-xs">
                  <Send className="w-3 h-3 mr-2 text-blue-500" /> Request Interview
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSendEmail("rejection")} className="cursor-pointer text-xs text-red-600 focus:text-red-700">
                  <Send className="w-3 h-3 mr-2" /> Send Rejection
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <p className="text-xs text-black/50 mb-2">{candidate.candidate_email}</p>
          
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {candidate.rating > 0 && (
              <span className="text-xs font-semibold text-amber-500">★ {candidate.rating}/5</span>
            )}
            {candidate.ai_score !== undefined && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">
                ✨ {candidate.ai_score}/100
              </span>
            )}
            {candidate.ai_red_flags?.length > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700" title={candidate.ai_red_flags.join(", ")}>
                🚩 {candidate.ai_red_flags.length} Flags
              </span>
            )}
          </div>

          {candidate.ai_summary ? (
            <p className="text-xs text-purple-800 mb-2 line-clamp-2">{candidate.ai_summary}</p>
          ) : candidate.notes ? (
            <p className="text-xs text-black/60 mb-2 line-clamp-2">{candidate.notes}</p>
          ) : null}

          <div className="flex items-center gap-3 text-xs text-black/40">
            {candidate.candidate_phone && (
              <div className="flex items-center gap-1" title={candidate.candidate_phone}>
                <Phone className="w-3 h-3" />
                <span className="truncate max-w-[90px]">{candidate.candidate_phone}</span>
              </div>
            )}
            {candidate.resume_url && (
              <button type="button" onClick={handleOpenResume} className="flex items-center gap-1 hover:text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded text-[10px] font-medium border border-blue-100">
                <FileText className="w-3 h-3" /> Resume
              </button>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}