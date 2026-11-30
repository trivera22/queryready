import csv,sqlite3,glob,os
def load(path='clean'):
    db=sqlite3.connect(':memory:')
    for f in sorted(glob.glob(path+'/*.csv')):
        n=os.path.basename(f)[:-4]
        rows=list(csv.reader(open(f,newline='')))
        h,b=rows[0],rows[1:]
        types=[]
        for j in range(len(h)):
            vals=[r[j] for r in b if j<len(r) and r[j]!='' and r[j]!='NA']
            if not vals: types.append('TEXT');continue
            def isnum(v):
                try: float(v); return True
                except: return False
            if all(isnum(v) for v in vals):
                types.append('INTEGER' if all(float(v).is_integer() and '.' not in v and 'e' not in v.lower() for v in vals) else 'REAL')
            else: types.append('TEXT')
        db.execute(f'CREATE TABLE {n} ({", ".join(f"{c} {t}" for c,t in zip(h,types))})')
        def conv(v,t):
            if v=='' or v=='NA': return None
            return v if t=='TEXT' else (int(v) if t=='INTEGER' else float(v))
        db.executemany(f'INSERT INTO {n} VALUES ({",".join("?"*len(h))})',[[conv(r[j] if j<len(r) else '',types[j]) for j in range(len(h))] for r in b])
    return db
