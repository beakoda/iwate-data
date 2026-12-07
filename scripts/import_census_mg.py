"""raw/_src/census_*.xls(x)（国勢調査 都道府県・市区町村別の主な結果）→ raw/census_<年>_p1/p2.csv（宮城35市町村＋県）。仙台市の区は除く。"""
import csv, xlrd, openpyxl
WARDS = {'04101', '04102', '04103', '04104', '04105'}

def rows_xls(y, si):
    s = xlrd.open_workbook(f'raw/_src/census_{y}.xls').sheet_by_index(si)
    return [[s.cell_value(r, c) for c in range(s.ncols)] for r in range(s.nrows)]

def rows_xlsx(si):
    ws = openpyxl.load_workbook('raw/_src/census_2020.xlsx', read_only=True, data_only=True).worksheets[si]
    return [list(r) for r in ws.iter_rows(values_only=True)]

def cell(v):
    if v is None: return ''
    if isinstance(v, float): return str(int(v)) if v.is_integer() else repr(v)
    v = str(v).strip()
    return '' if v in ('-', '…', '...', 'X', 'x', '－') else v

def write(path, header, rows, codecol, cols):
    seen, w = set(), csv.writer(open(path, 'w', newline='', encoding='utf-8'), lineterminator='\n')
    w.writerow(header)
    for r in rows:
        c = cell(r[codecol])[:5]
        if not (c.startswith('04') and c.isdigit()) or c in WARDS or c in seen: continue
        seen.add(c)
        w.writerow([c] + [('' if i is None else cell(r[i])) for i in cols])
    print(path, len(seen))

P1 = ['code', 'total', 'male', 'female', 'area_km2', 'density', 'avg_age', 'median_age', 'age_0_14', 'age_15_64', 'age_65_']
P1_15 = ['code', 'total', 'area_km2', 'density', 'avg_age', 'median_age', 'age_0_14', 'age_15_64', 'age_65_']
P2 = ['code', 'pop15', 'labor', 'labor_rate', 'workers'] + ['w' + x for x in 'ABCDEFGHIJKLMNOPQRST'] + ['w1', 'w2', 'w3', 'commute', 'school', 'day_pop', 'dn_ratio']

r = rows_xlsx(0)
write('raw/census_2020_p1.csv', P1, r, 1, [4, 5, 6, 10, 11, 12, 13, 14, 15, 16])
r = rows_xlsx(1)  # 2020 は不詳補完値。T（分類不能）は無い
write('raw/census_2020_p2.csv', P2, r, 1, [4, 5, 6, 13, 14] + list(range(16, 34)) + [None] + [34, 35, 36, 51, 52, 53, 54])
write('raw/census_2015_p1.csv', P1_15, rows_xls(2015, 0), 1, [8, 12, 13, 14, 15, 17, 18, 19])
write('raw/census_2015_p2.csv', P2, rows_xls(2015, 1), 1, [8, 9, 10, 17, 18] + list(range(20, 39)) + [39, 40, 41, 57, 58, 59, 60])
write('raw/census_2010_p1.csv', ['code', 'name', 'total', 'age_0_14', 'age_15_64', 'age_65_', 'area_km2'], rows_xls(2010, 0), 1, [7, 8, 17, 18, 19, 12])
