import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, MessageSquare, Calendar, FileText, Check, Briefcase } from "lucide-react";
import { base44 } from "@/api/base44Client";
import moment from "moment";

const TYPE_ICON = {
  comment: MessageSquare,
  org_event: Calendar,
  org_article: FileText,
  job_application: Briefcase,
  event_rsvp: Calendar,
  message: MessageSquare,
};

const TYPE_COLOR = {
  comment: "text-[#144fd9] bg-[#12ccf7]/15",
  org_event: "text-emerald-600 bg-emerald-50",
  org_article: "text-purple-600 bg-purple-50",
  job_application: "text-[#144fd9] bg-[#144fd9]/10",
  event_rsvp: "text-orange-500 bg-orange-50",
  message: "text-[#eb00b0] bg-[#eb00b0]/10",
};

export default function NotificationBell({ user }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const ref = useRef(null);
  const navigate = useNavigate();

  const unread = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    if (!user?.email) return;
    const load = () =>
      base44.entities.Notification.filter({ user_email: user.email }, "-created_date", 20)
        .then(setNotifications)
        .catch(() => {});
    load();
    const unsub = base44.entities.Notification.subscribe(() => load());
    return () => unsub();
  }, [user?.email]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const markRead = async (n) => {
    if (!n.is_read) {
      await base44.entities.Notification.update(n.id, { is_read: true });
      setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, is_read: true } : x));
    }
    if (n.link) navigate(n.link);
    setOpen(false);
  };

  const markAllRead = async () => {
    const unreadOnes = notifications.filter((n) => !n.is_read);
    await Promise.all(unreadOnes.map((n) => base44.entities.Notification.update(n.id, { is_read: true })));
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-full hover:bg-black/5 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-black/10 rounded-2xl shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-black/8">
            <span className="font-semibold text-sm">Notifications</span>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs text-black/40 hover:text-black flex items-center gap-1">
                <Check className="w-3 h-3" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[400px] overflow-y-auto divide-y divide-black/5">
            {notifications.length === 0 ? (
              <div className="py-12 text-center text-sm text-black/30">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                No notifications yet
              </div>
            ) : (
              notifications.map((n) => {
                const Icon = TYPE_ICON[n.type] || Bell;
                const color = TYPE_COLOR[n.type] || "text-black/50 bg-black/5";
                return (
                  <button
                    key={n.id}
                    onClick={() => markRead(n)}
                    className={`w-full text-left px-4 py-3 hover:bg-black/[0.02] transition-colors flex items-start gap-3 ${!n.is_read ? "bg-blue-50/30" : ""}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs leading-snug ${!n.is_read ? "font-semibold text-black" : "text-black/70"}`}>
                        {n.title}
                      </p>
                      {n.message && <p className="text-[11px] text-black/40 mt-0.5 line-clamp-2">{n.message}</p>}
                      <p className="text-[10px] text-black/30 mt-1">{moment(n.created_date).fromNow()}</p>
                    </div>
                    {!n.is_read && <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}