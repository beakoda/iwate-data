"""raw/_src/building_*.json（e-Stat API 建築着工統計 市区町村別・県計）→ raw/building_2011_2019.csv / building_2020_2024.csv"""
import csv, json
COLS = {('12', '11'): 'bldg_all', ('13', '11'): 'floor_all', ('12', '12'): 'bldg_house', ('13', '12'): 'floor_house',
        ('12', '14'): 'bldg_mixed', ('13', '14'): 'floor_mixed', ('14', '11'): 'cost_all', ('14', '12'): 'cost_house'}
HEAD = ['code', 'year', 'bldg_all', 'floor_all', 'bldg_house', 'floor_house', 'bldg_mixed', 'floor_mixed', 'cost_all', 'cost_house']
rows = {}
for f in ('building_2011_2019', 'building_2020_', 'building_pref'):
    for v in json.load(open(f'raw/_src/{f}.json', encoding='utf-8'))['GET_STATS_DATA']['STATISTICAL_DATA']['DATA_INF']['VALUE']:
        k = COLS.get((v['@tab'], v['@cat01']))
        if not k: continue
        y = int(v['@time'][:4])
        s = v['$'].strip()
        rows.setdefault((v['@area'], y), {})[k] = '' if s in ('-', '***', '＊', '*', 'X', '…') else s
for name, lo, hi in (('building_2011_2019.csv', 2011, 2019), ('building_2020_2024.csv', 2020, 2024)):
    w = csv.writer(open('raw/' + name, 'w', newline='', encoding='utf-8'), lineterminator='\n')
    w.writerow(HEAD)
    n = 0
    for (code, y), d in sorted(rows.items(), key=lambda x: (x[0][1], x[0][0])):
        if lo <= y <= hi:
            w.writerow([code, y] + [d.get(c, '') for c in HEAD[2:]]); n += 1
    print(name, n)
