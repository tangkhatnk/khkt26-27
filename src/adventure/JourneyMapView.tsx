import type { ComponentProps } from "react";
import { date, stations } from "./adventureFormat";
import { Heading } from "./AdventurePageParts";
import { explorationProgress } from "./exploration";
import { focused, type ActiveTrip } from "./focus";
import { CheckIcon, MountainIcon, WaveIcon } from "./icons";
import { JourneyView } from "./JourneyView";

const stories = [
  "Một tấm vé nhỏ, một hành trình lớn. Toa của bạn đã sẵn sàng.",
  "Gió mang theo hương cỏ mới. Mỗi phút tập trung là một bước đến chân trời.",
  "Trong làn sương, bạn tìm thấy một mảnh bản đồ. Núi cao hay bờ biển đang chờ phía trước?",
  "Những vì sao soi đường. Bạn đã đi xa hơn chính mình của ngày hôm qua.",
  "Bình minh lên trên những mái nhà. Mỗi nỗ lực nhỏ đã góp thành chuyến đi này.",
];

export function JourneyMapView({
  journey,
  trainCars,
  owner,
  mapActive,
  mode,
  pendingSoloSeconds,
  mapProgress,
  busy,
  needsLogin,
  onVote,
}: {
  journey: ComponentProps<typeof JourneyView>["journey"];
  trainCars: ComponentProps<typeof JourneyView>["carriages"];
  owner: string;
  mapActive: ActiveTrip | null;
  mode: "solo" | "group";
  pendingSoloSeconds: number;
  mapProgress: ReturnType<typeof explorationProgress>;
  busy: boolean;
  needsLogin: boolean;
  onVote: (branch: "mountain" | "coast") => void;
}) {
  return (
    <>
      <Heading
        kicker="BẢN ĐỒ KHÁM PHÁ"
        title="Theo dấu bình minh"
        text="Năm trạm dừng. Vô vàn điều nhỏ bé để khám phá."
      />
      <JourneyView
        journey={journey}
        carriages={trainCars}
        ownId={owner}
        draftSeconds={mapActive ? focused(mapActive) : 0}
        targetSeconds={mapActive?.target}
      />
      {mode === "solo" && pendingSoloSeconds > 0 && <p className="overhead-hint">Vùng đã học được giữ trên thiết bị; các phiên đang chờ đồng bộ sẽ được máy chủ xác nhận khi có mạng.</p>}
      <div className="station-list">
        {stations.map((s, i) => (
          <article
            key={s}
            className={`station-stop ${i <= mapProgress.station ? "unlocked" : ""}`}
          >
            <span className="station-number">
              {i <= mapProgress.station ? <CheckIcon /> : "?"}
            </span>
            <div>
              <small>
                {i === mapProgress.station
                  ? "BẠN ĐANG Ở ĐÂY"
                  : i < mapProgress.station
                    ? "ĐÃ KHÁM PHÁ"
                    : "CHƯA MỞ"}
              </small>
              <h2>{i <= mapProgress.station ? s : "Vùng chưa khám phá"}</h2>
              <p>
                {i <= mapProgress.station
                  ? stories[i]
                  : "Học thêm để mở cảnh quan và câu chuyện ở trạm này."}
              </p>
            </div>
            {i === mapProgress.station && (
              <strong>
                {Math.floor(mapProgress.remainingSeconds / 60)} phút
                tích lũy
              </strong>
            )}
          </article>
        ))}
      </div>
      {journey?.voteUntil && (
        <section className="panel">
          <h2>Chọn ngã rẽ của hành trình</h2>
          <p>
            Hết hạn {date(journey.voteUntil)}. Hòa phiếu hoặc không
            có phiếu: qua núi.
          </p>
          <div className="choice-row">
            {(["mountain", "coast"] as const).map((branch) => (
              <button
                key={branch}
                aria-pressed={journey.votes[owner] === branch}
                className={
                  journey.votes[owner] === branch ? "selected" : ""
                }
                disabled={busy || needsLogin}
                onClick={() => onVote(branch)}
              >
                {branch === "mountain" ? <><MountainIcon /> Qua núi</> : <><WaveIcon /> Ven biển</>}
              </button>
            ))}
          </div>
        </section>
      )}
      <p className="muted">
        Tuyến hiện tại:{" "}
        {journey?.branch === "coast" ? "Ven biển" : "Qua núi"} · Mỗi
        phút học hợp lệ tương ứng một đơn vị. Phần dư ở đích được
        giữ lại.
      </p>
    </>
  );
}
