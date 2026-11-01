import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { X, Send, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  useEffect(() => {
    if (open && !conversation && user) {
      initConversation();
    }
  }, [open, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const initConversation = async () => {
    const conv = await base44.agents.createConversation({
      agent_name: "profile_helper",
      metadata: { name: "GAIN Power Assistant" },
    });
    setConversation(conv);
    setMessages([
      {
        role: "assistant",
        content: `Hi${user?.full_name ? ` ${user.full_name.split(" ")[0]}` : ""}! 👋 I'm the GAIN Power Assistant.\n\nI can help you:\n- **Build your member profile** with compelling copy\n- **Set up your organization listing**\n- **Navigate the platform** — jobs, RFPs, events, directory\n- **Answer any questions** about how GAIN Power works\n\nWhat can I help you with today?`,
      },
    ]);

    // Subscribe for real-time updates
    base44.agents.subscribeToConversation(conv.id, (data) => {
      setMessages(data.messages.length > 0 ? data.messages : messages);
      setLoading(false);
    });
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading || !conversation) return;
    setInput("");
    setLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    await base44.agents.addMessage(conversation, { role: "user", content: text });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className={`fixed top-[152px] right-6 z-50 flex items-center gap-2 bg-black text-white px-4 py-3 rounded-full shadow-2xl hover:bg-black/80 transition-all duration-300 ${open ? "opacity-0 pointer-events-none scale-90" : "opacity-100 scale-100"}`}
      >
        <Sparkles className="w-4 h-4 text-[#12ccf7]" />
        <span className="text-sm font-medium">GAIN Power Assistant</span>
      </button>

      {/* Chat panel */}
      <div className={`fixed top-[152px] right-6 z-50 flex flex-col bg-white rounded-2xl shadow-2xl border border-black/10 transition-all duration-300 ${open ? "opacity-100 scale-100" : "opacity-0 scale-90 pointer-events-none"}`}
        style={{ width: 360, maxHeight: 'calc(100vh - 168px)', height: 520 }}>
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-black/8 bg-black rounded-t-2xl">
          <div className="w-7 h-7 rounded-full bg-[#12ccf7]/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-[#12ccf7]" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">GAIN Power Assistant</p>
            <p className="text-[10px] text-white/40">Powered by AI</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            title="Close assistant"
            aria-label="Close assistant"
            className="p-2 hover:bg-white/15 rounded-full transition-colors group"
          >
            <X className="w-5 h-5 text-white group-hover:text-white" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              {msg.role === "assistant" && (
                <div className="w-6 h-6 rounded-full bg-black flex items-center justify-center mr-2 mt-0.5 shrink-0">
                  <Sparkles className="w-3 h-3 text-[#12ccf7]" />
                </div>
              )}
              <div className={`max-w-[80%] px-3 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#144fd9] text-white rounded-br-sm"
                  : "bg-black/[0.05] text-black rounded-bl-sm"
              }`}>
                {msg.role === "assistant" ? (
                  <ReactMarkdown
                    className="prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-1 [&_ul]:my-1 [&_li]:my-0.5 [&_strong]:font-semibold"
                    components={{
                      a: ({ children, ...props }) => (
                        <a {...props} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] underline">{children}</a>
                      )
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  <p>{msg.content}</p>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="w-6 h-6 rounded-full bg-black flex items-center justify-center mr-2 shrink-0">
                <Sparkles className="w-3 h-3 text-[#12ccf7]" />
              </div>
              <div className="bg-black/[0.05] px-4 py-3 rounded-2xl rounded-bl-sm">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-black/8 p-3 flex gap-2 items-end">
          {!user ? (
            <p className="text-xs text-black/40 text-center w-full py-1">
              <button onClick={() => base44.auth.redirectToLogin()} className="text-[#144fd9] underline">Sign in</button> to chat with the assistant
            </p>
          ) : (
            <>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything…"
                rows={1}
                className="flex-1 resize-none text-sm border border-black/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-black/30 max-h-24"
                style={{ minHeight: 40 }}
              />
              <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="w-10 h-10 bg-[#144fd9] hover:bg-[#144fd9]/90 disabled:opacity-40 text-white rounded-xl flex items-center justify-center shrink-0 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}