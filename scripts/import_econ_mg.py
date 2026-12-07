"""raw/_src/econ2021.json（0004006322）/ econ2016.json（0003218721）→ raw/econ_census_2021_major.csv / econ_census_2016_major.csv
経営組織は「総数」のみ。秘匿等の記号（X・-・…）はそのまま残す（･･･ は ... に揃える）。2016年の富谷町は旧コード 04423 のまま（build_data.py の LEGACY で 04216 に寄せる）。"""
import csv, json, re
def vals(f):
    sd = json.load(open(f'raw/_src/{f}.json', encoding='utf-8'))['GET_STATS_DATA']['STATISTICAL_DATA']
    co = {c['@id']: c for c in sd['CLASS_INF']['CLASS_OBJ']}
    return sd['DATA_INF']['VALUE'], co
def norm(s):
    s = s.strip(); return '...' if s in ('･･･', '…', '...') else s

# 2021: tab 102=事業所数, 113=従業者数, 155=売上（百万円） / cat01=産業 / cat02=経営組織(0=総数)
v, co = vals('econ2021')
TAB = {'102-2021': 'estab', '113-2021': 'workers', '155-2021': 'sales_mil'}
inds = [c['@code'] for c in co['cat01']['CLASS']]
areas = [c['@code'] for c in co['area']['CLASS']]
rows = {}
for x in v:
    if x['@cat02'] != '0' or x['@tab'] not in TAB: continue
    rows.setdefault((x['@area'], x['@cat01']), {})[TAB[x['@tab']]] = norm(x['$'])
w = csv.writer(open('raw/econ_census_2021_major.csv', 'w', newline='', encoding='utf-8'), lineterminator='\n')
w.writerow(['code', 'ind', 'estab', 'workers', 'sales_mil'])
for a in areas:
    for i in inds:
        d = rows[(a, i)]; w.writerow([a, i, d['estab'], d['workers'], d['sales_mil']])
print('2021', len(areas) * len(inds))

# 2016: tab 811=事業所数, 812=従業者数 / cat01=経営組織(000=総数) / cat02=産業（名称先頭の英字が産業コード）
v, co = vals('econ2016')
TAB = {'811': 'estab', '812': 'workers'}
ind = {}
for c in co['cat02']['CLASS']:
    n = c['@name']
    ind[c['@code']] = 'AR' if n.startswith('A～R') else 'AB' if n.startswith('A～B') else 'CR' if n.startswith('C～R') else re.match(r'^([A-Z]\d?)', n).group(1)
order = [c['@code'] for c in co['cat02']['CLASS']]
areas = [c['@code'] for c in co['area']['CLASS']]
rows = {}
for x in v:
    if x['@cat01'] != '000' or x['@tab'] not in TAB: continue
    rows.setdefault((x['@area'], x['@cat02']), {})[TAB[x['@tab']]] = norm(x['$'])
w = csv.writer(open('raw/econ_census_2016_major.csv', 'w', newline='', encoding='utf-8'), lineterminator='\n')
w.writerow(['code', 'ind', 'estab', 'workers'])
n = 0
for a in areas:
    for k in order:
        d = rows.get((a, k))
        if d is None: continue   # API が値を返さない組合せは行ごと出さない（0 とみなさない）
        w.writerow([a, ind[k], d['estab'], d['workers']]); n += 1
print('2016', n, 'rows /', len(areas) * len(order))
