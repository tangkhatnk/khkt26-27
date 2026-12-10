import type { ReactNode } from "react";

/** Small stroke icons in the rail's style. Decorative: callers give the control its own accessible name. */
function Icon({ children }: { children: ReactNode }) {
  return <svg className="ui-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>;
}

export const ClockIcon = () => <Icon><circle cx="10" cy="10" r="7" /><path d="M10 6v4l2.5 2" /></Icon>;
export const SparkIcon = () => <Icon><path d="M10 3v3M10 14v3M3 10h3M14 10h3M5 5l2 2M13 13l2 2M15 5l-2 2M7 13l-2 2" /></Icon>;
export const DetourIcon = () => <Icon><path d="M4 16V9a3 3 0 0 1 3-3h7" /><path d="m11 3 3 3-3 3" /></Icon>;
export const FlagIcon = () => <Icon><path d="M5 17V3.5M5 4h9l-2 3 2 3H5" /></Icon>;
export const CheckIcon = () => <Icon><path d="m4.5 10.5 3.5 3.5 7.5-8" /></Icon>;
export const CircleIcon = () => <Icon><circle cx="10" cy="10" r="5" /></Icon>;
export const CloseIcon = () => <Icon><path d="m5 5 10 10M15 5 5 15" /></Icon>;
export const ArrowIcon = () => <Icon><path d="M4 10h12M11 5l5 5-5 5" /></Icon>;
export const TrainIcon = () => <Icon><rect x="4.5" y="3" width="11" height="11" rx="3" /><path d="M4.5 9h11M7.5 17l1-3M12.5 17l-1-3" /><circle cx="7.5" cy="11.5" r=".5" /><circle cx="12.5" cy="11.5" r=".5" /></Icon>;
export const PlantIcon = () => <Icon><path d="M6 12h8l-1 5H7l-1-5Z" /><path d="M10 12V8M10 8c0-2.5-1.5-4-4-4 0 2.5 1.5 4 4 4ZM10 9c0-2 1.5-3.5 4-3.5 0 2-1.5 3.5-4 3.5Z" /></Icon>;
export const BookIcon = () => <Icon><path d="M3.5 5c2.5-.8 4.7-.5 6.5 1 1.8-1.5 4-1.8 6.5-1v10.5c-2.5-.8-4.7-.5-6.5 1-1.8-1.5-4-1.8-6.5-1V5Z" /><path d="M10 6v10.5" /></Icon>;
export const StarIcon = () => <Icon><path d="m10 3 2.1 4.4 4.9.6-3.6 3.4.9 4.8L10 13.9l-4.3 2.3.9-4.8L3 8l4.9-.6L10 3Z" /></Icon>;
export const CompassIcon = () => <Icon><circle cx="10" cy="10" r="7" /><path d="m12.8 7.2-1.7 3.9-3.9 1.7 1.7-3.9 3.9-1.7Z" /></Icon>;
export const MountainIcon = () => <Icon><path d="m2.5 16 5-8 3 4.5 2-3 5 6.5h-15Z" /></Icon>;
export const WaveIcon = () => <Icon><path d="M3 8c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 3-1.3 4.5 0M3 12.5c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 3-1.3 4.5 0" /></Icon>;
export const LocateIcon = () => <Icon><circle cx="10" cy="10" r="5" /><path d="M10 2.5V5M10 15v2.5M2.5 10H5M15 10h2.5" /></Icon>;
export const RouteIcon = () => <Icon><circle cx="5" cy="15" r="2" /><circle cx="15" cy="5" r="2" /><path d="M7 15h4a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h4" /></Icon>;
