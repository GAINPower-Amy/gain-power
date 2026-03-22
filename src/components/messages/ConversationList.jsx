import React from "react";
import { formatDistanceToNow } from "date-fns";
import { Archive, ArchiveRestore } from "lucide-react";

export default function ConversationList({
  conversations,
  selectedId,
  onSelect,
  currentUserEmail,
  unreadMap,
  showArchived,
  onToggleArchive,
}) {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-black/30 text-sm">
        {showArchived ? "No archived conversations" : "No conversations yet"}
      </div>
    );
  }

  return (
    <div className="divide-y divide-black/5">
      {conversations.map((convo) => {
        const otherParticipants = (convo.participant_emails || []).filter(
          (e) => e !== currentUserEmail
        );
        const displayName = convo.subject || otherParticipants.join(", ") || "Conversation";
        const unread = unreadMap[convo.id] || 0;
        const isSelected = convo.id === selectedId;
        const isArchived = convo.archived_by?.includes(currentUserEmail);

        return (
          <div
            key={convo.id}
            className={`group flex items-start gap-3 px-4 py-3.5 cursor-pointer transition-colors ${
              isSelected ? "bg-black/5" : "hover:bg-black/[0.03]"
            }`}
            onClick={() => onSelect(convo)}
          >
            {/* Avatar */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#144fd9] to-[#12ccf7] flex items-center justify-center shrink-0 text-white text-sm font-bold">
              {(otherParticipants[0]?.[0] || "?").toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className={`text-sm truncate ${unread > 0 ? "font-bold text-black" : "font-medium text-black/70"}`}>
                  {displayName}
                </p>
                <span className="text-[10px] text-black/30 shrink-0">
                  {convo.last_message_at
                    ? formatDistanceToNow(new Date(convo.last_message_at), { addSuffix: false })
                    : ""}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <p className={`text-xs truncate ${unread > 0 ? "text-black/70" : "text-black/35"}`}>
                  {convo.last_message || "No messages yet"}
                </p>
                <div className="flex items-center gap-1.5 shrink-0">
                  {unread > 0 && (
                    <span className="w-4 h-4 bg-[#eb00b0] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleArchive(convo); }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-black/30 hover:text-black/60"
                    title={isArchived ? "Unarchive" : "Archive"}
                  >
                    {isArchived ? <ArchiveRestore className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}