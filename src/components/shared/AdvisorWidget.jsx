import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { LifeBuoy, Send, X } from "lucide-react";
import ReactMarkdown from "react-markdown";

const AGENT_NAME = "gainpower_advisor";

const GREETING =
  "Hi! I'm the **GAINPower Advisor**. Tell me what broke, which page it was on, or what you'd like to see improved — I'll pass it straight to the GAIN Power team.";

const STARTERS = ["A page is broken", "I found a bug", "I have a suggestion"];

const isFailed = (toolCall) =>
  ["failed", "error"].includes(toolCall.status) ||
  (typeof toolCall.results === "string" && /error|failed/i.test(toolCall.results));

function ToolChip({ toolCall }) {
  const projection = toolCall.display_projection || {};
  const label = isFailed(toolCall)
    ? projection.error_label || "Report failed"
    : projection.label || "Report filed";
  const active = ["pending", "running", "in_progress"].includes(toolCall.status);

  return (
    <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wide text-black/45">
      {active ? projection.active_label || "Sending…" : label}
    </p>
  );
}

export default function AdvisorWidget() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  const unsubscribeRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    return () => {
      if (typeof unsubscribeRef.current === "function") unsubscribeRef.current();
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const startConversation = async () => {
    const conv = await base44.agents.createConversation({
      agent_name: AGENT_NAME,
      metadata: {
        name: "GAINPower Advisor",
        page_path: window.location.pathname,
      },
    });
    setConversation(conv);
    const unsubscribe = base44.agents.subscribeToConversation(conv.id, (data) => {
      setMessages(data.messages || []);
      setBusy(false);
    });
    if (typeof unsubscribe === "function") unsubscribeRef.current = unsubscribe;
  };

  const handleOpen = async () => {
    setOpen(true);
    if (!conversation && user) await startConversation();
  };

  const handleSend = async (text) => {
    const content = (text ?? input).trim();
    if (!content || busy || !conversation) return;
    setInput("");
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", content }]);
    await base44.agents.addMessage(conversation, { role: "user", content });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className={`fixed top-[204px] right-6 z-50 flex items-center gap-2 bg-[#bffa30] text-black px-4 py-3 rounded-full shadow-xl hover:brightness-95 transition-all duration-300 ${
          open ? "opacity-0 pointer-events-none scale-90" : "opacity-100 scale-100"
        }`}
      >
        <LifeBuoy className="w-4 h-4" />
        <span className="text-sm font-semibold">GAINPower Advisor</span>
      </button>

      <div
        className={`fixed top-[204px] right-6 z-50 flex flex-col bg-white rounded-2xl shadow-2xl border border-black/10 transition-all duration-300 ${
          open ? "opacity-100 scale-100" : "opacity-0 scale-90 pointer-events-none"
        }`}
        style={{ width: 368, maxHeight: "calc(100vh - 224px)", height: 540 }}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-black/10 bg-black rounded-t-2xl">
          <div className="w-7 h-7 rounded-full bg-[#bffa30] flex items-center justify-center">
            <LifeBuoy className="w-4 h-4 text-black" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">GAINPower Advisor</p>
            <p className="text-[10px] text-white/50">Bugs, broken pages, and ideas</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            title="Close advisor"
            aria-label="Close advisor"
            className="p-2 hover:bg-white/15 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex justify-start">
            <div className="max-w-[85%] px-3 py-2.5 rounded-2xl rounded-bl-sm bg-black/[0.05] text-sm leading-relaxed text-black">
              <ReactMarkdown
                className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-1"
                components={{
                  a: ({ children, ...props }) => (
                    <a {...props} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] underline">
                      {children}
                    </a>
                  ),
                }}
              >
                {GREETING}
              </ReactMarkdown>
            </div>
          </div>

          {messages.length === 0 && user && (
            <div className="flex flex-wrap gap-1.5 pl-1">
              {STARTERS.map((starter) => (
                <button
                  key={starter}
                  onClick={() => handleSend(starter)}
                  className="text-xs font-medium px-2.5 py-1.5 rounded-full border border-black/15 hover:bg-black hover:text-white transition-colors"
                >
                  {starter}
                </button>
              ))}
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] px-3 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[#144fd9] text-white rounded-br-sm"
                    : "bg-black/[0.05] text-black rounded-bl-sm"
                }`}
              >
                {msg.role === "assistant" ? (
                  <ReactMarkdown
                    className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-1 [&_ul]:my-1 [&_li]:my-0.5 [&_strong]:font-semibold"
                    components={{
                      a: ({ children, ...props }) => (
                        <a {...props} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] underline">
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  <p>{msg.content}</p>
                )}
                {msg.tool_calls?.map((toolCall, idx) => (
                  <ToolChip key={idx} toolCall={toolCall} />
                ))}
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex justify-start">
              <div className="bg-black/[0.05] px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1">
                <span className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-black/30 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-black/10 p-3 flex gap-2 items-end">
          {!user ? (
            <p className="text-xs text-black/50 text-center w-full py-1">
              <button onClick={() => base44.auth.redirectToLogin()} className="text-[#144fd9] underline">
                Sign in
              </button>{" "}
              to report a bug or send a suggestion
            </p>
          ) : (
            <>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="What happened?"
                rows={1}
                className="flex-1 resize-none text-sm border border-black/15 rounded-xl px-3 py-2.5 focus:outline-none focus:border-black/40 max-h-24"
                style={{ minHeight: 40 }}
              />
              <button
                onClick={() => handleSend()}
                disabled={busy || !input.trim()}
                className="w-10 h-10 bg-black hover:bg-black/80 disabled:opacity-40 text-white rounded-xl flex items-center justify-center shrink-0 transition-colors"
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