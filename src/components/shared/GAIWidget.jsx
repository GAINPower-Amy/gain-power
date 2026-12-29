import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bot, MessageCircle, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import GAIDots from "./gai/GAIDots";
import GAIMessageList from "./gai/GAIMessageList";
import GAIChips from "./gai/GAIChips";
import GAIComposer from "./gai/GAIComposer";
import GAIReport from "./gai/GAIReport";
import { pastedImage } from "@/lib/screenshot";
import { GAI_AGENT, GAI_TZ, GAI_CHIP_SETS, gaiGreeting } from "./gai/gaiConfig";
import "./gai/gai.css";

export default function GAIWidget() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [screenshot, setScreenshot] = useState(null);
  // Sent reports, shown in the chat after the message they followed.
  const [reports, setReports] = useState([]);
  const windowRef = useRef(null);
  const logRef = useRef(null);
  const unsubscribeRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    return () => {
      if (typeof unsubscribeRef.current === "function") unsubscribeRef.current();
    };
  }, []);

  const greeting = gaiGreeting(user?.full_name ? user.full_name.split(" ")[0] : "");

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, busy, open, reporting, reports]);

  const startConversation = async () => {
    const now = new Date();
    const conv = await base44.agents.createConversation({
      agent_name: GAI_AGENT,
      metadata: {
        name: "G'AI chat",
        page_path: window.location.pathname,
        member_name: user?.full_name || "",
        today: now.toLocaleDateString("en-CA", { timeZone: GAI_TZ }),
        local_time: now.toLocaleTimeString("en-US", {
          timeZone: GAI_TZ,
          hour: "numeric",
          minute: "2-digit",
        }),
        timezone: GAI_TZ,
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

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || busy || !conversation) return;
    setInput("");
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", content }]);
    await base44.agents.addMessage(conversation, { role: "user", content });
  };

  const closeReport = () => {
    setReporting(false);
    setScreenshot(null);
  };

  // A picture pasted anywhere in the chat starts a bug report about the current page.
  const handlePaste = (event) => {
    const image = user && pastedImage(event.clipboardData);
    if (!image) return;
    event.preventDefault();
    // The feedback page has its own paste listener; one paste should fill one form.
    event.stopPropagation();
    setScreenshot(image);
    setReporting(true);
  };

  const handleReportSent = ({ text, hasScreenshot, page }) => {
    setReports((prev) => [...prev, {
      after: messages.length,
      items: [
        { role: "user", content: hasScreenshot ? `${text} (screenshot attached)` : text },
        { role: "assistant", content: `Thank you. Your bug report about \`${page}\` is with the GAIN Power team.` },
      ],
    }]);
    closeReport();
  };

  const reportsAt = (index) => reports.filter((r) => r.after === index).flatMap((r) => r.items);
  const shownMessages = [...reportsAt(0), ...messages.flatMap((message, i) => [message, ...reportsAt(i + 1)])];

  const lastMessage = messages[messages.length - 1];
  const botTurn = !busy && (!lastMessage || lastMessage.role === "assistant");
  const chipSet =
    GAI_CHIP_SETS[messages.filter((message) => message.role === "assistant").length % GAI_CHIP_SETS.length];

  return (
    <>
      <div
        ref={windowRef}
        onPaste={handlePaste}
        role="dialog"
        aria-label="G'AI, the GAIN Power AI assistant"
        className={`gai-window fixed bottom-40 right-4 z-[60] flex w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-black/10 shadow-2xl lg:bottom-24 lg:right-6 ${
          open ? "gai-open" : ""
        }`}
        style={{ height: "min(540px, calc(100vh - 11rem))" }}
      >
        <GAIDots hostRef={windowRef} />

        <header className="relative z-10 m-1.5 flex items-center gap-3 rounded-xl bg-black px-3 py-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#12ccf7] text-black">
            <Bot className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-lg uppercase leading-none tracking-wide text-white">G'AI</h3>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-[#bffa30]" />
              GAIN-AI · Online
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close G'AI"
            className="rounded-full p-2 text-white transition-colors hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <GAIMessageList greeting={greeting} messages={shownMessages} busy={busy} logRef={logRef} />

        {reporting ? (
          <GAIReport file={screenshot} onFile={setScreenshot} onCancel={closeReport} onSent={handleReportSent} />
        ) : (
        <>
        <GAIChips
          chips={chipSet}
          folded={!botTurn}
          onNavigate={(to) => {
            setOpen(false);
            navigate(to);
          }}
          onSend={send}
          onReport={() => setReporting(true)}
        />

        <GAIComposer
          value={input}
          onChange={setInput}
          onSend={() => send()}
          busy={busy}
          signedIn={Boolean(user)}
          onSignIn={() => base44.auth.redirectToLogin()}
          onReport={() => {
            if (user) {
              setReporting(true);
              return;
            }
            setOpen(false);
            navigate("/SubmitFeedback", { state: { from: window.location.pathname, type: "bug" } });
          }}
        />
        </>
        )}
      </div>

      <button
        type="button"
        onClick={() => (open ? setOpen(false) : handleOpen())}
        aria-label={open ? "Close G'AI" : "Open G'AI, the GAIN Power AI assistant"}
        aria-expanded={open}
        className={`gai-launcher fixed bottom-20 right-4 z-[60] grid h-14 w-14 place-items-center rounded-full bg-black text-white shadow-xl transition-transform hover:-translate-y-0.5 hover:bg-black/85 lg:bottom-6 lg:right-6 ${
          open ? "gai-open" : ""
        }`}
      >
        <MessageCircle className="gai-icon-chat h-6 w-6" />
        <X className="gai-icon-close h-6 w-6" />
      </button>
    </>
  );
}