import type { CSSProperties } from "react";

const STRIP = "01234567890123456789".split("");

// A number that rolls into place like a meter as it scrolls in: each digit spins once round, then stops on its own
// value. Letters and spaces stay still. The plain text is kept for screen readers; the rolling copy is hidden from them.
export function Roll({ text }: { text: string }) {
  let place = 0;
  return <>
    <span className="sr-only">{text}</span>
    <span className="roll" aria-hidden="true">
      {text.split("").map((char, index) => /\d/.test(char)
        ? <span key={index} className="roll-digit" style={{ "--n": Number(char), "--p": place++ } as CSSProperties}>
          {/* An invisible copy of the final digit sizes the window, so "12" keeps its normal spacing. */}
          <span className="roll-size">{char}</span>
          <span className="roll-strip">{STRIP.map((cell, at) => <span key={at}>{cell}</span>)}</span>
        </span>
        : <span key={index}>{char}</span>)}
    </span>
  </>;
}
