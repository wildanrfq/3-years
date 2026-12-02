export function BlinkingCaret() {
  return (
    <span
      aria-hidden="true"
      className="ml-0.5 inline-block h-[1em] w-0.5 translate-y-0.5 animate-pulse bg-sage-600"
    />
  );
}
