import React from "react";
import ReactMarkdown from "react-markdown";

const markdownComponents = {
  a: ({ children, ...props }) => (
    <a {...props} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] underline underline-offset-2">
      {children}
    </a>
  ),
};

const isFailed = (toolCall) =>
  ["failed", "error"].includes(toolCall.status) ||
  (typeof toolCall.results === "string" && /error|failed/i.test(toolCall.results));

function ToolChip({ toolCall }) {
  const projection = toolCall.display_projection || {};
  const running = ["pending", "running", "in_progress"].includes(toolCall.status);
  const label = running
    ? projection.active_label || "Working on it…"
    : isFailed(toolCall)
      ? projection.error_label || "That didn't go through"
      : projection.label || "Done";
  return (
    <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-wide text-black/45">{label}</p>
  );
}

function BotBubble({ content, toolCalls }) {
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-black/[0.05] px-3.5 py-2.5 text-sm leading-relaxed text-black">
        <ReactMarkdown
          className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_li]:my-0.5 [&_strong]:font-semibold"
          components={markdownComponents}
        >
          {content}
        </ReactMarkdown>
        {toolCalls?.map((toolCall, index) => <ToolChip key={index} toolCall={toolCall} />)}
      </div>
    </div>
  );
}

export default function GAIMessageList({ greeting, messages, busy, logRef }) {
  return (
    <div
      ref={logRef}
      role="log"
      aria-live="polite"
      className="gai-log relative z-10 flex-1 space-y-2 overflow-y-auto px-3 pb-8 pt-5"
    >
      <p className="mx-auto mb-1 w-fit rounded-full bg-black/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-black/50">
        Today
      </p>
      <BotBubble content={greeting} />

      {messages.map((message, index) =>
        message.role === "user" ? (
          <div key={index} className="gai-pop flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-black px-3.5 py-2.5 text-sm leading-relaxed text-white">
              <p>{message.content}</p>
            </div>
          </div>
        ) : (
          <div key={index} className="gai-pop">
            <BotBubble content={message.content} toolCalls={message.tool_calls} />
          </div>
        )
      )}

      {busy && (
        <div className="flex justify-start">
          <div className="gai-wave flex gap-1.5 rounded-2xl rounded-bl-sm bg-black/[0.05] px-4 py-3.5">
            <span className="h-1.5 w-1.5 rounded-full bg-black/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-black/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-black/40" />
          </div>
        </div>
      )}
    </div>
  );
}