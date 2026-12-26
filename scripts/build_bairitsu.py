#!/usr/bin/env python3
"""県立高校入試の志願倍率を raw/koukou_bairitsu.csv と data/bairitsu.json にまとめる。

  python3 scripts/build_bairitsu.py          raw の CSV から data/bairitsu.json を作り直す
  python3 scripts/build_bairitsu.py <dir>    県教委の PDF から raw の CSV も作り直す（要 pdftotext）

<dir> に置くファイル（岩手県教育委員会。URL は lib/bairitsu.ts の BAIRITSU_SRC）
  r7.pdf r8.pdf …             一次募集 志願者数（調整後）一覧
  r7_goukaku.pdf r8_goukaku.pdf …  入学者選抜 最終合格者数一覧
数字は県の表の値だけを使う。志願者数÷募集定員が県の倍率と合い、合計が県の合計行と合わなければ止まる。
令和6年度までは推薦入試があり「実質倍率」の出し方が違うので、並べない。
"""
import csv, json, re, subprocess, sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / 'raw/koukou_bairitsu.csv'
OUT = ROOT / 'data/bairitsu.json'
HEAD = ['年度', '課程', '学校名', '大学科', '学科', '定員', '募集定員', '志願者数', '倍率', '最終合格者数']
num = lambda s: 0 if s == '-' else int(s.replace(',', ''))


def lines(pdf):
    t = subprocess.run(['pdftotext', '-layout', str(pdf), '-'], capture_output=True, text=True, check=True).stdout
    kind = None
    for l in t.splitlines():
        if '＜全日制＞' in l: kind = '全日制'
        if '＜定時制＞' in l: kind = '定時制'
        yield kind, l.replace('※', ' ').split()


def rows(pdf, tail):
    """右から tail 個が数字の列。左は「学校名 大学科 学科」「大学科 学科」「学科」のどれか。"""
    school = dai = None; seen = None
    for kind, w in lines(pdf):
        if kind != seen: school = dai = None; seen = kind
        if len(w) <= tail or not all(re.fullmatch(r'[\d,.]+|-|有|無', x) for x in w[-tail:]): continue
        left, v = w[:-tail], w[-tail:]
        if left[0] == '合計': yield kind, None, None, None, v; continue
        if len(left) == 3: school, dai, gakka = left
        elif len(left) == 2: dai, gakka = left
        elif len(left) == 1: gakka = left[0]
        else: raise SystemExit((pdf, w))
        yield kind, school, dai, gakka, v


def extract(src):
    out = []
    for pdf in sorted(src.glob('r[0-9]*.pdf')):
        m = re.fullmatch(r'r(\d+)\.pdf', pdf.name)
        if not m: continue
        year = 2018 + int(m[1])
        passed = {}
        gp = src / f'r{m[1]}_goukaku.pdf'
        if gp.exists():
            tot = {}
            for kind, s, d, g, v in rows(gp, 4):
                if s is None: assert tot[kind] == num(v[2]), ('合格者の合計', year, kind, tot[kind], v); continue
                passed[kind, s, g] = num(v[2]); tot[kind] = tot.get(kind, 0) + num(v[2])
        acc = {}
        for kind, s, d, g, v in rows(pdf, 12):
            teiin, boshu, shigan = num(v[0]), num(v[3]), num(v[4])
            if s is None: assert acc[kind] == [teiin, boshu, shigan], ('合計', year, kind, acc[kind], v); continue
            r = (Decimal(shigan) / boshu).quantize(Decimal('0.01'), ROUND_HALF_UP)
            assert str(r) == v[5], (year, s, g, r, v)
            a = acc.setdefault(kind, [0, 0, 0])
            for i, x in enumerate((teiin, boshu, shigan)): a[i] += x
            if passed: assert (kind, s, g) in passed, (year, kind, s, g)
            out.append([year, kind, s, d, g, teiin, boshu, shigan, v[5], passed.get((kind, s, g), '')])
        assert set(acc) == {'全日制', '定時制'}, acc
        assert not passed or len(passed) == sum(1 for o in out if o[0] == year), (year, len(passed))
    with open(RAW, 'w', newline='') as f:
        w = csv.writer(f); w.writerow(HEAD); w.writerows(out)


if __name__ == '__main__':
    if len(sys.argv) > 1: extract(Path(sys.argv[1]))
    data = []
    for r in csv.DictReader(open(RAW)):
        data.append({'y': int(r['年度']), 'k': r['課程'], 's': r['学校名'], 'd': r['大学科'], 'g': r['学科'],
                     'b': int(r['募集定員']), 'a': int(r['志願者数']), 'r': r['倍率'],
                     'p': int(r['最終合格者数']) if r['最終合格者数'] else None})
    json.dump(data, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(data), '件', sorted({d['y'] for d in data}))
