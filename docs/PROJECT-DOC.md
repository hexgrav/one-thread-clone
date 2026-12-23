# Documentação do projeto

Mapa completo do clone One Thread + camada HexGrave.

## Visão geral

- **Site no ar (HexGrave):** https://hexgrav.github.io/one-thread-hexgrave/
- **Repositório do código-fonte:** https://github.com/hexgrav/one-thread-clone
- **Repositório do deploy (dist):** https://github.com/hexgrav/one-thread-hexgrave
- **Referência estudada:** https://ysuriadesign.co/

O projeto mantém o runtime público original (`vendor/site.runtime.original.js`) e aplica só duas costuras de configuração para trocar mídia e músicas (`scripts/patch-runtime.mjs` gera `src/runtime/site.runtime.js`). A identidade HexGrave é aplicada em cima do DOM em tempo de execução (`src/identity.js`).

## Estrutura

| Caminho | Função |
|---|---|
| `config/site.config.js` | Fonte única: `identity`, `assetBase`, músicas e textos/links da camada HexGrave |
| `src/main.js` | Publica a config em `window.__OT_CONFIG`, carrega o runtime e aplica a identidade |
| `src/identity.js` | Troca marca/textos/links/atributos no DOM; remonta o título de capítulo caractere por caractere |
| `src/style.css` | Estilos do site |
| `scripts/patch-runtime.mjs` | Regenera `src/runtime/site.runtime.js` a partir do runtime original com as 2 costuras |
| `scripts/check-dist.mjs` | Verifica se o `dist/` está autocontido e sem endpoints/MP3 originais |
| `vendor/site.runtime.original.js` | Runtime público original (referência) |
| `public/` | Mídia servida localmente (fontes, modelo 3D, áudio, capas/vídeos de trabalho) |
| `docs/VERIFICATION.md` | Verificação contra o site real (números, método, evidências) |
| `docs/evidence/` | Relatórios, planilhas de contato, capturas e recortes |

## Como rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera runtime patchado + dist/
npm run preview  # http://127.0.0.1:4173
npm run verify   # checa dist/
```

## Como trocar identidade

Em `config/site.config.js`, mude `identity`:

```js
identity: "hexgrave" // ou "study"
```

Sem editar arquivo, use `?identity=hexgrave` ou `?identity=study` na URL.

## Como publicar

1. Ajuste `config/site.config.js` (identidade, links, cases, mídias).
2. Rode `npm run build` e `npm run verify`.
3. Publique a pasta `dist/`.
4. Para GitHub Pages em subpasta, mantenha `base: "./"` no `vite.config.js` e `assetBase: "."` na config.

## Estado atual (HexGrave)

- **Já pronto:** marca HexGrave por padrão, "by HexGrave" na tela inicial, loader/rail/capítulos/modal/rodapé trocados, músicas royalty-free, build verificado.
- **Pendente para publicação própria limpa:** links reais, textos reais dos cases, mídias próprias em `public/media/work/` e `public/media/jumper/`.
- **Limitação técnica:** o runtime minificado original ainda contém textos originais por dentro; a camada HexGrave reescreve o DOM visível/atributos, não o código-fonte minificado.

## Áudio

- As faixas originais não foram copiadas.
- Faixas em uso: `guitar-trap-beat-octosound.mp3` e `snow-panda-beats.mp3` (Pixabay). Créditos em `public/media/audio/README.md`.

## Verificação (resumo)

- 29 quadros, 1440x900, relógio virtual: média 0,20% (rodada A) e 0,17% (rodada B), limite 2%.
- 28/29 quadros em 0,00% a 0,01%; quadro 14 em 5,70%/4,81% (faixa de textura de vídeo em tempo real; o próprio site original também difere nesse quadro).
- Trace GL: 3.973 canais, 0 falhando, erro máximo 4,7%.
- Detalhes completos: `docs/VERIFICATION.md`.
