"""Build the offline cast selector from the same drawing code used by episodes."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'runs'/'ensemble.html'
out.parent.mkdir(parents=True,exist_ok=True)
html=(root/'tools'/'cast_gallery.html').read_text(encoding='utf8')
source=(root/'lib'/'ensemble.js').read_text(encoding='utf8')
out.write_text(html.replace('/*PAINTER*/',source.replace('export ','').replace('</script>',r'<\/script>')),encoding='utf8')
print(out)
