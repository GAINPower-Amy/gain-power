import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { UserCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const TABS = ["Connections", "Requests", "Sent"];

export default function MyConnections() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("Connections");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: allConnections = [] } = useQuery({
    queryKey: ["my-connections", user?.email],
    queryFn: async () => {
      const [sent, received] = await Promise.all([
        base44.entities.Connection.filter({ requester_email: user.email }),
        base44.entities.Connection.filter({ recipient_email: user.email }),
      ]);
      return [...sent, ...received];
    },
    enabled: !!user,
  });

  // Recipients accept or decline by setting status; a sender withdraws by deleting the request.
  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => status === "withdrawn"
      ? base44.entities.Connection.delete(id)
      : base44.entities.Connection.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-connections", user?.email] }),
  });

  useEffect(() => {
    if (!user) return;
    const unsubscribe = base44.entities.Connection.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ["my-connections", user.email] });
    });
    return () => unsubscribe();
  }, [user, queryClient]);

  const accepted = allConnections.filter(c => c.status === "accepted");
  const incomingPending = allConnections.filter(c => c.status === "pending" && c.recipient_email === user?.email);
  const outgoingPending = allConnections.filter(c => c.status === "pending" && c.requester_email === user?.email);

  const getOther = (c) => c.requester_email === user?.email
    ? { name: c.recipient_name, headshot: c.recipient_headshot, title: c.recipient_title, email: c.recipient_email }
    : { name: c.requester_name, headshot: c.requester_headshot, title: c.requester_title, email: c.requester_email };

  const displayed = tab === "Connections" ? accepted : tab === "Requests" ? incomingPending : outgoingPending;

  if (!user) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">My Network</h1>
        <p className="text-black/50">Manage your professional connections.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-black/10 mb-8">
        {TABS.map((t) => {
          const count = t === "Connections" ? accepted.length : t === "Requests" ? incomingPending.length : outgoingPending.length;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                tab === t ? "border-black text-black" : "border-transparent text-black/40 hover:text-black"
              }`}
            >
              {t}
              {count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${t === "Requests" ? "bg-black text-white" : "bg-black/10 text-black/60"}`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* List */}
      {displayed.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-black/10 rounded-2xl">
          <Users className="w-10 h-10 text-black/20 mx-auto mb-3" />
          <p className="text-black/40">
            {tab === "Connections" ? "No connections yet. Visit member profiles to connect." :
             tab === "Requests" ? "No pending connection requests." :
             "No outgoing requests."}
          </p>
          {tab === "Connections" && (
            <Link to="/People"><Button className="mt-4 rounded-full" size="sm">Browse Members</Button></Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((c) => {
            const other = getOther(c);
            return (
              <div key={c.id} className="flex items-center gap-4 p-4 border border-black/10 rounded-2xl bg-white hover:border-black/20 transition-colors">
                <Link to={`/member/${other.email}`} className="shrink-0">
                  <div className="w-12 h-12 rounded-full bg-black/5 overflow-hidden flex items-center justify-center">
                    {other.headshot
                      ? <img src={other.headshot} alt={other.name} className="w-full h-full object-cover" />
                      : <span className="text-lg font-bold text-black/20">{other.name?.[0]}</span>}
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/member/${other.email}`} className="font-semibold text-sm hover:underline">
                    {other.name}
                  </Link>
                  {other.title && <p className="text-xs text-black/40 truncate">{other.title}</p>}
                  {c.message && tab === "Requests" && (
                    <p className="text-xs text-black/50 mt-1 italic">"{c.message}"</p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  {tab === "Requests" && (
                    <>
                      <Button size="sm" className="rounded-full"
                        onClick={() => updateStatus.mutate({ id: c.id, status: "accepted" })}>
                        <UserCheck className="w-4 h-4 mr-1" /> Accept
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-full"
                        onClick={() => updateStatus.mutate({ id: c.id, status: "declined" })}>
                        Decline
                      </Button>
                    </>
                  )}
                  {tab === "Sent" && (
                    <Button size="sm" variant="outline" className="rounded-full text-black/40"
                      onClick={() => updateStatus.mutate({ id: c.id, status: "withdrawn" })}>
                      Withdraw
                    </Button>
                  )}
                  {tab === "Connections" && (
                    <Badge variant="outline" className="text-green-600 border-green-200 text-xs">
                      <UserCheck className="w-3 h-3 mr-1" /> Connected
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}