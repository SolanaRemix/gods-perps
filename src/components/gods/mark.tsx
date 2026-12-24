export function Mark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="7" className="fill-panel-2" />
      <path
        className="fill-signal"
        fillRule="evenodd"
        d="M16 4.4 25.8 10.1 25.8 21.9 16 27.6 6.2 21.9 6.2 10.1Z M9.2 20.4 16 10.4 22.8 20.4 18.7 20.4 16 16.2 13.3 20.4Z"
      />
      <path
        d="M8.4 22.2 23.4 9.4"
        className="stroke-ember"
        fill="none"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
}
