import json,hashlib
from pathlib import Path
R=Path(__file__).resolve().parent.parent
for p,h in json.loads((R/'EVIDENCE_SEAL.json').read_text()).items():assert hashlib.sha256((R/p).read_bytes()).hexdigest()==h,p
site=json.loads((R/'website/data.json').read_text())
for key,file in [('observations','observations'),('results','results'),('summary','summary')]:assert site[key]==json.loads((R/f'study/{file}.json').read_text())
print('PASS: nine science seals and complete website projection')

for method,summary in site['summary'].items():
 rows=[r for r in site['results']if r['method']==method and r['heldout']]
 assert summary['eligible_families']==len(rows)
 assert summary['heldout_points']==sum(len(r['heldout'])for r in rows)
 actual=sum(sum(h['absolute_error']for h in r['heldout'])/len(r['heldout'])for r in rows)/len(rows)
 assert abs(actual-summary['family_mean_absolute_error'])<1e-15
print('PASS: summary aggregates recomputed')
