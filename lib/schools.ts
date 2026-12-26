/* 学校ごとの児童生徒数（data/schools.json、scripts/build_schools.py が作る）。市町村別の集計は lib/data.ts の school* を使う。 */
import raw from '@/data/schools.json';
import { MUNIS, PREF } from '@/lib/data';

export type SchoolRow = { c: string; n: string; t: number; g: number[]; cl?: number; w?: string; b?: number };
export type SchoolKind = 'el' | 'jh' | 'hs';
const data = raw as unknown as Record<SchoolKind | 'ht', SchoolRow[] | undefined>;

export const SCHOOL_ASOF = '2026年5月1日';
export const SCHOOL_YEAR = 2026;
export const KIND: Record<SchoolKind, { slug: string; name: string; unit: string; grades: number; path: string }> = {
  el: { slug: 'shougakkou', name: '小学校', unit: '児童数', grades: 6, path: '/school/shougakkou/' },
  jh: { slug: 'chuugakkou', name: '中学校', unit: '生徒数', grades: 3, path: '/school/chuugakkou/' },
  hs: { slug: 'koukou', name: '高校', unit: '生徒数', grades: 3, path: '/school/koukou/' },
};
export const eachSchools = (k: SchoolKind): SchoolRow[] => data[k] ?? [];
export const partTime = (): SchoolRow[] => data.ht ?? [];
export const KINDS = (['el', 'jh', 'hs'] as SchoolKind[]).filter(k => eachSchools(k).length);
/** 県内の順位（同じ人数は同じ順位）。並びは多い順 */
export function ranked(list: SchoolRow[]) { return list.map(x => ({ x, r: list.findIndex(y => y.t === x.t) + 1 })); }
export const muniOf = (code: string) => MUNIS.find(m => m.code === code)!;
export const kindTitle = (k: SchoolKind) => `${PREF.name}の${KIND[k].name} ${KIND[k].unit}ランキング｜全${eachSchools(k).length}校（${SCHOOL_YEAR}年）`;

export const SCHOOL_SRC: { name: string; url: string; note: string }[] = [
  { name: '岩手県教育委員会「令和8年度学校一覧」', url: 'https://www.pref.iwate.jp/kyouikubunka/kyouiku/ippan/toukei/1006311.html', note: '2026年5月1日現在。県立・市町村立の学校が対象で、国立・私立は入っていない。学年ごとの人数は特別支援学級の子どもを含む。' },
];
export const SCHOOL_NOTES = [
  '市町村は学校を設置している市町村。盛岡市立の月が丘小・北陵中のように、校舎が隣の市にある学校もある。',
  '大槌学園は小中一貫の義務教育学校なので、1〜6年を小学校、7〜9年を中学校の表に分けて入れた。',
  '児童・生徒が0人の学校は並べていない。順位は人数から本サイトが付けたもの。',
];
export const HS_NOTE = '高校の生徒数は全日制。国立・私立は県の一覧に入っていない。';

/* ===== 統廃合（岩手県のみ） ===== */
export type Tougou = { k: 'el' | 'jh'; y: number; m: string; to: string; from: string };
export const TOUGOU = (raw as unknown as { tougou?: Tougou[] }).tougou ?? [];
/** 合併前の市町村名 → 今の市町村名 */
const NOW: Record<string, string> = {
  水沢市: '奥州市', 江刺市: '奥州市', 前沢町: '奥州市', 胆沢町: '奥州市', 衣川村: '奥州市',
  花泉町: '一関市', 大東町: '一関市', 千厩町: '一関市', 東山町: '一関市', 室根村: '一関市', 川崎村: '一関市', 藤沢町: '一関市',
  大迫町: '花巻市', 石鳥谷町: '花巻市', 東和町: '花巻市', 玉山村: '盛岡市', 西根町: '八幡平市', 安代町: '八幡平市', 松尾村: '八幡平市',
  田老町: '宮古市', 新里村: '宮古市', 川井村: '宮古市', 宮守村: '遠野市', 山形村: '久慈市', 浄法寺町: '二戸市',
  種市町: '洋野町', 大野村: '洋野町', 三陸町: '大船渡市', 湯田町: '西和賀町', 沢内村: '西和賀町', 滝沢村: '滝沢市', 金ヶ崎町: '金ケ崎町',
};
export const nowName = (m: string) => NOW[m] ?? m;
export const tougouOf = (name: string) => TOUGOU.filter(t => nowName(t.m) === name);

/** これから統合・閉校する小中学校。公表・報道で時期まで分かったものだけを書き、確認したら消さずに直す（確認日 2026-12-26） */
export const PLANNED_ASOF = '2026年12月26日';
export const PLANNED: { when: string; muni: string; what: string; src: string; url: string }[] = [
  { when: '2027年4月', muni: '盛岡市', what: '巻堀小を好摩小に統合', src: '岩手日報', url: 'https://www.iwate-np.co.jp/article/2026/2/14/190616' },
  { when: '2027年4月', muni: '北上市', what: '更木小と二子小を統合', src: '岩手日日新聞', url: 'https://www.iwanichi.co.jp/2026/10/10/18232499/' },
  { when: '2027年4月', muni: '釜石市', what: '栗林小を鵜住居小に統合', src: '釜石新聞', url: 'https://en-trance.jp/news/kamaishishinbun-news/49232.html' },
  { when: '2027年4月', muni: '釜石市', what: '白山小を平田小に統合', src: '釜石新聞', url: 'https://en-trance.jp/news/kamaishishinbun-news/48928.html' },
  { when: '2028年4月', muni: '北上市', what: '笠松小と和賀西小を閉校し、新しい小学校を今の笠松小の校舎に開く', src: '北上市', url: 'https://www.city.kitakami.iwate.jp/life/soshikikarasagasu/kyouikuiinkaisomuka/somukakari/1_1/30155.html' },
  { when: '2028年4月', muni: '岩手町', what: '沼宮内中・川口中・一方井中を統合し、北泉中を開く', src: '岩手町', url: 'https://town.iwate.iwate.jp/town/life/kaiko-junbi-iinkai/' },
];
