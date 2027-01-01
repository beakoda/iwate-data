import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { SITE } from '@/lib/data';
import { NAV_GROUPS, USE_LINKS } from '@/lib/nav';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} — 岩手県 市町村×業種の統計データ`, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: {url:'./',  siteName: SITE.name, locale: 'ja_JP', type: 'website' },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <a className="skip" href="#main">本文へ移動</a>
        <header className="site-header">
          <div className="container">
            <Link href="/" className="brand"><span className="brand-mark" aria-hidden="true">岩</span><span className="brand-text">{SITE.name}<span className="brand-sub">岩手県33市町村の統計</span></span></Link>
            <nav className="gnav" aria-label="主要ナビゲーション">
              <details className="menu">
                <summary>分野で探す</summary>
                <div className="menu-panel">
                  {NAV_GROUPS.map(g => (
                    <div key={g.id} className="menu-group">
                      <p className="menu-title">{g.title}</p>
                      <ul>{g.items.map(i => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}</ul>
                    </div>
                  ))}
                  <div className="menu-group">
                    <p className="menu-title">まとめて使う</p>
                    <ul>{USE_LINKS.map(i => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}</ul>
                  </div>
                </div>
              </details>
              {USE_LINKS.map(i => <Link key={i.href} href={i.href} className="gnav-link">{i.label}</Link>)}
            </nav>
          </div>
        </header>
        <main id="main" className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">
            <div className="footer-grid">
              <div className="footer-about">
                <p className="footer-brand">{SITE.name}</p>
                <p>政府統計（e-Stat）と岩手県内の公開データを、33市町村の粒度で再集計して公開しています。</p>
                <p>図表・数値は出典明記のうえ自由に利用できます（CC BY 4.0）。原データの著作権は各統計の作成機関に帰属します。</p>
                <p><Link href="/data/">一括ダウンロード</Link>・<Link href="/mcp/">MCPサーバー</Link>・<a href="/llms.txt">llms.txt</a>・<Link href="/en/" lang="en">English</Link></p>
              </div>
              {NAV_GROUPS.map(g => (
                <div key={g.id}>
                  <p className="footer-title">{g.title}</p>
                  <ul>{g.items.map(i => <li key={i.href}><Link href={i.href}>{i.label}</Link></li>)}</ul>
                </div>
              ))}
            </div>
            <p className="footer-bottom">運営: <a href={SITE.publisherUrl}>{SITE.publisher}</a>（〒020-0121 岩手県盛岡市月が丘1丁目27-45 エンジェルビル3 2F-A　電話 019-613-9381）</p>
            <p className="footer-sister">姉妹サイト: <a href="https://miyagi-data.com/">みやぎデータ（宮城県35市町村の統計）</a></p>
          </div>
        </footer>
        {/* アクセス解析（GA4）。中身は public/keisoku.js */}
        <script defer src="/keisoku.js" data-id="G-EPP3GZH6XP" data-host="iwate-data.com" />
      </body>
    </html>
  );
}
