import { createElement } from 'react';

/*
  Tiny, safe formatter for blog content (no raw HTML is ever injected).
    # Heading        ## Sub heading        ### Small heading
    - bullet         1. numbered           > quote          ---  (divider)
    **bold**   *italic*   [link text](https://example.com)
  Every other line becomes its own paragraph.
*/
const INLINE = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\((?:https?:\/\/|mailto:|tel:)[^)\s]+\))/g;

function inline(text, key) {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    const k = `${key}-${i}`;
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={k}>{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={k}>{part.slice(1, -1)}</em>;
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (m) return <a key={k} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>;
    return part;
  });
}

export function parseBlocks(text) {
  const blocks = [];
  let list = null;
  const flush = () => { if (list) { blocks.push(list); list = null; } };
  for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    let m;
    if (!line) { flush(); continue; }
    if (/^-{3,}$/.test(line)) { flush(); blocks.push({ t: 'hr' }); }
    else if ((m = line.match(/^(#{1,3})\s+(.+)$/))) { flush(); blocks.push({ t: 'h', l: m[1].length, x: m[2] }); }
    else if ((m = line.match(/^[-*]\s+(.+)$/))) { if (!list || list.t !== 'ul') { flush(); list = { t: 'ul', items: [] }; } list.items.push(m[1]); }
    else if ((m = line.match(/^\d+[.)]\s+(.+)$/))) { if (!list || list.t !== 'ol') { flush(); list = { t: 'ol', items: [] }; } list.items.push(m[1]); }
    else if ((m = line.match(/^>\s?(.+)$/))) { flush(); blocks.push({ t: 'q', x: m[1] }); }
    else { flush(); blocks.push({ t: 'p', x: line }); }
  }
  flush();
  return blocks;
}

export const plainText = text => parseBlocks(text).map(b => b.x || (b.items || []).join(' ')).join(' ');
export const readingTime = text => Math.max(1, Math.round(plainText(text).split(/\s+/).filter(Boolean).length / 200));
/** headings that go in the table of contents, with the element id used in the body */
export const outline = text => parseBlocks(text).map((b, i) => ({ ...b, id: `s-${i}` })).filter(b => b.t === 'h' && b.l <= 2);

export default function RichText({ text, className = 'prose' }) {
  const blocks = parseBlocks(text);
  return (
    <div className={className}>
      {blocks.map((b, i) => {
        if (b.t === 'h') return createElement(`h${b.l + 1}`, { key: i, id: `s-${i}` }, inline(b.x, i));
        if (b.t === 'ul' || b.t === 'ol') return createElement(b.t, { key: i }, b.items.map((it, j) => <li key={j}>{inline(it, `${i}-${j}`)}</li>));
        if (b.t === 'q') return <blockquote key={i}>{inline(b.x, i)}</blockquote>;
        if (b.t === 'hr') return <hr key={i} />;
        return <p key={i}>{inline(b.x, i)}</p>;
      })}
    </div>
  );
}
