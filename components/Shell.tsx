import Link from 'next/link';
import { SITE, SOURCES, GENERATED, MUNIS, neighborsOf, type Muni } from '@/lib/data';
import { FAMILIES } from '@/lib/csv';
import localLinks from '@/data/local-links.json';

export function Breadcrumb({ items }: { items: { name: string; href?: string }[] }) {
  const all = [{ name: 'ホーム', href: '/' }, ...items];
  const json = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: all.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, ...(it.href ? { item: SITE.url + it.href } : {}) })),
  };
  return (
    <nav aria-label="パンくずリスト" className="breadcrumb">
      <ol>{all.map((it, i) => <li key={i}>{it.href && i < all.length - 1 ? <Link href={it.href}>{it.name}</Link> : <span aria-current="page">{it.name}</span>}</li>)}</ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />
    </nav>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}

/** 加工の明示が必要な出典（公共データ利用規約1.0 / 政府標準利用規約2.0 系）。
 *  「編集・加工したことの記載」と「国・自治体が作成したかのような公表の禁止」が条件に入っているため、
 *  該当キーを使うページには必ずこの一文を出す。出典キーを足したらここも見直すこと。 */
const PROCESSING: Record<string, string> = {
  // 宮城版の出典はすべて政府統計の公表値（加工の明示が要る個票集計の出典は無い）。足したらここに書く
};

export function SourceBox({ keys, extra }: { keys: string[]; extra?: string[] }) {
  return (
    <section className="sources" id="sources">
      <h2>出典・注記</h2>
      <ul>
        {keys.map(k => <li key={k}><a href={SOURCES[k].url} rel="noopener" target="_blank">{SOURCES[k].name}</a><br /><small>{SOURCES[k].note}</small></li>)}
        {keys.filter(k => PROCESSING[k]).map(k => <li key={`p-${k}`}><small>{PROCESSING[k]}</small></li>)}
        {extra?.map((e, i) => <li key={i}><small>{e}</small></li>)}
      </ul>
      <p><small>数値は出典統計の公表値をそのまま集計したもので、推計・補完は行っていません。最終更新: {GENERATED}</small></p>
    </section>
  );
}

export function CiteBox({ title, path, sentence }: { title: string; path: string; sentence: string }) {
  const url = SITE.url + path;
  return (
    <section className="cite">
      <h2>この統計を引用する</h2>
      <p className="cite-sentence">{sentence}</p>
      <dl>
        <dt>出典表記例</dt>
        <dd><code>{SITE.name}「{title}」（{url}、{GENERATED}閲覧）</code></dd>
        <dt>リンク</dt>
        <dd><code>{`<a href="${url}">${title}</a>`}</code></dd>
      </dl>
      <p><small>本ページの図表・数値は出典を明記のうえ自由に引用・転載できます。元データは各ページの「出典・注記」に記載した公的統計・公開データです。</small></p>
    </section>
  );
}

// 同じ市町村の、姉妹メディアのページ（data/local-links.json。検索に出しているページだけを載せる）
const LOCAL_LABEL = {
  gaiheki: (n: string) => ({ site: '塗装の相場帳', text: `${n}の外壁塗装に使える助成金・補助金`, note: '制度名・補助率・上限額・申請のタイミングを、市町村の公式情報で確認日つきで整理' }),
  kazai: (n: string) => ({ site: '実家じまいガイド', text: `${n}の遺品整理・不用品回収の許可業者`, note: '一般廃棄物収集運搬の許可を、自治体の公開一覧で1社ずつ確認したリスト' }),
  okuri: (n: string) => ({ site: 'おくりの段取り帖', text: `${n}の火葬場・死亡届・葬祭費`, note: '亡くなったあとの手続きの窓口・料金・期限' }),
} as const;
export function LocalMedia({ slug, name, keys, lead }: { slug: string; name: string; keys: (keyof typeof LOCAL_LABEL)[]; lead?: string }) {
  const e = (localLinks as Record<string, Partial<Record<keyof typeof LOCAL_LABEL, string>>>)[slug] ?? {};
  const items = keys.filter(k => e[k]).map(k => ({ k, url: e[k]!, ...LOCAL_LABEL[k](name) }));
  if (!items.length) return null;
  return (
    <section className="sources" aria-label={`${name}の暮らしの手続き`}>
      <h2>{name}の暮らしの手続き・業者を調べる</h2>
      {lead && <p>{lead}</p>}
      <ul>
        {items.map(x => <li key={x.k}><a href={x.url} rel="noopener">{x.text}</a>（{x.site}）— {x.note}</li>)}
      </ul>
      <p><small>いずれも本サイトと同じビークプロモーション株式会社が運営しています。</small></p>
    </section>
  );
}

/** /{family}/{slug}/ → /csv/{family}/{slug}.csv、/{family}/ → /csv/{family}/all.csv（CSVが生成されている分野だけ）。 */
function csvFor(path: string): string | null {
  const mm = path.match(/^\/([a-z]+)\/(?:([a-z0-9-]+)\/)?$/);
  if (!mm || !FAMILIES[mm[1]]) return null;
  const slug = mm[2] ?? 'all';
  if (slug !== 'all' && !MUNIS.some(m => m.slug === slug)) return null;
  return `/csv/${mm[1]}/${slug}.csv`;
}

export function DatasetJsonLd({ name, description, path, keywords, temporal, sourceKeys }:
  { name: string; description: string; path: string; keywords: string[]; temporal: string; sourceKeys: string[] }) {
  const csv = csvFor(path);
  const json = {
    '@context': 'https://schema.org', '@type': 'Dataset', name, description, url: SITE.url + path,
    keywords, temporalCoverage: temporal, spatialCoverage: { '@type': 'Place', name: '宮城県' },
    license: 'https://creativecommons.org/licenses/by/4.0/', inLanguage: 'ja',
    creator: { '@type': 'Organization', name: SITE.publisher, url: SITE.publisherUrl },
    isBasedOn: sourceKeys.map(k => ({ '@type': 'Dataset', name: SOURCES[k].name, url: SOURCES[k].url })),
    dateModified: GENERATED, isAccessibleForFree: true,
    ...(csv ? { distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: SITE.url + csv }] } : {}),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />;
}

/** 35市町村へのジャンプ帯。current は市町村コード。family はパス先頭（例: 'jobless'）。 */
export function MuniStrip({ family, current }: { family: string; current?: string }) {
  return (
    <nav aria-label="市町村を選ぶ">
      <ul className="muni-strip">
        {MUNIS.map(m => <li key={m.code}><Link href={`/${family}/${m.slug}/`} aria-current={m.code === current ? 'page' : undefined}>{m.name}</Link></li>)}
      </ul>
    </nav>
  );
}

/** CSVダウンロードなどのツール行。family と slug（'all' で全市町村） */
export function Tools({ family, slug, label }: { family: string; slug: string; label?: string }) {
  return (
    <div className="tools">
      <a className="btn" href={`/csv/${family}/${slug}.csv`} download>⬇ {label ?? 'このページのデータ'}をCSVで保存</a>
      {slug !== 'all' && <a className="btn" href={`/csv/${family}/all.csv`} download>⬇ 35市町村すべてのCSV</a>}
      <Link className="btn" href="/data/">📊 全分野まとめ（Excel・CSV）</Link>
    </div>
  );
}

/** 隣接する市町村の同じ統計へのリンク。exists で「ページがある市町村だけ」に絞れる（産業クロスページ用）。 */
export function Nearby({ code, label, href, exists }: { code: string; label: string; href: (m: Muni) => string; exists?: (m: Muni) => boolean }) {
  const list = neighborsOf(code).filter(m => !exists || exists(m));
  if (!list.length) return null;
  return (
    <p className="nearby">隣接する市町村の{label}：{list.map((m, k) => <span key={m.code}>{k ? '・' : ''}<Link href={href(m)}>{m.name}</Link></span>)}</p>
  );
}

/** 埋め込みコードの表示 */
export function EmbedBox({ slug, name }: { slug: string; name: string }) {
  const src = `${SITE.url}/embed/city/${slug}/`;
  const code = `<iframe src="${src}" width="100%" height="320" style="border:1px solid #D8D8DB;border-radius:8px" loading="lazy" title="${name}の主要統計（みやぎデータ）"></iframe>`;
  return (
    <section className="embed-box">
      <h2>{name}の統計をサイトに埋め込む</h2>
      <p>下のコードを貼ると、{name}の主要指標カードが表示されます（出典リンク付き・無料）。自治体・議員・不動産・医療機関のサイトでご利用ください。</p>
      <textarea readOnly rows={3} defaultValue={code} />
      <p><small>プレビュー: <a href={src}>{src}</a></small></p>
    </section>
  );
}
