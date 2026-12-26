import type { Metadata } from 'next';
import { Fragment } from 'react';
import Link from 'next/link';
import { MUNIS, PREF, popAt, econAt, dentalAt, censusAt, agingRate, per100k, fmt, fmtSigned, pct, LATEST_POP, LATEST_DENTAL, LATEST_CENSUS } from '@/lib/data';
import { Breadcrumb } from '@/components/Shell';

const TITLE = '岩手県の市町村数は33（14市15町4村）｜市町村一覧と人口・統計の比較表';

export const metadata: Metadata = {
  title: TITLE,
  description: `岩手県の市町村の数は33で、内訳は14市・15町・4村。全市町村の一覧と、人口（${LATEST_POP}年）と2013年比、世帯数、高齢化率・平均年齢・昼夜間人口比率（国勢調査${LATEST_CENSUS}年）、民営事業所数・従業者数（2021年）、歯科診療所数と人口10万対（${LATEST_DENTAL}年）。各市町村の詳細ページへの入口。`,
  alternates: { canonical: '/city/' },
};

type Row = { name: string; href?: string; kind?: string; vals: (number | null)[] };

const r1 = (v: number | null | undefined) => (v == null ? null : Math.round(v * 10) / 10);

function rowFor(code: string): (number | null)[] {
  const p = popAt(code, LATEST_POP), p0 = popAt(code, 2013);
  const c = censusAt(code, LATEST_CENSUS);
  const e = econAt(code, 'AR')?.['2021'];
  const d = dentalAt(code, LATEST_DENTAL);
  return [
    p?.total ?? null,
    pct(p?.total, p0?.total),
    p?.households ?? null,
    agingRate(c),
    r1(c?.avg_age),
    r1(c?.dn_ratio),
    e?.estab ?? null,
    e?.workers ?? null,
    d?.dent ?? null,
    per100k(d?.dent, code, LATEST_DENTAL),
  ];
}

const COLS: [string, (v: number | null) => string][] = [
  [`人口（${LATEST_POP}年）`, v => fmt(v)],
  ['2013年比', v => fmtSigned(v, '%')],
  ['世帯数', v => fmt(v)],
  [`高齢化率（${LATEST_CENSUS}年）`, v => (v == null ? '—' : fmt(v) + '%')],
  ['平均年齢', v => fmt(v)],
  ['昼夜間人口比率', v => fmt(v)],
  ['民営事業所（2021年）', v => fmt(v)],
  ['従業者数', v => fmt(v)],
  [`歯科診療所（${LATEST_DENTAL}年）`, v => fmt(v)],
  ['歯科 人口10万対', v => fmt(v)],
];

export default function Page() {
  const rows: Row[] = MUNIS.map(m => ({ name: (m.gun ? m.gun + ' ' : '') + m.name, href: `/city/${m.slug}/`, kind: m.kind, vals: rowFor(m.code) }));
  const pref: Row = { name: '岩手県 計', vals: rowFor(PREF.code) };
  const groups = [['市', 14], ['町', 15], ['村', 4]] as const;
  const big = MUNIS.map(m => ({ name: m.name, p: popAt(m.code, LATEST_POP)!.total })).sort((x, y) => y.p - x.p);
  return (
    <>
      <Breadcrumb items={[{ name: '市町村別' }]} />
      <h1>{TITLE}</h1>
      <p className="key-fact">岩手県の市町村の数は<strong>33</strong>で、内訳は<strong>14市・15町・4村</strong>。人口が最も多いのは{big[0].name}（{fmt(big[0].p)}人）、最も少ないのは{big[big.length - 1].name}（{fmt(big[big.length - 1].p)}人）。{LATEST_POP}年1月1日現在。</p>
      <dl className="muni-kinds">
        {groups.map(([k]) => <div key={k}><dt>{k}（{MUNIS.filter(m => m.kind === k).length}）</dt><dd>{MUNIS.filter(m => m.kind === k).map((m, i) => <Fragment key={m.code}>{i ? '、' : ''}<Link href={`/city/${m.slug}/`}>{m.name}</Link></Fragment>)}</dd></div>)}
      </dl>
      <h2>岩手県33市町村の比較表</h2>
      <p className="lead">14市・15町・4村の主要な数字を1つの表に並べました。市町村名から、産業・人口動態・医療・福祉など全分野をまとめた個別ページに進めます。各分野の細かい数字と時系列は、上のメニューの分野別ページと<Link href="/data/">一括ダウンロード</Link>にあります。人口の推移と市町村別ランキングは<Link href="/population/">岩手県の人口</Link>にまとめています。</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>市町村</th>{COLS.map(([h]) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            <tr className="hl"><td>{pref.name}</td>{pref.vals.map((v, i) => <td key={i}>{COLS[i][1](v)}</td>)}</tr>
            {groups.map(([k]) => (
              <Fragment key={k}>
                <tr className="group"><td colSpan={COLS.length + 1}>{k}</td></tr>
                {rows.filter(r => r.kind === k).map(r => (
                  <tr key={r.name}><td><Link href={r.href!}>{r.name}</Link></td>{r.vals.map((v, i) => <td key={i}>{COLS[i][1](v)}</td>)}</tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <h2>表の見方</h2>
      <ul>
        <li>人口・世帯数は住民基本台帳（各年1月1日）。高齢化率・平均年齢・昼夜間人口比率は国勢調査（{LATEST_CENSUS}年10月1日）。高齢化率は年齢不詳を除いた人口に占める65歳以上の割合</li>
        <li>民営事業所・従業者数は令和3年経済センサス‐活動調査（2021年6月1日）</li>
        <li>歯科診療所は医療施設調査（{LATEST_DENTAL}年10月1日）。人口10万対は翌年1月1日の住民基本台帳人口で割った本サイトの計算値</li>
        <li>昼夜間人口比率が100を超える市町村は、通勤・通学で昼間に人が集まる側です</li>
      </ul>
    </>
  );
}
