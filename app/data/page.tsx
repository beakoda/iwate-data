import type { Metadata } from 'next';
import Link from 'next/link';
import { MUNIS, SITE, GENERATED } from '@/lib/data';
import { FAMILIES } from '@/lib/csv';
import { Breadcrumb } from '@/components/Shell';

const TITLE = '宮城県35市町村 統計データ一括ダウンロード（Excel・CSV）';

export const metadata: Metadata = {
  title: TITLE,
  description: `本サイトの全${Object.keys(FAMILIES).length}分野・35市町村・全年のデータを1つのExcelにまとめたファイルと、分野ごとのCSV。登録不要・CC BY 4.0。出典シート付き、市町村合計を検算済み。`,
  alternates: { canonical: '/data/' },
};

export default function Page() {
  const fams = Object.entries(FAMILIES);
  const rowCount = fams.reduce((a, [, f]) => a + MUNIS.length * f.years.length, 0);
  return (
    <>
      <Breadcrumb items={[{ name: 'データ一括ダウンロード' }]} />
      <h1>{TITLE}</h1>
      <p className="key-fact">本サイトに載っている<strong>{fams.length}分野・35市町村・約{Math.round(rowCount / 1000)}千行</strong>のデータを、分野ごとのシートに分けた1つのExcelファイル。すべて政府統計・自治体公開データの公表値。<strong>e-Stat由来の分野は市町村合計が県公表値と一致することを、配布元のCSV/ZIPから作った分野は総数が原データと一致することを、それぞれ機械的に検算済み</strong>。出典・注記シート付き。</p>

      <div className="stats">
        <div className="stat"><div className="stat-label">収録</div><div className="stat-value">{fams.length}分野</div><div className="stat-sub">{fams.reduce((a, [, f]) => a + f.cols.length, 0)}指標・35市町村</div></div>
        <div className="stat"><div className="stat-label">行数</div><div className="stat-value">{rowCount.toLocaleString('ja-JP')}</div><div className="stat-sub">市町村×年の行（分野合計）</div></div>
        <div className="stat"><div className="stat-label">版</div><div className="stat-value">{GENERATED}</div><div className="stat-sub">xlsx・CSV（UTF-8 BOM付き）</div></div>
      </div>
      <div className="tools">
        <a className="btn primary" href="/files/miyagi-data.xlsx" download>全分野まとめ（Excel）をダウンロード</a>
        <a className="btn" href="/csv/population/all.csv" download>例: 人口・世帯の全市町村CSV</a>
      </div>
      <p><small>登録・メールアドレスは不要です。利用条件は<a href="https://creativecommons.org/licenses/by/4.0/deed.ja" rel="noopener">CC BY 4.0</a>（出典として「{SITE.name}」を明記すれば、商用を含め自由に使えます）。</small></p>

      <h2>使いどころ</h2>
      <p>市町村ごとの数字を<strong>複数の分野にまたがって</strong>並べたいときはExcel、1分野だけなら下の表のCSVが手軽です。出店・開業の商圏調査、議会や行政の資料、大学のレポート、不動産・医療・介護の事業計画、地方紙の企画記事などに。</p>

      <h2>収録内容</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>シート</th><th>指標</th><th>年</th><th>行数</th><th>CSV</th></tr></thead>
          <tbody>
            {fams.map(([key, f]) => (
              <tr key={key}><td>{f.label}</td><td className="wrap">{f.cols.map(c => c[1]).join('・')}</td>
                <td>{f.years[0]}〜{f.years[f.years.length - 1]}{f.yearLabel ?? '年'}（{f.years.length}時点）</td>
                <td>{(MUNIS.length * f.years.length).toLocaleString('ja-JP')}</td>
                <td><a href={`/csv/${key}/all.csv`} download>CSV</a></td></tr>))}
            <tr><td>出典・注記</td><td className="wrap">各分野の統計名・表名・URL・時点・注意点（合併の扱い、率の計算方法、系列の切れ目）</td><td>—</td><td>—</td><td>—</td></tr>
          </tbody>
        </table>
      </div>

      <h2>形式</h2>
      <ul>
        <li>1分野＝1シート。列は「市町村コード・市町村・年・各指標」の縦持ち（ロング形式）。ピボットテーブルにそのまま掛けられます</li>
        <li>数値はすべて出典統計の公表値。推計・按分・補完はしていません。秘匿・非公表は空欄</li>
        <li>市制施行前の富谷町（2016年まで）は富谷市として扱い、注記シートに明記</li><li>仙台市は5区を合計した市全体の値（区別の値は収録していない）</li>
        <li>e-Stat以外の分野（街頭犯罪・交通事故・介護事業所・障害福祉事業所・医療機関/薬局・廃校・法人数・保育所等）は、時点が1〜2点のスナップショットです。年次の時系列があるのはe-Stat由来の分野です</li>
        <li>各ページの「CSVで保存」と同じ内容です。Excel版は全分野を1ファイルにまとめ、出典シートを付けたもの</li>
      </ul>

      <h2>元データについて</h2>
      <p>元データはすべて政府統計（e-Stat）として国が公開しているものです。このファイルは、35市町村×{fams.length}分野×十数年分を集め、市町村合計が県の公表値（または原データの総数）と一致することを検算して、1ファイルに整えたものです。各分野の統計名・表名・URLは「出典・注記」シートと各ページの出典欄にあります。</p>

      <h2>更新</h2>
      <p>統計の公表に合わせて年1回程度更新します。URLは固定なので、同じリンクから常に最新版を取れます。数字の誤りに気づいたら<a href={`${SITE.publisherUrl}contact/`} rel="noopener">運営会社の問い合わせフォーム</a>からお知らせください。</p>
    </>
  );
}
