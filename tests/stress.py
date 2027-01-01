from playwright.sync_api import sync_playwright
import pathlib,random
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':700},has_touch=True,is_mobile=True);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(pathlib.Path('dist/index.html').resolve().as_uri())
    sq=pg.locator('.sq')
    for g in range(4):
        mode='ai' if g%2==0 else 'pvp'
        pg.evaluate(f"cfg.speed=.5;cfg.level=0;closeModal();start('{mode}')")
        for n in range(60):
            pg.wait_for_function("!G||G.over||(!G.busy&&(G.mode=='pvp'||G.s.turn>0))",timeout=8000)
            if pg.evaluate("!G||!!G.over"): break
            m=random.choice(pg.evaluate("Engine.legal(G.s)"))
            for i in [m['from']]+m['path']: sq.nth(i).tap(timeout=3000)
            pg.wait_for_timeout(350)
            # peças na tela têm de bater com o estado
            if not pg.evaluate("!G||G.over||G.busy||G.s.b.every((p,i)=>!!p==!!els[i])"): print('dessincronizado',g,n,m);break
            if n%17==9: pg.evaluate("home();start(null,true)")
        print(mode,g,n,'ok')
    print(errs);b.close()
