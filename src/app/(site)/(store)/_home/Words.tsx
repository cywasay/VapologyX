import { Fragment, type CSSProperties } from "react";

// A heading's words, each in its own clipped box so it can rise up from behind its own edge as the heading scrolls in
// (see home-motion.css). Screen readers and search engines read the text exactly as written.
export function Words({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return <>{words.map((word, index) => <Fragment key={index}>
    <span className="word" style={{ "--w": index } as CSSProperties}><span>{word}</span></span>
    {index < words.length - 1 ? " " : null}
  </Fragment>)}</>;
}
