import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
let vite;
let ExperimentRunList;
let ExperimentRunListView;
let ExperimentResults;
let formatExperimentDuration;
let experimentStudySeconds;
let experimentRunHasCorrections;

before(async () => {
  vite = await createServer({
    configFile: resolve(projectRoot, "vite.config.ts"),
    configLoader: "runner",
    cacheDir: resolve(projectRoot, "node_modules/.vite-experiment-results-tests"),
    appType: "custom",
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ ExperimentRunList, ExperimentRunListView, ExperimentResults, formatExperimentDuration, experimentStudySeconds, experimentRunHasCorrections } = await vite.ssrLoadModule("/src/adventure/ExperimentResults.tsx"));
});

after(async () => {
  await vite?.close();
});

const fixture = {
  id: "run-1",
  tripCode: "V-1234567890AB",
  testerCode: "TESTER-PRIVATE-42",
  topic: "biology",
  // This summary is the only goal text exposed by the public history projection.
  goalSummary: "Ôn tập cấu trúc tế bào và chức năng của các bào quan",
  goal: "RAW PRIVATE GOAL MUST NOT RENDER",
  targetSeconds: 90 * 60,
  elapsedSeconds: 100 * 60,
  focusedSeconds: 82 * 60,
  studyElapsedSeconds: 78 * 60,
  distractions: 3,
  breakSeconds: 8 * 60,
  plannedBreakSeconds: 10 * 60,
  plannedBreakCount: 1,
  deviceCategory: "tablet",
  completed: false,
  quizScore: 4,
  quizTotal: 5,
  startedAt: "2026-10-21T03:05:00.000Z",
  endedAt: "2026-10-21T04:45:00.000Z",
};

const renderRunList = (runs = [fixture], openRunId = runs[0]?.id ?? null) => renderToStaticMarkup(
  React.createElement(ExperimentRunListView, { runs, openRunId, onToggle() {} }),
);

test("history uses compact semantic columns while retaining every run detail", () => {
  const markup = renderRunList();

  assert.match(markup, /<caption>Lịch sử các phiên học đã lưu/u);
  for (const heading of ["Mã chuyến", "Khởi hành", "Chủ đề", "Thời gian học", "Hiệu suất", "Tóm tắt mục tiêu", "Quiz"]) {
    assert.match(markup, new RegExp(`<th[^>]*>${heading}</th>`, "u"));
  }
  assert.match(markup, /class="experiment-trip-code"[^>]*>V-1234567890AB/u);
  const focusCells = [...markup.matchAll(/<div class="experiment-time-summary">([\s\S]*?)<\/div>/gu)].map(([, body]) => body);
  assert.equal(focusCells.length, 2);
  for (const cell of focusCells) {
    assert.match(cell, /<strong>1 giờ 22 phút<\/strong>/u);
    assert.match(cell, /<span class="experiment-run-card__meta">Mục tiêu: 1 giờ 30 phút · 1 lượt nghỉ<\/span>/u);
    assert.equal((cell.match(/<span\b/gu) ?? []).length, 1);
    assert.doesNotMatch(cell, /tổng chuyến|dự kiến|giải lao/u);
  }
  const efficiencyCells = [...markup.matchAll(/<div class="experiment-efficiency-summary">([\s\S]*?)<\/div>/gu)].map(([, body]) => body);
  assert.equal(efficiencyCells.length, 2);
  for (const cell of efficiencyCells) {
    assert.match(cell, /<strong>105%<\/strong>/u);
    assert.doesNotMatch(cell, /<span\b|1 giờ 22 phút/u);
  }
  assert.match(markup, /<dt>Khoảng học đã diễn ra \(không tính nghỉ\)<\/dt><dd>1 giờ 18 phút<\/dd>/u);
  assert.match(markup, /<dt>Thời lượng chuyến<\/dt><dd>1 giờ 40 phút<\/dd>/u);
  assert.match(markup, /<dt>Thời gian thực học<\/dt><dd>1 giờ 22 phút<\/dd>/u);
  assert.match(markup, /<dt>Mục tiêu thời gian<\/dt><dd>1 giờ 30 phút<\/dd>/u);
  assert.match(markup, /<dt>Giải lao thực tế<\/dt><dd>8 phút<\/dd>/u);
  assert.match(markup, /<dt>Giải lao dự kiến<\/dt><dd>10 phút<\/dd>/u);
  assert.match(markup, /4\/5 điểm/u);
  for (const detail of ["TESTER-PRIVATE-42", "iPad/Tablet", "3 lần", "Ôn tập cấu trúc tế bào và chức năng của các bào quan"]) {
    assert.match(markup, new RegExp(detail, "u"));
  }
  assert.doesNotMatch(markup, /RAW PRIVATE GOAL MUST NOT RENDER|80%|Đăng công khai|Đạt mục tiêu|Chưa đạt mục tiêu/u);
  assert.match(markup, /class="experiment-details-toggle"[^>]*aria-expanded="true"/u);
  assert.doesNotMatch(markup, /<details\b/u);
  assert.match(markup, /<dt>Bắt đầu \(giờ địa phương của bạn\)<\/dt><dd><time dateTime="2026-10-21T03:05:00\.000Z">[^<]*:\d{2}:\d{2}[^<]*<\/time>/u);
  assert.match(markup, /<dt>Kết thúc \(giờ địa phương của bạn\)<\/dt><dd><time dateTime="2026-10-21T04:45:00\.000Z">[^<]*:\d{2}:\d{2}[^<]*<\/time>/u);
});

test("history details retain the full anonymous ID and the complete duration text", () => {
  const fullAnonymousId = "0123456789abcdef".repeat(4);
  const run = {
    ...fixture,
    id: fullAnonymousId,
    targetSeconds: 15 * 60,
    elapsedSeconds: 15 * 60,
    studyElapsedSeconds: 15 * 60,
  };
  const markup = renderRunList([run]);

  assert.match(markup, new RegExp(`<dt>ID chuyến ẩn danh</dt><dd><code>${fullAnonymousId}</code></dd>`, "u"));
  assert.match(markup, /<dt>Khoảng học đã diễn ra \(không tính nghỉ\)<\/dt><dd>15 phút<\/dd>/u);
});

test("trip code and details control occupy separate rows in the first history column", () => {
  const markup = renderRunList();

  assert.match(markup, /<td class="experiment-code-cell"><div class="experiment-code-actions"><code class="experiment-trip-code">V-1234567890AB<\/code><button class="experiment-details-toggle"/u);
});

test("expanded details use the open right side for a static decorative route illustration", () => {
  const markup = renderRunList();
  const illustration = markup.match(/<div class="experiment-details-art" aria-hidden="true">([\s\S]*?)<\/div>/u)?.[1];

  assert.match(markup, /class="experiment-details-layout"/u);
  assert.ok(illustration, "expanded details include a decorative, assistive-technology-hidden illustration");
  assert.match(illustration, /<svg[^>]*viewBox="0 0 360 260"/u);
  assert.doesNotMatch(illustration, /V-1234567890AB|TESTER-PRIVATE-42|Ôn tập cấu trúc tế bào/u);
  assert.equal((markup.match(/class="experiment-details-art" aria-hidden="true"/gu) ?? []).length, 2);
});

test("history explains that saved sessions appear automatically and summarizes goal privacy", () => {
  const markup = renderToStaticMarkup(React.createElement(ExperimentResults));

  assert.match(markup, /<h1>Lịch sử phiên học<\/h1>/u);
  assert.match(markup, /phiên đã lưu tự động xuất hiện/u);
  assert.match(markup, /tối đa 200 ký tự/u);
  assert.match(markup, /Tránh ghi thông tin riêng tư vào mục tiêu/u);
  assert.match(markup, /Nếu bạn xác nhận chia sẻ tóm tắt tài liệu, bản đó sẽ hiện dưới mục tiêu/u);
  assert.match(markup, /CSV không chứa tóm tắt/u);
  assert.match(markup, /email, mã tài khoản, tên tệp, nội dung nguồn và câu trả lời chi tiết không được gửi thành các trường riêng/u);
  assert.match(markup, /Khoảng học đã diễn ra không tính giờ nghỉ; thời gian thực học không tính xao nhãng/u);
  assert.doesNotMatch(markup, /chọn công khai|Phiên riêng tư|Mức hoàn thành là tự đánh giá/u);
});

test("history provides a labeled mobile card layout for the same trip", () => {
  const markup = renderToStaticMarkup(React.createElement(ExperimentRunList, { runs: [fixture] }));
  assert.match(markup, /class="experiment-run-cards" aria-label="Lịch sử chuyến đã lưu"/u);
  assert.match(markup, /class="experiment-run-card"/u);
  assert.match(markup, /class="experiment-run-card__metrics"/u);
  assert.match(markup, /<h3[^>]*>Sinh học/u);
  assert.match(markup, /<span class="experiment-run-card__metric-label">Thời gian học<\/span>/u);
  assert.match(markup, /class="experiment-quiz-badge experiment-quiz-badge--scored"/u);
  assert.match(markup, /<div class="experiment-goal-summary"><span>Ôn tập cấu trúc tế bào và chức năng của các bào quan<\/span><\/div>/u);
});

test("history shows only an explicitly shared document summary beneath its goal in table, detail, and card", () => {
  const shared = "Learner-approved public document summary";
  const markup = renderRunList([{ ...fixture, documentSummary: shared }]);
  assert.equal((markup.match(new RegExp(shared, "gu")) ?? []).length, 4);
  assert.match(markup, /<div class="experiment-goal-summary"><span>Ôn tập cấu trúc tế bào và chức năng của các bào quan<\/span><p class="experiment-document-summary">Learner-approved public document summary<\/p><\/div>/u);

  const withoutShare = renderRunList();
  assert.doesNotMatch(withoutShare, /experiment-document-summary|Learner-approved public document summary/u);
  assert.doesNotMatch(withoutShare, /Tóm tắt tài liệu/u);
});

test("history handles a missing quiz and missing optional timing values accessibly", () => {
  const markup = renderRunList([{
    ...fixture, quizScore: null, quizTotal: null, breakSeconds: undefined,
    plannedBreakSeconds: undefined, studyElapsedSeconds: undefined,
  }]);
  assert.match(markup, /class="experiment-quiz-badge experiment-quiz-badge--pending"[^>]*>Chưa làm/u);
  assert.match(markup, /Chưa có thời gian giải lao/u);
  assert.match(markup, /Chưa ghi nhận khoảng học đã diễn ra/u);
  assert.match(markup, /Mục tiêu: 1 giờ 30 phút · 1 lượt nghỉ/u);
});

test("public history keeps corrected timing provenance without inferring goal achievement", () => {
  const markup = renderRunList([{
      ...fixture,
      breakSeconds: 0,
      correctionFlags: {
        topic: false, targetSeconds: true, elapsedSeconds: true, actualStudySeconds: true,
        focusedSeconds: false, actualBreakSeconds: false, distractions: false, quizResult: false,
      },
    }]);

  assert.match(markup, /<dt>Giải lao thực tế<\/dt><dd>0 giây<\/dd>/u);
  assert.doesNotMatch(markup, /<dt>Trạng thái mục tiêu|Đạt mục tiêu|Chưa đạt mục tiêu/u);
  assert.match(markup, /Mốc bắt đầu và kết thúc.*dữ kiện đo ban đầu.*thời lượng chuyến đã được hiệu chỉnh/u);
  assert.doesNotMatch(markup, /theo đồng hồ/u);
});

test("history reports no efficiency when study denominator is absent or non-positive", () => {
  const markup = renderToStaticMarkup(React.createElement(ExperimentRunList, {
    runs: [
      { ...fixture, studyElapsedSeconds: 0 },
      { ...fixture, studyElapsedSeconds: undefined },
    ],
  }));
  assert.equal((markup.match(/<strong>Chưa có dữ liệu hiệu suất<\/strong>/gu) ?? []).length, 4);
  assert.doesNotMatch(markup, /Hiệu suất: 105%/u);
});

test("history displays focused seconds and rounded efficiency as the only primary metrics", () => {
  const markup = renderToStaticMarkup(React.createElement(ExperimentRunList, {
    runs: [{ ...fixture, focusedSeconds: 46, studyElapsedSeconds: 60, targetSeconds: 120 }],
  }));
  assert.equal((markup.match(/<strong>46 giây<\/strong>/gu) ?? []).length, 2);
  assert.equal((markup.match(/<strong>77%<\/strong>/gu) ?? []).length, 2);
  assert.equal((markup.match(/<span class="experiment-run-card__meta">Mục tiêu: 2 phút · 1 lượt nghỉ<\/span>/gu) ?? []).length, 2);
});

test("one shared disclosure state expands a full-width sibling row and its matching mobile card", () => {
  const second = { ...fixture, id: "run-2", tripCode: "V-SECOND" };
  const markup = renderRunList([fixture, second], fixture.id);

  assert.match(markup, /<tr><td class="experiment-code-cell">[\s\S]*?<button class="experiment-details-toggle"[^>]*aria-expanded="true"[^>]*>Ẩn chi tiết<\/button>[\s\S]*?<\/tr><tr class="experiment-details-row"><td colSpan="7"><div id="experiment-details-table-run-1"/u);
  assert.match(markup, /<article class="experiment-run-card"[\s\S]*?<button class="experiment-details-toggle"[^>]*aria-expanded="true"[^>]*>Ẩn chi tiết<\/button>/u);
  assert.match(markup, /<div id="experiment-details-card-run-1" class="experiment-details experiment-details-content">/u);
  assert.equal((markup.match(/class="experiment-details-toggle"[^>]*aria-expanded="true"/gu) ?? []).length, 2);
  assert.equal((markup.match(/class="experiment-details-toggle"[^>]*aria-expanded="false"/gu) ?? []).length, 2);
  assert.equal((markup.match(/class="experiment-details-row"/gu) ?? []).length, 1);
  assert.equal((markup.match(/<dt>ID chuyến ẩn danh<\/dt>/gu) ?? []).length, 2);
  assert.doesNotMatch(markup, /<details\b/u);
});

test("collapsed trip details stay out of both table and mobile card content", () => {
  const markup = renderRunList([fixture], null);
  assert.equal((markup.match(/class="experiment-details-toggle"[^>]*aria-expanded="false"/gu) ?? []).length, 2);
  assert.doesNotMatch(markup, /class="experiment-details-row"|experiment-details-content/u);
});

test("history does not guess a planned break count from elapsed or break seconds", () => {
  const markup = renderToStaticMarkup(React.createElement(ExperimentRunList, {
    runs: [{ ...fixture, plannedBreakCount: null, plannedBreakSeconds: 0, breakSeconds: 8 * 60 }],
  }));
  assert.match(markup, /Mục tiêu: 1 giờ 30 phút · Chưa ghi nhận lượt nghỉ/u);
  assert.doesNotMatch(markup, /0 lượt nghỉ/u);
});

test("public history shows a concise correction flag without exposing private fields", () => {
  const markup = renderToStaticMarkup(React.createElement(ExperimentRunList, {
    runs: [{
      ...fixture,
      correctionFlags: {
        topic: false, targetSeconds: false, elapsedSeconds: false, actualStudySeconds: false,
        focusedSeconds: false, actualBreakSeconds: false, distractions: false, quizResult: true,
        ownerId: true,
      },
      goal: "Không được công khai mục tiêu riêng",
      ownerId: "private-owner-id",
      materials: ["private-material-name.pdf"],
    }],
  }));

  assert.match(markup, /Đã hiệu chỉnh/u);
  assert.doesNotMatch(markup, /Không được công khai mục tiêu riêng/u);
  assert.doesNotMatch(markup, /private-owner-id/u);
  assert.doesNotMatch(markup, /private-material-name\.pdf/u);
  assert.equal(experimentRunHasCorrections({ ownerId: true }), false);
  assert.equal(experimentRunHasCorrections({ quizResult: true }), true);
});

test("a goal-only correction is marked while the row keeps only its summary", () => {
  const markup = renderToStaticMarkup(React.createElement(ExperimentRunList, {
    runs: [{ ...fixture, goalSummary: "Revised short goal", goal: "RAW CORRECTED GOAL",
      correctionFlags: {
        goal: true, topic: false, targetSeconds: false, elapsedSeconds: false, actualStudySeconds: false,
        focusedSeconds: false, actualBreakSeconds: false, distractions: false, quizResult: false,
      } }],
  }));

  assert.match(markup, /<th[^>]*>Tóm tắt mục tiêu<\/th>/u);
  assert.match(markup, /Revised short goal/u);
  assert.match(markup, /Đã hiệu chỉnh/u);
  assert.doesNotMatch(markup, /RAW CORRECTED GOAL/u);
  assert.equal(experimentRunHasCorrections({ goal: true }), true);
});

test("duration values stay human-readable and legacy study time excludes known rests", () => {
  assert.equal(formatExperimentDuration(0), "0 giây");
  assert.equal(formatExperimentDuration(65), "1 phút 5 giây");
  assert.equal(formatExperimentDuration(3900), "1 giờ 5 phút");
  assert.equal(formatExperimentDuration(193), "3 phút 13 giây");
  assert.equal(formatExperimentDuration(3605), "1 giờ 5 giây");
  assert.equal(formatExperimentDuration(3665), "1 giờ 1 phút 5 giây");
  assert.equal(formatExperimentDuration(-30), "0 giây");
  assert.equal(formatExperimentDuration(Number.NaN), "0 giây");
  assert.equal(experimentStudySeconds({ ...fixture, studyElapsedSeconds: undefined }), 92 * 60);
});
