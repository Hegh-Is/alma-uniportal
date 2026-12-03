import { splitHighlightSegments } from '../scripts/searchHighlight';

interface HighlightedTextProps {
  text: string;
  tokens: string[];
  markClassName?: string;
}

export function HighlightedText({
  text,
  tokens,
  markClassName = 'bg-amber-200/85 text-blue-950 px-0.5 rounded-xs font-semibold',
}: HighlightedTextProps) {
  if (!text) return null;
  if (tokens.length === 0) return <>{text}</>;

  const segments = splitHighlightSegments(text, tokens);
  return (
    <>
      {segments.map((seg, idx) =>
        seg.highlighted ? (
          <mark key={idx} className={markClassName}>
            {seg.text}
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}
