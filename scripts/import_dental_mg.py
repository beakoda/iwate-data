"""raw/_src/dental_YYYY.json（e-Stat API 医療施設調査 第2表 二次医療圏・市区町村別）→ raw/dental_2009_2016.csv / dental_2017_2024.csv
仙台市は区（04101〜04105）しか無いので、区の値を足して 04100 の行を作る。県行は code=04。"""
import csv, json, re
COLS = ['gen_total', 'gen_with_beds', 'gen_ryoyo', 'gen_no_beds', 'dent_total', 'dent_with_beds', 'dent_no_beds', 'gen_beds', 'gen_ryoyo_beds']
HEAD = ['year', 'code', 'name'] + COLS
WARDS = {'04101', '04102', '04103', '04104', '04105'}
out = {}
for y in range(2009, 2025):
    sd = json.load(open(f'raw/_src/dental_{y}.json', encoding='utf-8'))['GET_STATS_DATA']['STATISTICAL_DATA']
    co = {c['@id']: c for c in sd['CLASS_INF']['CLASS_OBJ']}
    # 2014年だけ cat01/cat02 が逆（cat01=市区町村、cat02=病床区分）なので、9区分の方を病床区分とみなす
    kb, ka = ('cat01', 'cat02') if len(co['cat01']['CLASS']) == 9 else ('cat02', 'cat01')
    cat01 = [c['@code'] for c in co[kb]['CLASS']]
    assert len(cat01) == 9, (y, len(cat01))
    t = co['time']['CLASS']; t = t if isinstance(t, list) else [t]
    assert len(t) == 1, (y, t)
    tname = t[0]['@name']
    col = dict(zip(cat01, COLS))   # 9区分の並びは全年同じ（一般計・有床・療養再掲・無床・歯科計・有床・無床・病床数・療養病床）
    area = {}
    for c in co[ka]['CLASS']:
        m = re.match(r'^(04(?:\d{3})?)[\s　]+(.+)$', c['@name'])
        if m: area[c['@code']] = (m.group(1), m.group(2).strip())
    rows = {}
    for v in sd['DATA_INF']['VALUE']:
        a = area.get(v['@' + ka])
        if not a: continue
        rows.setdefault(a, {})[col[v['@' + kb]]] = v['$'].strip()
    yr = {}
    sendai = {c: 0 for c in COLS}; nw = 0
    for (code, name), d in rows.items():
        if code in WARDS:
            nw += 1
            for c in COLS:
                s = d[c]
                assert s == '-' or s.isdigit(), (y, code, c, s)   # 秘匿等があれば合算しない
                sendai[c] += 0 if s == '-' else int(s)
            continue
        yr[code] = (name, d)
    assert nw == 5, (y, nw)
    yr['04100'] = ('仙台市', {c: (str(v) if v else '-') for c, v in sendai.items()})
    out[y] = yr
    print(y, tname, len(yr))
for fname, lo, hi in (('dental_2009_2016.csv', 2009, 2016), ('dental_2017_2024.csv', 2017, 2024)):
    w = csv.writer(open('raw/' + fname, 'w', newline='', encoding='utf-8'), lineterminator='\n')
    w.writerow(HEAD); n = 0
    for y in range(lo, hi + 1):
        for code in sorted(out[y], key=lambda c: (len(c) != 2, c)):
            name, d = out[y][code]
            w.writerow([y, code, name] + [d.get(c, '') for c in COLS]); n += 1
    print(fname, n)
