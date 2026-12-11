import type { ComponentProps, RefObject } from "react";
import type { StudyExercisePreparationResponse } from "@/services/studyExercisesApi";
import { clock } from "./adventureFormat";
import { FocusFullscreenRecovery } from "./FocusFullscreenRecovery";
import { JourneyView } from "./JourneyView";
import { MaterialSourceReader } from "./MaterialSourceReader";
import { QuietFocusCanvas } from "./QuietFocusCanvas";
import { StudyExerciseQuestionViewer } from "./StudyExercisePreparation";
import { FocusStudyCompanion } from "./StudySessionPresentation";
import { ThemeToggle } from "./theme";
import { useStudyFullscreen } from "./useStudyFullscreen";
import { breakStatus, elapsedSeconds, focused, studyStageStatus, totalDuration, tripSceneTiming, type ActiveTrip } from "./focus";

// Presentation only: the parent owns the session clock and passes the derived values in.
export function FocusSessionView({
  active,
  journey,
  carriages,
  ownId,
  rest,
  studyStage,
  displayAt,
  studyFullscreen,
  fullscreenContinueRef,
  deviceClockBehind,
  synchronizedClockSupported,
  clockSkewUnsupported,
  studyExerciseFocusAvailabilityMessage,
  studyExercisePreparation,
  ticketCode,
  online,
  busy,
  exportData,
  onSync,
  setConfirm,
}: {
  active: ActiveTrip;
  journey: ComponentProps<typeof JourneyView>["journey"];
  carriages: ComponentProps<typeof JourneyView>["carriages"];
  ownId: string;
  rest: ReturnType<typeof breakStatus>;
  studyStage: ReturnType<typeof studyStageStatus>;
  displayAt: number;
  studyFullscreen: ReturnType<typeof useStudyFullscreen>;
  fullscreenContinueRef: RefObject<HTMLButtonElement | null>;
  deviceClockBehind: boolean;
  synchronizedClockSupported: boolean;
  clockSkewUnsupported: boolean;
  studyExerciseFocusAvailabilityMessage: string;
  studyExercisePreparation: StudyExercisePreparationResponse | null;
  ticketCode: { id: string; value: string } | null;
  online: boolean;
  busy: boolean;
  exportData: () => void;
  onSync: () => void;
  setConfirm: (value: "finish") => void;
}) {
  return (
    <>
        {studyFullscreen.restorePrompt && (
          <FocusFullscreenRecovery
            status={studyFullscreen.status}
            message={studyFullscreen.message}
            onRequest={studyFullscreen.request}
            onDismiss={studyFullscreen.dismissRestorePrompt}
          />
        )}
        {studyFullscreen.initialPrompt && (
          <FocusFullscreenRecovery
            variant="initial"
            status={studyFullscreen.status}
            message={studyFullscreen.message}
            onRequest={studyFullscreen.request}
            onDismiss={studyFullscreen.dismissInitialPrompt}
            returnFocusRef={fullscreenContinueRef}
          />
        )}
        <section className="focus-card quiet-focus-shell">
          <QuietFocusCanvas
            goal={active.goal}
            clockSeconds={rest ? rest.remainingSeconds : studyStage?.remainingSeconds ?? active.target - elapsedSeconds(active, displayAt)}
            clockLabel={rest ? "Giải lao còn lại" : "Lượt học còn lại"}
            motionAllowed={active.state === "focus" || active.state === "reconnecting"}
            scene={<JourneyView
              journey={journey}
              carriages={carriages}
              ownId={ownId}
              fog={active.state === "away" && !rest}
              draftSeconds={active.groupId ? 0 : focused(active)}
              targetSeconds={active.target}
              focusState={rest ? "break" : active.state}
              restStop={rest ? { index: rest.index, count: rest.count } : null}
              upcomingRestStop={!rest && studyStage && active.breakPlan && studyStage.index < active.breakPlan.count
                ? { index: studyStage.index + 1, count: active.breakPlan.count, remainingSeconds: Math.max(0, (studyStage.endsAt - displayAt) / 1000) }
                : null}
              sessionTiming={tripSceneTiming(active, displayAt)}
              motionAllowed={active.state === "focus" || active.state === "reconnecting"}
              reconnect={active.reconnect}
            />}
            status={
              <>
                {active.state === "away" && <p className="focus-away-status" role="status">
                  Tạm rời · đồng hồ vẫn chạy và khoảng này được ghi là xao nhãng.
                </p>}
                <p className="focus-phase-label">
                  {rest ? `Nghỉ giải lao ${rest.index}/${rest.count}` : `Lượt học ${(studyStage?.index ?? 0) + 1}/${studyStage?.count ?? 1}`}
                </p>
                <p className="focus-next">
                  {rest
                    ? `Tự tiếp tục lượt học ${rest.index + 1}/${rest.count + 1} lúc ${new Date(rest.endsAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
                    : studyStage && studyStage.index < studyStage.count - 1
                      ? `Tiếp theo: nghỉ ${clock(active.breakPlan?.seconds ?? 0)}`
                      : "Lượt cuối · phiên học hoàn tất khi đồng hồ về 00:00"}
                </p>
                {active.breakPlan && active.breakPlan.count > 0 && <p className="focus-plan-total">
                  {active.target / 60} phút học + {active.breakPlan.count * active.breakPlan.seconds / 60} phút nghỉ · tổng thời lượng {totalDuration(active) / 60} phút
                </p>}
              </>
            }
            warnings={deviceClockBehind || (active.syncClock && !synchronizedClockSupported) || studyExerciseFocusAvailabilityMessage
              ? <>
                {deviceClockBehind && <div className="info-box">
                  <p>Đồng hồ thiết bị đang chạy lùi. Hãy đặt lại giờ đúng để tiếp tục; dữ liệu phiên vẫn được giữ.</p>
                  <button onClick={exportData}>Xuất bản sao phiên học</button>
                </div>}
                {active.syncClock && !synchronizedClockSupported && <div className="info-box" role="status">
                  <p>{clockSkewUnsupported
                    ? "Đồng hồ thiết bị lệch quá 24 giờ so với máy chủ. Bật đặt ngày và giờ tự động, rồi đồng bộ để tiếp tục tính thời gian."
                    : "Đang chờ mẫu giờ mới từ máy chủ. Thời gian học sẽ tiếp tục sau khi đồng hồ được xác nhận."}</p>
                  <button disabled={!online || busy} onClick={onSync}>Cập nhật tiến độ</button>
                </div>}
                {studyExerciseFocusAvailabilityMessage && <p className="study-exercises__error" role="alert">{studyExerciseFocusAvailabilityMessage}</p>}
              </>
              : undefined}
            essentialControls={
              <div className="focus-controls">
                <ThemeToggle />
                <div className="study-fullscreen-control">
                  <button ref={fullscreenContinueRef} type="button" onClick={studyFullscreen.toggle} aria-pressed={studyFullscreen.isFullscreen} disabled={studyFullscreen.status === "pending" && !studyFullscreen.isFullscreen}>
                    {studyFullscreen.isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
                  </button>
                  {studyFullscreen.message && !studyFullscreen.restorePrompt && <span className="study-fullscreen-status" role="status">{studyFullscreen.message}</span>}
                </div>
                <button disabled={deviceClockBehind} onClick={() => setConfirm("finish")}>
                  Kết thúc và lưu phiên
                </button>
              </div>
            }
            materials={active.document || active.sources?.length || active.materials?.length || studyExercisePreparation?.plannedSessionId === active.id
              ? <>
                {studyExercisePreparation?.plannedSessionId === active.id &&
                  <StudyExerciseQuestionViewer preparation={studyExercisePreparation} phase="focus" />}
                {active.document && <details className="panel study-notes">
                  <summary>Tài liệu của bạn · đọc ngay tại đây</summary>
                  <MaterialSourceReader title="Nội dung ôn tập" text={active.document} />
                </details>}
                {active.sources?.map((source) => <details className="panel study-notes" key={source.id}>
                  <summary>Nguồn tài liệu · {source.name}{!source.reviewed && " · chưa kiểm tra"}</summary>
                  <MaterialSourceReader title={source.name} text={source.text} aiGenerated={source.source === "ai-generated"} illustrations={source.illustrations} />
                </details>)}
                {!!active.materials?.length && <div className="panel material-list" aria-label="Tệp của phiên học">
                  {active.materials.map((file, i) => <p key={`${i}:${file.name}`}><strong>{file.name}</strong> · {file.message}</p>)}
                </div>}
              </>
              : undefined}
            details={
              <>
                {ticketCode?.id === active.id && <p className="focus-plan-total">Mã phiên {ticketCode.value}</p>}
                <FocusStudyCompanion
                  state={active.state}
                  resting={Boolean(rest)}
                  focusedSeconds={focused(active)}
                  targetSeconds={active.target}
                  distractions={active.distractions ?? 0}
                />
                {active.groupId && <p className="overhead-hint">Tiến độ nhóm cập nhật sau khi máy chủ xác nhận thời gian học của từng người.</p>}
              </>
            }
          />
        </section>
    </>
  );
}
