"""Rebuild packs.js from packs.py and verify every answer key against data/*.csv.
Usage (from repo root): python3 tools/build_packs.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from packs import P
from load import load
db = load('data')
bad = 0
for p in P:
    for q in p['questions']:
        cur = db.execute(q['solution']); rows = cur.fetchall(); cols = [d[0] for d in cur.description]
        if cols != q['columns'] or not rows:
            bad += 1; print('BAD', q['id'], cols)
open('packs.js', 'w').write('window.QR_PACKS = ' + json.dumps(P, ensure_ascii=False, indent=1) + ';\n')
print('verified', sum(len(p['questions']) for p in P), 'questions,', bad, 'problems')
