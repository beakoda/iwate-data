/* 県立高校入試の志願倍率（data/bairitsu.json、scripts/build_bairitsu.py が作る）。毎年2月に県教委が出す「志願者数（調整後）一覧」の値そのまま */
import raw from '@/data/bairitsu.json';

/** y=入学年度 k=課程 s=学校 d=大学科 g=学科・学系 b=募集定員 a=志願者数 r=倍率（県の表の値） p=最終合格者数 */
export type Bairitsu = { y: number; k: '全日制' | '定時制'; s: string; d: string; g: string; b: number; a: number; r: string; p: number | null };
const data = raw as unknown as Bairitsu[];

export const B_YEARS = [...new Set(data.map(x => x.y))].sort((a, b) => b - a);
export const B_YEAR = B_YEARS[0];
export const wareki = (y: number) => `令和${y - 2018}年度`;
export const bairitsuOf = (k: Bairitsu['k'], y = B_YEAR) => data.filter(x => x.k === k && x.y === y);
export const lastYear = (x: Bairitsu) => data.find(y => y.y === x.y - 1 && y.k === x.k && y.s === x.s && y.g === x.g);
export const totalOf = (rows: Bairitsu[]) => { const b = rows.reduce((t, x) => t + x.b, 0), a = rows.reduce((t, x) => t + x.a, 0); return { b, a, r: (a / b).toFixed(2), p: rows.reduce((t, x) => t + (x.p ?? 0), 0) }; };

const NAMES: Record<string, string> = { 久慈長内: '久慈高校 長内校', 杜陵奥州: '杜陵高校 奥州校' };
export const koukou = (s: string) => NAMES[s] ?? `${s}高校`;
/** 学科の呼び方。「文理」「スポーツ科学」のような学系には学科の名前を添える */
export const gakka = (x: Bairitsu) => { const g = x.g.replace('(定)', ''); return /[科部]$/.test(g) ? g : `${x.d}科（${g}）`; };

/** 県教委の「入学者選抜実施概要」の地区分け */
export const CHIKU: { name: string; schools: string[] }[] = [
  { name: '盛岡地区', schools: ['盛岡第一', '盛岡第二', '盛岡第三', '盛岡第四', '盛岡北', '南昌みらい', '盛岡農業', '盛岡工業', '盛岡商業', '沼宮内', '葛巻', '平舘', '雫石', '紫波総合'] },
  { name: '中部地区（花巻・北上・遠野など）', schools: ['花巻北', '花巻南', '花巻農業', '花北青雲', '大迫', '遠野', '遠野緑峰', '黒沢尻北', '北上翔南', '黒沢尻工業', '西和賀'] },
  { name: '県南地区（奥州・一関など）', schools: ['水沢', '水沢農業', '水沢工業', '水沢商業', '前沢', '金ケ崎', '岩谷堂', '一関第一', '一関第二', '一関工業', '花泉', '大東', '千厩'] },
  { name: '沿岸南部地区（大船渡・釜石など）', schools: ['高田', '大船渡', '大船渡東', '住田', '釜石', '釜石商工', '大槌'] },
  { name: '宮古地区', schools: ['山田', '宮古', '宮古北', '宮古商工', '宮古水産', '岩泉'] },
  { name: '県北地区（久慈・二戸など）', schools: ['久慈', '久慈翔北', '種市', '大野', '軽米', '伊保内', '福岡', '北桜'] },
];

/** 次の入試の日程（県教委「令和9年度入学者選抜日程」2026年6月15日更新） */
export const NEXT = { year: 2027, rows: [
  ['いわて留学（県外募集）の検査', '2027年1月26日（火）'],
  ['一次募集の本検査', '2027年3月4日（木）・5日（金）'],
  ['一次募集の追検査', '2027年3月10日（水）・11日（木）'],
  ['一次募集の合格発表', '2027年3月15日（月）'],
  ['二次募集の検査', '2027年3月23日（火）'],
  ['二次募集の合格発表', '2027年3月25日（木）'],
] };

const S = 'https://www.pref.iwate.jp/kyouikubunka/kyouiku/gakkou/senbatsu';
export const BAIRITSU_SRC = [
  { name: '岩手県教育委員会「令和8年度入学者選抜の志願者数一覧、合格者数一覧」', url: `${S}/1094015.html`, note: '志願者数は2026年2月20日の調整後、最終合格者数は同年3月26日の一覧。' },
  { name: '岩手県教育委員会「令和7年度入学者選抜の志願者数一覧、合格数一覧」', url: `${S}/1080249.html`, note: '志願者数は2025年2月21日の調整後。' },
  { name: '岩手県教育委員会「令和9年度入学者選抜日程」', url: `${S}/1086539.html`, note: '2026年6月15日更新。' },
];
