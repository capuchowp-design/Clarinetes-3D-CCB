# Clarinetes 3D CCB

Aplicativo de estudo e gravação de hinos para a **família do clarinete**:
clarinete Si♭, clarone alto Mi♭, clarone baixo Si♭ e clarone contrabaixo
Si♭, em 3D, com a digitação nas chaves, a partitura transposta e a letra.

Feito a partir do modelo HTML de W, mantendo exatamente o visual dela, e
completado com a mesma base do Sax 3D CCB e do Cordas 3D CCB.

## O que tem

- **480 hinos** com busca por número, título ou autor (abre no Hino 001);
  também abre MXL/MusicXML seu.
- **4 instrumentos** (seletor, igual à família do sax) e **4 vozes**
  (soprano, contralto, tenor, baixo), com transposição e armadura certas
  de cada um: Si♭ +2, alto Mi♭ +9, baixo Si♭ +14, contrabaixo Si♭ +26.
- **Um verso só com coro** como padrão ou hino inteiro, com casas/finais
  sem pular nota e letra completa. O acompanhamento suave só começa
  junto com a primeira nota da voz solo, nunca antes.
- **Som real** de clarinete (ver `CREDITS.md`), com botão para baixar e
  usar offline; caráter mais escuro nos clarones e fundamental reforçada
  nas notas graves do contrabaixo. Sem os sons, usa o sintetizador do
  modelo.
- **Regra de iniciante**: a oitava é escolhida para a nota escrita caber
  entre o Mi grave e o Dó agudo do registro clarino, sem superagudo;
  quando ajusta, o aplicativo avisa.
- **Enquadramento** perto nos dedos (zoom nas chaves, notas destacadas)
  ou instrumento inteiro.
- **Gravação de vídeo vertical** automática do início, salvar/compartilhar,
  com a duração real corrigida nos metadados.
- **PDF da partitura transposta** A4 com o diagrama de digitação em preto
  e branco sob cada nota, nome da nota e letra, com legenda na primeira
  página. Sem trava por enquanto (Pro/preço a decidir).
- **PWA/offline**, modo leve para celular fraco, cor de destaque, capa com
  seu @, transpor tom, andamento, acompanhamento suave e áudio próprio
  opcional.

## Como rodar

Sirva a pasta com qualquer servidor estático, por exemplo:

```sh
python3 -m http.server 8000
```

e abra `http://localhost:8000/`.

## Auditoria musical

```sh
node tools/auditoria.mjs
```

Confere os 480 hinos × 4 vozes × 4 instrumentos: toda nota com digitação
definida, dentro da faixa confortável, sem nota cortada.

## Licenças dos sons

Ver `CREDITS.md` e `samples/clarinete/LICENCA.txt`.
