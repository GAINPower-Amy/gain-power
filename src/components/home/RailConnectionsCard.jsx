import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Users } from "lucide-react";
import RailPersonRow from "@/components/home/RailPersonRow";

const others = (emails, me) => (emails || []).filter((e) => e && e !== me);

/**
 * Rail card: the three people the member interacted with most recently, then the
 * three most recent connections. A person can appear in both lists.
 */
export default function RailConnectionsCard({ email }) {
  // Conversation reads are already limited to conversations the member is part of.
  const { data: conversations = [] } = useQuery({
    queryKey: ["rail-recent-interactions", email],
    queryFn: async () => {
      const page = await base44.entities.Conversation.filter({}, { sort: "-last_message_at", limit: 3 });
      return page.items || page;
    },
    enabled: !!email,
  });

  const { data: connections = [] } = useQuery({
    queryKey: ["rail-recent-connections", email],
    queryFn: async () => {
      const page = await base44.entities.Connection.filter(
        { status: "accepted", $or: [{ requester_email: email }, { recipient_email: email }] },
        { sort: "-updated_date", limit: 3 }
      );
      return page.items || page;
    },
    enabled: !!email,
  });

  const interacted = conversations
    .map((c) => ({ person: others(c.participant_emails, email)[0], preview: c.last_message || "" }))
    .filter((c) => c.person);

  const newest = connections.map((c) => {
    const mine = c.requester_email === email;
    return {
      person: mine ? c.recipient_email : c.requester_email,
      name: mine ? c.recipient_name : c.requester_name,
      headshot: mine ? c.recipient_headshot : c.requester_headshot,
      title: mine ? c.recipient_title : c.requester_title,
    };
  });

  const wanted = [
    ...new Set([...interacted.map((c) => c.person), ...newest.map((c) => c.person)].filter(Boolean)),
  ];

  const { data: profiles = [] } = useQuery({
    queryKey: ["rail-person-profiles", wanted.join(",")],
    queryFn: async () => {
      const page = await base44.entities.MemberProfile.filter(
        { user_email: { $in: wanted } },
        { limit: wanted.length }
      );
      return page.items || page;
    },
    enabled: wanted.length > 0,
  });

  const byEmail = new Map(profiles.map((p) => [p.user_email, p]));

  if (!email || (interacted.length === 0 && newest.length === 0)) return null;

  return (
    <div className="rounded-xl border border-black/10 bg-white overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-black/10">
        <Users className="w-4 h-4 text-black/50" />
        <h3 className="text-xs font-bold tracking-[0.15em] uppercase text-black/60">Connections</h3>
        <Link to="/MyConnections" className="ml-auto text-[11px] font-semibold text-black/60 hover:text-black hover:underline">
          All
        </Link>
      </div>

      {interacted.length > 0 && (
        <div>
          <p className="px-4 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
            Recently interacted with
          </p>
          <ul>
            {interacted.map(({ person, preview }, i) => (
              <li key={`i-${person}-${i}`}>
                <RailPersonRow profile={byEmail.get(person)} name={person} subtitle={preview} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {newest.length > 0 && (
        <div className={interacted.length > 0 ? "border-t border-black/5" : ""}>
          <p className="px-4 pt-2.5 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-black/30">
            Newest connections
          </p>
          <ul>
            {newest.map((c, i) => (
              <li key={`n-${c.person}-${i}`}>
                <RailPersonRow
                  profile={byEmail.get(c.person)}
                  name={c.name || c.person}
                  headshot={c.headshot}
                  subtitle={c.title}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}