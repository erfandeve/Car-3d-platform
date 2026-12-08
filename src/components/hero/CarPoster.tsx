/** طرح ساده‌ی خودرو تا زمان بارگذاری صحنه‌ی سه‌بعدی (و برای دستگاه‌های بدون WebGL) */
export function CarPoster({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 460 150" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 112 Q16 92 30 86 L92 74 Q140 40 200 34 L300 34 Q352 38 392 70 L430 78 Q446 84 444 104 L442 112" />
      <path d="M120 72 Q160 44 204 42 L250 42 L250 72Z M262 42 L300 42 Q336 46 362 72 L262 72Z" />
      <circle cx="110" cy="112" r="26" />
      <circle cx="110" cy="112" r="14" />
      <circle cx="356" cy="112" r="26" />
      <circle cx="356" cy="112" r="14" />
      <path d="M136 112 H330 M382 112 H442 M18 112 H84" />
    </svg>
  );
}
