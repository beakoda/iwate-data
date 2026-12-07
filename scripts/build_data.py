#!/usr/bin/env python3
"""raw/*.csv → data/dataset.json  (miyagi-data)
すべての数値は raw CSV（e-Stat由来）からのみ生成する。推定・補完はしない。
"""
import csv, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'raw')
OUT = os.path.join(ROOT, 'data', 'dataset.json')

MUNI = [  # code, name, slug, kind, gun（仙台市は政令市。区は合算した市全体 04100 で扱う）
 ('04100','仙台市','sendai','市',''),('04202','石巻市','ishinomaki','市',''),('04203','塩竈市','shiogama','市',''),
 ('04205','気仙沼市','kesennuma','市',''),('04206','白石市','shiroishi','市',''),('04207','名取市','natori','市',''),
 ('04208','角田市','kakuda','市',''),('04209','多賀城市','tagajo','市',''),('04211','岩沼市','iwanuma','市',''),
 ('04212','登米市','tome','市',''),('04213','栗原市','kurihara','市',''),('04214','東松島市','higashimatsushima','市',''),
 ('04215','大崎市','osaki','市',''),('04216','富谷市','tomiya','市',''),
 ('04301','蔵王町','zao','町','刈田郡'),('04302','七ヶ宿町','shichikashuku','町','刈田郡'),
 ('04321','大河原町','ogawara','町','柴田郡'),('04322','村田町','murata','町','柴田郡'),('04323','柴田町','shibata','町','柴田郡'),
 ('04324','川崎町','kawasaki','町','柴田郡'),('04341','丸森町','marumori','町','伊具郡'),
 ('04361','亘理町','watari','町','亘理郡'),('04362','山元町','yamamoto','町','亘理郡'),
 ('04401','松島町','matsushima','町','宮城郡'),('04404','七ヶ浜町','shichigahama','町','宮城郡'),('04406','利府町','rifu','町','宮城郡'),
 ('04421','大和町','taiwa','町','黒川郡'),('04422','大郷町','osato','町','黒川郡'),('04424','大衡村','ohira','村','黒川郡'),
 ('04444','色麻町','shikama','町','加美郡'),('04445','加美町','kami','町','加美郡'),
 ('04501','涌谷町','wakuya','町','遠田郡'),('04505','美里町','misato','町','遠田郡'),
 ('04581','女川町','onagawa','町','牡鹿郡'),('04606','南三陸町','minamisanriku','町','本吉郡'),
]
# 旧自治体 → 現行コード。仙台市の区（04101〜04105）は raw に入れない（取得時に市全体 04100 の行だけ残す。区も足すと二重計上になる）
LEGACY = {'04423':'04216',  # 富谷町→富谷市(2016)
          '04604':'04205'}  # 本吉町→気仙沼市(2009)
PREF = '04000'
PREF_NAME = '宮城県'

IND = [  # 産業大分類（日本標準産業分類）
 ('AR','全産業（公務を除く）','all'),('AB','農林漁業','agriculture-fishery'),
 ('C','鉱業，採石業，砂利採取業','mining'),('D','建設業','construction'),('E','製造業','manufacturing'),
 ('F','電気・ガス・熱供給・水道業','utilities'),('G','情報通信業','ict'),('H','運輸業，郵便業','transport'),
 ('I','卸売業，小売業','retail'),('J','金融業，保険業','finance'),('K','不動産業，物品賃貸業','realestate'),
 ('L','学術研究，専門・技術サービス業','professional'),('M','宿泊業，飲食サービス業','hospitality'),
 ('N','生活関連サービス業，娯楽業','lifestyle'),('O','教育，学習支援業','education'),('P','医療，福祉','medical'),
 ('Q','複合サービス事業','compound'),('R','サービス業（他に分類されないもの）','services'),
]

# 国勢調査の産業大分類（A〜S）→ サイト内の産業スラッグ対応。A+B は経済センサス側に合わせて AB に合算。
CENSUS_IND = [('wA','A','農業，林業'),('wB','B','漁業'),('wC','C','鉱業，採石業，砂利採取業'),('wD','D','建設業'),
 ('wE','E','製造業'),('wF','F','電気・ガス・熱供給・水道業'),('wG','G','情報通信業'),('wH','H','運輸業，郵便業'),
 ('wI','I','卸売業，小売業'),('wJ','J','金融業，保険業'),('wK','K','不動産業，物品賃貸業'),
 ('wL','L','学術研究，専門・技術サービス業'),('wM','M','宿泊業，飲食サービス業'),('wN','N','生活関連サービス業，娯楽業'),
 ('wO','O','教育，学習支援業'),('wP','P','医療，福祉'),('wQ','Q','複合サービス事業'),
 ('wR','R','サービス業（他に分類されないもの）'),('wS','S','公務（他に分類されるものを除く）'),
 ('wT','T','分類不能の産業')]
BUILD_YEARS = list(range(2011, 2025))
CENSUS_YEARS = [2010, 2015, 2020]
# 2010年は第1面のみ（合算できる項目に限定）。2005年以前は平成の大合併前で対応表が必要なため未取込。
CENSUS_FULL_YEARS = [2015, 2020]

SOURCES = {
 'dental': {'name':'厚生労働省「医療施設調査」二次医療圏・市区町村編 第２表（一般診療所数；歯科診療所数；病床数，病床の有無・二次医療圏・市区町村別）', 'url':'https://www.e-stat.go.jp/stat-search/files?page=1&toukei=00450021&tstat=000001030908', 'note':'各年10月1日現在。2009〜2024年。e-Stat APIで取得。仙台市は統計表に区別の値しか無いため5区の合計。'},
 'population': {'name':'総務省「住民基本台帳に基づく人口、人口動態及び世帯数調査」市区町村別（総計）', 'url':'https://www.e-stat.go.jp/stat-search/files?page=1&toukei=00200241', 'note':'2014年以降は各年1月1日現在、2013年は3月31日現在の人口・世帯数。出生・死亡・転入・転出は前年1年間（2013年は平成24年度）。2013〜2026年。'},
 'econ2021': {'name':'総務省・経済産業省「令和3年経済センサス‐活動調査」事業所に関する集計 産業横断的集計 表2-1（産業(大分類)、経営組織(3区分)別民営事業所数、従業者数、売上（収入）金額…－全国、都道府県、市区町村）', 'url':'https://www.e-stat.go.jp/dbview?sid=0004006322', 'note':'2021年6月1日現在。経営組織は総数。売上（収入）金額は外国の会社及び法人でない団体を除く。「X」は秘匿、「-」は該当なし、「...」は非公表。e-Stat APIで取得。'},
 'econ2016': {'name':'総務省・経済産業省「平成28年経済センサス‐活動調査」事業所に関する集計 産業横断的集計 表2-1（産業（大分類），経営組織（３区分）別民営事業所数，従業者数，売上（収入）金額…―都道府県，市区町村）', 'url':'https://www.e-stat.go.jp/dbview?sid=0003218721', 'note':'2016年6月1日現在。経営組織は総数。富谷町（現 富谷市）の値を富谷市として表示。統計表に値が無い市町村×産業は空欄。e-Stat APIで取得。'},
    'building': {'name':'国土交通省「建築着工統計調査」建築物着工統計 市区町村別、用途別（大分類）／建築物の数、床面積、工事費予定額（年次）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0004019181', 'note':'各年1〜12月の着工。2011〜2019年は統計表0003114492（工事費予定額あり）、2020〜2024年は0004019181（工事費予定額なし）。e-Stat APIで取得。「＊」は秘匿。'},
    'env': {'name':'総務省統計局「社会・人口統計体系」市区町村データ 基礎データ（Ｈ　居住）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020108', 'note':'ごみ関係は環境省「一般廃棄物処理事業実態調査」（各年度）。水洗化率・非水洗化人口は環境省「一般廃棄物処理事業実態調査」のし尿処理関係。e-Stat APIで取得。'},
    'economy': {'name':'総務省統計局「社会・人口統計体系」市区町村データ（Ｃ　経済基盤）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020103', 'note':'課税対象所得・納税義務者数は総務省「市町村税課税状況等の調」（各年度）。耕地面積は農林水産省「耕地及び作付面積統計」（各年7月15日現在）。製造品出荷額等・製造業事業所数・従業者数は経済産業省「工業統計調査」および「経済センサス‐活動調査」（従業者4人以上の事業所）。e-Stat APIで取得。'},
    'jobless': {'name':'総務省統計局「社会・人口統計体系」市区町村データ（Ｆ　労働）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020106', 'note':'総務省「国勢調査」（各年10月1日現在）。労働力人口＝就業者＋完全失業者。15歳以上人口のうち労働力状態が不詳の者は含まない集計。e-Stat APIで取得。'},
    'education': {'name':'総務省統計局「社会・人口統計体系」市区町村データ（Ｅ　教育）最終学歴人口', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020105', 'note':'総務省「国勢調査」（各年10月1日現在）。卒業者総数は在学者・未就学者を除く15歳以上人口。国勢調査で最終学歴を調査するのは10年ごと（西暦の末尾が0の年）のため2010年と2020年のみ。e-Stat APIで取得。'},
    'farm': {'name':'総務省統計局「社会・人口統計体系」市区町村データ（Ｃ　経済基盤）農家・耕作放棄地', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020103', 'note':'農林水産省「農林業センサス」（各年2月1日現在）。販売農家＝経営耕地30a以上または農産物販売金額50万円以上。耕作放棄地面積は2015年センサスまでの調査項目で、2020年は調査されていない。e-Stat APIで取得。'},
    'school': {'name':'総務省統計局「社会・人口統計体系」市区町村データ（Ｅ　教育）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020105', 'note':'文部科学省「学校基本調査」（各年5月1日現在）。学校の所在地でカウントしており、その市町村に住む子どもの数ではない。e-Stat APIで取得。'},
    'welfare': {'name':'総務省統計局「社会・人口統計体系」市区町村データ 基礎データ（Ｊ　福祉・社会保障）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020110', 'note':'介護老人福祉施設（特別養護老人ホーム）・有料老人ホームの施設数と定員は厚生労働省「社会福祉施設等調査」（各年10月1日現在）。2017年までは詳細票、2018年以降は基本票の値（市区町村別はこの切替でしか連続しない。両票は定員でわずかに差が出る）。国民健康保険被保険者数は厚生労働省「国民健康保険事業年報」（各年度末）。e-Stat APIで取得。'},
    'medical': {'name':'総務省統計局「社会・人口統計体系」市区町村データ 基礎データ（Ｉ　健康・医療）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020109', 'note':'病院数・一般病院数・病床数・一般診療所数・歯科診療所数は厚生労働省「医療施設調査」（各年10月1日現在）。医師数・歯科医師数・薬剤師数は厚生労働省「医師・歯科医師・薬剤師統計」で、隔年（偶数年12月31日現在）の従業地別。e-Stat APIで取得。'},
    'vital': {'name':'総務省統計局「社会・人口統計体系」市区町村データ 基礎データ（Ａ　人口・世帯）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020101', 'note':'出生数・死亡数（人口動態調査）、婚姻件数・離婚件数（人口動態調査）は各年1〜12月。転入者数・転出者数（住民基本台帳人口移動報告）は2018年以降のみ市区町村別が収録され、市町村間の県内移動を含む。e-Stat APIで取得。'},
    'household': {'name':'総務省統計局「社会・人口統計体系」市区町村データ 基礎データ（Ａ　人口・世帯）', 'url':'https://www.e-stat.go.jp/stat-search/database?statdisp_id=0000020101', 'note':'国勢調査を出典とする指標。2010年（平成22年）・2015年（平成27年）・2020年（令和2年）各10月1日現在。75歳以上人口は2015年以降のみ収録。人口集中地区（DID）人口は該当地区のない市町村では空欄。e-Stat APIで取得。'},
    'census': {'name':'総務省統計局「国勢調査」都道府県・市区町村別の主な結果（第１面事項・第２面事項）', 'url':'https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&toukei=00200521&tstat=000001049104&tclass1=000001049105', 'note':'各回10月1日現在。2015年（平成27年）・2020年（令和2年）。2020年の年齢・就業関係の数値は不詳補完結果。「-」は該当者なし。'},
}

def num(v):
    v = (v or '').strip()
    if v in ('', '-', '...', 'X', '…'): return None
    try: return int(v.replace(',', ''))
    except ValueError: return None

def load_csvs(*names):
    rows = []
    for n in names:
        with open(os.path.join(RAW, n), encoding='utf-8') as f:
            rows += list(csv.DictReader(f))
    return rows

def load_building_pref():
    out = {}
    for f in ('building_2011_2019.csv', 'building_2020_2024.csv'):
        for r in load_csvs(f):
            if r['code'] == PREF: out[int(r['year'])] = num(r['bldg_house'])
    return out

def load_building():
    out = {}
    for f in ('building_2011_2019.csv', 'building_2020_2024.csv'):
        for r in load_csvs(f):
            if r['code'] == PREF: continue
            code = LEGACY.get(r['code'], r['code'])
            y = r['year']
            d = out.setdefault(code, {}).setdefault(y, {'bldg_all':0,'floor_all':0,'bldg_house':0,'floor_house':0,'bldg_mixed':0,'floor_mixed':0,'cost_all':None,'cost_house':None,'merged':[]})
            for k in ('bldg_all','floor_all','bldg_house','floor_house','bldg_mixed','floor_mixed'):
                d[k] += num(r[k]) or 0
            for k in ('cost_all','cost_house'):
                v = num(r.get(k, ''))
                if v is not None:
                    d[k] = (d[k] or 0) + v
            if code != r['code']:
                d['merged'].append(r['code'])
    return out


VITAL_KEYS = ('births', 'deaths', 'marriages', 'divorces', 'in_migr', 'out_migr')
HOUSE_KEYS = ('pop75', 'foreign', 'did_pop', 'households', 'general_hh', 'nuclear_hh', 'single_hh', 'eld_couple_hh', 'eld_single_hh')
MED_KEYS = ('hospitals', 'gen_hospitals', 'clinics', 'dental_clinics', 'hosp_beds', 'clinic_beds', 'doctors', 'dentists', 'pharmacists')
WEL_KEYS = ('tokuyo', 'tokuyo_cap', 'yuryo', 'yuryo_cap', 'kokuho')
ENV_KEYS = ('gomi_collect_pop', 'gomi_total', 'gomi_per_day', 'recycle_rate', 'landfill', 'flush_rate', 'nonflush_pop')
ENV_SUM = ('gomi_collect_pop', 'gomi_total', 'landfill', 'nonflush_pop')
ECON_KEYS = ('taxable_income', 'taxpayers', 'farmland', 'mfg_shipment', 'mfg_estab', 'mfg_workers')
SCHOOL_KEYS = ('kg', 'kg_pupils', 'es', 'es_teachers', 'es_pupils', 'jhs', 'jhs_teachers', 'jhs_students', 'hs', 'hs_students')
JOBLESS_KEYS = ('labor', 'workers', 'jobless', 'workers65')
EDU_KEYS = ('grad_total', 'grad_jhs', 'grad_hs', 'grad_col', 'grad_univ')
FARM_KEYS = ('sales_farms', 'self_farms', 'full_farms', 'part_farms', 'abandoned')

# 社会・人口統計体系（e-Stat SSDS）由来の10系列。raw/ssds/{family}.csv は scripts/fetch_estat.py が生成する。
#   floor : この年より前は市町村合併が多く LEGACY で吸収できないので捨てる
#   req   : この列が33市町村すべてで埋まっている年だけを「公開年」にする（速報で一部列だけ先に出る年を除外）
#   floats: 率・原単位。合算不可（合併時は None）、県値との突き合わせもしない
#   nosum : 市町村計≠県値になる列（転入・転出は県内移動を含むため）
#   tol   : 県値との許容差（丸め由来）。無指定は完全一致
SSDS = {
    'vital':     dict(keys=VITAL_KEYS,   floor=2010, req='births',         nosum=('in_migr', 'out_migr')),
    'household': dict(keys=HOUSE_KEYS,   floor=2010, req='households'),
    'medical':   dict(keys=MED_KEYS,     floor=2010, req='hospitals'),
    'welfare':   dict(keys=WEL_KEYS,     floor=2010, req='kokuho'),
    'env':       dict(keys=ENV_KEYS,     floor=2010, req='gomi_total',     floats=('gomi_per_day', 'recycle_rate', 'flush_rate')),
    'economy':   dict(keys=ECON_KEYS,    floor=2010, req='taxable_income', tol={'farmland': ('rel', 0.002), 'mfg_shipment': ('abs', 5)}),
    'school':    dict(keys=SCHOOL_KEYS,  floor=2010, req='es'),
    'jobless':   dict(keys=JOBLESS_KEYS, floor=2010, req='labor'),
    'education': dict(keys=EDU_KEYS,     floor=2010, req='grad_total'),
    'farm':      dict(keys=FARM_KEYS,    floor=2009, req='sales_farms',    tol={'abandoned': ('abs', 1)}),
}


def load_ssds(family):
    """raw/ssds/{family}.csv → (市町村 dict, 県(04000) dict, 公開年 list)。合併前自治体は LEGACY で現行自治体に合算。"""
    spec = SSDS[family]
    keys, floats = spec['keys'], spec.get('floats', ())
    out, pref = {}, {}
    for r in load_csvs(os.path.join('ssds', family + '.csv')):
        y = int(r['year'])
        if y < spec['floor']:
            continue
        if r['code'] == PREF:
            pref[y] = {k: (float(r[k]) if k in floats else num(r[k])) if (r[k] or '').strip() else None for k in keys}
            continue
        code = LEGACY.get(r['code'], r['code'])
        d = out.setdefault(code, {}).setdefault(str(y), {k: None for k in keys})
        d.setdefault('merged', [])
        for k in keys:
            v = (r[k] or '').strip()
            if v == '':
                continue
            val = float(v) if k in floats else num(v)
            if val is None:
                continue
            if k in floats:
                # 率・原単位は合算できない。合併時は面積・人口の按分ができないので先勝ちにせず None にする
                d[k] = val if d[k] is None else None
            else:
                d[k] = (d[k] or 0) + val
        if code != r['code'] and r['code'] not in d['merged']:
            d['merged'].append(r['code'])
    codes = [m[0] for m in MUNI]
    years = sorted({int(y) for c in codes for y in out.get(c, {})
                    if all(out.get(c2, {}).get(y, {}).get(spec['req']) is not None for c2 in codes)})
    assert years, (family, 'no complete year')
    out = {c: {y: v for y, v in out.get(c, {}).items() if int(y) in years} for c in sorted(codes)}
    return out, pref, years


# 元統計（社会・人口統計体系）の県値と市町村35計が、秘匿なしでも一致しないセル。(family, year, key) → (市町村計, 県値)
# ・env 2017 gomi_total: 各市町村の総排出量は1人1日排出量と整合、県値（840570t）も県の1人1日排出量と整合。差 3263t は元表どうしの差
# ・farm 2009 abandoned: 市町村計が県値より 2ha 多い（市町村ごとの丸め）
KNOWN_GAP = {('env', 2017, 'gomi_total'): (837307, 840570),
             ('farm', 2009, 'abandoned'): (9722, 9720)}


def check_ssds(family, munis, data, pref, years):
    """市町村35計が県値（同じ統計表の 04000 行）と一致するか。県値が無い列・年は検算しない。"""
    spec = SSDS[family]
    skip = set(spec.get('floats', ())) | set(spec.get('nosum', ()))
    n = 0
    for y in years:
        p = pref.get(y)
        if not p:
            continue
        for k in spec['keys']:
            if k in skip or p[k] is None:
                continue
            vals = [data[m['code']].get(str(y), {}).get(k) for m in munis]
            if all(v is None for v in vals):
                continue   # 県値だけ公表され市町村値が無い（例: 2010年の65歳以上就業者数）
            got = sum(v or 0 for v in vals)
            kind, tol = spec.get('tol', {}).get(k, ('abs', 0))
            if (family, y, k) in KNOWN_GAP:
                # 元統計で県値と市町村計が合わない既知セル。差を固定値で持ち、値が変われば落とす（値は補正しない）
                assert (got, p[k]) == KNOWN_GAP[(family, y, k)], (family, y, k, got, p[k])
                n += 1
                continue
            if any(v is None for v in vals):
                # 秘匿（X）の市町村があると市町村計は県値以下にしかならない。上限だけ検算する
                assert got <= p[k] + (p[k] * tol if kind == 'rel' else tol), (family, y, k, got, p[k], 'secret')
                n += 1
                continue
            diff = abs(got - p[k]) / p[k] if kind == 'rel' else abs(got - p[k])
            assert diff <= tol, (family, y, k, got, p[k])
            n += 1
    assert n > 0, (family, 'nothing checked')
    return n


def load_census():
    out = {}
    for y in CENSUS_YEARS:
        rec = {}
        parts = ('p1', 'p2') if y in CENSUS_FULL_YEARS else ('p1',)
        for part in parts:
            for r in load_csvs(f'census_{y}_{part}.csv'):
                code = r['code'] if r['code'] == PREF else LEGACY.get(r['code'], r['code'])
                d = rec.setdefault(code, {})
                merged = code != r['code']
                for k, v in r.items():
                    if k in ('code', 'name'): continue
                    fl = k in ('area_km2', 'density', 'avg_age', 'median_age', 'labor_rate', 'dn_ratio')
                    val = (float(v) if v.strip() not in ('', '-', '...', 'X') else None) if fl else num(v)
                    if code in rec and k in d and d[k] is not None and val is not None and k in ('total','male','female','age_0_14','age_15_64','age_65_','area_km2'):
                        d[k] = d[k] + val   # 合併前自治体を合算（2010年の藤沢町→一関市など）
                    elif k not in d or d[k] is None:
                        d[k] = val
                if merged:
                    rec[code].setdefault('_merged', []).append(r.get('name', r['code']))
        out[str(y)] = rec
    return out

def build():
    codes = {m[0] for m in MUNI}
    # ---- dental / general clinics
    dental = {c: {} for c in sorted(codes | {PREF})}
    for r in load_csvs('dental_2009_2016.csv', 'dental_2017_2024.csv'):
        code = r['code'].strip(); y = int(r['year'])
        if code == PREF[:2]: code = PREF
        code = LEGACY.get(code, code)
        if code not in dental: continue
        rec = dental[code].setdefault(y, {'dent':0,'gen':0,'gen_beds':0,'gen_with_beds':0,'merged':[]})
        # 合併前自治体は現行自治体に加算（LEGACY）
        for k, col in (('dent','dent_total'),('gen','gen_total'),('gen_beds','gen_beds'),('gen_with_beds','gen_with_beds')):
            v = num(r[col]); rec[k] += (v or 0)
        if r['code'].strip() in LEGACY: rec['merged'].append(r['name'])
    # ---- population
    pop = {c: {} for c in sorted(codes | {PREF})}
    for r in load_csvs('population_2013_2026.csv'):
        code = LEGACY.get(r['code'], r['code']); y = int(r['year'])
        if code not in pop: continue
        rec = pop[code].setdefault(y, {'total':0,'households':0,'births':0,'deaths':0,'in':0,'out':0})
        for k, col in (('total','total'),('households','households'),('births','births'),('deaths','deaths'),('in','in_total'),('out','out_total')):
            rec[k] += num(r[col]) or 0
    # ---- econ census
    econ = {c: {} for c in sorted(codes | {PREF})}
    for r in load_csvs('econ_census_2021_major.csv'):
        econ[r['code']].setdefault(r['ind'], {})['2021'] = {'estab':num(r['estab']),'workers':num(r['workers']),'sales':num(r['sales_mil']), 'sales_raw':r['sales_mil']}
    for r in load_csvs('econ_census_2016_major.csv'):
        econ[LEGACY.get(r['code'], r['code'])].setdefault(r['ind'], {})['2016'] = {'estab':num(r['estab']),'workers':num(r['workers'])}

    munis = [{'code':c,'name':n,'slug':s,'kind':k,'gun':g} for c,n,s,k,g in MUNI]
    ssds = {f: load_ssds(f) for f in SSDS}   # family → (muni, pref, years)
    YEARS_KEY = {'vital':'vitalYears','household':'houseYears','medical':'medYears','welfare':'welYears','env':'envYears',
                 'economy':'econYears','school':'schoolYears','jobless':'joblessYears','education':'eduYears','farm':'farmYears'}
    ds = {
        'generated': __import__('datetime').date.today().isoformat(),
        'pref': {'code':PREF,'name':PREF_NAME},
        'dentalYears': sorted(dental[PREF]), 'popYears': sorted(pop[PREF]),
        'municipalities': munis,
        'industries': [{'code':c,'name':n,'slug':s} for c,n,s in IND],
        'sources': SOURCES,
        'legacy': LEGACY,
        'dental': dental, 'population': pop, 'econ': econ,
        'census': load_census(),
        'building': load_building(),
        'buildYears': BUILD_YEARS,
        'censusYears': CENSUS_YEARS,
        'censusFullYears': CENSUS_FULL_YEARS,
        'censusInd': [{'key':k,'code':c,'name':n} for k,c,n in CENSUS_IND],
    }
    for f, (d, _p, ys) in ssds.items():
        ds[f] = d
        ds[YEARS_KEY[f]] = ys
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(ds, f, ensure_ascii=False, separators=(',',':'))
    # sanity
    cen = ds['census']
    for y in CENSUS_YEARS:
        keys = ('total','age_0_14','age_15_64','age_65_','pop15','labor','workers','w1','w2','w3','day_pop') if y in CENSUS_FULL_YEARS else ('total','age_0_14','age_15_64','age_65_')
        for k in keys:
            s2 = sum(cen[str(y)][m['code']][k] or 0 for m in munis)
            assert s2 == cen[str(y)][PREF][k], (y, k, s2, cen[str(y)][PREF][k])
        if y in CENSUS_FULL_YEARS:
            for m in munis:
                r = cen[str(y)][m['code']]
                tot = sum(r[k] or 0 for k, _c, _n in CENSUS_IND)  # A〜T の合計＝就業者数
                assert tot == r['workers'], (y, m['code'], tot, r['workers'])
    # 建築着工: 市町村合計が同じ表の県行と一致するか（県行があれば）
    bp = load_building_pref()
    for y, exp in bp.items():
        got = sum(ds['building'][m['code']].get(str(y), {}).get('bldg_house', 0) for m in munis)
        assert got == exp, ('building', y, got, exp)
    # 医療施設調査を出典とする2系統（/dental/ の第2表 と 社会・人口統計体系）が一致するか
    med = ds['medical']
    for y in ds['medYears']:
        for m in munis:
            r = med[m['code']].get(str(y), {})
            if y not in dental[m['code']]: continue
            assert r.get('dental_clinics') == dental[m['code']][y]['dent'], ('dental xcheck', y, m['code'])
            assert r.get('clinics') == dental[m['code']][y]['gen'], ('clinic xcheck', y, m['code'])

    # 全年（新規年を含む）: 市町村35計を同じ統計表の県行(04000)と突き合わせ。上の固定値は過去分の二重チェック
    for f, (d, p, ys) in ssds.items():
        n = check_ssds(f, munis, d, p, ys)
        print(f'  {f:9s} years {ys[0]}-{ys[-1]} ({len(ys)}) pref-checked {n} cells')

    for y in sorted(dental[PREF]):
        s = sum(dental[m['code']][y]['dent'] for m in munis)
        assert s == dental[PREF][y]['dent'], (y, s, dental[PREF][y]['dent'])
    for y in sorted(pop[PREF]):
        s = sum(pop[m['code']][y]['total'] for m in munis)
        assert s == pop[PREF][y]['total'], (y, s)
    print('ok', OUT, os.path.getsize(OUT), 'bytes')

if __name__ == '__main__':
    build()
