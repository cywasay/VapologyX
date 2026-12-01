import Link from "next/link";
import { Fragment, type ReactNode } from "react";

// Plain text where [words](/page) becomes a link to a page of this site. Only links starting with one "/" are made,
// so text typed in admin can never point somewhere else or run code.
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const pattern = /\[([^\]\n]{1,80})\]\((\/(?![/\\])[\w\-/#?=&.]*)\)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const at = match.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    parts.push(<Link key={at} href={match[2]}>{match[1]}</Link>);
    last = at + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts.map((part, index) => <Fragment key={index}>{part}</Fragment>)}</>;
}
