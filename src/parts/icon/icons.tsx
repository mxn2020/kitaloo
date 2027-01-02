import { drawIcon } from "./Icon";

const path = (d: string) => <path d={d} />;
export const IconArrowRight = /*#__PURE__*/ drawIcon(path("M4 12h15M13 6l6 6-6 6"), true);
export const IconArrowLeft = /*#__PURE__*/ drawIcon(path("M20 12H5M11 6l-6 6 6 6"), true);
export const IconArrowUp = /*#__PURE__*/ drawIcon(path("M12 20V5M6 11l6-6 6 6"));
export const IconArrowDown = /*#__PURE__*/ drawIcon(path("M12 4v15M6 13l6 6 6-6"));
export const IconChevronDown = /*#__PURE__*/ drawIcon(path("M6 9.5l6 6 6-6"));
export const IconChevronRight = /*#__PURE__*/ drawIcon(path("M9.5 6l6 6-6 6"), true);
export const IconChevronLeft = /*#__PURE__*/ drawIcon(path("M14.5 6l-6 6 6 6"), true);
export const IconSort = /*#__PURE__*/ drawIcon(path("M8 10l4-4 4 4M8 14l4 4 4-4"));
export const IconCheck = /*#__PURE__*/ drawIcon(path("M5 12.5l4.5 4.5L19 7.5"));
export const IconClose = /*#__PURE__*/ drawIcon(path("M6 6l12 12M18 6L6 18"));
export const IconPlus = /*#__PURE__*/ drawIcon(path("M12 5v14M5 12h14"));
export const IconMinus = /*#__PURE__*/ drawIcon(path("M5 12h14"));
export const IconDots = /*#__PURE__*/ drawIcon(
  <g fill="currentColor" stroke="none">
    <circle cx="5.5" cy="12" r="1.75" />
    <circle cx="12" cy="12" r="1.75" />
    <circle cx="18.5" cy="12" r="1.75" />
  </g>,
);
export const IconGrip = /*#__PURE__*/ drawIcon(
  <g fill="currentColor" stroke="none">
    {[6, 12, 18].flatMap((y) =>
      [9, 15].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />),
    )}
  </g>,
);
export const IconMenu = /*#__PURE__*/ drawIcon(path("M4 7h16M4 12h16M4 17h16"));
export const IconSearch = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L21 21" />
  </>,
);
export const IconEye = /*#__PURE__*/ drawIcon(
  <>
    <path d="M2 12c2.5-4.5 6-7 10-7s7.500 2.500 10 7c-2.500 4.500-6 7-10 7s-7.500-2.500-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);
export const IconEyeOff = /*#__PURE__*/ drawIcon(
  path(
    "M9.500 5.300A9.500 9.500 0 0112 5c4 0 7.500 2.500 10 7a18 18 0 01-3 3.900M6.300 7.200A16.500 16.500 0 002 12c2.500 4.500 6 7 10 7 1.800 0 3.400-.5 4.900-1.300M4 4l16 16",
  ),
);
export const IconCopy = /*#__PURE__*/ drawIcon(
  <>
    <rect x="8" y="8" width="12" height="12" rx="2" />
    <path d="M16 4H6a2 2 0 00-2 2v10" />
  </>,
);
export const IconTrash = /*#__PURE__*/ drawIcon(
  path("M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5"),
);
export const IconPencil = /*#__PURE__*/ drawIcon(
  path("M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19 4 20zM13.500 7l3.500 3.500"),
);
export const IconUpload = /*#__PURE__*/ drawIcon(path("M12 16V4M7 9l5-5 5 5M4 15v5h16v-5"));
export const IconDownload = /*#__PURE__*/ drawIcon(path("M12 4v12M7 11l5 5 5-5M4 15v5h16v-5"));
export const IconFile = /*#__PURE__*/ drawIcon(path("M6 3h8l4 4.500V21H6V3zM13.500 3v5H18"));
export const IconClip = /*#__PURE__*/ drawIcon(
  path(
    "M19 11.500l-7.500 7.500a4.600 4.600 0 01-6.500-6.500L13 4.500a3 3 0 014.300 4.300L9.500 16.500a1.500 1.500 0 01-2.100-2.100L14 7.800",
  ),
);
export const IconSend = /*#__PURE__*/ drawIcon(
  path("M4 4l17 8-17 8 2.500-8L4 4zM6.500 12H21"),
  true,
);
export const IconCalendar = /*#__PURE__*/ drawIcon(
  <>
    <rect x="4" y="5" width="16" height="16" rx="2" />
    <path d="M4 10h16M8.500 3v4M15.500 3v4" />
  </>,
);
export const IconClock = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M12 7v5.500l3.500 2" />
  </>,
);
export const IconInfo = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.500M12 7.500v.1" />
  </>,
);
export const IconWarning = /*#__PURE__*/ drawIcon(
  path("M12 3.500L22 20H2L12 3.500zM12 10v4.500M12 17.200v.1"),
);
export const IconDone = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.500l3 3 5.500-6" />
  </>,
);
export const IconWrong = /*#__PURE__*/ drawIcon(
  path("M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5zM12 7.500v5.500M12 16.300v.1"),
);
export const IconStar = /*#__PURE__*/ drawIcon(
  path(
    "M12 3l2.800 5.800 6.200.9-4.500 4.400 1.100 6.300L12 17.400l-5.600 3 1.100-6.300L3 9.700l6.200-.9L12 3z",
  ),
);
export const IconUser = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c.6-4.600 3.700-7 8-7s7.400 2.400 8 7" />
  </>,
);
export const IconMail = /*#__PURE__*/ drawIcon(
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.500 7l8.500 6.500L20.500 7" />
  </>,
);
export const IconKey = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="8" cy="15.500" r="4.500" />
    <path d="M11.500 12L20 3.500M16.500 7l3 3" />
  </>,
);
export const IconSettings = /*#__PURE__*/ drawIcon(
  <>
    <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
    <circle cx="16" cy="7" r="2.700" />
    <circle cx="8" cy="17" r="2.700" />
  </>,
);
export const IconHome = /*#__PURE__*/ drawIcon(
  path("M3.500 11.500L12 4l8.500 7.500M6 10v10h12V10M10 20v-5.500h4V20"),
);
export const IconList = /*#__PURE__*/ drawIcon(
  path("M9 6h11M9 12h11M9 18h11M4.500 6v.1M4.500 12v.1M4.500 18v.1"),
);
export const IconGrid = /*#__PURE__*/ drawIcon(
  <>
    <rect x="4" y="4" width="6.500" height="6.500" rx="1" />
    <rect x="13.500" y="4" width="6.500" height="6.500" rx="1" />
    <rect x="4" y="13.500" width="6.500" height="6.500" rx="1" />
    <rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1" />
  </>,
);
export const IconFilter = /*#__PURE__*/ drawIcon(path("M3.500 5h17l-6.500 8v6l-4 2v-8L3.500 5z"));
export const IconSun = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400" />
  </>,
);
export const IconMoon = /*#__PURE__*/ drawIcon(
  path("M20 14.500A8.500 8.500 0 119.500 4 7 7 0 0020 14.500z"),
);
export const IconCard = /*#__PURE__*/ drawIcon(
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18M7 15h3" />
  </>,
);
export const IconOut = /*#__PURE__*/ drawIcon(
  path("M10 4H5v16h5M9.500 12H21M16.500 7.500L21 12l-4.500 4.500"),
  true,
);
export const IconPhone = /*#__PURE__*/ drawIcon(
  <>
    <rect x="7" y="3" width="10" height="18" rx="2" />
    <path d="M11 18h2" />
  </>,
);
export const IconScreen = /*#__PURE__*/ drawIcon(
  <>
    <rect x="3" y="4" width="18" height="12.500" rx="1.500" />
    <path d="M8.500 20.500h7M12 16.500v4" />
  </>,
);
export const IconUndo = /*#__PURE__*/ drawIcon(
  path("M8 5L4 9l4 4M4 9h10a5.500 5.500 0 010 11h-3"),
  true,
);
export const IconPart = /*#__PURE__*/ drawIcon(
  path("M4 8h4a2.500 2.500 0 115 0h4v4a2.500 2.500 0 110 5v3H4v-4a2.500 2.500 0 100-5V8z"),
);
export const IconPaint = /*#__PURE__*/ drawIcon(path("M5 4h14v6H5V4zM12 10v4M10 14h4v7h-4v-7z"));
export const IconBook = drawIcon(
  <path d="M12 6.5C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20" />,
);
export const IconGlobe = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9z" />
  </>,
);
export const IconLink = /*#__PURE__*/ drawIcon(
  path(
    "M10 14a4 4 0 005.700 0l3.500-3.500a4 4 0 00-5.700-5.700L12.300 6M14 10a4 4 0 00-5.700 0l-3.500 3.500a4 4 0 005.700 5.700l1.200-1.200",
  ),
);
export const IconShare = /*#__PURE__*/ drawIcon(
  path("M12 15V3.500M7.500 8L12 3.500 16.500 8M6 11H5v10h14V11h-1"),
);
export const IconLetters = /*#__PURE__*/ drawIcon(
  path("M2.500 19L8 5l5.500 14M4.500 14h7M14.500 19l3.500-9 3.500 9M15.800 16h4.400"),
);
export const IconHalf = /*#__PURE__*/ drawIcon(
  <>
    <circle cx="12" cy="12" r="8.500" />
    <path d="M12 3.500a8.500 8.500 0 010 17z" fill="currentColor" stroke="none" />
  </>,
);
export const IconSpark = /*#__PURE__*/ drawIcon(
  path("M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM19 3v4M17 5h4"),
);
