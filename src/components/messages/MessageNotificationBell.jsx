import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function MessageNotificationBell({ user }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!user?.email) return;

    const fetchUnread = async () => {
      const convos = await base44.entities.Conversation.filter({});
      const myConvos = convos.filter(
        (c) => c.participant_emails?.includes(user.email) && !c.archived_by?.includes(user.email)
      );
      if (myConvos.length === 0) { setUnreadCount(0); return; }

      const allMessages = await Promise.all(
        myConvos.map((c) =>
          base44.entities.Message.filter({ conversation_id: c.id }).catch(() => [])
        )
      );
      const unread = allMessages.flat().filter(
        (m) => m.sender_email !== user.email && !m.read_by?.includes(user.email)
      );
      setUnreadCount(unread.length);
    };

    const debouncedFetch = () => {
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(fetchUnread, 2000);
    };

    fetchUnread();

    const unsub = base44.entities.Message.subscribe(() => debouncedFetch());
    return () => {
      unsub();
      clearTimeout(timerRef.current);
    };
  }, [user?.email]);

  return (
    <Link
      to="/Messages"
      className="relative p-2 rounded-full hover:bg-black/5 transition-colors flex items-center justify-center"
      title="Messages"
    >
      <MessageSquare className="w-5 h-5" />
      {unreadCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[#eb00b0] text-white text-[9px] font-bold rounded-full flex items-center justify-center">
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}
    </Link>
  );
}