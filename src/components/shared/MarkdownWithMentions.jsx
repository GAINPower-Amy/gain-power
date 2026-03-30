import React from 'react';
import ReactMarkdown from 'react-markdown';
import MentionTag from './MentionTag';

const processMentions = (text) => {
  if (!text) return text;
  // Replace @word with a markdown link to a search/directory page for that word
  // Avoid replacing inside emails
  return text.replace(/(^|\s)@([a-zA-Z0-9_-]+)/g, '$1[@$2](/mention/$2)');
};

export default function MarkdownWithMentions({ text, className = "prose prose-sm max-w-none" }) {
  if (!text) return null;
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