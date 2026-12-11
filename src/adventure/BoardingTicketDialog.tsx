import type { ReactNode } from "react";

/** The last check before departure: boarding starts the session clock, going back keeps editing. */
export function BoardingTicketDialog({
  busy,
  onCancel,
  onBoard,
  children,
}: {
  busy: boolean;
  onCancel: () => void;
  onBoard: () => void;
  children: ReactNode;
}) {
  return (
    <div className="modal-backdrop">
      <section
        className="modal boarding-dialog night-surface"
        role="dialog"
        aria-modal="true"
        aria-labelledby="boarding-dialog-title"
        aria-describedby="boarding-dialog-hint"
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.stopPropagation();
          onCancel();
        }}
      >
        <h2 id="boarding-dialog-title">Vé lên tàu</h2>
        <p id="boarding-dialog-hint">Kiểm tra mục tiêu và thời lượng. Đồng hồ bắt đầu chạy khi bạn lên tàu.</p>
        {children}
        <div className="choice-row">
          <button type="button" onClick={onCancel}>Sửa lại</button>
          <button type="button" className="primary" autoFocus disabled={busy} onClick={onBoard}>Lên tàu</button>
        </div>
      </section>
    </div>
  );
}
