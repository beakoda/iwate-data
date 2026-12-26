import type { Metadata } from 'next';
import Link from 'next/link';
import { fmt } from '@/lib/data';
import { Breadcrumb, CiteBox } from '@/components/Shell';
import { bairitsuOf, totalOf, lastYear, koukou, gakka, wareki, B_YEAR, CHIKU, NEXT, BAIRITSU_SRC, type Bairitsu } from '@/lib/bairitsu';

const PATH = '/school/koukou/bairitsu/';
const day = bairitsuOf('全日制'), night = bairitsuOf('定時制');
const byRate = [...day].sort((a, b) => b.a / b.b - a.a / a.b);
const T = totalOf(day), T0 = totalOf(bairitsuOf('全日制', B_YEAR - 1)), TN = totalOf(night);
const schools = new Set(day.map(x => x.s)).size;
const over = day.filter(x => x.a > x.b).length, under = day.filter(x => x.a < x.b).length;
const full = (x: Bairitsu) => `${koukou(x.s)} ${gakka(x)}`;
const [t1, t2, t3] = byRate;

const TITLE = `岩手県の高校入試 倍率一覧（${B_YEAR}年度）｜県立全${schools}校と${NEXT.year}年度の日程`;
const sentence = `岩手県の県立高校（全日制）の一次募集の志願倍率は、${B_YEAR}年度（${wareki(B_YEAR)}）入試で平均${T.r}倍。最も高いのは${full(t1)}の${t1.r}倍、次いで${full(t2)}の${t2.r}倍、${full(t3)}の${t3.r}倍（岩手県教育委員会、志願変更後）。`;
export const metadata: Metadata = {
  title: TITLE,
  description: `岩手県の県立高校入試の倍率を学校・学科ごとに一覧。${B_YEAR}年度の平均は${T.r}倍、最も高いのは${full(t1)}の${t1.r}倍。募集定員・志願者数・前の年の倍率・合格者数と、${NEXT.year}年度入試の日程つき。`,
  alternates: { canonical: PATH },
};

const Prev = ({ x }: { x: Bairitsu }) => { const p = lastYear(x); return <td>{p ? p.r : '—'}</td>; };

/** 学校・学科を1行にした表 */
function Table({ rows, rank }: { rows: Bairitsu[]; rank?: boolean }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>学校・学科</th><th>倍率</th>{rank && <th>順位</th>}<th>前の年</th><th>募集定員</th><th>志願者</th><th>最終合格者</th></tr></thead>
        <tbody>
          {rows.map(x => (
            <tr key={x.s + x.g}><td>{koukou(x.s)}<br /><small>{gakka(x)}</small></td><td><strong>{x.r}</strong></td>{rank && <td>{rows.findIndex(y => y.r === x.r) + 1}位</td>}<Prev x={x} /><td>{fmt(x.b)}</td><td>{fmt(x.a)}</td><td>{fmt(x.p)}</td></tr>))}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  return (
    <>
      <Breadcrumb items={[{ name: '学校・児童生徒', href: '/school/' }, { name: '高校の生徒数ランキング', href: '/school/koukou/' }, { name: '高校入試の倍率' }]} />
      <h1>{TITLE}</h1>
      <p className="key-fact">岩手県の県立高校（全日制）の志願倍率は、{B_YEAR}年度（{wareki(B_YEAR)}）入試で<strong>平均{T.r}倍</strong>。最も高いのは<strong>{full(t1)}の{t1.r}倍</strong>で、{full(t2)}の{t2.r}倍、{full(t3)}の{t3.r}倍が続く。{day.length}学科のうち、志願者が募集定員を上回ったのは{over}学科、下回ったのは{under}学科。</p>
      <div className="stats">
        <div className="stat"><div className="stat-label">平均の倍率（{B_YEAR}年度）</div><div className="stat-value">{T.r}</div><div className="stat-sub">前の年 {T0.r}</div></div>
        <div className="stat"><div className="stat-label">募集定員</div><div className="stat-value">{fmt(T.b)}</div><div className="stat-sub">前の年 {fmt(T0.b)}</div></div>
        <div className="stat"><div className="stat-label">志願者</div><div className="stat-value">{fmt(T.a)}</div><div className="stat-sub">前の年 {fmt(T0.a)}</div></div>
        <div className="stat"><div className="stat-label">定員割れの学科</div><div className="stat-value">{under}</div><div className="stat-sub">全{day.length}学科のうち</div></div>
      </div>

      <h2>倍率が高い学科 上位20（{B_YEAR}年度）</h2>
      <Table rows={byRate.slice(0, 20)} rank />

      <h2>{NEXT.year}年度（{wareki(NEXT.year)}）の入試日程</h2>
      <p>{NEXT.year}年度の志願者数と倍率は、県教育委員会が2月に公表します。{B_YEAR}年度は、志願変更前が2月12日、変更後が2月20日の公表でした。</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>内容</th><th>日付</th></tr></thead>
          <tbody>{NEXT.rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
        </table>
      </div>

      {CHIKU.map(c => (
        <section key={c.name}>
          <h2>{c.name}の県立高校の倍率</h2>
          <Table rows={c.schools.flatMap(s => day.filter(x => x.s === s))} />
        </section>
      ))}

      <h2>定時制の倍率</h2>
      <p>定時制の平均は{TN.r}倍（募集定員{fmt(TN.b)}人、志願者{fmt(TN.a)}人）。</p>
      <Table rows={night} />

      <p>関連：<Link href="/school/koukou/">岩手県の高校の生徒数ランキング</Link>・<Link href="/school/chuugakkou/">中学校の生徒数ランキング</Link>・<Link href="/haikou/">廃校・統合する学校</Link></p>
      <CiteBox title={TITLE} path={PATH} sentence={sentence} />
      <section className="sources" id="sources">
        <h2>出典・注記</h2>
        <ul>
          {BAIRITSU_SRC.map(s => <li key={s.url}><a href={s.url} rel="noopener" target="_blank">{s.name}</a><br /><small>{s.note}</small></li>)}
          <li><small>倍率は一次募集の志願者数÷募集定員（志願変更後）で、県の表の値。順位は倍率から本サイトが付けたもの。</small></li>
          <li><small>最終合格者数は、二次募集・いわて留学・連携型・併設中学校からの入学を含む。志願者数とは対象が違うので、募集定員より多い学科もある。</small></li>
          <li><small>葛巻高校と軽米高校の募集定員は下限で、連携型入試の合格者が決まった後に確定する。</small></li>
          <li><small>2024年度までは推薦入試があり倍率の出し方が違うため、並べていない。市立・私立の高校は県の一覧に入っていない。</small></li>
        </ul>
      </section>
    </>
  );
}
