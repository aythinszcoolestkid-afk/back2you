type P = { size?: number };

const line = (size: number) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true,
});
const solid = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true });

export const AtIcon = ({ size = 18 }: P) => (
  <svg {...line(size)}><circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" /></svg>
);
export const LockIcon = ({ size = 18 }: P) => (
  <svg {...line(size)}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);
export const InfoIcon = ({ size = 16 }: P) => (
  <svg {...line(size)}><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg>
);
export const ArrowRight = ({ size = 16 }: P) => (
  <svg {...line(size)}><path d="M5 12h14M13 5l7 7-7 7" /></svg>
);
export const ChevronRight = ({ size = 12 }: P) => (
  <svg {...line(size)} strokeWidth={3}><path d="m9 18 6-6-6-6" /></svg>
);
export const RefreshIcon = ({ size = 14 }: P) => (
  <svg {...line(size)}><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
);
export const CapIcon = ({ size = 18 }: P) => (
  <svg {...line(size)}><path d="M22 10 12 5 2 10l10 5 10-5Z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /></svg>
);
export const BadgeCheck = ({ size = 16 }: P) => (
  <svg {...solid(size)}>
    <circle cx="12" cy="12" r="10" />
    <path d="m7.500 12.200 3 3 6-6.200" fill="none" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const ShieldCheck = ({ size = 18 }: P) => (
  <svg {...solid(size)}>
    <path d="M12 2 4 5v6c0 5 3.400 9.500 8 11 4.600-1.500 8-6 8-11V5l-8-3Z" />
    <path d="m8.500 12 2.500 2.500 4.500-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SearchIcon = ({ size = 18 }: P) => (<svg {...line(size)}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.300-4.300" /></svg>);
export const PlusCircle = ({ size = 22 }: P) => (<svg {...line(size)}><circle cx="12" cy="12" r="10" /><path d="M12 8v8M8 12h8" /></svg>);
export const PlusSquare = ({ size = 20 }: P) => (<svg {...line(size)}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 8v8M8 12h8" /></svg>);
export const ArchiveIcon = ({ size = 22 }: P) => (<svg {...line(size)}><rect x="2" y="3" width="20" height="5" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4" /></svg>);
export const MessageIcon = ({ size = 22 }: P) => (<svg {...line(size)}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>);
export const PinIcon = ({ size = 14 }: P) => (<svg {...line(size)}><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>);
export const ClockIcon = ({ size = 14 }: P) => (<svg {...line(size)}><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>);
export const UserIcon = ({ size = 16 }: P) => (<svg {...line(size)}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>);
export const UserCheck = ({ size = 18 }: P) => (<svg {...line(size)}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="m16 11 2 2 4-4" /></svg>);
export const BackIcon = ({ size = 22 }: P) => (<svg {...line(size)}><path d="M19 12H5M12 19l-7-7 7-7" /></svg>);
export const CameraIcon = ({ size = 18 }: P) => (<svg {...line(size)}><path d="M14.500 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.500-3Z" /><circle cx="12" cy="13" r="3" /></svg>);
export const ImageIcon = ({ size = 18 }: P) => (<svg {...line(size)}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.100-3.100a2 2 0 0 0-2.800 0L6 21" /></svg>);
export const SendIcon = ({ size = 18 }: P) => (<svg {...line(size)}><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>);
export const CloseIcon = ({ size = 20 }: P) => (<svg {...line(size)}><path d="M18 6 6 18M6 6l12 12" /></svg>);
export const ChevronDown = ({ size = 18 }: P) => (<svg {...line(size)}><path d="m6 9 6 6 6-6" /></svg>);
export const HeartIcon = ({ size = 20 }: P) => (<svg {...line(size)}><path d="M19 14c1.500-1.500 3-3.200 3-5.500A5.500 5.500 0 0 0 16.500 3c-1.800 0-3 .5-4.500 2-1.500-1.500-2.700-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4 3 5.500l7 7Z" /></svg>);
export const NavIcon = ({ size = 16 }: P) => (<svg {...line(size)}><path d="m3 11 19-9-9 19-2-8-8-2Z" /></svg>);
export const BuildingIcon = ({ size = 16 }: P) => (<svg {...line(size)}><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" /></svg>);
export const CheckIcon = ({ size = 16 }: P) => (<svg {...line(size)}><path d="M20 6 9 17l-5-5" /></svg>);
export const DoubleCheck = ({ size = 14 }: P) => (<svg {...line(size)}><path d="M18 6 7 17l-5-5M22 10l-7.500 7.500L13 16" /></svg>);
export const HelpSquare = ({ size = 13 }: P) => (<svg {...line(size)}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9.100 9a3 3 0 0 1 5.800 1c0 2-3 3-3 3M12 17h.01" /></svg>);
export const ShieldOutline = ({ size = 18 }: P) => (<svg {...line(size)}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /></svg>);
export const DocIcon = ({ size = 20 }: P) => (<svg {...line(size)}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>);
