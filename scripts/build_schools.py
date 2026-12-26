#!/usr/bin/env python3
"""学校ごとの児童生徒数と、昭和36年度以降の統廃合を data/schools.json にまとめる。

  python3 scripts/build_schools.py            raw/*.csv から data/schools.json を作り直す
  python3 scripts/build_schools.py <dir>      岩手県のファイルから raw/*.csv も作り直す（要 xlrd, pdfplumber）

<dir> に置くファイル（どちらも岩手県教育委員会。URL は lib/schools.ts の SCHOOL_SRC）
  r8.xls                  令和8年度学校一覧（Excel）
  r8touhaigou-syo2.pdf    昭和36年度以降の公立小学校の統廃合の状況
  r8ichiranpyo-chu.pdf    昭和36年度以降の公立中学校の統廃合の状況
数字は県の表の値だけを使う。市町村ごとの計・県計と合わなければ止まる。
"""
import csv, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EACH = ROOT / 'raw/school_each_2026.csv'
TOUGOU = ROOT / 'raw/school_tougou_1961_2026.csv'
MUNI = {m['name']: m['code'] for m in json.load(open(ROOT / 'data/dataset.json'))['municipalities']}


def extract_each(src):
    import xlrd
    wb = xlrd.open_workbook(src / 'r8.xls')
    out = []
    num = lambda v: int(v) if isinstance(v, float) else 0
    clean = lambda v: re.sub(r'[\s\u3000]+', '', str(v))

    def flush(kind, muni, head, rows):
        # 市町村の計の行と、1校ずつの合計を突き合わせる
        for i, h in enumerate(head):
            got = sum(r[i] for r in rows)
            assert got == h, (kind, muni, i, h, got)

    def sheet(name, muni=None):
        s = wb.sheet_by_name(name)
        kind, head, rows = None, None, []
        for i in range(8, s.nrows):
            a, b = clean(s.cell_value(i, 0)), clean(s.cell_value(i, 1))
            if a.startswith('<'):
                if head: flush(kind, muni, head, rows)
                kind = a.strip('<>'); rows = []
                head = [num(s.cell_value(i, c)) for c in range(4, 13)]
                continue
            if a and a not in '（(' and b == '':
                m = a.replace('（つづき）', '')
                if m == '県立': muni = '一関市'
                elif m in MUNI:
                    if m != muni and head: flush(kind, muni, head, rows); head = None
                    muni = m
                else: raise SystemExit(f'知らない市町村 {m}')
                continue
            if not b or b.startswith('※') or not s.cell_value(i, 3): continue
            v = [num(s.cell_value(i, c)) for c in range(4, 13)]
            if head is None: raise SystemExit((name, i, b))
            rows.append(v)
            n = b.replace('（', '').replace('）', '')
            out.append([kind, muni, n, clean(s.cell_value(i, 3)), int(b.startswith('（')), *v])
        if any(head): flush(kind, muni, head, rows)  # 県立中のシートだけ計の行が空

    sheet('小中義務P18-29'); sheet('県立中P17')
    # 高校：1つの課程につき「計」または1学科だけの行を1件とする
    s = wb.sheet_by_name('高P30-34')
    name = yomi = kind = None; branch = 0; own = '県立'
    for i in range(10, s.nrows):
        a, b, c, d = (clean(s.cell_value(i, j)) for j in (0, 1, 3, 4))
        if a in ('県立', '市立'): own = a
        if b and not b.startswith('※'):
            name, branch, addr = b, int(a == '（'), clean(s.cell_value(i, 28))
            muni = next(m for m in MUNI if addr.startswith(m))
        if c: kind = '定時制' if '定時' in c else '全日制' if '全日' in c else c; first = True
        if c or (d == '計'):
            v = [num(s.cell_value(i, j)) for j in (5, 6, 7, 8, 9, 10)]
            out.append([f'高校{kind}', muni, name, own, branch, *v[:2], *v[2:], 0, 0, 0])
    with open(EACH, 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['種別', '市町村', '学校名', '読み・設置者', '分校', '学級', '計', '1年', '2年', '3年', '4年', '5年', '6年', '特別支援学級'])
        w.writerows(out)


def extract_tougou(src):
    import pdfplumber
    out = []
    for kind, f in (('小学校', 'r8touhaigou-syo2.pdf'), ('中学校', 'r8ichiranpyo-chu.pdf')):
        rows = []
        for pg in pdfplumber.open(src / f).pages:
            for t in pg.extract_tables():
                rows += [[(c or '').replace('\n', '') for c in r[:4]] for r in t if r[0] != '年度']
        block, blocks = [], []
        for r in rows:
            if r[0].replace(' ', '') == '計': blocks.append((block, r)); block = []
            else: block.append(r)
        assert not block, block
        for blk, tot in blocks: yield_rows(kind, blk, tot, out)
    with open(TOUGOU, 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['種別', '年度', '市町村', '統合学校', '統合関連学校']); w.writerows(out)


YEAR = {'小学校': 2027, '中学校': 2027}
def yield_rows(kind, blk, tot, out):
    blk = [r for r in blk if r[1] != 'なし']  # 統廃合のなかった年は計の行がない
    label = unicodedata.normalize('NFKC', ''.join(r[0] for r in blk)).replace(' ', '')
    n = int(re.sub(r'\D.*', '', label) or 1) if not label.startswith('元') else 1
    prev = YEAR[kind]
    cand = [y for y in (2018 + n, 1988 + n, 1925 + n) if y < prev]
    if not cand: raise SystemExit((kind, prev, label, blk, tot))
    y = max(cand); YEAR[kind] = y
    muni = ''
    for r in blk:
        muni = r[1] or muni
        if r[2] or r[3]: out.append([kind, y, muni, r[2], r[3]])
    k = sum(1 for r in blk if r[2])
    m = len({r[1] for r in blk if r[1]})
    if str(m) != unicodedata.normalize('NFKC', tot[1]).strip(): print('市町村の数が県の計と違う', kind, y, [r[1] for r in blk], tot)
    if str(k) != unicodedata.normalize('NFKC', tot[2]).strip(): print('件数が県の計と違う', kind, y, label, k, tot)


def build():
    each = list(csv.DictReader(open(EACH)))
    kinds = {'小学校': 'el', '義務教育学校前期': 'el', '中学校': 'jh', '義務教育学校後期': 'jh', '高校全日制': 'hs', '高校定時制': 'ht'}
    out = {'el': [], 'jh': [], 'hs': [], 'ht': []}
    for r in each:
        if r['種別'] not in kinds: continue  # 通信制は載せない
        k = kinds[r['種別']]
        g = [int(r[f'{i}年']) for i in range(1, 7 if k == 'el' else 5 if k == 'ht' else 4)]
        t = int(r['計']); assert sum(g) == t, r
        if not t: continue
        suf = {'小学校': '小学校', '中学校': '中学校', '義務教育学校前期': '（前期課程）', '義務教育学校後期': '（後期課程）'}.get(r['種別'], '高校')
        n = r['学校名']
        n = n if n.endswith(suf) else n + suf
        out[k].append({'c': MUNI[r['市町村']], 'n': n, 't': t, 'g': g, 'cl': int(r['学級']), **({'b': 1} if r['分校'] == '1' else {})})
    # 県の総括表（令和8年度）の公立小学校の児童数。義務教育学校の前期は別に数えられている
    assert sum(x['t'] for x in out['el'] if '前期' not in x['n']) == 46860
    for k in out: out[k].sort(key=lambda x: (-x['t'], x['c'], x['n']))
    tg = [{'k': 'el' if r['種別'] == '小学校' else 'jh', 'y': int(r['年度']), 'm': r['市町村'], 'to': r['統合学校'], 'from': r['統合関連学校']} for r in csv.DictReader(open(TOUGOU))]
    json.dump({'asOf': '2026-05-01', **out, 'tougou': tg}, open(ROOT / 'data/schools.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    for k in out: print(k, len(out[k]), sum(x['t'] for x in out[k]), out[k][:3])
    print('統廃合', len(tg), tg[0], tg[-1])


if __name__ == '__main__':
    if len(sys.argv) > 1:
        extract_each(Path(sys.argv[1])); extract_tougou(Path(sys.argv[1]))
    build()
