# DAMA PRO 1.0 (offline)

## Gerar o APK
**Android Studio:** abra a pasta `android`, aguarde sincronizar e use Build > Build APK(s).
**GitHub:** envie todo o conteúdo deste pacote (incluindo a pasta oculta `.github`) a um repositório; em Actions > Gerar APK, baixe `DAMA-PRO-apk`.

O APK gerado é de teste (debug). Para a Play Store é preciso assinar com chave própria.
O projeto Android ainda não foi compilado. Regras, IA e interface foram testadas no navegador.

## Incluído
Damas (regras brasileiras, com movimento comum também para trás), IA (4 níveis), 2 jogadores, continuar partida, relógio, perfil, histórico, temas, configurações.

## Não incluído
Login, multiplayer, amigos, ranking mundial (dependem de servidor), notificações.

Editar o jogo: altere `src/` e rode `python3 build.py`. Testes: `node tests/engine.test.js`.
