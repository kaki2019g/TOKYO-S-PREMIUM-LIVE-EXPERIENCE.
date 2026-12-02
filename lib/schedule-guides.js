export const siteUrl = "https://tokyo-s-premium-live-experience.pages.dev/";

const defaultImage = "/assets/venues/blue-note-tokyo.jpg";
const weekendPath = "/guide/weekend/";

export const scheduleGuides = {
  [weekendPath]: {
    title: "今週末の東京ジャズライブ・公演スケジュール",
    label: "今週末の公演",
    description: "今週末にブルーノート東京、コットンクラブ、ビルボードライブ東京で行われるジャズや生演奏の公演を、日付順に確認できます。",
    image: defaultImage,
  },
  "/guide/blue-note-tokyo/": {
    venue: "blue-note",
    label: "ブルーノート東京",
    title: "ブルーノート東京の公演スケジュール",
    description: "ブルーノート東京（Blue Note Tokyo）の公演日、出演者、開演時刻をチェック。公演ごとの公式詳細・予約ページも確認できます。",
    image: defaultImage,
  },
  "/guide/cotton-club/": {
    venue: "cotton-club",
    label: "コットンクラブ",
    title: "コットンクラブの公演スケジュール",
    description: "東京・丸の内のコットンクラブ（Cotton Club）の公演日、出演者、開演時刻をチェック。公演ごとの公式詳細・予約ページも確認できます。",
    image: "/assets/venues/cotton-club.jpg",
  },
  "/guide/billboard-live-tokyo/": {
    venue: "billboard",
    label: "ビルボードライブ東京",
    title: "ビルボードライブ東京の公演スケジュール",
    description: "ビルボードライブ東京（Billboard Live Tokyo）の公演日、出演者、開演時刻をチェック。公演ごとの公式詳細・予約ページも確認できます。",
    image: "/assets/venues/billboard-live-tokyo.webp",
  },
};

const tokyoDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });
const calendarLabel = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "UTC", year: "numeric", month: "long", day: "numeric", weekday: "short",
});
const monthLabel = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "UTC", year: "numeric", month: "long",
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function pageUrl(pathname) {
  return new URL(pathname, siteUrl).href;
}

function searchAndShareMetadata(pathname, { title, description, image }) {
  return `<link rel="canonical" href="${pageUrl(pathname)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="LIVE SCHEDULE" />
    <meta property="og:locale" content="ja_JP" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${pageUrl(pathname)}" />
    <meta property="og:image" content="${pageUrl(image)}" />
    <meta name="twitter:card" content="summary_large_image" />`;
}

export function renderScheduleHome(html) {
  return html.replace("<!-- search-and-share-metadata -->", searchAndShareMetadata("/", {
    title: "東京のジャズライブ・公演スケジュール3会場",
    description: "ブルーノート東京、コットンクラブ、ビルボードライブ東京の公演をまとめて探せます。",
    image: defaultImage,
  }));
}

function getWeekend(today) {
  // UTC is only used for arithmetic on the Tokyo calendar date.
  const saturday = new Date(`${today}T00:00:00Z`);
  const day = saturday.getUTCDay();
  saturday.setUTCDate(saturday.getUTCDate() + (day === 0 ? -1 : 6 - day));
  const sunday = new Date(saturday);
  sunday.setUTCDate(sunday.getUTCDate() + 1);
  return [saturday.toISOString().slice(0, 10), sunday.toISOString().slice(0, 10)];
}

function renderEvent(event, venues) {
  const date = calendarLabel.format(new Date(`${event.date}T00:00:00Z`));
  const name = Object.values(scheduleGuides).find((guide) => guide.venue === event.venue)?.label;
  const shows = event.shows.length ? `開演 ${event.shows.join(" / ")}` : "開演時刻は公式ページで確認";
  const officialLink = /^https:\/\//i.test(event.url)
    ? `<a href="${escapeHtml(event.url)}" target="_blank" rel="noreferrer">公式詳細・予約<span class="sr-only">（${escapeHtml(event.title)}）</span></a>`
    : "";
  return `<li class="guide-event">
    <div class="guide-event-meta"><time datetime="${event.date}">${date}</time> · ${escapeHtml(name || venues[event.venue]?.name || "")}</div>
    <h3>${escapeHtml(event.title)}</h3>
    <p>${escapeHtml(shows)}</p>
    ${officialLink}
  </li>`;
}

export function renderScheduleGuide(pathname, { events, venues }, now = new Date()) {
  const guide = scheduleGuides[pathname];
  const today = tokyoDate.format(now);
  const weekend = pathname === weekendPath ? getWeekend(today) : null;
  const upcoming = events.filter((event) => event.date >= today && (
    weekend ? event.date >= weekend[0] && event.date <= weekend[1] : event.venue === guide.venue
  )).sort((a, b) => a.date.localeCompare(b.date) || (a.shows[0] || "").localeCompare(b.shows[0] || ""));

  const byMonth = new Map();
  for (const event of upcoming) {
    const month = event.date.slice(0, 7);
    if (!byMonth.has(month)) byMonth.set(month, []);
    byMonth.get(month).push(renderEvent(event, venues));
  }
  const listings = [...byMonth].map(([month, items]) => `<section class="guide-month">
    <h2>${monthLabel.format(new Date(`${month}-01T00:00:00Z`))}の公演</h2>
    <ul>${items.join("\n")}</ul>
  </section>`).join("\n");
  const range = weekend?.map((day) => calendarLabel.format(new Date(`${day}T00:00:00Z`))).join(" 〜 ");
  const shareText = `${guide.title} ${pageUrl(pathname)}`;
  const xUrl = new URL("https://twitter.com/intent/tweet");
  xUrl.searchParams.set("text", guide.title);
  xUrl.searchParams.set("url", pageUrl(pathname));
  const lineUrl = `https://line.me/R/share?${encodeURIComponent(shareText)}`;

  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content="${escapeHtml(guide.description)}" />
    <title>${escapeHtml(guide.title)} | LIVE SCHEDULE</title>
    ${searchAndShareMetadata(pathname, guide)}
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="site-logo" href="/"><span class="logo-square" aria-hidden="true">L</span><strong>LIVE SCHEDULE</strong></a>
    </header>
    <main class="guide-page">
      <a class="guide-link" href="/#schedule">← 3会場の公演カレンダー</a>
      <h1>${escapeHtml(guide.title)}</h1>
      <p>${escapeHtml(guide.description)}</p>
      ${range ? `<p class="guide-date-range">${range}</p>` : ""}
      <div class="guide-share">
        <a href="${escapeHtml(lineUrl)}" target="_blank" rel="noreferrer">LINEで共有</a>
        <a href="${escapeHtml(xUrl.href)}" target="_blank" rel="noreferrer">Xで共有</a>
      </div>
      ${listings || "<p class=\"guide-month\">現在掲載中の公演はありません。</p>"}
      <p class="guide-note">このページは非公式の公演ガイドです。最新の開演時刻、料金、空席状況は会場の公式ページでご確認ください。</p>
      <nav class="guide-directory" aria-label="ほかの公演スケジュール">
        <ul>${Object.entries(scheduleGuides).filter(([url]) => url !== pathname).map(([url, item]) =>
          `<li><a href="${url}">${escapeHtml(item.label)} <span aria-hidden="true">→</span></a></li>`).join("\n")}</ul>
      </nav>
    </main>
    <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "0ea1b4712ba44fea857befa2c88cf7c9"}'></script>
  </body>
</html>\n`;
}

export function renderSitemap() {
  const entries = ["/", ...Object.keys(scheduleGuides)].map((pathname) =>
    `  <url><loc>${pageUrl(pathname)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
}

export const robotsTxt = `User-agent: *\nAllow: /\nSitemap: ${pageUrl("/sitemap.xml")}\n`;
