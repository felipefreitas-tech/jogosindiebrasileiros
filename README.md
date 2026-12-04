meu site: https://felipefreitas-tech.github.io/jogosindiebrasileiros/
<img width="888" height="411" alt="image" src="https://github.com/user-attachments/assets/69cf8f80-b339-480f-9eda-b2df90c69f10" />

Aula 3

`catalogo.html`: página nova do catálogo.
`dados.json`: dados dos jogos em formato JSON.
`catalogo.js`: busca, filtro, ordenação, resumo e favoritos.

JSON
Cada jogo possui:

- `id` (number): identificador do jogo.
- `nome` (string): título.
- `categoria` (string): categoria usada no filtro.
- `ano` (number): ano de lançamento, usado na ordenação e no resumo.
- `brasileiro` (boolean): indica se o jogo é brasileiro.
- `plataformas` (array): plataformas em que o jogo foi lançado.
- `tags` (array): palavras-chave para a busca.
- `estudio` (object): objeto aninhado com `nome` e `cidade`.
- `descricao` (string): breve descrição.

Funcionalidades implementadas

- `fetch` com `async/await`, verificação de `resposta.ok` e tratamento de erro.
- Renderização por `<template>`, `cloneNode`, `textContent` e `replaceChildren`; os dados não são inseridos com `innerHTML`.
- Busca por nome, categoria, descrição, estúdio, cidade, plataforma e tags.
- Filtro por categoria preenchido dinamicamente a partir do JSON.
- Ordenação por nome e ano crescente/decrescente.
- Resumo calculado com `reduce`, atualizado conforme os filtros.
- Favoritos guardados com `JSON.stringify` no `localStorage` e restaurados ao abrir.
- Filtro para exibir apenas favoritos.
- Mensagem para resultados vazios e contador com `aria-live`.
