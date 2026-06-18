import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function MessageNotificationBell({ user }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const debounceRef = useRef(null);
  const pollingRef = useRef(null);
  const fetchingRef = useRef(false);

  useEffect(() => {
    if (!user?.email) return;

    const fetchUnread = async () => {
      if (fetchingRef.current) return;
      fetchingRef.current = true;
      try {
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
      } catch (e) {
        // silently ignore rate-limit errors
      } finally {
        fetchingRef.current = false;
      }
    };

    const debouncedFetch = () => {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(fetchUnread, 5000);
    };

    fetchUnread();
    pollingRef.current = setInterval(fetchUnread, 30000);

    const unsub = base44.entities.Message.subscribe(() => debouncedFetch());
    return () => {
      unsub();
      clearTimeout(debounceRef.current);
      clearInterval(pollingRef.current);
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