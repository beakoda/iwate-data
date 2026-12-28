import DIRECTORIES from '@/data/directories.json';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IwateMap } from '@/components/Map';
import { NAV_GROUPS } from '@/lib/nav';
import { FAMILIES } from '@/lib/csv';
import { MUNIS, INDUSTRIES, PREF, dentalAt, popAt, econAt, fmt, fmtSigned, LATEST_DENTAL, LATEST_POP, SITE, censusAt, agingRate, LATEST_CENSUS, buildPrefAt, LATEST_BUILD, FIRST_BUILD, vitalPrefAt, LATEST_VITAL, FIRST_VITAL, naturalChange, housePrefAt, LATEST_HOUSE, FIRST_HOUSE, hhShare, medPrefAt, LATEST_MED, FIRST_MED, LATEST_DOC_YEAR, welPrefAt, LATEST_WEL, FIRST_WEL, schoolPrefAt, LATEST_SCHOOL, FIRST_SCHOOL, econPrefAt, LATEST_ECON, FIRST_ECON, incomePerTaxpayer, envPrefAt, envPrefPerDay, LATEST_ENV, FIRST_ENV, joblessPrefAt, joblessRate, LATEST_JOBLESS, FIRST_JOBLESS, eduPrefAt, eduShare, LATEST_EDU, FIRST_EDU, farmPrefAt, totalFarms, LATEST_FARM, FIRST_FARM, LAST_ABANDONED_YEAR, CRIME_FULL_FROM, LATEST_CRIME, KAIGO_SERVICES, IRYOU_ASOF_LABEL, FIRST_CLOSED, SHOFUKU_SERVICES, SHOFUKU_ASOF_LABEL, FIRST_TRAFFIC, LATEST_TRAFFIC, HOUJIN_ASOF_LABEL, FIRST_HOUJIN_YEAR, HOIKU_ASOF_LABEL } from '@/lib/data';

export const metadata: Metadata = { alternates: { canonical: '/', languages: { ja: '/', en: '/en/', 'x-default': '/' } } };

export default function Home() {
  const d = dentalAt(PREF.code, LATEST_DENTAL)!; const d0 = dentalAt(PREF.code, 2009)!;
  const p = popAt(PREF.code, LATEST_POP)!; const p0 = popAt(PREF.code, 2013)!;
  const e = econAt(PREF.code, 'AR')!;
  const c = censusAt(PREF.code, LATEST_CENSUS)!;
  const json = { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url, description: SITE.description,
    publisher: { '@type': 'Organization', name: SITE.publisher, url: SITE.publisherUrl } };
  const kpis: [string, string, string, string][] = [
    [`人口（${LATEST_POP}年1月1日）`, fmt(p.total), '人', `2013年比 ${fmtSigned(p.total - p0.total, '人')}`],
    [`高齢化率（${LATEST_CENSUS}年）`, fmt(agingRate(c)), '%', `平均年齢 ${fmt(c.avg_age != null ? Math.round(c.avg_age * 10) / 10 : null)}歳`],
    [`自然増減（${LATEST_VITAL}年）`, fmtSigned(naturalChange(vitalPrefAt(LATEST_VITAL))), '人', `出生 ${fmt(vitalPrefAt(LATEST_VITAL).births)}・死亡 ${fmt(vitalPrefAt(LATEST_VITAL).deaths)}`],
    ['民営事業所（2021年）', fmt(e['2021'].estab), '事業所', `従業者 ${fmt(e['2021'].workers, '人')}`],
    [`1人当たり課税対象所得（${LATEST_ECON}年）`, fmt(incomePerTaxpayer(econPrefAt(LATEST_ECON))), '円', `納税義務者 ${fmt(econPrefAt(LATEST_ECON).taxpayers, '人')}`],
    [`完全失業率（${LATEST_JOBLESS}年）`, fmt(joblessRate(joblessPrefAt(LATEST_JOBLESS))), '%', `${FIRST_JOBLESS}年 ${fmt(joblessRate(joblessPrefAt(FIRST_JOBLESS)), '%')}`],
    [`病院病床（${LATEST_MED}年）`, fmt(medPrefAt(LATEST_MED).hosp_beds), '床', `病院 ${fmt(medPrefAt(LATEST_MED).hospitals, '施設')}・医師 ${fmt(medPrefAt(LATEST_DOC_YEAR).doctors, '人')}（${LATEST_DOC_YEAR}年）`],
    [`歯科診療所（${LATEST_DENTAL}年）`, fmt(d.dent), '施設', `2009年比 ${fmtSigned(d.dent - d0.dent, '施設')}`],
    [`小学校の児童数（${LATEST_SCHOOL}年）`, fmt(schoolPrefAt(LATEST_SCHOOL).es_pupils), '人', `${fmt(schoolPrefAt(LATEST_SCHOOL).es, '校')}・${FIRST_SCHOOL}年比 ${fmtSigned(schoolPrefAt(LATEST_SCHOOL).es! - schoolPrefAt(FIRST_SCHOOL).es!, '校')}`],
    [`65歳以上の単独世帯（${LATEST_HOUSE}年）`, fmt(housePrefAt(LATEST_HOUSE).eld_single_hh), '世帯', `一般世帯の ${fmt(hhShare(housePrefAt(LATEST_HOUSE).eld_single_hh, housePrefAt(LATEST_HOUSE).general_hh))}%`],
    [`住宅着工（${LATEST_BUILD}年）`, fmt(buildPrefAt(LATEST_BUILD).bldg_house), '棟', `居住専用・床面積 ${fmt(buildPrefAt(LATEST_BUILD).floor_house)}m²`],
    [`販売農家（${LATEST_FARM}年）`, fmt(farmPrefAt(LATEST_FARM).sales_farms), '戸', `総農家 ${fmt(totalFarms(farmPrefAt(LATEST_FARM)), '戸')}`],
  ];
  const kinds = [['市', '14市'], ['町', '15町'], ['村', '4村']] as const;
  const famCount = Object.keys(FAMILIES).length;
  const crossCount = INDUSTRIES.filter(i => i.code !== 'AR').reduce((a, i) => a + MUNIS.filter(m => econAt(m.code, i.code)?.['2021']?.estab != null).length, 0);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />
      <section className="home-hero">
        <div className="home-hero-text">
          <h1>岩手の33市町村を、<br />数字で比べる。</h1>
          <p className="lead">人口、医療、介護、産業、学校、事故まで。政府統計と県内の公開データを市町村ごとに集め直し、出典つきで載せています。グラフも表もそのまま引用でき、CSVとExcelは登録なしで落とせます。</p>
          <div className="tools">
            <Link className="btn primary" href="/city/">33市町村の比較表</Link>
            <Link className="btn" href="/data/">一括ダウンロード</Link>
          </div>
          <dl className="hero-facts">
            <div><dt>市町村</dt><dd>33</dd></div>
            <div><dt>データ分野</dt><dd>{famCount}</dd></div>
            <div><dt>業種×市町村</dt><dd>{crossCount}</dd></div>
          </dl>
        </div>
        <div className="home-hero-map">
          <IwateMap title={`高齢化率（${LATEST_CENSUS}年）`} unit="%" decimals={1} family="city"
            values={MUNIS.map(m => ({ code: m.code, value: agingRate(censusAt(m.code, LATEST_CENSUS)) ?? null }))} />
        </div>
      </section>

      <section className="home-sec">
        <h2>市町村から探す</h2>
        <div className="muni-pick">
          {kinds.map(([k, label]) => (
            <div key={k} className="muni-pick-row">
              <p className="muni-pick-kind">{label}</p>
              <ul>{MUNIS.filter(m => m.kind === k).map(m => <li key={m.code}><Link href={`/city/${m.slug}/`}>{m.name}<span>{fmt(popAt(m.code, LATEST_POP)?.total)}人</span></Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="home-sec">
        <h2>岩手県全体の主な数字</h2>
        <div className="stats stats-home">
          {kpis.map(([label, v, unit, sub]) => (
            <div key={label} className="stat"><div className="stat-label">{label}</div><div className="stat-value">{v}<span className="unit">{unit}</span></div><div className="stat-sub">{sub}</div></div>
          ))}
        </div>
      </section>

      <section className="home-sec">
        <h2>分野から探す</h2>
        <div className="topic-groups">
          {NAV_GROUPS.map(g => (
            <div key={g.id} className="topic-group">
              <h3>{g.title}</h3>
              <ul>{g.items.map(i => <li key={i.href}><Link href={i.href}><span className="topic-label">{i.label}</span><span className="topic-sub">{i.sub}</span></Link></li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="home-sec">
        <h2>業種から探す</h2>
        <p className="note">経済センサス（2021年）の産業大分類。業種を選ぶと市町村ランキング、そこから市町村ごとのページへ進めます。</p>
        <ul className="chip-list">
          {INDUSTRIES.filter(i => i.code !== 'AR').map(i => <li key={i.code}><Link href={`/industry/${i.slug}/`}>{i.name}<span>{fmt(econAt(PREF.code, i.code)?.['2021']?.estab)}</span></Link></li>)}
        </ul>
      </section>

      <section className="home-sec">
        <h2>登録・申請先のサイト一覧</h2>
        <p className="note">いわてデータを登録・申請している、サービスやツールの一覧サイトです。</p>
        <ul className="dir-list">
          {(DIRECTORIES as { name: string; url: string; img?: string; w?: number; alt?: string }[]).map(d => (
            <li key={d.url}><a href={d.url} target="_blank">{d.img ? <img src={d.img} alt={d.alt ?? `Featured on ${d.name}`} width={d.w} height={40} /> : d.name}</a></li>
          ))}
        </ul>
      </section>
    </>
  );
}
