# miyagi-data 引き継ぎ（2026-12-07 時点・Claude Code で続きをやる用）

iwate-data（岩手33市町村の統計サイト）を複製して、宮城35市町村版 miyagi-data.com に組み直している途中。
**作業の正本は beakoda/miyagi-data の main**（2026-12-07 作成・private）。beakoda/iwate-data の miyagi-site ブランチは移行元。

## 方針（運営者決定）
- CV（問い合わせ獲得）は狙わない「補助魔法」サイト。問い合わせ導線は置かない。データの使いやすさで勝負
- 数値は raw/ 由来のみ（推定・補完の捏造禁止）。市町村合計＝県計の assert を外さない
- デザインは iwate-data の 2026-12-07 刷新版をそのまま使う（lib/nav.ts が分野一覧の唯一の正）

## 生データの所在
- PC の `C:\Users\ad\Downloads\miyagi_raw\` に e-Stat から取得した元ファイル一式（API JSON と国勢調査 xls/xlsx）。取得スクリプトは iwate-data の miyagi-raw ブランチ `scripts/miyagi_fetch.ps1` / `miyagi_fetch2.ps1`（appId は実行時に入力、ファイルに残さない。宮城用の appId は oda@beak-promo.jp の e-Stat マイページ「miyagi-data」）
- 作業時はこのフォルダを `raw/_src/` にコピーして使う（_src は git に入れない。.gitignore 済み）

## 済み（raw/ に変換済み・検算済み）
- raw/ssds/*.csv（10系列: vital household medical welfare env economy school jobless education farm）← raw/_src/ssds_*.json を scripts/fetch_estat.py の MANIFEST/pick/fmt で変換（変換コードは本ファイル末尾）
- raw/census_2020_p1/p2, 2015_p1/p2, 2010_p1.csv ← `python3 scripts/import_census_mg.py`（市町村合計＝県計 一致を確認済み）
- raw/building_2011_2019.csv / 2020_2024.csv ← `python3 scripts/import_building_mg.py`（2011〜2024 全年 bldg_house の市町村合計＝県計 一致）
- raw/miyagi_map.geojson（smartnews-smri/japan-topography N03-21_04_210101.json。仙台市は5区に分かれているので 0410x→04100 に合算して使う）
- scripts/build_data.py: MUNI=宮城35（仙台市は 04100、区は raw に入れない）、LEGACY=富谷町04423→04216・本吉町04604→04205、PREF=04000、PREF_NAME
- scripts/fetch_estat.py: 宮城の地域コード
- 岩手専用の分野を削除: crime / kaigo / iryou / haikou / shofuku / jiko / houjin / hoiku / ai / web / mcp
- raw/dental_2009_2016.csv / 2017_2024.csv ← `python3 scripts/import_dental_mg.py`（raw/_src/dental_YYYY.json。2014年だけ cat01/cat02 が逆なので自動判定。仙台市は区しか無いので5区合計で 04100 を作る。県行は code=04。全16年で一般・歯科・病床の市町村計＝県計）
- raw/econ_census_2021_major.csv / 2016_major.csv ← `python3 scripts/import_econ_mg.py`（API表2-1・経営組織＝総数。･･･ は ... に統一、X・- はそのまま。2016は産業A/B別が無くABのみ、G1/G2等の細分あり。2016はAPIが値を返さない市町村×産業85組合せを行ごと出さない。富谷町は04423のまま→build_data の LEGACY で04216へ。両年とも全産業で市町村計＝県計）
- raw/population_2013_2026.csv ← `python3 scripts/import_population_mg.py`（住基は e-Stat API に DB 表が無い（list_jukishin*.json は0件）。e-Stat ファイル「【総計】市区町村別人口、人口動態及び世帯数」各年Excelを raw/_src/jukishin/jk_YYYY.xls(x) に置く。取得元は toukei=00200241 / tstat=000001039591 / tclass1=000001039601 の各年ページ、statInfId 2013:000022057229 … 2026:000040479049。14年とも市町村計＝県計。xlrd・openpyxl が要る：`python3 -m pip install --user xlrd openpyxl`）
- scripts/build_data.py が通る（2026-12-07）。直した点：
  - econ 2016 に LEGACY を適用
  - check_ssds：秘匿Xで空欄の市町村がある年は「市町村計 ≦ 県値」で検算（製造品出荷額 2010-14・2020 の七ヶ宿町/七ヶ浜町、2014農家数の塩竈市/女川町）
  - KNOWN_GAP：秘匿なしでも元統計で合わない2セルを (市町村計, 県値) の固定値で持つ（env 2017 gomi_total 837307/840570、farm 2009 abandoned 9722/9720）。値は補正していない
  - SOURCES の歯科・経済センサス・住基の注記を宮城で実際に使った表・基準日に合わせた

- 表記・構成の宮城化（2026-12-07）：
  - SITE＝みやぎデータ / https://miyagi-data.com。「岩手県」「33市町村」→「宮城県」「35市町村」。運営会社の表記は「（宮城県仙台市）」、フッターのリンクは https://sendai.beak-promo.jp/（2026-12-09 小田島さん指示）
  - 削除分野（crime/kaigo/iryou/haikou/shofuku/jiko/houjin/hoiku/ai/web/mcp）の参照を lib/data.ts・lib/csv.ts・lib/nav.ts・トップ・市町村まとめ・sitemap・フッター・build_xlsx・build_llms・update.sh から削除
  - 姉妹メディア（マチシカ岩手版・おくり・実家じまい岩手版・塗装の相場帳・HomyHome）への案内を外した。data/local-links.json は {}（宮城版の姉妹ページが出来たらここに slug→URL を足す。LocalMedia は空なら出ない）
  - 岩手固有の注記（藤沢町・滝沢村・川井村の合併、盛岡→矢巾の病床移動、県計とのずれ幅）を宮城の検算結果に置き換え。旧自治体の注記は lib/data.ts の legacyNote()（富谷町04423・本吉町04604）に一本化
  - 地図：scripts/build_map.py が仙台市5区を融合して 04100 の1つの輪郭にする（区境の共有辺を消す）。仙台湾沿いのラベル位置を ADJ で調整。build_neighbors.py も区→04100
  - OGP画像・アイコンを「宮」で作り直し（Pillow＋Noto Sans JP。岩手版と同じレイアウト）
  - public/files/miyagi-data.xlsx を生成（npm run build → npm run xlsx → npm run build の順）
  - 岩手版から引き継いだ表示不具合を2つ直した：地図ラベルにリンク下線が出ていた（globals.css）／棒グラフでマイナス値（社会増減）が描けず数値と名前が重なっていた（Chart.tsx の BarChart をゼロ基準に）
- `npm run build` 成功（sitemap 1149ページ）、`npm run links` リンク切れ0、PC(1366)・スマホ(390)でスクショ確認済み
- 既知・未対応：全ページのコンソールに React #418（ハイドレーション不一致）。iwate-data.com 本番でも同じく出ている既存の問題で、表示には影響なし

## 次にやること（順番）
1. ~~未変換の raw を作る~~ 済み
2. ~~build_data.py を通す~~ 済み
3. ~~表記の宮城化~~ 済み
4. ~~地図・隣接を miyagi_map.geojson に~~ 済み
5. ~~build / links / スクショ~~ 済み
6. ~~公開~~ 済み（2026-12-09）：https://miyagi-data.com 本番公開
   - GitHub beakoda/miyagi-data（private）main → Cloudflare Pages プロジェクト miyagi-data（GitHub 連携・push で自動デプロイ、ビルド `npm run build`／出力 `out`、環境変数 NEXT_PUBLIC_SITE_URL=https://miyagi-data.com、compat 2026-09-05。設定は iwate-data と同じ）
   - ドメイン：XServerドメインで取得（期限 2027-12-09・カード自動更新）。NS は Cloudflare（mimi / noah.ns.cloudflare.com）。ゾーン miyagi-data.com（Free）
   - DNS：apex・www とも CNAME → miyagi-data.pages.dev（proxied）、メール不使用の null MX と SPF -all。Always Use HTTPS on。www→apex は動的リダイレクトルール（iwate と同じテンプレート）
   - 確認済み：apex 200／www・http・miyagi-data.pages.dev は 301 で https://miyagi-data.com/ へ。sitemap・robots・llms.txt・xlsx も 200
   - 未対応（必要なら）：Google Search Console への登録とサイトマップ送信（iwate は TXT の google-site-verification で認証）、月次更新（update.sh）の n8n 登録
   - 注意：functions/_middleware.js は *.pages.dev を miyagi-data.com へ 301 で飛ばす。ドメインを付ける前に Pages を公開すると pages.dev が存在しないドメインに飛ぶので、**ドメイン取得→カスタムドメイン設定を先に**やる（確認だけならブランチのプレビュー URL は飛ばない）
   - 月次更新（scripts/update.sh を n8n から呼ぶ）を宮城でも回すなら、宮城用の e-Stat appId を ESTAT_APP_ID で渡す。住基人口（population）は e-Stat API に無いので update.sh では更新されない（毎年7月ごろ公開の Excel を scripts/import_population_mg.py で手で取り込む）

## SSDS 変換コード（raw/_src/ssds_*.json → raw/ssds/*.csv）
```python
import importlib.util, json, csv, io
spec=importlib.util.spec_from_file_location('f','scripts/fetch_estat.py'); f=importlib.util.module_from_spec(spec); spec.loader.exec_module(f)
def vals(p):
    sd=json.load(open(p,encoding='utf-8'))['GET_STATS_DATA']['STATISTICAL_DATA']
    v=(sd.get('DATA_INF') or {}).get('VALUE') or []
    return {(x['@area'],int(x['@time'][:4]),x['@cat01']):x['$'] for x in (v if isinstance(v,list) else [v])}
for fam,(sid,floor,cols) in f.MANIFEST.items():
    raw=vals(f'raw/_src/ssds_{fam}.json'); raw.update(vals(f'raw/_src/ssds_{fam}_pref.json')); rows={}
    for (code,year,cat),s in raw.items():
        if year<floor: continue
        for col,sp in cols.items():
            if f.pick(sp,year)==cat and f.fmt(s)!='': rows.setdefault((code,year),{})[col]=f.fmt(s)
    w=csv.writer(open(f'raw/ssds/{fam}.csv','w',newline='',encoding='utf-8'),lineterminator='\n'); w.writerow(['code','year']+list(cols))
    for k in sorted(rows): w.writerow([k[0],k[1]]+[rows[k].get(c,'') for c in cols])
```
