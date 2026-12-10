import type { ReactNode } from "react";
import "./journeyHub.css";

type HubView = "station" | "map" | "carriage";

const svg = (children: ReactNode) => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7"
  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;

const HUB: { id: HubView; label: string; icon: ReactNode }[] = [
  { id: "station", label: "Lộ trình", icon: svg(<><circle cx="5" cy="15" r="2" /><circle cx="15" cy="5" r="2" /><path d="M7 15h4a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h4" /></>) },
  { id: "map", label: "Bản đồ", icon: svg(<><path d="m3 5.5 4.5-2 5 2 4.5-2v11l-4.5 2-5-2-4.5 2v-11Z" /><path d="M7.5 3.5v11M12.5 5.5v11" /></>) },
  { id: "carriage", label: "Toa tàu", icon: svg(<><rect x="3.5" y="3.5" width="13" height="10" rx="2.5" /><path d="M3.5 9h13M7 16.5l1-3M13 16.5l-1-3" /></>) },
];

/** Switches between the parts of one journey: the study route, the explored map and the learner's carriage. */
export function JourneyHubNav({ view, go, children }: {
  view: string;
  go: (view: HubView) => void;
  children?: ReactNode;
}) {
  const current: HubView = view === "map" || view === "carriage" ? view : "station";
  return <div className="journey-hub">
    <nav className="journey-hub__nav" aria-label="Các phần của hành trình">
      {HUB.map((item) => <button key={item.id} type="button" aria-current={current === item.id ? "page" : undefined}
        onClick={() => go(item.id)}>
        {item.icon}
        <span>{item.label}</span>
      </button>)}
    </nav>
    {children}
  </div>;
}
