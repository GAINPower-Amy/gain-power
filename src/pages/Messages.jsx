import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MessageSquare, Plus, Search, Send, Archive, ArchiveRestore, X, ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ConversationList from "../components/messages/ConversationList";
import MessageThread from "../components/messages/MessageThread";

export default function Messages() {
  const [user, setUser] = useState(null);
  const [selectedConvo, setSelectedConvo] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewModal, setShowNewModal] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [showThread, setShowThread] = useState(false); // mobile: show thread
  const queryClient = useQueryClient();
  const inputRef = useRef(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());

      const params = new URLSearchParams(window.location.search);
      const toEmail = params.get("to");
      if (toEmail) {
        setNewEmail(decodeURIComponent(toEmail));
        setShowNewModal(true);
      }
    })();
  }, []);

  // Load all conversations user participates in
  const { data: allConversations = [] } = useQuery({
    queryKey: ["conversations", user?.email],
    queryFn: () => base44.entities.Conversation.filter({}),
    enabled: !!user,
    refetchInterval: 15000,
  });

  const myConversations = allConversations.filter(
    (c) => c.participant_emails?.includes(user?.email)
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const convoId = params.get("conversation_id");
    if (convoId && myConversations.length > 0 && !selectedConvo) {
      const convo = myConversations.find(c => c.id === convoId);
      if (convo) selectConvo(convo);
    }
  }, [myConversations.length]);

  const filteredConvos = myConversations.filter((c) => {
    const isArchived = c.archived_by?.includes(user?.email);
    if (showArchived !== isArchived) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.subject?.toLowerCase().includes(q) ||
      c.participant_emails?.some((e) => e.toLowerCase().includes(q)) ||
      c.last_message?.toLowerCase().includes(q)
    );
  }).sort((a, b) => new Date(b.last_message_at || b.created_date) - new Date(a.last_message_at || a.created_date));

  // Load messages for selected conversation
  const { data: messages = [] } = useQuery({
    queryKey: ["messages", selectedConvo?.id],
    queryFn: () => base44.entities.Message.filter({ conversation_id: selectedConvo.id }, "created_date", 200),
    enabled: !!selectedConvo,
    refetchInterval: 5000,
  });

  // Real-time subscription
  useEffect(() => {
    if (!selectedConvo) return;
    const unsub = base44.entities.Message.subscribe((event) => {
      if (event.data?.conversation_id === selectedConvo.id) {
        queryClient.invalidateQueries({ queryKey: ["messages", selectedConvo.id] });
        queryClient.invalidateQueries({ queryKey: ["conversations", user?.email] });
      }
    });
    return () => unsub();
  }, [selectedConvo?.id]);

  // Mark messages as read when viewing
  useEffect(() => {
    if (!user || !messages.length || !selectedConvo) return;
    const unread = messages.filter(
      (m) => m.sender_email !== user.email && !m.read_by?.includes(user.email)
    );
    unread.forEach((m) => {
      base44.entities.Message.update(m.id, {
        read_by: [...(m.read_by || []), user.email],
      });
    });
  }, [messages, user, selectedConvo]);

  // Build unread counts map
  const unreadMap = {};
  myConversations.forEach((c) => {
    // approximated from last_sender; full unread loaded in thread
    unreadMap[c.id] = 0;
  });

  const sendMessage = async () => {
    if (!messageText.trim() || !selectedConvo || sending) return;
    setSending(true);
    const content = messageText.trim();
    setMessageText("");

    await base44.entities.Message.create({
      conversation_id: selectedConvo.id,
      sender_email: user.email,
      sender_name: user.full_name,
      content,
      read_by: [user.email],
      participant_emails: selectedConvo.participant_emails || [],
    });

    await base44.entities.Conversation.update(selectedConvo.id, {
      last_message: content.slice(0, 80),
      last_message_at: new Date().toISOString(),
      last_sender_email: user.email,
    });

    queryClient.invalidateQueries({ queryKey: ["messages", selectedConvo.id] });
    queryClient.invalidateQueries({ queryKey: ["conversations", user?.email] });
    setSending(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const startNewConversation = async () => {
    if (!newEmail.trim()) return;
    const existing = myConversations.find(
      (c) => c.participant_emails?.includes(newEmail.trim()) && c.participant_emails?.length === 2
    );
    if (existing) {
      selectConvo(existing);
      setShowNewModal(false);
      setNewEmail(""); setNewSubject("");
      return;
    }
    const convo = await base44.entities.Conversation.create({
      participant_emails: [user.email, newEmail.trim()],
      subject: newSubject.trim() || "",
      archived_by: [],
    });
    queryClient.invalidateQueries({ queryKey: ["conversations", user?.email] });
    selectConvo(convo);
    setShowNewModal(false);
    setNewEmail(""); setNewSubject("");
  };

  const toggleArchive = async (convo) => {
    const archived = convo.archived_by || [];
    const isArchived = archived.includes(user.email);
    const newArchived = isArchived
      ? archived.filter((e) => e !== user.email)
      : [...archived, user.email];
    await base44.entities.Conversation.update(convo.id, { archived_by: newArchived });
    queryClient.invalidateQueries({ queryKey: ["conversations", user?.email] });
    if (selectedConvo?.id === convo.id) setSelectedConvo(null);
  };

  const selectConvo = (convo) => {
    setSelectedConvo(convo);
    setShowThread(true);
  };

  const otherParticipants = selectedConvo?.participant_emails?.filter((e) => e !== user?.email) || [];
  const threadTitle = selectedConvo?.subject || otherParticipants.join(", ") || "Conversation";

  if (!user) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-4 border-black/10 border-t-black rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="w-6 h-6" /> Messages
          </h1>
          <p className="text-sm text-black/40 mt-0.5">Secure direct messaging with members and organizations</p>
        </div>
        <Button onClick={() => setShowNewModal(true)} className="rounded-full gap-2">
          <Plus className="w-4 h-4" /> New Message
        </Button>
      </div>

      {/* Main panel */}
      <div className="border border-black/10 rounded-2xl overflow-hidden flex h-[calc(100vh-280px)] min-h-[500px] bg-white">
        {/* Sidebar */}
        <div className={`flex flex-col w-full md:w-80 lg:w-96 border-r border-black/8 shrink-0 ${showThread ? "hidden md:flex" : "flex"}`}>
          {/* Sidebar header */}
          <div className="px-4 py-3 border-b border-black/8 space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/25" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations…"
                className="w-full pl-9 pr-3 py-2 text-sm bg-black/[0.04] rounded-lg border-0 focus:outline-none focus:ring-1 focus:ring-black/20"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowArchived(false)}
                className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors ${!showArchived ? "bg-black text-white" : "text-black/40 hover:text-black"}`}
              >
                Inbox
              </button>
              <button
                onClick={() => setShowArchived(true)}
                className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1 ${showArchived ? "bg-black text-white" : "text-black/40 hover:text-black"}`}
              >
                <Archive className="w-3 h-3" /> Archived
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <ConversationList
              conversations={filteredConvos}
              selectedId={selectedConvo?.id}
              onSelect={selectConvo}
              currentUserEmail={user.email}
              unreadMap={unreadMap}
              showArchived={showArchived}
              onToggleArchive={toggleArchive}
            />
          </div>
        </div>

        {/* Thread panel */}
        <div className={`flex-1 flex flex-col min-w-0 ${!showThread ? "hidden md:flex" : "flex"}`}>
          {selectedConvo ? (
            <>
              {/* Thread header */}
              <div className="px-5 py-3.5 border-b border-black/8 flex items-center gap-3">
                <button
                  onClick={() => setShowThread(false)}
                  className="md:hidden p-1.5 rounded-lg hover:bg-black/5"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#144fd9] to-[#12ccf7] flex items-center justify-center text-white text-sm font-bold shrink-0">
                  {(otherParticipants[0]?.[0] || "?").toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{threadTitle}</p>
                  <p className="text-[10px] text-black/30 truncate">{otherParticipants.join(", ")}</p>
                </div>
                <button
                  onClick={() => toggleArchive(selectedConvo)}
                  className="p-2 rounded-lg hover:bg-black/5 text-black/30 hover:text-black/60 transition-colors"
                  title={selectedConvo.archived_by?.includes(user.email) ? "Unarchive" : "Archive"}
                >
                  {selectedConvo.archived_by?.includes(user.email)
                    ? <ArchiveRestore className="w-4 h-4" />
                    : <Archive className="w-4 h-4" />}
                </button>
              </div>

              {/* Messages */}
              <MessageThread
                messages={messages}
                currentUserEmail={user.email}
                participants={selectedConvo.participant_emails || []}
              />

              {/* Compose */}
              <div className="px-4 py-3 border-t border-black/8">
                <div className="flex items-end gap-3">
                  <textarea
                    ref={inputRef}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message… (Enter to send)"
                    rows={1}
                    className="flex-1 resize-none px-4 py-2.5 text-sm bg-black/[0.04] rounded-2xl border-0 focus:outline-none focus:ring-1 focus:ring-black/20 leading-relaxed max-h-32 overflow-y-auto"
                    style={{ minHeight: 42 }}
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!messageText.trim() || sending}
                    size="icon"
                    className="rounded-full w-10 h-10 shrink-0 bg-black hover:bg-black/80"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-[10px] text-black/25 mt-1.5 ml-1">
                  ✓ = sent · ✓✓ blue = read by recipient
                </p>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-black/25 gap-3">
              <MessageSquare className="w-12 h-12" />
              <p className="text-sm">Select a conversation or start a new one</p>
              <Button variant="outline" onClick={() => setShowNewModal(true)} className="rounded-full mt-2 gap-2">
                <Plus className="w-4 h-4" /> New Message
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* New Conversation Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg">New Conversation</h2>
              <button onClick={() => setShowNewModal(false)} className="p-1.5 rounded-lg hover:bg-black/5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-black/50 uppercase tracking-wide mb-1.5 block">
                  Recipient Email *
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="w-full px-4 py-2.5 border border-black/15 rounded-xl text-sm focus:outline-none focus:border-black/40"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-black/50 uppercase tracking-wide mb-1.5 block">
                  Subject (optional)
                </label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g. Collaboration on field program"
                  className="w-full px-4 py-2.5 border border-black/15 rounded-xl text-sm focus:outline-none focus:border-black/40"
                  onKeyDown={(e) => e.key === "Enter" && startNewConversation()}
                />
              </div>
              <Button
                onClick={startNewConversation}
                disabled={!newEmail.trim()}
                className="w-full rounded-xl gap-2"
              >
                <MessageSquare className="w-4 h-4" /> Start Conversation
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}