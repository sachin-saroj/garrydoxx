from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
from world_review import verify
import json

with TemporaryDirectory() as temp:
    p=Path(temp)
    plan=dict(place='railway', action='boarding', foreground='post', midground='bench',
              distance='hill', key='sun', variation='curved platform')
    cfg={'worlds':{'stop':plan}}
    face=dict(id='cook',kind='face',x=.5,y=.3,rx=.14,ry=.08)
    row={'shot':'reaction','regions':[face],'world':{'id':'stop','focus':2.2}}
    frame=p/'000.jpg'
    Image.linear_gradient('L').resize((540,960)).save(frame)
    verify(cfg,[row],p,p)
    assert json.loads((p/'world-review.json').read_text())['0']['focus']==2.2
    def reject(c,s):
        try:
            verify(c,[s],p,p)
        except ValueError:
            return
        raise AssertionError((c,s))
    reject({'worlds':{}},row)
    reject(cfg,{})
    reject({'worlds':{'stop':dict(plan,place='')}},row)
    reject(cfg,{'world':{'id':'stop','focus':float('nan')}})
    reject(cfg,{'world':{'id':'stop','focus':0}})
    reject(cfg,{'world':{'id':'unknown','focus':1}})
    reject(cfg,dict(row,regions=[]))
    reject(cfg,dict(row,regions=[dict(face,x=.08)]))
    reject(cfg,dict(row,regions=[face,dict(face,id='witness',x=.52)]))
    reject(cfg,dict(row,regions=[dict(face,ry=float('nan'))]))
    Image.new('RGB',(540,960),'white').save(frame)
    reject(cfg,row)
    reject({'slug':'new-project'}, {})
    verify({'slug':'ensemble-proof'},[{}],p,p)
    print('One valid frame, legacy replay, twelve negative controls passed')
