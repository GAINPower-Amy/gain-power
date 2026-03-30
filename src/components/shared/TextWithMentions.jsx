import React from 'react';
import MentionTag from './MentionTag';

export default function TextWithMentions({ text, className }) {
  if (!text) return null;
  
  const words = text.split(/(\s+)/);
  
  return (
    <span className={className}>
      {words.map((word, i) => {
        if (word.startsWith('@') && word.length > 1 && !word.slice(1).includes('@')) {
          const mention = word.slice(1).replace(/[.,!?:;]+$/, '');
          const punctuation = word.slice(1 + mention.length);
          return (
            <React.Fragment key={i}>
              <MentionTag mention={mention} />{punctuation}
            </React.Fragment>
          );
        }
        return <span key={i}>{word}</span>;
      })}
    </span>
  );
}