/* 分野の並びと見出し。ヘッダーの「分野一覧」・トップページ・フッターが共通で使う。分野を足したらここにも足す。 */
export type NavItem = { href: string; label: string; sub: string };
export type NavGroup = { id: string; title: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  { id: 'people', title: '人口・暮らし', items: [
    { href: '/population/', label: '人口・世帯', sub: '住民基本台帳・毎年' },
    { href: '/aging/', label: '高齢化率', sub: '年齢3区分・平均年齢' },
    { href: '/vital/', label: '出生・死亡', sub: '婚姻・離婚も' },
    { href: '/household/', label: '世帯構成', sub: '単独・高齢夫婦・外国人' },
    { href: '/garbage/', label: 'ごみ', sub: '排出量・リサイクル率' },
  ] },
  { id: 'care', title: '医療・福祉', items: [
    { href: '/dental/', label: '歯科診療所', sub: '2009年からの推移' },
    { href: '/medical/', label: '病院・医師', sub: '病床・歯科医師・薬剤師' },
    { href: '/welfare/', label: '介護施設', sub: '特養・有料老人ホーム' },
  ] },
  { id: 'work', title: '仕事・産業・お金', items: [
    { href: '/industry/', label: '産業・事業所', sub: '業種×市町村のクロス表' },
    { href: '/work/', label: '就業・昼夜間人口', sub: '産業別就業者' },
    { href: '/jobless/', label: '完全失業率', sub: '国勢調査' },
    { href: '/economy/', label: '所得・製造業', sub: '課税対象所得・出荷額' },
    { href: '/farm/', label: '農家', sub: '耕作放棄地も' },
    { href: '/building/', label: '住宅着工', sub: '棟数・床面積・工事費' },
  ] },
  { id: 'school', title: '学校・教育', items: [
    { href: '/school/', label: '学校・児童生徒', sub: '幼稚園〜高校' },
    { href: '/education/', label: '最終学歴', sub: '大卒率など' },
  ] },
];

export const USE_LINKS: NavItem[] = [
  { href: '/city/', label: '市町村別', sub: '35市町村の比較表' },
  { href: '/data/', label: '一括ダウンロード', sub: 'Excel・CSV' },
];
