import json,warnings
from pathlib import Path
import numpy as np
from scipy.optimize import curve_fit
ROOT=Path(__file__).resolve().parent
rows=json.loads((ROOT/'observations.json').read_text())
def fit(points,method):
 x=np.array([p['members']for p in points],float);y=np.array([p['loss']for p in points])
 f=(lambda k,a,b,c:a/k**b+c)if method=='power'else(lambda k,a,c:a/k+c)
 start=[1,.5,2]if method=='power'else[1,2]
 with warnings.catch_warnings(record=True)as caught:
  warnings.simplefilter('always')
  try:
   p,_=curve_fit(f,x,y,p0=start,bounds=(0,np.inf),maxfev=100000)
   return {'parameters':p.tolist(),'limit':float(p[-1]),'prediction_10':float(f(10,*p)),'warnings':[str(w.message)for w in caught]}
  except Exception as e:return {'failure':type(e).__name__+': '+str(e),'warnings':[str(w.message)for w in caught]}
out=[]
for family in sorted(set(r['family']for r in rows)):
 points=[r for r in rows if r['family']==family];train=[r for r in points if r['members']<=5];test=[r for r in points if r['members']>5]
 for method in ['power','reciprocal']:
  full=fit(train,method);deletions=[]
  if len(train)-1>(3 if method=='power'else 2):
   for p in train:deletions.append({'removed':p['members'],**fit([r for r in train if r is not p],method)})
  predictions=[]
  if 'parameters'in full:
   p=full['parameters']
   for r in test:
    pred=p[0]/r['members']**p[1]+p[2]if method=='power'else p[0]/r['members']+p[1]
    predictions.append({'members':r['members'],'observed':r['loss'],'prediction':pred,'absolute_error':abs(pred-r['loss'])})
  out.append({'family':family,'method':method,'training_members':[r['members']for r in train],'heldout':predictions,'fit':full,'deletions':deletions})
(ROOT/'results.json').write_text(json.dumps(out,indent=2,allow_nan=False)+'\n')
