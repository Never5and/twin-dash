"""Build the portable game. Python 3.9 or later, no external libraries required."""
from pathlib import Path
import base64,json,sys,os
here=Path(__file__).resolve().parent
os.chdir(here)
def b64(file):return base64.b64encode((here/'assets'/file).read_bytes()).decode()
def read(file):return (here/'src'/file).read_text('utf8')
data={'fleet':json.loads((here/'assets'/'fleet.json').read_text('utf8')),'sky':['data:image/webp;base64,'+b64('sky%d.webp'%i) for i in range(4)],'music':b64('sprint.mp3'),'effects':b64('actions.mp3')}
data['cards']=['data:image/webp;base64,'+b64('card%d.webp'%i) for i in range(4)]
data['atlas']=json.loads((here/'assets'/'atlas.json').read_text('utf8'))
if '--lite' not in sys.argv:
    data['fleet']['data']=b64('fleet.gz')
    data['fleet']['wheels']=b64('wheels.gz')
    data['scan']=b64('scan.gz')
    data['surfaces']={p.stem:'data:image/webp;base64,'+b64('light/'+p.name) for p in sorted((here/'assets'/'light').glob('*.webp'))}
else:
    data['surfaces']={name:'data:image/webp;base64,'+b64('light/'+name+'.webp') for name in ('street','powder','boards')}
dev='--dev' in sys.argv
lan='--lan' in sys.argv
parts=['sim','trial','skills100','tracks','encounter','wheels','forms','library','sculpt','optics','glsl','paint','asphalt','surfaces','shells','post','levels','engine','pipeline','lite','details','shrine','alps','terminal','landscapes','hardware','obstacles','special','trackmeshes','carapace','vulpes','glacier','astral','guardians','jewels','sigils','trialview','battleui','effects','sound','icons','ui','gallery','game']
js='\n'.join(read(f+'.js') for f in parts)
css=read('style.css')
if lan:
    js=js.replace(read('ui.js'),(here/'lan'/'link.js').read_text('utf-8')+'\n'+read('ui.js'),1)
else:
    js=js.replace('loadGame().catch(e=>',read('screens.js')+'\nloadGame().catch(e=>',1)
css+='\n'+(here/'lan'/'link.css').read_text('utf-8')
if dev and Path('test/hooks.js').exists():js+='\n'+Path('test/hooks.js').read_text('utf8')
if '</script' in js:raise ValueError('inline script')
shell=read('shell.html').replace('__N5_TITLE__','lite' if '--lite' in sys.argv else 'dash').replace('/*KEYART*/','data:image/webp;base64,'+b64('cover.webp')).replace('/*CSS*/',css).replace('/*CODE*/',js).replace('/*ASSETS*/',json.dumps(data,ensure_ascii=False,separators=(',',':')))
if not lan:shell=shell.replace('</head>','<script>\n'+read('controller.js')+'</script>\n</head>',1)
files=[a for a in sys.argv[1:] if not a.startswith('--')]
target=here/'lan'/'game.html' if lan else here/'check.html' if dev else Path(files[0]).resolve() if files else here/('TwinDash-lite.html' if '--lite' in sys.argv else 'TwinDash.html')

def with_selector(game, selector):
    import json
    # Only this program's own release HTML is embedded, never URL data.
    if not selector.is_file():
        return game
    shell = selector.read_text('utf-8')
    if 'data-entry="' not in shell:
        return game
    encoded = json.dumps(game, ensure_ascii=False).replace('<', '\\u003c')
    payload = '<script type="application/json" id="n5-payload">' + encoded + '</script>'
    return shell.replace('data-entry=', 'data-packed data-entry=', 1).replace('</body>', payload + '\n</body>', 1)

if not dev and not lan and '--pages' not in sys.argv:
    selector=here/'docs'/('lite' if '--lite' in sys.argv else '')/'index.html'
    shell=with_selector(shell,selector)
target.write_text(shell,encoding='utf-8')
print(target,target.stat().st_size)
if lan:
    entry=(here/'lan'/'welcome.html').read_text('utf-8')
    for key,val in [('/*P1*/',data['atlas']['car200'][4]),('/*P2*/',data['atlas']['car111'][4]),('/*BG*/',data['sky'][0])]:
        entry=entry.replace(key,val)
    (here/'lan'/'index.html').write_text(entry,encoding='utf-8')
