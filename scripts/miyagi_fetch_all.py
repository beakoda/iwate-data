"""miyagi-data 用の生データ一括取得（VPS で1回だけ実行する）。
ESTAT_APP_ID は環境変数から読む（~/.iwate.env）。キーは出力・ファイルに書かない。
出力は miyagi_raw/ 以下。失敗した項目は飛ばして最後に一覧を出す。
"""
import json, os, subprocess, sys, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'miyagi_raw')
SRC = os.path.join(OUT, '_src')
os.makedirs(SRC, exist_ok=True)
KEY = os.environ.get('ESTAT_APP_ID', '').strip()
if not KEY:
    sys.exit('ESTAT_APP_ID が未設定（. ~/.iwate.env を先に）')
AREAS = ['04000', '04100', '04202', '04203', '04205', '04206', '04207', '04208', '04209', '04211', '04212', '04213', '04214',
         '04215', '04216', '04301', '04302', '04321', '04322', '04323', '04324', '04341', '04361', '04362', '04401', '04404',
         '04406', '04421', '04422', '04424', '04444', '04445', '04501', '04505', '04581', '04606', '04423', '04604']
API = 'https://api.e-stat.go.jp/rest/3.0/app/json/'
ok, ng = [], []


def get(url, binary=False):
    req = urllib.request.Request(url, headers={'User-Agent': 'miyagi-data-fetch/1.0'})
    with urllib.request.urlopen(req, timeout=180) as r:
        b = r.read()
    return b if binary else json.loads(b.decode('utf-8'))


def api(method, **q):
    q.update(appId=KEY, lang='J')
    return get(API + method + '?' + urllib.parse.urlencode(q))


def step(name, fn):
    try:
        fn()
        ok.append(name)
        print('  ok ', name, flush=True)
    except Exception as e:  # noqa: BLE001
        ng.append(f'{name}: {type(e).__name__} {str(e)[:150]}')
        print('  NG ', name, type(e).__name__, str(e)[:150], flush=True)


def save_json(name, obj):
    with open(os.path.join(SRC, name), 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False)


# 1) 社会・人口統計体系 10系列（fetch_estat_mg.py → miyagi_raw/ssds/*.csv）
def ssds():
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'scripts', 'fetch_estat_mg.py')], capture_output=True, text=True)
    print(r.stdout[-2000:], r.stderr[-1000:])
    if r.returncode not in (0, 3):
        raise RuntimeError('fetch_estat_mg rc=%s' % r.returncode)
step('ssds', ssds)


# 2) 建築着工統計（市区町村別）: 表は年で分かれる。宮城の地域だけ全件
def stats_data(sid, name, areas=True):
    def run():
        q = dict(statsDataId=sid, metaGetFlg='Y', cntGetFlg='N', limit=100000)
        if areas:
            q['cdArea'] = ','.join(AREAS)
        save_json(name, api('getStatsData', **q)['GET_STATS_DATA'])
    step(name, run)
stats_data('0003114492', 'building_2011_2019.json')
stats_data('0004019181', 'building_2020_.json')
stats_data('0003114510', 'building_pref.json', areas=False)


# 3) 表の一覧（ID 探し用）: 住民基本台帳・医療施設調査・経済センサス
def stats_list(name, **q):
    def run():
        d = api('getStatsList', limit=300, **q)['GET_STATS_LIST']
        tabs = (d.get('DATALIST_INF') or {}).get('TABLE_INF') or []
        if isinstance(tabs, dict):
            tabs = [tabs]
        slim = [{'id': t.get('@id'), 'title': (t.get('TITLE') or {}).get('$') if isinstance(t.get('TITLE'), dict) else t.get('TITLE'),
                 'stat': (t.get('STATISTICS_NAME') or ''), 'survey': t.get('SURVEY_DATE'), 'open': t.get('OPEN_DATE')} for t in tabs]
        save_json(name, slim)
    step(name, run)
stats_list('list_jukishin.json', statsCode='00200241', searchWord='市区町村')
stats_list('list_iryou.json', statsCode='00450021', searchWord='市区町村 診療所')
stats_list('list_keizai.json', statsCode='00200553', searchWord='市区町村 産業大分類')


# 4) 国勢調査「都道府県・市区町村別の主な結果」（APIでなくファイル）
def file(sid, name):
    def run():
        b = get(f'https://www.e-stat.go.jp/stat-search/file-download?statInfId={sid}&fileKind=0', binary=True)
        with open(os.path.join(SRC, name), 'wb') as f:
            f.write(b)
    step(name, run)
file('000032143614', 'census_2020.xlsx')
file('000031594311', 'census_2015.xls')
file('000012777573', 'census_2010.xls')

print('\nOK:', len(ok), ' NG:', len(ng))
for x in ng:
    print('  -', x)
