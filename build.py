import pathlib
r=pathlib.Path(__file__).parent; s=r/'src'
html=f'''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>DAMA PRO</title><meta name="claude:search" content="Jogo de damas brasileiras para celular. Jogue contra a IA em quatro níveis ou em dois no mesmo aparelho, com temas em preto, dourado e vermelho."><style>{(s/'style.css').read_text()}</style></head><body><div id="app"></div><script>{(s/'engine.js').read_text()}</script><script>{(s/'app.js').read_text()}</script></body></html>'''
for p in [r/'dist/index.html', r/'android/app/src/main/assets/index.html']:
    p.parent.mkdir(parents=True,exist_ok=True); p.write_text(html)
