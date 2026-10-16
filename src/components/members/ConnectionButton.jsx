import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { UserPlus, UserCheck, Clock, X } from "lucide-react";
import { toast } from "sonner";

export default function ConnectionButton({ currentUser, currentUserProfile, targetProfile, className }) {
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState("");
  const queryClient = useQueryClient();
  const popupRef = useRef(null);

  useEffect(() => {
    if (!showNote) return;
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setShowNote(false);
      }
    };
    // Delay to avoid the button click that opened it from immediately closing it
    const timer = setTimeout(() => document.addEventListener("mousedown", handleClickOutside), 100);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showNote]);

  const { data: connections = [] } = useQuery({
    queryKey: ["connection", currentUser?.email, targetProfile?.user_email],
    queryFn: () => base44.entities.Connection.filter({
      $or: [
        { requester_email: currentUser.email, recipient_email: targetProfile.user_email },
        { requester_email: targetProfile.user_email, recipient_email: currentUser.email },
      ]
    }),
    enabled: !!currentUser && !!targetProfile,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["connection", currentUser?.email, targetProfile?.user_email] });

  useEffect(() => {
    if (!currentUser || !targetProfile) return;
    const unsubscribe = base44.entities.Connection.subscribe(() => {
      invalidate();
    });
    return () => unsubscribe();
  }, [currentUser, targetProfile, queryClient]);

  const sendRequest = useMutation({
    mutationFn: () => base44.entities.Connection.create({
      requester_email: currentUser.email,
      requester_name: currentUserProfile?.full_name || currentUser.full_name,
      requester_headshot: currentUserProfile?.headshot || null,
      requester_title: currentUserProfile?.current_title || null,
      recipient_email: targetProfile.user_email,
      recipient_name: targetProfile.full_name,
      recipient_headshot: targetProfile.headshot || null,
      recipient_title: targetProfile.current_title || null,
      status: "pending",
      message: note.trim() || null,
    }),
    onSuccess: () => { invalidate(); setShowNote(false); setNote(""); toast.success("Connection request sent!"); },
    onError: () => { toast.error("Failed to send connection request. Please try again."); },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Connection.update(id, { status }),
    onSuccess: invalidate,
    onError: () => { toast.error("Failed to update connection. Please try again."); },
  });

  const connection = connections[0];
  const isSender = connection?.requester_email === currentUser?.email;
  const isReceiver = connection?.recipient_email === currentUser?.email;

  // Visitors (not signed in) see the Connect button, but clicking sends them to login.
  if (!currentUser) {
    return (
      <Button size="sm" className={`rounded-full ${className || ""}`} onClick={() => base44.auth.redirectToLogin()}>
        <UserPlus className="w-4 h-4 mr-1.5" /> Connect
      </Button>
    );
  }

  if (!connection) {
    return (
      <div className="relative">
        <Button size="sm" className={`rounded-full ${className || ""}`} onClick={() => setShowNote(!showNote)}>
          <UserPlus className="w-4 h-4 mr-1.5" /> Connect
        </Button>
        {showNote && (
          <div ref={popupRef} className="absolute right-0 top-full mt-2 z-50 bg-white border border-black/10 rounded-2xl shadow-xl p-4 w-72">
            <p className="text-sm font-semibold mb-2">Add a note (optional)</p>
            <textarea
              className="w-full text-sm border border-black/10 rounded-lg p-2 resize-none focus:outline-none focus:ring-1 focus:ring-black"
              rows={3}
              placeholder="Introduce yourself..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex gap-2 mt-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => setShowNote(false)}>
                Cancel
              </Button>
              <Button size="sm" className="flex-1" onClick={() => sendRequest.mutate()} disabled={sendRequest.isPending}>
                {sendRequest.isPending ? "Sending..." : "Connect"}
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (connection.status === "pending" && isSender) {
    return (
      <Button variant="outline" size="sm" className={`rounded-full text-black/50 ${className || ""}`}
        onClick={() => updateStatus.mutate({ id: connection.id, status: "withdrawn" })}>
        <Clock className="w-4 h-4 mr-1.5" /> Pending
      </Button>
    );
  }

  if (connection.status === "pending" && isReceiver) {
    return (
      <div className="flex gap-2">
        <Button size="sm" className={`rounded-full bg-black text-white ${className || ""}`}
          onClick={() => updateStatus.mutate({ id: connection.id, status: "accepted" })}>
          <UserCheck className="w-4 h-4 mr-1.5" /> Accept
        </Button>
        <Button variant="outline" size="sm" className="rounded-full"
          onClick={() => updateStatus.mutate({ id: connection.id, status: "declined" })}>
          <X className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  if (connection.status === "accepted") {
    return (
      <Button variant="outline" size="sm" className={`rounded-full text-green-600 border-green-200 ${className || ""}`}>
        <UserCheck className="w-4 h-4 mr-1.5" /> Connected
      </Button>
    );
  }

  // declined or withdrawn — allow re-request
  return (
    <Button size="sm" className={`rounded-full ${className || ""}`} onClick={() => sendRequest.mutate()}>
      <UserPlus className="w-4 h-4 mr-1.5" /> Connect
    </Button>
  );
}