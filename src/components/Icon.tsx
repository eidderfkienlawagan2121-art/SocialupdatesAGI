// Simple line icons drawn in code, so no icon package is needed.
const PATHS = {
  feed: "M4 4h16v16H4z M8 8h8 M8 12h8 M8 16h5",
  megaphone: "M3 10v4h4l9 5V5l-9 5z M7 14l1.5 6h2.5L10 15.5 M19.5 9a4 4 0 0 1 0 6",
  refresh: "M20 11a8 8 0 0 0-14.5-3.5L4 9 M4 4v5h5 M4 13a8 8 0 0 0 14.5 3.5L20 15 M20 20v-5h-5",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.3a3.5 3.5 0 0 1 0 6.4 M18 14.2a6.5 6.5 0 0 1 3.5 5.8",
  person: "M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.5 20.5a7.5 7.5 0 0 1 15 0",
  key: "M8 20a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z M11.2 12.3L20 3.5 M16 7.5l3 3",
  check: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8 12.3l2.8 2.8L16 9.5",
  chart: "M4 20h16 M7 16v-5 M12 16V5 M17 16V9",
  userPlus: "M10 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2.5 20.5a7.5 7.5 0 0 1 15 0 M19 7v6 M16 10h6",
  list: "M9 6h11 M9 12h11 M9 18h11 M4.5 6h.01 M4.5 12h.01 M4.5 18h.01",
  sliders: "M4 7h9 M17 7h3 M15 5v4 M4 17h3 M11 17h9 M9 15v4 M4 12h16",
  home: "M3.5 11L12 4l8.5 7 M6 9.5V20h12V9.5 M10 20v-5h4v5",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z M10 21h4",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  alert: "M12 4L2.8 20h18.4z M12 10v4.5 M12 17.3h.01",
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
