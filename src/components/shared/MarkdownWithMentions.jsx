import React from 'react';
import ReactMarkdown from 'react-markdown';
import MentionTag from './MentionTag';
import { sanitizeHtml } from '@/lib/sanitizeHtml';

// Stored rich text arrives in two formats: HTML (imported profiles, the editor's
// formatting toolbar) or Markdown/plain text. Only a real formatting tag switches a
// field to the HTML path, so plain text and Markdown links render exactly as before.
const HTML_FORMATTING_TAG = /<\/?(?:p|div|span|br|hr|h[1-6]|strong|b|em|i|u|s|sub|sup|small|ul|ol|li|blockquote|pre|code|table|thead|tbody|tr|th|td|a|img)\b[^>]*>/i;

const processMentions = (text) => {
  if (!text) return text;
  // Replace @word with a markdown link to a search/directory page for that word
  // Avoid replacing inside emails
  return text.replace(/(^|\s)@([a-zA-Z0-9_-]+)/g, '$1[@$2](/mention/$2)');
};

export default function MarkdownWithMentions({ text, className = "prose prose-sm max-w-none", allowHtml = false }) {
  if (!text) return null;

  // HTML fields go through the existing DOMPurify sanitizer: scripts, event
  // handlers and javascript: URLs are stripped before anything is rendered.
  if (allowHtml && HTML_FORMATTING_TAG.test(text)) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: sanitizeHtml(text) }} />;
  }

  const processed = processMentions(text);
  
  return (
    <div className={className}>
      <ReactMarkdown
        components={{
          a: ({ node, ...props }) => {
            if (props.href?.startsWith('/mention/')) {
              const mention = props.href.replace('/mention/', '');
              return <MentionTag mention={mention} />;
            }
            return <a {...props} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] hover:underline" />;
          }
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  );
}