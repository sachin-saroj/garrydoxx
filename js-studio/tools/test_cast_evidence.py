"""Run with python tools/test_cast_evidence.py <proof-run>/audit.json."""
import json, sys
from pathlib import Path
from copy import deepcopy
from verify_cast import audit
data=json.loads(Path(sys.argv[1]).read_text())
config=json.loads((Path(__file__).resolve().parents[1]/'episodes/ensemble-proof/episode.json').read_text())
def validate(trace):
    return audit(trace,config['frames'],config['grips'],True)
validate(data)
for fault in ['missing','camera','depth','wrist','slide','skip','circular','incomplete']:
    trace=deepcopy(data)
    row=trace['samples'][67]
    if fault=='missing': del row['eye']
    if fault=='camera': row['camHits']=1
    if fault=='depth': row['contacts'][0]['hand'][2]+=.04
    if fault=='wrist': row['contacts'][1]['screen'][0]+=12
    if fault=='slide': row['feet'][1][0]+=.01
    if fault=='skip': del row['challenge']
    if fault=='circular': row['challenge']=row['contacts']
    if fault=='incomplete': row['contacts'].pop()
    try: validate(trace)
    except (KeyError,ValueError): continue
    raise AssertionError(fault)
print('Eight invalid traces rejected')
