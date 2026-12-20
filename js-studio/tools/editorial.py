"""Structural checks only. Human source reading and visual review remain mandatory."""
from pathlib import Path
from urllib.parse import urlsplit
import re, math, hashlib

def concrete(s):
    return isinstance(s,str) and len(s.strip())>=12 and not re.search(r'\b(todo|pending|placeholder|tbd|lorem|example)\b|<[^>]+>',s,re.I)

def check(plan, path):
    errors=[]
    def need(ok,msg):
        if not ok: errors.append(msg)
    duration=plan.get('duration_sec')
    if type(duration) not in (int,float) or not math.isfinite(duration) or duration<=0:
        return ['Bad duration']
    need('?' not in str(plan.get('hook_0_3s','')),'Open mid-action, no quiz')
    need(40<=duration<=58 or concrete(plan.get('pacing_exception')), 'Outside 40–58s: justify a natural read in pacing_exception')
    beats=plan.get('script_beats')
    if not isinstance(beats,list) or not beats or not all(isinstance(b,dict) for b in beats):
        return errors+['Missing timed narration']
    need(plan.get('claim_type') in ('real_event','real_system'),'Choose a documented event or system with an actual incident')
    need(plan.get('fact_check_status')=='verified','Research incomplete')
    need(concrete(plan.get('incident')),'Describe the documented incident, person and location')
    need(concrete(plan.get('viewer_question')) and str(plan.get('viewer_question')) in ' '.join(str(b.get('narration')) for b in beats),'Voice the viewer question in a beat')
    need(str(beats[0].get('narration','')).strip()==str(plan.get('hook_0_3s','')).strip(),'Hook must match spoken opening')
    time=words=0
    events=[]
    for i,b in enumerate(beats):
        m=re.fullmatch(r'(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)s',str(b.get('t')))
        if not m:
            errors.append(f'Beat {i+1}: use start-ends in seconds')
            continue
        start,end=map(float,m.groups())
        need(start==time and start<end<=duration,f'Beat {i+1}: gap, overlap or invalid range')
        time=end
        line=b.get('narration','')
        n=len(line.split()) if isinstance(line,str) else 0
        words+=n
        rate=60*n/max(.001,end-start)
        need(n and rate<=220,f'Beat {i+1}: {rate:.0f} WPM, revise for a natural read (max 220)')
        if i==0: need(end<=3,'Hook must land by 3s')
        need(concrete(b.get('action')) and concrete(b.get('consequence')),f'Beat {i+1}: specify physical action and visible consequence')
        if start<15 and end>3:
            events.append(b.get('action',''))
            need(end-max(3,start)<=6,'Split long exposition at 3–15s into visible decisions')
    need(len(set(map(str,events)))>=2,'Need distinct actions in seconds 3–15')
    need(time==duration and 60*words/duration<=195,'Timeline must cover duration at <=195 WPM')
    need(110<=words<=170 or concrete(plan.get('pacing_exception')),'Review script length and justify exception')
    need(isinstance(plan.get('title'),str) and 0<len(plan['title'])<=60 and '#shorts' not in plan['title'].lower(),'Title length or hashtag')
    if not path: return errors+['Plan path required for evidence']
    evidence=Path(path).parent/'RESEARCH_EVIDENCE.md'
    raw=Path(str(plan.get('research_evidence_path','')))
    need(raw.as_posix() in ('RESEARCH_EVIDENCE.md',f'js-studio/episodes/{Path(path).parent.name}/RESEARCH_EVIDENCE.md'),'Use episode-local evidence')
    if not evidence.is_file() or evidence.resolve()!=evidence.absolute():
        return errors+['Missing or redirected evidence']
    body=evidence.read_text(encoding='utf-8-sig')
    need(len(body.strip())>=180 and plan.get('evidence_sha256')==hashlib.sha256(body.encode('utf8')).hexdigest(),'Empty or changed evidence. Recheck and bind exact source notes')
    claims=plan.get('verified_claims')
    if not isinstance(claims,list) or not claims: return errors+['Missing verified_claims']
    hosts=set()
    for claim in claims:
        if not isinstance(claim,dict): errors.append('Bad claim'); continue
        fact=claim.get('fact')
        need(concrete(fact) and fact in body and fact in str(plan.get('incident',''))+' '+' '.join(str(b.get('narration')) for b in beats),'Map a supported fact verbatim to incident or narration and evidence')
        sources=claim.get('sources')
        if not isinstance(sources,list) or not sources: errors.append('Missing source links');continue
        for url in sources:
            try:
                u=urlsplit(str(url))
                host=(u.hostname or '').removeprefix('www.')
                if u.scheme!='https' or '.' not in host or u.username or host.startswith(('example.','localhost.')) or len(u.path)<2 or str(url) not in body: raise ValueError
                hosts.add(host)
            except ValueError: errors.append('Supply specific HTTPS article URLs in both plan and notes')
    need(len(hosts)>=2,'Two distinct source hosts required for editorial cross-check')
    need(concrete(plan.get('dramatization_notes')) and plan['dramatization_notes'] in body,'Identify dramatization in both plan and evidence')
    return errors
