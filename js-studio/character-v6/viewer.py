from pathlib import Path
import json,re,base64
maps={}
for p in [*Path('cast').glob('*.js'),Path('roles.mjs'),Path('nandu.mjs'),Path('actor.mjs'),Path('acting.mjs'),Path('viewer.mjs')]:
 s=p.read_text(encoding='utf-8-sig')
 s=re.sub(r"""from (['"])\./""",lambda m:'from '+m[1]+'kit/'+('cast/' if p.parent.name=='cast' else ''),s)
 maps['kit/'+p.as_posix()]='data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
Path('Cast-Studio.html').write_text("""<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>GarryDoxx · Cast studio</title>
<style>body{background:#102232;color:#fff7e1;font:16px system-ui;margin:4% auto;max-width:920px;padding:0 14px}h1{letter-spacing:-1px;font-size:32px;margin-bottom:4px}p{color:#b6d4d1}canvas{width:100%;border-radius:12px}button,select{padding:11px;border:0;border-radius:6px;font:inherit;background:#ffcc75;color:#122434}section{display:flex;flex-wrap:wrap;gap:12px;margin:19px 0}input{flex:1;accent-color:#fec465}</style><h1>GarryDoxx · Cast studio</h1>
<p>Choose an actor and a scene. Scrub to compare poses, weight shifts and hand contact.</p>
<section><select aria-label="Actor"></select><select aria-label="Scene" id="mode"><option value="solo">Personal gestures</option><option value="exchange">Packet exchange</option></select><button>Pause</button><input aria-label="Time" type=range min=0 max=4.95 step=.01></section>
<canvas width=1140 height=690></canvas><p>V6 rehearsal · Gesture studies and handoffs · Silent loop</p><script type=importmap>"""+json.dumps({'imports':maps})+"""</script><script type=module>import 'kit/viewer.mjs'</script>""",encoding='utf8')
