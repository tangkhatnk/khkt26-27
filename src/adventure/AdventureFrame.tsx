import type { User } from "@/services/contracts";
import { TrainIcon } from "./icons";
import { ThemeToggle } from "./theme";

export const nav = [
  { id: "station", icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 7.5 10 3l6.5 4.5v9h-13v-9Z"/><path d="M8 16.5v-5h4v5"/></svg>, label: "Hành trình", mobileLabel: "Hành trình" },
  { id: "library", icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4.5h8.5a3 3 0 0 1 3 3v8H6a3 3 0 0 1-3-3z"/><path d="M6 4.5v11m3-8h3m-3 3h3"/></svg>, label: "Thư viện ôn tập", mobileLabel: "Tài liệu" },
  { id: "journal", icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5h12v15H5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2Z"/><path d="M7 7h7m-7 4h7m-7 4h4"/></svg>, label: "Nhật ký học tập", mobileLabel: "Nhật ký" },
  { id: "experiments", icon: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3v7l4 2.5M17 8a7.5 7.5 0 1 1-3-4"/><path d="M14 2.5h4v4"/></svg>, label: "Lịch sử phiên học", mobileLabel: "Lịch sử" },
  { id: "report", icon: <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 3.5v13h14" /><path d="M6 13v-3m4 3V6m4 7V8" strokeLinecap="round" /></svg>, label: "Báo cáo", mobileLabel: "Báo cáo" },
];

type Go = (view: string) => void;

const journeyViews = new Set(["station", "ticket", "lesson", "map", "carriage", "focus", "summary"]);
const navSection = (view: string) => journeyViews.has(view) ? "station" : view;
// These pages already name the current station in their own content.
const stationShownInPage = new Set(["station", "ticket", "map"]);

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
        <span className="brand-icon" aria-hidden="true"><svg viewBox="6 8 36 30" fill="none"><path d="M8 35h32" stroke="var(--rail-line)" strokeWidth="3" strokeLinecap="round"/><rect x="12" y="19" width="24" height="14" rx="4" fill="var(--primary)"/><path d="M13 18h23" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round"/><rect x="26" y="21" width="7" height="7" rx="1" fill="var(--rail-text)"/><rect x="16" y="12" width="4" height="7" rx="1" fill="var(--primary)"/><circle cx="17" cy="33" r="4" fill="var(--accent)" stroke="var(--rail-bg)" strokeWidth="2"/><circle cx="32" cy="33" r="4" fill="var(--accent)" stroke="var(--rail-bg)" strokeWidth="2"/></svg></span>
        <span className="brand-name">Viễn Du</span>
      </a>
      <nav aria-label="Điều hướng chính">
        {nav.map((n) => {
          if (firstUseNeedsWorkspace && n.id !== "station") return null;
          const current = navSection(view) === n.id;
          return (
            <button
              key={n.id}
              className={current ? "nav active" : "nav"}
              data-mobile-label={n.mobileLabel}
              aria-current={current ? "page" : undefined}
              aria-label={n.label}
              disabled={firstUseNeedsWorkspace}
              onClick={() => go(n.id)}
            >
              <span aria-hidden="true">{n.icon}</span>
              {n.label}
            </button>
          );
        })}
      </nav>
      <div className="sidebar-bottom">
        <button className="account" disabled={firstUseNeedsWorkspace} onClick={() => go("account")}>
          <span className="avatar">{(user?.name ?? "B")[0]}</span>
          <span>
            {user?.name ?? "Bạn lữ hành"}
            <small>
              {user ? "Tài khoản của bạn" : "Đang học trên thiết bị này"}
            </small>
          </span>
          <svg className="account__chevron" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>
        </button>
      </div>
    </aside>
  );
}

export function AdventureTopbar({ view, station, firstUseNeedsWorkspace, user, online, authOffline, needsLogin, go }: {
  view: string;
  /** The current station's name; left out while the first-use guide runs. */
  station?: string;
  firstUseNeedsWorkspace: boolean;
  user: User | null;
  online: boolean;
  authOffline: boolean;
  needsLogin: boolean;
  go: Go;
}) {
  return (
    <header className="topbar night-surface">
      <span className="topbar__trail">
        {navSection(view) !== view && <>
          <span>{nav.find((n) => n.id === navSection(view))?.label}</span>
          <span className="slash" aria-hidden="true">/</span>
        </>}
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
            "Hành trình"}
        </strong>
      </span>
      <div className="top-actions">
        {station && !stationShownInPage.has(view) && (
          <button type="button" className="topbar-station" aria-label={`Ga hiện tại: ${station}. Mở bản đồ`} onClick={() => go("map")}>
            <TrainIcon />
            <span>{station}</span>
          </button>
        )}
        <ThemeToggle />
        <span className={`connection ${online && !authOffline && !needsLogin ? "" : "offline"}`}>
          <i aria-hidden="true" />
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
