import json,math
from pathlib import Path
R=Path(__file__).resolve().parent
obs=json.loads((R/'observations.json').read_text());res=json.loads((R/'results.json').read_text())
assert len(obs)==57 and len(res)==18
assert len({(r['family'],r['members'])for r in obs})==57
for r in res:
 source=[x for x in obs if x['family']==r['family']];train=[x['members']for x in source if x['members']<=5]
 assert r['training_members']==train
 assert [x['members']for x in r['heldout']]==[x['members']for x in source if x['members']>5] if 'parameters'in r['fit']else not r['heldout']
 expected=train if len(train)-1>(3 if r['method']=='power'else 2)else[]
 assert [x['removed']for x in r['deletions']]==expected
 if 'parameters'in r['fit']:
  p=r['fit']['parameters'];assert all(math.isfinite(x)and x>=0 for x in p)
  for x in r['heldout']:
   y=p[0]*math.exp(-p[1]*math.log(x['members']))+p[2]if len(p)==3 else p[0]/x['members']+p[1]
   assert math.isclose(y,x['prediction'],abs_tol=1e-12)
   actual=next(o['loss']for o in source if o['members']==x['members'])
   assert x['observed']==actual and math.isclose(abs(y-actual),x['absolute_error'],abs_tol=1e-12)
print('PASS: cohort, separation, predictions, errors, deletion coverage')
