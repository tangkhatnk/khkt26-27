import type { User } from "@/services/contracts";
import { ThemeToggle } from "./theme";

export const nav = [
  { id: "station", icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 7.5 10 3l6.5 4.5v9h-13v-9Z"/><path d="M8 16.5v-5h4v5"/></svg>, label: "Lộ trình", mobileLabel: "Lộ trình" },
  { id: "library", icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4.5h8.5a3 3 0 0 1 3 3v8H6a3 3 0 0 1-3-3z"/><path d="M6 4.5v11m3-8h3m-3 3h3"/></svg>, label: "Thư viện ôn tập", mobileLabel: "Tài liệu" },
  { id: "journal", icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5h12v15H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z"/><path d="M7 7h7m-7 4h7m-7 4h4"/></svg>, label: "Nhật ký học tập", mobileLabel: "Nhật ký" },
  { id: "experiments", icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3v7l4 2.5M17 8a7.5 7.5 0 1 1-3-4"/><path d="M14 2.5h4v4"/></svg>, label: "Lịch sử phiên học", mobileLabel: "Lịch sử" },
  { id: "report", icon: <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 3.5v13h14" /><path d="M6 13v-3m4 3V6m4 7V8" strokeLinecap="round" /></svg>, label: "Báo cáo", mobileLabel: "Báo cáo" },
];

type Go = (view: string) => void;

export function AdventureSidebar({ view, firstUseNeedsWorkspace, user, go }: {
  view: string;
  firstUseNeedsWorkspace: boolean;
  user: User | null;
  go: Go;
}) {
  return (
    <aside className="sidebar">
      <a
        className="brand"
        href="/"
        aria-disabled={firstUseNeedsWorkspace}
        tabIndex={firstUseNeedsWorkspace ? -1 : undefined}
        onClick={(e) => {
          e.preventDefault();
          if (firstUseNeedsWorkspace) return;
          go("station");
        }}
      >
        <span className="brand-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M5 27V6l11 11L27 6v21" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><path d="M10 22h12" stroke="#8fc09a" strokeWidth="2" strokeLinecap="round"/></svg></span>
        <span>
          viễn du<small>HỌC TẬP · KHÁM PHÁ</small>
        </span>
      </a>
        <div className="nav-heading">KHÔNG GIAN CỦA BẠN</div>
      <nav aria-label="Điều hướng chính">
        {nav.map((n) => {
          if (firstUseNeedsWorkspace && n.id !== "station") return null;
          return (
            <button
              key={n.id}
              className={view === n.id ? "nav active" : "nav"}
              data-mobile-label={n.mobileLabel}
              aria-current={view === n.id ? "page" : undefined}
              aria-label={n.label}
              disabled={firstUseNeedsWorkspace}
              onClick={() => go(n.id)}
            >
              <span aria-hidden="true">{n.icon}</span>
              {n.label}
              {n.id === "station" && <i />}
            </button>
          );
        })}
      </nav>
      <div className="sidebar-bottom">
        <div className="little-ticket">
          <span>✧ Mỗi ngày một chút</span>
          <p>
            Không cần đi thật nhanh.
            <br />
            Chỉ cần tiếp tục hành trình.
          </p>
        </div>
        <button className="account" disabled={firstUseNeedsWorkspace} onClick={() => go("account")}>
          <span className="avatar">{(user?.name ?? "B")[0]}</span>
          <span>
            {user?.name ?? "Bạn lữ hành"}
            <small>
              {user ? "Tài khoản của bạn" : "Đang học trên thiết bị này"}
            </small>
          </span>
          <span>↗</span>
        </button>
      </div>
    </aside>
  );
}

export function AdventureTopbar({ view, firstUseNeedsWorkspace, user, online, authOffline, needsLogin, go }: {
  view: string;
  firstUseNeedsWorkspace: boolean;
  user: User | null;
  online: boolean;
  authOffline: boolean;
  needsLogin: boolean;
  go: Go;
}) {
  return (
    <header className="topbar">
      <span>
        Không gian học tập <span className="slash">/</span>{" "}
        <strong>
          {nav.find((n) => n.id === view)?.label ??
            (
              {
                lesson: "Bài học",
                map: "Bản đồ hành trình",
                carriage: "Toa của tôi",
                ticket: "Chuẩn bị",
                focus: "Chuyến đang chạy",
                summary: "Thành quả",
                account: "Tài khoản",
                admin: "Quản trị",
              } as Record<string, string>
            )[view] ??
            "Ga chính"}
        </strong>
      </span>
      <div className="top-actions">
        <ThemeToggle />
        <span className={`connection ${online && !authOffline && !needsLogin ? "" : "offline"}`}>
          {firstUseNeedsWorkspace
            ? "Hướng dẫn có thể bỏ qua"
            : online && !authOffline && !needsLogin
            ? "Trực tuyến"
            : needsLogin
              ? "Đăng nhập lại"
              : "Đang offline"}
        </span>
        <button
          aria-label="Mở tài khoản"
          className="avatar"
          disabled={firstUseNeedsWorkspace}
          onClick={() => go("account")}
        >
          {(user?.name ?? "B")[0]}
        </button>
      </div>
    </header>
  );
}
