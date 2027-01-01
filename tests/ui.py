from playwright.sync_api import sync_playwright
import pathlib
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':780});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto((pathlib.Path(__file__).parent.parent/'dist/index.html').resolve().as_uri())
    pg.screenshot(path='tests/home.png')
    for fn in ['aiMenu','profile','shop','settings','online','home']: pg.evaluate(fn+'()')
    pg.evaluate("start('ai')")
    sq=pg.locator('.sq'); sq.nth(40).click(); pg.screenshot(path='tests/sel.png'); sq.nth(33).click(); pg.wait_for_timeout(2500)
    assert pg.evaluate('G.s.turn')==1, 'IA não jogou'
    pg.screenshot(path='tests/game.png')
    pg.evaluate('home()'); pg.evaluate('start(null,true)'); assert pg.locator('.pc').count()==24
    # captura múltipla manual, promoção e fim de partida
    pg.evaluate("""()=>{start('pvp');const b=Array(64).fill(0);b[6*8+1]=1;b[5*8+2]=-1;b[3*8+4]=-1;b[1*8+6]=-1;store.set('game',{mode:'pvp',level:1,s:{b,turn:1,quiet:0,hist:{}},time:[0,0],clock:0,last:[]});start(null,true)}""")
    for i in [49,35,21,7]:
        pg.locator('.sq').nth(i).click(); pg.wait_for_timeout(400)
    pg.wait_for_timeout(800); assert pg.locator('#modal').count()==1,'sem tela de fim'
    pg.screenshot(path='tests/end.png')
    print('erros:',errs); assert not errs
    b.close()
