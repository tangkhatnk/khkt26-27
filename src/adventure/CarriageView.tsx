import type { Snapshot } from "../../backend/src/adventure/domain";
import { Heading } from "./AdventurePageParts";
import { BookIcon, CheckIcon, CompassIcon, FlagIcon, PlantIcon, SparkIcon, StarIcon } from "./icons";
import { SceneFallback } from "./SceneFallback";
import type { SessionHistoryEntry } from "./storage";

export function CarriageView({
  carriage,
  carriageName,
  setCarriageName,
  sessions,
  minutesTotal,
  busy,
  onCustomize,
}: {
  carriage: Snapshot["person"] | undefined;
  carriageName: string;
  setCarriageName: (name: string) => void;
  sessions: SessionHistoryEntry[];
  minutesTotal: number;
  busy: boolean;
  onCustomize: (color?: string, decor?: string) => void;
}) {
  return (
    <>
      <Heading
        kicker="Góc nhỏ của riêng bạn"
        title={carriage?.name ?? "Toa của tôi"}
        text="Toa tàu luôn đi cùng bạn, kể cả khi bạn chuyển hoặc rời đoàn."
      />
      <SceneFallback
        color={carriage?.color}
        decor={carriage?.decor}
      />
      <div className="two-columns">
        <section className="panel form">
          <h2>Đặt dấu ấn của bạn</h2>
          <label>
            Tên toa
            <input
              maxLength={60}
              placeholder={carriage?.name}
              value={carriageName}
              onChange={(e) => setCarriageName(e.target.value)}
            />
          </label>
          <button
            disabled={busy}
            onClick={() => onCustomize()}
          >
            Lưu tên toa
          </button>
          <h3>Màu toa</h3>
          <div className="swatches">
            {["#398575", "#d98b55", "#7384b3", "#b97186"].map(
              (color, i) => (
                <button
                  key={color}
                  style={{ background: color }}
                  aria-label={
                    ["Xanh lá", "Cam đất", "Xanh tím", "Hồng"][i]
                  }
                  aria-pressed={carriage?.color === color}
                  disabled={busy}
                  onClick={() => onCustomize(color)}
                >
                  {carriage?.color === color ? <CheckIcon /> : null}
                </button>
              ),
            )}
          </div>
          <h3>Góc cửa sổ</h3>
          <div className="choice-row">
            {["plant", "books", "stars"].map((decor, i) => (
              <button
                key={decor}
                className={
                  carriage?.decor === decor ? "selected" : ""
                }
                disabled={busy}
                onClick={() => onCustomize(undefined, decor)}
              >
                {[<PlantIcon key="plant" />, <BookIcon key="book" />, <StarIcon key="star" />][i]} {["Chậu cây", "Sách", "Ngôi sao"][i]}
              </button>
            ))}
          </div>
        </section>
        <section className="panel">
          <h2>Kệ kỷ niệm</h2>
          <p>
            Trang trí không tăng điểm học. Thành quả đến từ thời
            gian bạn dành cho bản thân.
          </p>
          <div className="souvenirs">
            <div>
              <FlagIcon /><h3>Biển tên lữ hành</h3>
              <p>
                {sessions.length
                  ? "Đã có chuyến đầu tiên"
                  : "Hoàn thành một phiên để nhận"}
              </p>
            </div>
            <div>
              <SparkIcon /><h3>Dấu ấn hiểu bài</h3>
              <p>
                {sessions.filter((s) => s.quiz).length} phiên đã làm
                quiz
              </p>
            </div>
            <div>
              <CompassIcon /><h3>Người khám phá</h3>
              <p>
                {(carriage?.journey.station ?? 0) + 1} trạm cá nhân
              </p>
            </div>
          </div>
          <h3>
            {minutesTotal} XP · {Math.floor(minutesTotal / 60) + 1}{" "}
            cấp toa
          </h3>
          <p>
            1 phút học hợp lệ = 1 XP. Không mất XP vì nghỉ hoặc xao
            nhãng.
          </p>
        </section>
      </div>
    </>
  );
}
