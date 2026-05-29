"use client";

import type { SVGProps } from "react";

type IconName =
  | "color"
  | "type"
  | "layout"
  | "presets"
  | "upload"
  | "link"
  | "sliders"
  | "image"
  | "eye"
  | "edit"
  | "trash"
  | "close"
  | "plus"
  | "check"
  | "swap"
  | "fit-cover"
  | "fit-contain"
  | "duplicate"
  | "undo"
  | "redo"
  | "download"
  | "reset";

const PATHS: Record<IconName, React.ReactNode> = {
  color: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="9" cy="9" r="1.4" />
      <circle cx="15" cy="9" r="1.4" />
      <circle cx="16" cy="14" r="1.4" />
    </>
  ),
  type: <path d="M4 6h16M9 6v14M15 6v14" />,
  layout: <path d="M4 7h16M4 12h10M4 17h13" />,
  presets: (
    <>
      <path d="M12 3l1.5 5h5l-4 3 1.5 5-4-3-4 3 1.5-5-4-3h5z" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4M7 9l5-5 5 5M4 18h16" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 1 0-5.7-5.7l-1.4 1.4" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 1 0 5.7 5.7l1.4-1.4" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7h10M18 7h2M4 12h6M14 12h6M4 17h12M20 17h0" />
      <circle cx="16" cy="7" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="18" cy="17" r="1.5" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M21 17l-5-5-9 9" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  edit: <path d="M4 20h4l11-11-4-4L4 16zM14 5l4 4" />,
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </>
  ),
  close: <path d="M5 5l14 14M19 5L5 19" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12l5 5L20 7" />,
  swap: <path d="M7 7h13l-3-3M17 17H4l3 3" />,
  "fit-cover": (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 8h18M3 16h18" />
    </>
  ),
  "fit-contain": (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <rect x="7" y="7" width="10" height="10" />
    </>
  ),
  duplicate: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M4 16V6a2 2 0 0 1 2-2h10" />
    </>
  ),
  undo: <path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 5 5v0a5 5 0 0 1-5 5h-4" />,
  redo: <path d="M15 14l5-5-5-5M20 9H9a5 5 0 0 0-5 5v0a5 5 0 0 0 5 5h4" />,
  download: <path d="M12 4v12M7 11l5 5 5-5M4 20h16" />,
  reset: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 3v6h6" />
    </>
  ),
};

export function Icon({
  name,
  size = 16,
  weight = 1.6,
  ...rest
}: {
  name: IconName;
  size?: number;
  weight?: number;
} & Omit<SVGProps<SVGSVGElement>, "name" | "stroke" | "width" | "height">) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
