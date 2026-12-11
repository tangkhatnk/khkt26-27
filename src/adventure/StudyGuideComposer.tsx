import { useState } from "react";
import type { StudyGuideDraft } from "./studyGuide";
import { StudyGuideArticle } from "./StudyGuideRenderer";
import type { StudyGuideReviewAction, StudyGuideReviewState } from "./studyGuideReview";
import "./studyGuide.css";
import { SparkIcon } from "./icons";

export type StudyGuideUseMode = "append" | "replace";

export function StudyGuideComposer({ disabled, canGenerate, unavailableReason, review, onReviewAction, onGenerate, onCancel, onUse, onDiscard, onDownload, hasExistingContent = false }: {
  disabled: boolean;
  canGenerate: boolean;
  unavailableReason: string;
  review: StudyGuideReviewState;
  onReviewAction: (action: StudyGuideReviewAction) => void;
  onGenerate: (prompt: string) => Promise<StudyGuideDraft | undefined>;
  onCancel: () => void;
  onUse: (draft: StudyGuideDraft, mode: StudyGuideUseMode) => void;
  onDiscard: () => void;
  onDownload: (draft: StudyGuideDraft) => void;
  hasExistingContent?: boolean;
}) {
  const [prompt, setPrompt] = useState("");
  const { draft } = review;
  const validDraft = draft && draft.title.trim().length > 0 && draft.title.trim().length <= 120 && draft.text.trim().length >= 10 && draft.text.trim().length <= 20000;
  return <section className="study-guide" aria-labelledby="study-guide-title">
    <div className="study-guide__heading">
      <span aria-hidden="true"><SparkIcon /></span>
      <div>
        <h3 id="study-guide-title">Chưa có tài liệu? Tạo bản ôn tập</h3>
        <p>Mô tả điều bạn muốn học và cách trình bày mong muốn. Bản ôn tập sẽ theo yêu cầu của bạn.</p>
      </div>
    </div>
    <label htmlFor="study-guide-prompt">Bạn muốn ôn tập nội dung nào?</label>
    <textarea id="study-guide-prompt" rows={3} maxLength={4000} value={prompt} disabled={disabled}
      onChange={event => setPrompt(event.target.value)} aria-describedby="study-guide-prompt-help"
      placeholder="Ví dụ: Liệt kê từ vựng tiếng Anh về các môn thể thao, kèm nghĩa tiếng Việt." />
    <p id="study-guide-prompt-help" className="material-hint">Bạn có thể yêu cầu danh sách ngắn, phần giải thích, ví dụ hoặc cách trình bày cụ thể. Bản nháp chỉ trở thành tài liệu học sau khi bạn kiểm tra và xác nhận.</p>
    <button className="study-guide__generate" disabled={disabled || !canGenerate || prompt.trim().length < 10}
      onClick={() => { void onGenerate(prompt.trim()); }}>
      {disabled ? "Đang xử lý…" : draft ? "Soạn lại bản ôn tập" : "Tạo bản ôn tập bằng AI"}
    </button>
    {disabled && <div className="study-guide__waiting"><p role="status">AI đang soạn bản ôn tập, có thể mất khoảng một phút.</p><button onClick={onCancel}>Hủy tạo bản ôn tập</button></div>}
    {!canGenerate && <p className="material-hint">{unavailableReason}</p>}
    {draft && <div className="study-guide__draft">
      <div className="study-guide__draft-heading"><h4>Bản ôn tập của bạn</h4><p className="material-hint">AI đã soạn bản nháp theo yêu cầu của bạn. Hãy đọc lại, rồi sửa nếu cần.</p></div>
      <p id="study-guide-review-gate" className="material-hint" role="status">Bản AI chưa là tài liệu. Hãy kiểm tra nội dung và xác nhận trước khi bắt đầu chuyến.</p>
      <div className="study-guide__draft-toolbar" role="group" aria-label="Chế độ xem bản ôn tập">
        <button type="button" aria-pressed={review.view === "preview"} disabled={disabled} onClick={() => onReviewAction({ type: "set-view", view: "preview" })}>Bản xem trước</button>
        <button type="button" aria-pressed={review.view === "edit"} disabled={disabled} onClick={() => onReviewAction({ type: "set-view", view: "edit" })}>Chỉnh sửa</button>
      </div>
      {review.view === "preview" ? <StudyGuideArticle title={draft.title} text={draft.text} aiGenerated illustrations={draft.illustrations} /> : <div className="study-guide__editor">
        <label htmlFor="study-guide-draft-title">Tiêu đề<input id="study-guide-draft-title" maxLength={120} value={draft.title} disabled={disabled} onChange={event => onReviewAction({ type: "edit-title", title: event.target.value })} /></label>
        <label htmlFor="study-guide-draft-text">Nội dung Markdown<textarea id="study-guide-draft-text" rows={14} maxLength={20000} value={draft.text} disabled={disabled} onChange={event => onReviewAction({ type: "edit-text", text: event.target.value })} /></label>
        <p className="material-hint">Bạn đang sửa bản Markdown gốc. Chuyển về bản xem trước để kiểm tra cách trình bày.</p>
      </div>}
      {hasExistingContent ? <div className="study-guide__use-options" role="group" aria-label="Cách dùng bản ôn tập">
        <p>Nội dung hiện có được giữ nguyên cho đến khi bạn chọn cách dùng bản nháp.</p>
        <div className="choice-row">
          <button className="primary" type="button" disabled={disabled || !validDraft} onClick={() => onUse(draft, "append")}>Thêm vào nội dung hiện có</button>
          <button type="button" disabled={disabled || !validDraft} onClick={() => onUse(draft, "replace")}>Thay thế nội dung hiện có</button>
          <button type="button" disabled={disabled || !validDraft} onClick={() => onDownload(draft)}>Tải bản ôn tập (.txt)</button>
          <button type="button" disabled={disabled} onClick={onDiscard}>Giữ nguyên nội dung, hủy bản nháp</button>
        </div>
      </div> : <div className="choice-row">
        <button className="primary" disabled={disabled || !validDraft} onClick={() => onUse(draft, "replace")}>Xác nhận và dùng làm tài liệu</button>
        <button disabled={disabled || !validDraft} onClick={() => onDownload(draft)}>Tải bản ôn tập (.txt)</button>
        <button className="danger-button" disabled={disabled} onClick={onDiscard}>Bỏ bản nháp AI</button>
      </div>}
    </div>}
  </section>;
}
