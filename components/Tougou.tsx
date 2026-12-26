import Link from 'next/link';
import { MUNIS } from '@/lib/data';
import { nowName, PLANNED, PLANNED_ASOF, type Tougou } from '@/lib/schools';

const link = (now: string) => { const m = MUNIS.find(x => x.name === now); return m ? <Link href={`/haikou/${m.slug}/`}>{m.name}</Link> : now; };

export function TougouTable({ rows, kind }: { rows: Tougou[]; kind?: boolean }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>年度</th>{kind && <th>学校種</th>}<th>市町村</th><th>統合先</th><th>統合した学校</th></tr></thead>
        <tbody>
          {rows.map((t, i) => { const now = nowName(t.m); return (
            <tr key={i}><td>{t.y}年度</td>{kind && <td>{t.k === 'el' ? '小学校' : '中学校'}</td>}<td>{link(now)}{now !== t.m && now !== t.m.replace('金ヶ', '金ケ') ? `（当時は${t.m}）` : ''}</td><td>{t.to}</td><td className="wrap">{t.from || '—'}</td></tr>); })}
        </tbody>
      </table>
    </div>
  );
}

export function TougouSources() {
  return (
    <section className="sources">
      <h2>統廃合の出典</h2>
      <ul>
        <li><a href="https://www.pref.iwate.jp/kyouikubunka/kyouiku/gakkou/kennai/1006506.html" rel="noopener" target="_blank">岩手県教育委員会「公立学校の統廃合資料」</a><br /><small>昭和36年度（1961年度）以降の公立小学校・中学校の統廃合の状況。2026年度の統合は2026年4月までのもの。</small></li>
        <li><small>「統合した学校」には、統合後も名前が続いた学校や分校を含む表記がある。学校数の減り方とは一致しない。</small></li>
        <li><small>市町村は今の名前で書き、合併前の統合には当時の市町村名を添えた。</small></li>
      </ul>
    </section>
  );
}

/** これから閉校・統合する小中学校 */
export function Planned({ muni }: { muni?: string }) {
  const rows = PLANNED.filter(p => !muni || p.muni === muni);
  if (!rows.length) return null;
  return (
    <section id="yotei">
      <h2>{muni ?? '岩手県'}でこれから閉校・統合する小中学校</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>時期</th>{!muni && <th>市町村</th>}<th>内容</th><th>情報元</th></tr></thead>
          <tbody>{rows.map(p => <tr key={p.what}><td>{p.when}</td>{!muni && <td>{link(p.muni)}</td>}<td className="wrap yotei">{p.what}</td><td><a href={p.url} rel="noopener" target="_blank">{p.src}</a></td></tr>)}</tbody>
        </table>
      </div>
      <p className="note">{PLANNED_ASOF}時点で、時期まで公表・報道されているもの。{!muni && '遠野市は小学校11校を4校にする計画案をまとめているが、時期は決まっていない。'}</p>
    </section>
  );
}
