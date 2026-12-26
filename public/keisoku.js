// アクセス解析（GA4）。いわてデータとみやぎデータで同じ中身。サイトごとの違いは読み込みタグの data-id と data-host だけ。
// 分野（人口・学校など）と市町村を付けて送る。個人の情報は送らない。
// 自分の閲覧を数えないとき：そのサイトを ?ga=off で一度開く（戻すときは ?ga=on）。
(() => {
  const { id, host } = document.currentScript.dataset;
  if (!id || location.hostname !== host) return;
  try {
    const q = new URLSearchParams(location.search).get('ga');
    if (q === 'off') localStorage.setItem('ga-off', '1'); else if (q === 'on') localStorage.removeItem('ga-off');
    if (localStorage.getItem('ga-off')) return;
  } catch {}

  // パンくず「ホーム / 分野 / 市町村」から読む
  const page = () => {
    const bc = [...document.querySelectorAll('.breadcrumb li')].map((e) => e.textContent.trim());
    return {
      page_type: location.pathname === '/' ? 'トップ' : bc[1] || 'その他',
      page_city: bc.slice(2).find((n) => /^[^\s]{1,8}[市町村]$/.test(n)),
    };
  };

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  let now = page(), path = location.pathname, timer;
  // 独自の項目は config や set で渡しても GA4 に届かないので、イベント1件ごとに付ける
  const send = (name, more) => gtag('event', name, { ...now, ...more });
  gtag('js', new Date());
  gtag('config', id);
  // ページが見られた1回分。分野別・市町村別の集計はこれを数える（page_view には分野と市町村が付かない）
  send('area_view');
  // 画面を読み直さずに移動したとき。新しいページの中身が出てから分野と市町村を読み直す
  const moved = () => {
    if (location.pathname === path) return;
    path = location.pathname; clearTimeout(timer);
    timer = setTimeout(() => { now = page(); send('area_view'); }, 800);
  };
  for (const k of ['pushState', 'replaceState']) { const f = history[k]; history[k] = function (...a) { const r = f.apply(this, a); moved(); return r; }; }
  addEventListener('popstate', moved);
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` }));

  // 自社のほかのサイトへ送ったクリック。CSV・Excel のダウンロードは GA4 が自動で数える（file_download）
  const OWN = /(^|\.)(beak-promo\.jp|gaiheki-tosou\.net|kazai-seiri\.com|okuri-dandori\.com|machi-shika\.com|homyhome\.jp|jutaku-setsumeikai\.jp|jimotowari-iwate\.jp|waza-waza\.net|iwate-data\.com|miyagi-data\.com)$/;
  document.addEventListener('click', (e) => {
    const a = e.target instanceof Element && e.target.closest('a[href]');
    if (a && a.hostname !== location.hostname && OWN.test(a.hostname)) send('media_click', { link_domain: a.hostname });
  }, true);
})();
