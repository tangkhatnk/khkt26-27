import type { ReactNode } from "react";
import { stationStories, stations } from "./adventureFormat";
import type { ExplorationProgress } from "./exploration";
import "./journeyHero.css";

/**
 * The home page opening: where the learner's train stands and how far the next stop is.
 * Unreached stations stay unnamed, as on the map.
 */
export function JourneyHero({ progress, scene }: {
  progress: ExplorationProgress;
  scene: ReactNode;
}) {
  const last = stations.length - 1;
  const station = Math.min(last, Math.max(0, progress.station));
  const atTerminal = station === last;
  const studiedMinutes = Math.floor(progress.remainingSeconds / 60);
  const stopMinutes = Math.round(progress.thresholdSeconds / 60);
  const shownMinutes = atTerminal ? studiedMinutes : Math.min(studiedMinutes, stopMinutes);
  const percent = Math.round((atTerminal ? 1 : progress.fraction) * 100);

  return <section className="journey-hero night-surface" aria-labelledby="journey-hero-station">
    <div className="journey-hero__scene">{scene}</div>
    <div className="journey-hero__body">
      <p className="journey-hero__where">Ga {station + 1} trên {stations.length}</p>
      <h2 id="journey-hero-station">{stations[station]}</h2>
      <p className="journey-hero__story">{stationStories[station]}</p>
      <ol className="journey-hero__line" aria-hidden="true">
        {stations.map((name, index) => <li key={name}
          className={index < station ? "is-passed" : index === station ? "is-current" : undefined} />)}
      </ol>
      <div
        className="journey-hero__meter"
        role="progressbar"
        aria-label={atTerminal ? "Tiến độ ở ga cuối" : "Tiến độ tới ga kế tiếp"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={atTerminal ? `Đã tới ga cuối, ${studiedMinutes} phút học thêm` : `${shownMinutes} trên ${stopMinutes} phút`}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="journey-hero__next">
        {atTerminal
          ? <>Bạn đã tới ga cuối. <strong>{studiedMinutes} phút</strong> học thêm vẫn được giữ.</>
          : <><strong>{shownMinutes}/{stopMinutes} phút</strong> tới ga kế tiếp</>}
      </p>
    </div>
  </section>;
}
