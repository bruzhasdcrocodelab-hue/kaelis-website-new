const icons = {
  star: (
    <>
      <path d="M12 1C13 9 14 11 22 12Q13 13 12 23Q11 13 2 12Q11 11 12 1Z" />
    </>
  ),
  close: (
    <>
      <path d="m5 5 14 14m0-14L5 19" />
    </>
  ),
  up: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="m12 6 3.5 6-3.5 2-3.5-2zM12 14v4" />
    </>
  ),
  zoom: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6M7 10h6m-3-3v6" />
    </>
  ),
  rotate: (
    <>
      <path d="M3 11a9 9 0 1 1 2.4 7M3 4v7h7" />
    </>
  ),
  book: (
    <>
      <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" />
    </>
  ),
  heart: (
    <>
      <path d="M12 21 3.6 12.6C-1 7 6 0 12 6.4 18 0 25 7 20.4 12.6Z" />
    </>
  ),
  yes: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.3 2.3m11.4 11.4L20 20M4 20l2.3-2.3M17.7 6.3 20 4" />
    </>
  ),
  work: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="3" />
      <path d="M8 7V4a1 1 0 011-1h6a1 1 0 011 1v3M2 12q10 3 20 0m-10 0v3" />
    </>
  ),
  cards: (
    <>
      <rect x="9" y="3" width="12" height="18" rx="2" />
      <path d="M6 5 2 6l3 14 2-.4M15 8l2.4 4-2.4 4-2.4-4z" />
    </>
  ),
  faq: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M9 9a3 3 0 1 1 4 2.85Q12 12 12 14m0 3h.01" />
    </>
  ),
  moon: (
    <>
      <path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z" />
      <path d="M17 2q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5Z" />
    </>
  ),
};

export type IconName = keyof typeof icons;

export default function CardIcon({
  name,
  filled = false,
}: {
  name: IconName;
  filled?: boolean;
}) {
  return (
    <svg
      aria-hidden="true"
      width="1.27em"
      height="1.27em"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[name]}
    </svg>
  );
}
