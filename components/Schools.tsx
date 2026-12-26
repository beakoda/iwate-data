import Link from 'next/link';
import { fmt, PREF } from '@/lib/data';
import { BarChart } from '@/components/Chart';
import { Breadcrumb, CiteBox, DatasetJsonLd } from '@/components/Shell';
import { eachSchools, ranked, muniOf, partTime, kindTitle, KIND, KINDS, SCHOOL_ASOF, SCHOOL_SRC, SCHOOL_NOTES, HS_NOTE, type SchoolKind, type SchoolRow } from '@/lib/schools';

const place = (x: SchoolRow) => { const m = muniOf(x.c); return <><Link href={`/school/${m.slug}/`}>{m.name}</Link>{x.w ?? ''}</>; };

/** 学校を1校1行で並べた表。rows は多い順、順位は県内のもの */
export function SchoolTable({ k, rows, muni = true, grades = true, local = '市内' }: { k: SchoolKind; rows: { x: SchoolRow; r: number }[]; muni?: boolean; grades?: boolean; local?: string }) {
  const K = KIND[k], cl = rows.some(({ x }) => x.cl);
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>学校名</th><th>{K.unit}</th>{muni ? <th>順位</th> : <><th>{local}順位</th><th>県内順位</th></>}{muni && <th>市町村</th>}{cl && <th>学級数</th>}{grades && Array.from({ length: K.grades }, (_, i) => <th key={i}>{i + 1}年</th>)}</tr></thead>
        <tbody>
          {rows.map(({ x, r }) => (
            <tr key={x.c + x.n}><td>{x.n}</td><td><strong>{fmt(x.t)}</strong></td>{!muni && <td>{rows.findIndex(y => y.x.t === x.t) + 1}位</td>}<td>{r}位</td>{muni && <td>{place(x)}</td>}{cl && <td>{fmt(x.cl)}</td>}{grades && x.g.map((g, i) => <td key={i}>{fmt(g)}</td>)}</tr>))}
        </tbody>
      </table>
    </div>
  );
}

export function SchoolSources({ hs }: { hs?: boolean }) {
  return (
    <section className="sources" id="sources-each">
      <h2>学校ごとの人数の出典</h2>
      <ul>
        {SCHOOL_SRC.map(s => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.name}</a><br /><small>{s.note}</small></li>)}
        {[...SCHOOL_NOTES, ...(hs ? [HS_NOTE] : [])].map(n => <li key={n}><small>{n}</small></li>)}
      </ul>
    </section>
  );
}

/** /school/ の上のほうに置く、学校別ランキングの上位10校 */
export function SchoolTop() {
  return (
    <>
      {(['el', 'jh'] as SchoolKind[]).map(k => {
        const K = KIND[k], list = eachSchools(k);
        return (
          <section key={k}>
            <h2>{PREF.name}の{K.name} {K.unit}ランキング 上位10校（{SCHOOL_ASOF}）</h2>
            <SchoolTable k={k} rows={ranked(list).slice(0, 10)} grades={false} />
            <p><Link className="btn" href={K.path}>全{list.length}校の{K.unit}ランキングを見る</Link></p>
          </section>
        );
      })}
    </>
  );
}

const BANDS: Record<SchoolKind, number[]> = { el: [600, 300, 100, 50, 1], jh: [500, 300, 100, 50, 1], hs: [700, 400, 200, 100, 1] };

export function SchoolRankingPage({ k }: { k: SchoolKind }) {
  const K = KIND[k], list = eachSchools(k), rows = ranked(list), title = kindTitle(k);
  const top = list[0], last = list[list.length - 1], sum = list.reduce((a, x) => a + x.t, 0);
  const who = k === 'el' ? '児童' : '生徒';
  const median = list[Math.floor(list.length / 2)].t;
  const bands = BANDS[k].map((lo, i, a) => ({ label: i === 0 ? `${lo}人以上` : i === a.length - 1 ? `${a[i - 1] - 1}人以下` : `${lo}〜${a[i - 1] - 1}人`, value: list.filter(x => x.t >= lo && (i === 0 || x.t < a[i - 1])).length }));
  const sentence = `${PREF.name}の公立${K.name}で${K.unit}が最も多いのは${muniOf(top.c).name}の${top.n}（${fmt(top.t)}人、${SCHOOL_ASOF}現在）。2位は${list[1].n}（${fmt(list[1].t)}人）、3位は${list[2].n}（${fmt(list[2].t)}人）。`;
  const pt = k === 'hs' ? partTime() : [];
  return (
    <>
      <Breadcrumb items={[{ name: '学校・児童生徒', href: '/school/' }, { name: `${K.name}の${K.unit}ランキング` }]} />
      <DatasetJsonLd name={title} description={sentence} path={K.path} keywords={[PREF.name, K.name, K.unit, '生徒数', 'ランキング', '学校別', '学校一覧']} temporal="2026" sourceKeys={['school']} />
      <h1>{title}</h1>
      <p className="key-fact">{PREF.name}の公立{K.name}で{K.unit}が最も多いのは、{muniOf(top.c).name}の<strong>{top.n}（{fmt(top.t)}人）</strong>。2位は{muniOf(list[1].c).name}の{list[1].n}（{fmt(list[1].t)}人）、3位は{muniOf(list[2].c).name}の{list[2].n}（{fmt(list[2].t)}人）。最も少ないのは{muniOf(last.c).name}の{last.n}（{fmt(last.t)}人）。全{list.length}校の{who}は{fmt(sum)}人で、真ん中の順位の学校は{fmt(median)}人。{SCHOOL_ASOF}現在。</p>
      <div className="tools">
        {KINDS.filter(x => x !== k).map(x => <Link key={x} className="btn" href={KIND[x].path}>{KIND[x].name}のランキング</Link>)}
        {k === 'hs' && <Link className="btn" href="/school/koukou/bairitsu/">高校入試の倍率</Link>}
        <Link className="btn" href="/school/">市町村別の学校数と推移</Link>
      </div>
      <h2>全{list.length}校の{K.unit}ランキング</h2>
      <SchoolTable k={k} rows={rows} />
      <BarChart title={`${K.unit}の人数別の学校数（${SCHOOL_ASOF}）`} items={bands} unit="校" />
      {pt.length > 0 && <>
        <h2>定時制の生徒数</h2>
        <div className="table-wrap"><table>
          <thead><tr><th>学校名</th><th>市町村</th><th>生徒数</th><th>1年</th><th>2年</th><th>3年</th><th>4年</th></tr></thead>
          <tbody>{pt.map(x => <tr key={x.n}><td>{x.n}</td><td>{place(x)}</td><td><strong>{fmt(x.t)}</strong></td>{x.g.map((g, i) => <td key={i}>{fmt(g)}</td>)}</tr>)}</tbody>
        </table></div>
      </>}
      <CiteBox title={title} path={K.path} sentence={sentence} />
      <SchoolSources hs={k === 'hs'} />
    </>
  );
}

/** 市町村ページに置く、その市町村の学校の一覧 */
export function MuniSchools({ code, name }: { code: string; name: string }) {
  return (
    <>
      {KINDS.map(k => {
        const rows = ranked(eachSchools(k)).filter(({ x }) => x.c === code);
        if (!rows.length) return null;
        const K = KIND[k];
        return (
          <section key={k}>
            <h2>{name}の{K.name} {K.unit}{rows.length > 3 ? 'ランキング' : ''}（学校別、{SCHOOL_ASOF}）</h2>
            <SchoolTable k={k} rows={rows} muni={false} local={`${name.slice(-1)}内`} />
            <p><Link href={K.path}>{PREF.name}の{K.name}全{eachSchools(k).length}校のランキング</Link></p>
          </section>
        );
      })}
    </>
  );
}
