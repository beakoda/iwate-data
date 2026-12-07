"""raw/_src/jukishin/jk_YYYY.xls(x)（総務省 住民基本台帳 【総計】市区町村別人口、人口動態及び世帯数・各年）→ raw/population_2013_2026.csv
e-Stat ファイル: toukei=00200241 / tstat=000001039591 / tclass1=000001039601（年次）の表番号 xx-03。
year＝人口・世帯の基準年（2014年以降は1月1日、2013年は3月31日現在）。出生・死亡・転入・転出はその前年（2013年ファイルは平成24年度）の動態。
仙台市は市全体の行（041009）を使い、区（04101〜04105）は捨てる。"""
import csv, sys, xlrd, openpyxl
sys.path.insert(0, 'scripts')
WANT = {'04000'}
from build_data import MUNI, LEGACY   # noqa: E402
WANT |= {m[0] for m in MUNI} | set(LEGACY)
def rows(y):
    if y <= 2020:
        s = xlrd.open_workbook(f'raw/_src/jukishin/jk_{y}.xls').sheet_by_index(0)
        return [[str(c) for c in s.row_values(i)] for i in range(s.nrows)]
    ws = openpyxl.load_workbook(f'raw/_src/jukishin/jk_{y}.xlsx', read_only=True, data_only=True).worksheets[0]
    return [[('' if c is None else str(c)) for c in r] for r in ws.iter_rows(values_only=True)]
def iv(s):
    s = s.strip(); f = float(s); assert f == int(f), s; return int(f)
HEAD = ['year', 'code', 'total', 'households', 'births', 'deaths', 'in_total', 'out_total']
out = []
for y in range(2026, 2012, -1):
    rs = rows(y)
    # 見出し行で列位置を確認（全年同じ並び）
    hdr = next(r for r in rs if '出生者数' in r)
    assert hdr[10] == '出生者数' and hdr[16] == '死亡者数' and hdr[9] == '転入者数（計）' and hdr[15] == '転出者数（計）', (y, hdr)
    got = {}
    for r in rs:
        c = r[0].strip()
        if len(c) != 6 or not c.isdigit(): continue
        code = c[:5]
        if code not in WANT: continue
        assert code not in got, (y, code)
        got[code] = [y, code, iv(r[5]), iv(r[6]), iv(r[10]), iv(r[16]), iv(r[9]), iv(r[15])]
    miss = ({m[0] for m in MUNI} | {'04000'}) - set(got) - {LEGACY[k] for k in got if k in LEGACY}
    assert not miss, (y, sorted(miss), len(got))
    s = sum(v[2] for k, v in got.items() if k != '04000')
    assert s == got['04000'][2], (y, s, got['04000'][2])
    out += [got['04000']] + [got[k] for k in sorted(got) if k != '04000']
    print(y, len(got), got['04000'][2:])
w = csv.writer(open('raw/population_2013_2026.csv', 'w', newline='', encoding='utf-8'), lineterminator='\n')
w.writerow(HEAD); w.writerows(out)
