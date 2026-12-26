import type { Metadata } from 'next';
import { SchoolRankingPage } from '@/components/Schools';
import { eachSchools, kindTitle, muniOf, KIND, SCHOOL_ASOF } from '@/lib/schools';
import { PREF, fmt } from '@/lib/data';

const K = KIND.jh, L = eachSchools('jh');
export const metadata: Metadata = {
  title: kindTitle('jh'),
  description: `${PREF.name}の公立${K.name}を${K.unit}の多い順に並べた全${L.length}校の一覧。1位は${muniOf(L[0].c).name}の${L[0].n}（${fmt(L[0].t)}人）、2位は${L[1].n}（${fmt(L[1].t)}人）。学年ごとの人数つき。${SCHOOL_ASOF}現在。`,
  alternates: { canonical: K.path },
};
export default function Page() { return <SchoolRankingPage k="jh" />; }
