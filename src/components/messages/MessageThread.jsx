import React, { useEffect, useRef } from "react";
import { format } from "date-fns";
import { CheckCheck, Check } from "lucide-react";

export default function MessageThread({ messages, currentUserEmail, participants }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-black/30 text-sm">
        No messages yet — say hello!
      </div>
    );
  }

  let lastDate = null;

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
      {messages.map((msg) => {
        const isMe = msg.sender_email === currentUserEmail;
        const msgDate = msg.created_date ? format(new Date(msg.created_date), "MMM d, yyyy") : null;
        const showDateDivider = msgDate && msgDate !== lastDate;
        lastDate = msgDate;

        const allRead = participants
          .filter((e) => e !== msg.sender_email)
          .every((e) => msg.read_by?.includes(e));

        return (
          <React.Fragment key={msg.id}>
            {showDateDivider && (
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-black/8" />
                <span className="text-[10px] text-black/30 font-medium">{msgDate}</span>
                <div className="flex-1 h-px bg-black/8" />
              </div>
            )}
            <div className={`flex ${isMe ? "justify-end" : "justify-start"} mb-1`}>
              {!isMe && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#144fd9] to-[#12ccf7] flex items-center justify-center text-white text-[10px] font-bold shrink-0 mr-2 mt-1">
                  {(msg.sender_name?.[0] || msg.sender_email?.[0] || "?").toUpperCase()}
                </div>
              )}
              <div className={`max-w-[72%] ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                {!isMe && (
                  <p className="text-[10px] text-black/40 mb-1 ml-1">{msg.sender_name || msg.sender_email}</p>
                )}
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? "bg-black text-white rounded-br-sm"
                      : "bg-black/[0.05] text-black rounded-bl-sm"
                  }`}
                >
                  {msg.content}
                </div>
                <div className={`flex items-center gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                  <span className="text-[9px] text-black/25">
                    {msg.created_date ? format(new Date(msg.created_date), "h:mm a") : ""}
                  </span>
                  {isMe && (
                    allRead
                      ? <CheckCheck className="w-3 h-3 text-[#12ccf7]" />
                      : <Check className="w-3 h-3 text-black/25" />
                  )}
                </div>
              </div>
            </div>
          </React.Fragment>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}