export function AdventureConfirmDialog({
  confirm,
  ownsWaitingLegacyTrip,
  busy,
  onCancel,
  onConfirm,
}: {
  confirm: "finish" | "leave" | "reset";
  ownsWaitingLegacyTrip: boolean;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="modal-backdrop">
      <section
        className="modal panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <h2 id="confirm-title">
          {confirm === "finish"
            ? "Dừng ở ga này nhé?"
              : confirm === "reset" ? "Tạo lại hành trình trên thiết bị?"
                : ownsWaitingLegacyTrip ? "Hủy chuyến chờ cho mọi người?" : "Rời đoàn cũ?"}
        </h2>
        <p>
          {confirm === "finish"
            ? "Phần thời gian học hợp lệ sẽ được lưu. Bạn không mất kinh nghiệm đã kiếm được."
            : confirm === "reset" ? "Dữ liệu cục bộ của tài khoản này sẽ bị xóa. Hãy tải dữ liệu gốc trước. Dữ liệu đã đồng bộ trên máy chủ vẫn được giữ."
              : ownsWaitingLegacyTrip
                ? "Chuyến đang chờ sẽ bị hủy cho tất cả thành viên. Lịch sử và phiên học đã lưu vẫn được giữ."
                : "Chỉ tư cách thành viên của đoàn cũ sẽ được gỡ. Phiên học và lịch sử của bạn được giữ nguyên."}
        </p>
        <div className="choice-row">
          <button autoFocus onClick={onCancel}>
            Tiếp tục hành trình
          </button>
          <button
            className="primary"
            disabled={busy}
            onClick={onConfirm}
          >
            {confirm === "leave" ? ownsWaitingLegacyTrip ? "Hủy chuyến chờ" : "Rời đoàn cũ" : "Xác nhận"}
          </button>
        </div>
      </section>
    </div>
  );
}
