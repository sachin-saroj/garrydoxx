from performance import action
from copy import deepcopy
import unittest

class Checks(unittest.TestCase):
    def setUp(self):
        self.cfg=dict(frames=10,grips=[['give',0,5],['take',3,9]],performance={'deal':dict(type='transfer',intent='Buyer hands note over',subject='note',grips=['give','take'],interval=[0,3,5,9],peak=4)})
        self.rows=[]
        for f in range(10):
            contacts=[dict(id=k,hand=[f*.01+dx,0,0],screen=[500,300],locked=True,tipGaps=[0]*5) for k,dx,on in [('give',-.05,f<=5),('take',.05,f>=3)] if on]
            cast={k:dict(x=x,y=.4,rx=.1,ry=.07,depth=2,head=[x,0,0],shoulders=[[0]*3,[1]*3]) for k,x in [('A',.2),('B',.7)]}
            self.rows.append(dict(f=f,shot='deal',actors=2,contacts=contacts,regions=[dict(id=k,x=v['x'],y=.4,kind='face') for k,v in cast.items()],performance=dict(cast=cast,props=dict(note=dict(box=[.2,.4,.5,.6],pos=[f*.01,0,0],quat=[0,0,0,1])))))
    def test_pass(self):
        self.assertTrue(action(self.cfg,self.rows))
    def test_failures(self):
        for edit in (lambda r:r['regions'].pop(),lambda r:r['contacts'].pop(),lambda r:r['contacts'][0].update(locked=False),lambda r:r['contacts'][0].update(hand=[0,0,.2]),lambda r:r['performance']['props']['note'].update(box=[-.1,.4,.5,.6]),lambda r:r['performance']['cast']['A'].update(rx=.25)):
            rows=deepcopy(self.rows)
            edit(rows[4])
            with self.assertRaises(ValueError):action(self.cfg,rows)
    def test_static(self):
        self.cfg['performance']['deal'].update(type='acting',subject='A')
        with self.assertRaises(ValueError):action(self.cfg,self.rows)
if __name__=='__main__':unittest.main()
