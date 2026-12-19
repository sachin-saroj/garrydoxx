"""Render only stills from the production modules using local Chrome."""
from pathlib import Path
import os, sys, subprocess, tempfile, threading, http.server, shutil
root=Path(__file__).resolve().parents[1]
class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        name=self.path.lstrip('/')
        if name not in ('tools/world.html','lib/world.js','lib/locations3d.js','tools/pose_lab.html','tools/prop_samples.js','lib/grip3d.js','lib/volume.js','lib/surface.js','lib/ensemble.js','pilot/vendor/three.module.js','pilot/vendor/three.core.js'):
            self.send_error(404)
            return
        data=(root/name).read_bytes()
        self.send_response(200)
        self.send_header('Content-Type','text/javascript' if name.endswith('.js') else 'text/html; charset=utf-8')
        self.end_headers()
        self.wfile.write(data)

def render(out,keys):
    dims={'solidcast':(1710,1920),'volume':(1350,1180),'objects':(1440,1160),'turns':(1220,1410),'reach':(1440,982),'depth':(1500,1170),'hands':(1140,720),'acting':(1500,1590),'faces':(1440,1100),'cast':(1710,1800)}
    worlds={k+a for k in ('hill','office','kitchen') for a in ('','-b')}
    if keys: dims.update(dict.fromkeys(worlds,(540,960)))
    out.mkdir(exist_ok=True,parents=True)
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler) as server, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        for key in keys or dims:
            w,h=dims[key]
            page='world' if key in worlds else 'pose_lab'
            dst=Path(profile)/(key+'.png')
            args=[os.getenv('CHROME','C:/Program Files/Google/Chrome/Application/chrome.exe'),'--headless','--no-first-run','--disable-background-networking','--hide-scrollbars','--enable-logging=stderr','--force-device-scale-factor=1','--user-data-dir='+profile,f'--window-size={w},{h}','--screenshot='+str(dst),f'http://127.0.0.1:{server.server_port}/tools/{page}.html#{key}']
            proc=subprocess.run(args,capture_output=True,timeout=90,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
            errors=[line for line in proc.stderr.decode(errors='replace').splitlines() if 'Uncaught' in line]
            if errors or proc.returncode or not dst.exists():raise RuntimeError(errors or proc.stderr[-700:])
            shutil.copyfile(dst,out/dst.name)
            print(key,flush=True)
        server.shutdown()
if __name__=='__main__':
    render(Path(sys.argv[1]),sys.argv[2:])
