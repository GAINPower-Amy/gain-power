import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, MessageSquare, X } from "lucide-react";

/**
 * RFPMessageThread
 * Props:
 *  - rfpRequest: the RFPRequest object
 *  - vendorOrgId: the vendor org's ID
 *  - vendorOrgName: the vendor org's name (for display)
 *  - currentUser: { email, full_name }
 *  - onClose: optional callback to close/collapse
 */
export default function RFPMessageThread({ rfpRequest, vendorOrgId, vendorOrgName, currentUser, onClose }) {
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const subjectKey = `rfp:${rfpRequest.id}:vendor:${vendorOrgId}`;

  // Find or create the conversation
  const { data: conversations = [], isLoading: loadingConvs } = useQuery({
    queryKey: ["rfp-conversation", subjectKey],
    queryFn: () => base44.entities.Conversation.filter({ subject: subjectKey }),
    enabled: !!rfpRequest?.id && !!vendorOrgId,
  });

  const conversation = conversations[0];

  const { data: messages = [], isLoading: loadingMsgs } = useQuery({
    queryKey: ["rfp-messages", conversation?.id],
    queryFn: () => base44.entities.Message.filter({ conversation_id: conversation.id }, "created_date", 100),
    enabled: !!conversation?.id,
    refetchInterval: 8000,
  });

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Mark messages as read
  useEffect(() => {
    if (!conversation || !currentUser || messages.length === 0) return;
    messages.forEach((msg) => {
      if (!msg.read_by?.includes(currentUser.email)) {
        base44.entities.Message.update(msg.id, {
          read_by: [...(msg.read_by || []), currentUser.email],
        }).catch(() => {});
      }
    });
  }, [messages, currentUser, conversation]);

  const ensureConversation = async () => {
    if (conversation) return conversation;
    const participants = [rfpRequest.requester_email, currentUser.email].filter(
      (v, i, a) => a.indexOf(v) === i
    );
    const newConv = await base44.entities.Conversation.create({
      subject: subjectKey,
      participant_emails: participants,
      last_message: "",
      last_message_at: new Date().toISOString(),
      last_sender_email: currentUser.email,
    });
    queryClient.invalidateQueries({ queryKey: ["rfp-conversation", subjectKey] });
    return newConv;
  };

  const handleSend = async () => {
    const text = newMessage.trim();
    if (!text) return;
    setSending(true);
    const conv = await ensureConversation();
    await base44.entities.Message.create({
      conversation_id: conv.id,
      sender_email: currentUser.email,
      sender_name: currentUser.full_name || currentUser.email,
      content: text,
      read_by: [currentUser.email],
      participant_emails: conv.participant_emails || [],
    });
    await base44.entities.Conversation.update(conv.id, {
      last_message: text.slice(0, 120),
      last_message_at: new Date().toISOString(),
      last_sender_email: currentUser.email,
    });
    setNewMessage("");
    queryClient.invalidateQueries({ queryKey: ["rfp-messages", conv.id] });
    setSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSend();
  };

  const isLoading = loadingConvs || (conversation && loadingMsgs);

  return (
    <div className="flex flex-col border border-black/10 rounded-2xl overflow-hidden bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-black/8 bg-black/[0.02]">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#144fd9]" />
          <div>
            <p className="text-sm font-semibold">
              {vendorOrgName} ↔ {rfpRequest.requester_org || rfpRequest.requester_name}
            </p>
            <p className="text-[11px] text-black/40 truncate max-w-xs">{rfpRequest.project_title}</p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1 hover:bg-black/5 rounded-full">
            <X className="w-4 h-4 text-black/40" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[260px] max-h-[420px]">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="w-5 h-5 border-2 border-black/10 border-t-black/40 rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <MessageSquare className="w-8 h-8 text-black/10 mb-2" />
            <p className="text-sm text-black/40">No messages yet.</p>
            <p className="text-xs text-black/25 mt-1">Start the conversation about scope, timeline, or budget.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_email === currentUser.email;
            return (
              <div key={msg.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isMine
                    ? "bg-[#144fd9] text-white rounded-br-sm"
                    : "bg-black/[0.05] text-black rounded-bl-sm"
                }`}>
                  {!isMine && (
                    <p className="text-[10px] font-semibold mb-1 opacity-60">{msg.sender_name || msg.sender_email}</p>
                  )}
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  <p className={`text-[10px] mt-1 opacity-50 ${isMine ? "text-right" : ""}`}>
                    {new Date(msg.created_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-black/8 p-3 flex gap-2 items-end">
        <Textarea
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message… (Cmd+Enter to send)"
          rows={2}
          className="flex-1 resize-none text-sm border-black/10 focus:border-black/30 rounded-xl"
        />
        <Button
          size="icon"
          className="bg-[#144fd9] hover:bg-[#144fd9]/90 rounded-xl shrink-0 h-10 w-10"
          onClick={handleSend}
          disabled={sending || !newMessage.trim()}
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}