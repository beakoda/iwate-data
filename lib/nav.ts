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
  { id: 'care', title: '医療・介護・福祉', items: [
    { href: '/dental/', label: '歯科診療所', sub: '2009年からの推移' },
    { href: '/medical/', label: '病院・医師', sub: '病床・歯科医師・薬剤師' },
    { href: '/iryou/', label: '医療機関・薬局', sub: 'HP公表率つき' },
    { href: '/welfare/', label: '介護施設', sub: '特養・有料老人ホーム' },
    { href: '/kaigo/', label: '介護事業所', sub: 'サービス種別ごと' },
    { href: '/shofuku/', label: '障害福祉事業所', sub: 'サービス種別ごと' },
    { href: '/hoiku/', label: '保育所等', sub: '定員・待機児童' },
  ] },
  { id: 'work', title: '仕事・産業・お金', items: [
    { href: '/industry/', label: '産業・事業所', sub: '業種×市町村の522ページ' },
    { href: '/houjin/', label: '法人数', sub: '株式・有限・合同会社' },
    { href: '/work/', label: '就業・昼夜間人口', sub: '産業別就業者' },
    { href: '/jobless/', label: '完全失業率', sub: '国勢調査' },
    { href: '/economy/', label: '所得・製造業', sub: '課税対象所得・出荷額' },
    { href: '/farm/', label: '農家', sub: '耕作放棄地も' },
    { href: '/building/', label: '住宅着工', sub: '棟数・床面積・工事費' },
  ] },
  { id: 'school', title: '学校・教育', items: [
    { href: '/school/', label: '学校・児童生徒', sub: '幼稚園〜高校' },
    { href: '/school/shougakkou/', label: '小学校ランキング', sub: '1校ごとの児童数' },
    { href: '/school/chuugakkou/', label: '中学校ランキング', sub: '1校ごとの生徒数' },
    { href: '/school/koukou/', label: '高校ランキング', sub: '1校ごとの生徒数' },
    { href: '/school/koukou/bairitsu/', label: '高校入試の倍率', sub: '県立高校の学科ごと' },
    { href: '/haikou/', label: '廃校', sub: '2021年以降の一覧' },
    { href: '/education/', label: '最終学歴', sub: '大卒率など' },
  ] },
  { id: 'safety', title: '安全', items: [
    { href: '/jiko/', label: '交通事故', sub: '件数・死者・負傷者' },
    { href: '/crime/', label: '街頭犯罪', sub: '岩手県警オープンデータ' },
  ] },
  { id: 'survey', title: '独自調査', items: [
    { href: '/ai/', label: 'AIの事業者推薦', sub: 'ChatGPTの回答を実測' },
    { href: '/web/', label: '県内サイトのSEO・AI対応', sub: '事業所サイトを一斉測定' },
  ] },
];

export const USE_LINKS: NavItem[] = [
  { href: '/city/', label: '市町村別', sub: '33市町村の比較表' },
  { href: '/data/', label: '一括ダウンロード', sub: 'Excel・CSV' },
  { href: '/mcp/', label: 'MCPサーバー', sub: 'AIから直接引く' },
];
