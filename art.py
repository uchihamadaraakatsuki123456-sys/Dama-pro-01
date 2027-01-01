from playwright.sync_api import sync_playwright
import pathlib
from PIL import Image
r=pathlib.Path(__file__).parent; out=r/'dist'
css='''*{margin:0;box-sizing:border-box}body{background:radial-gradient(ellipse at 50% 35%,#4a1016,#0a0809 70%);overflow:hidden;font-family:Georgia,serif}
.pc{position:absolute;border-radius:50%}
h1{position:absolute;width:100%;text-align:center;font-size:150px;letter-spacing:10px;color:#e8c55a;text-shadow:0 3px 0 #8a6a12,0 6px 0 #5c4508,0 14px 30px #000,0 0 60px #d4af3766}'''
def disc(x,y,s,kind,crown=False):
    a,b,c={'w':('#fffef8','#c9bc9c','#7d7258'),'k':('#666670','#101013','#000'),'r':('#ff7b6e','#8e0f1a','#3d0409')}[kind]
    layers=','.join(f'0 {i}px 0 {c}' for i in range(1,int(s*.14)))
    k='<div style="position:absolute;inset:0;display:grid;place-items:center;font-size:%dpx;color:#e8bf3c;text-shadow:0 2px 2px #000">♛</div>'%(s*.55) if crown else ''
    return f'<div class="pc" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;background:radial-gradient(circle at 35% 30%,{a},{b} 70%);box-shadow:{layers},0 {s*.25}px {s*.2}px #000c"><div style="position:absolute;inset:14%;border-radius:50%;border:{max(2,s//40)}px solid #ffffff40;box-shadow:inset 0 4px 10px #0008"></div><div style="position:absolute;inset:28%;border-radius:50%;border:{max(2,s//40)}px solid #ffffff30"></div>{k}</div>'
with sync_playwright() as p:
    b=p.chromium.launch()
    sq=''.join(f'<div style="position:absolute;left:{c*125}px;top:{rw*125}px;width:125px;height:125px;background:{"linear-gradient(135deg,#2b2226,#0e0b0d)" if (rw+c)%2 else "linear-gradient(135deg,#f5e7bd,#bfa168)"}"></div>' for rw in range(8) for c in range(8))
    pcs=''.join(disc(c*125+14,rw*125+8,96,'k' if rw<3 else 'w') for rw in (0,1,2,5,6,7) for c in range(8) if (rw+c)%2 and (rw,c) not in [(2,3),(5,4)])
    pcs+=disc(4*125+2,3*125-10,116,'r',True)+disc(3*125+4,4*125,112,'w',True)
    board=f'<div style="position:absolute;left:100px;top:470px;width:1000px;height:1000px;transform:perspective(1600px) rotateX(48deg);transform-origin:50% 40%;outline:28px solid #1a1108;box-shadow:0 0 0 34px #d4af37,0 80px 120px #000">{sq}{pcs}</div>'
    pg=b.new_page(viewport={'width':1200,'height':1600})
    pg.set_content(f'<style>{css}</style><h1 style="top:90px">DAMA PRO</h1><h1 style="top:290px;font-size:34px;letter-spacing:18px;color:#f5f1e6">O JOGO DOS MESTRES</h1>{board}<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,transparent 45%,#000c)"></div>')
    pg.screenshot(path=str(out/'capa.png'))
    pg=b.new_page(viewport={'width':512,'height':512})
    pg.set_content(f'<style>{css}</style><div style="position:absolute;inset:22px;border:10px solid #d4af37;border-radius:90px"></div>{disc(106,80,300,"r",True)}<h1 style="top:408px;font-size:46px;letter-spacing:4px">DAMA PRO</h1>')
    pg.screenshot(path=str(out/'icone.png')); b.close()
for d,s in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():
    f=r/f'android/app/src/main/res/mipmap-{d}';f.mkdir(parents=True,exist_ok=True)
    Image.open(out/'icone.png').resize((s,s),Image.LANCZOS).save(f/'ic_launcher.png')
