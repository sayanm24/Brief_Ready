import type { QuoteMatch } from '../types';

const CURLY_SINGLE = /[\u2018\u2019\u201B\u2032]/;
const CURLY_DOUBLE = /[\u201C\u201D\u201F\u2033]/;

interface Normalised {
  text: string;
  // starts[i] is the index in the original string of normalised char i.
  starts: number[];
}

function normaliseWithMap(source: string): Normalised {
  let text = '';
  const starts: number[] = [];
  let prevSpace = false;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source.charAt(i);
    if (/\s/.test(ch)) {
      if (!prevSpace) {
        text += ' ';
        starts.push(i);
      }
      prevSpace = true;
      continue;
    }
    prevSpace = false;
    let out = ch;
    if (CURLY_SINGLE.test(ch)) out = "'";
    else if (CURLY_DOUBLE.test(ch)) out = '"';
    for (const lower of out.toLowerCase()) {
      text += lower;
      starts.push(i);
    }
  }
  return { text, starts };
}

// Only case, whitespace runs and curly/straight quotes are forgiven; offsets point into the original.
export function findQuote(original: string, quote: string): QuoteMatch | null {
  const needle = normaliseWithMap(quote).text.trim();
  if (needle.length === 0) return null;
  const hay = normaliseWithMap(original);
  const at = hay.text.indexOf(needle);
  if (at < 0) return null;
  const start = hay.starts[at] ?? 0;
  const lastStart = hay.starts[at + needle.length - 1] ?? start;
  let end = lastStart + 1;
  // A multi-code-unit character (surrogate pair) must be included whole.
  const code = original.charCodeAt(lastStart);
  if (code >= 0xd800 && code <= 0xdbff) end += 1;
  return { text: original.slice(start, end), start, end };
}
