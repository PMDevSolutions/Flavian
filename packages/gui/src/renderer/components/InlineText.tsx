/** Copy from the manifest: `code` and **strong** spans are rendered, the rest is plain text. */
export function InlineText({ text }: { text: string }) {
  // The capture group makes split() return the spans at the odd positions.
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part;
        return part.startsWith('`') ? (
          <code key={i}>{part.slice(1, -1)}</code>
        ) : (
          <strong key={i}>{part.slice(2, -2)}</strong>
        );
      })}
    </>
  );
}
