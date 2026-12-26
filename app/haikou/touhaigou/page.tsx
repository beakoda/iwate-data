import type { Metadata } from 'next';
import Link from 'next/link';
import { MUNIS } from '@/lib/data';
import { BarChart } from '@/components/Chart';
import { Breadcrumb, CiteBox, DatasetJsonLd } from '@/components/Shell';
import { TougouTable, TougouSources } from '@/components/Tougou';
import { TOUGOU, nowName } from '@/lib/schools';

const EL = TOUGOU.filter(t => t.k === 'el'), JH = TOUGOU.filter(t => t.k === 'jh');
const TITLE = `岩手県の小学校・中学校の統廃合一覧（1961〜2026年・${TOUGOU.length}件）`;
const by = MUNIS.map(m => ({ label: m.name, value: TOUGOU.filter(t => nowName(t.m) === m.name).length })).sort((a, b) => b.value - a.value);
const DEC = [1961, 1970, 1980, 1990, 2000, 2010, 2020];
const decades = DEC.map((y, i) => ({ label: `${y}〜${(DEC[i + 1] ?? 2027) - 1}年`, value: TOUGOU.filter(t => t.y >= y && t.y < (DEC[i + 1] ?? 9999)).length }));
const sentence = `岩手県の公立小中学校の統廃合は、1961年度から2026年度までに小学校${EL.length}件・中学校${JH.length}件。今の市町村で分けると、最も多いのは${by[0].label}（${by[0].value}件）、次いで${by[1].label}（${by[1].value}件）。`;
export const metadata: Metadata = {
  title: TITLE,
  description: `${sentence}閉校した学校と統合先の学校を、年度と市町村つきで全件掲載。`,
  alternates: { canonical: '/haikou/touhaigou/' },
};

export default function Page() {
  return (
    <>
      <Breadcrumb items={[{ name: '廃校', href: '/haikou/' }, { name: '1961年からの統廃合' }]} />
      <DatasetJsonLd name={TITLE} description={sentence} path="/haikou/touhaigou/" keywords={['岩手県', '統廃合', '閉校', '廃校', '小学校', '中学校', '歴史']} temporal="1961/2026" sourceKeys={['schoolcode']} />
      <h1>{TITLE}</h1>
      <p className="key-fact">{sentence}</p>
      <div className="tools"><Link className="btn" href="/haikou/">2021年以降に廃校になった学校</Link><Link className="btn" href="/haikou/#yotei">これから閉校する学校</Link></div>
      <BarChart title="統廃合の件数（年代別、小学校＋中学校）" items={decades} unit="件" />
      <BarChart title="統廃合の件数（今の市町村別、小学校＋中学校）" items={by.filter(x => x.value > 0)} unit="件" />
      <h2>小学校の統廃合（{EL.length}件）</h2>
      <TougouTable rows={EL} />
      <h2>中学校の統廃合（{JH.length}件）</h2>
      <TougouTable rows={JH} />
      <CiteBox title={TITLE} path="/haikou/touhaigou/" sentence={sentence} />
      <TougouSources />
    </>
  );
}
