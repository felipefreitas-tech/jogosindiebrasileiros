const lista = document.querySelector("#lista");
const resumo = document.querySelector("#resumo");
const contador = document.querySelector("#contador");
const mensagem = document.querySelector("#mensagem");
const filtros = document.querySelector("#filtros");
const campoCategoria = document.querySelector("#categoria");
const modelo = document.querySelector("#modelo-jogo");

let jogos = [];

// Recupera os favoritos que foram salvos anteriormente.
let favoritos = new Set();

try {
    favoritos = new Set(
        JSON.parse(localStorage.getItem("jogosFavoritos") ?? "[]")
    );
} catch (erro) {
    // Se o conteúdo salvo estiver inválido, inicia com a lista vazia.
    favoritos = new Set();
}

async function carregarJogos() {
    try {
        const resposta = await fetch("dados.json");

        // fetch não considera respostas 404/500 como erro automaticamente.
        if (!resposta.ok) {
            throw new Error(`Erro HTTP ${resposta.status}`);
        }

        jogos = await resposta.json();

        criarOpcoesCategoria();
        mostrarJogos();
    } catch (erro) {
        contador.textContent = "Não foi possível carregar os jogos.";
        mensagem.textContent =
            "O catálogo não pôde ser carregado. Confira sua conexão e tente abrir o site pelo Live Server.";
        console.error("Falha ao carregar dados.json:", erro);
    }
}

function criarOpcoesCategoria() {
    const categorias = [...new Set(jogos.map((jogo) => jogo.categoria))]
        .sort((a, b) => a.localeCompare(b, "pt-BR"));

    for (const categoria of categorias) {
        const opcao = document.createElement("option");
        opcao.value = categoria;
        opcao.textContent = categoria;
        campoCategoria.append(opcao);
    }
}

function criarCartao(jogo) {
    // Clona a estrutura definida no elemento <template>.
    const cartao = modelo.content.firstElementChild.cloneNode(true);

    cartao.dataset.id = jogo.id;
    cartao.querySelector(".nome-jogo").textContent = jogo.nome;
    cartao.querySelector(".ano-jogo").textContent = jogo.ano;
    cartao.querySelector(".categoria-jogo").textContent = jogo.categoria;
    cartao.querySelector(".descricao-jogo").textContent = jogo.descricao;
    cartao.querySelector(".estudio-jogo").textContent = jogo.estudio.nome;
    cartao.querySelector(".cidade-jogo").textContent = jogo.estudio.cidade;
    cartao.querySelector(".plataformas-jogo").textContent = jogo.plataformas.join(", ");
    cartao.querySelector(".tags-jogo").textContent = jogo.tags.join(", ");

    const botao = cartao.querySelector(".botao-favorito");
    const estaFavorito = favoritos.has(jogo.id);

    botao.setAttribute("aria-pressed", String(estaFavorito));
    botao.textContent = estaFavorito ? "★ Favorito" : "☆ Favoritar";

    return cartao;
}

function obterJogosFiltrados() {
    const dadosFormulario = new FormData(filtros);
    const termo = String(dadosFormulario.get("busca") ?? "").trim().toLocaleLowerCase("pt-BR");
    const categoria = dadosFormulario.get("categoria");
    const ordem = dadosFormulario.get("ordem");
    const somenteFavoritos = dadosFormulario.has("somenteFavoritos");

    const resultado = jogos
        .filter((jogo) => {
            const textoDoJogo = [
                jogo.nome,
                jogo.categoria,
                jogo.descricao,
                jogo.estudio.nome,
                jogo.estudio.cidade,
                ...jogo.plataformas,
                ...jogo.tags
            ].join(" ").toLocaleLowerCase("pt-BR");

            return textoDoJogo.includes(termo);
        })
        .filter((jogo) => !categoria || jogo.categoria === categoria)
        .filter((jogo) => !somenteFavoritos || favoritos.has(jogo.id));

    if (ordem === "ano-crescente") {
        resultado.sort((a, b) => a.ano - b.ano);
    } else if (ordem === "ano-decrescente") {
        resultado.sort((a, b) => b.ano - a.ano);
    } else {
        resultado.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    }

    return resultado;
}

function atualizarResumo(jogosVisiveis) {
    if (jogosVisiveis.length === 0) {
        resumo.textContent = "Nenhum dado para calcular com os filtros atuais.";
        return;
    }

    // O reduce percorre os resultados filtrados e acumula os dados do resumo.
    const totais = jogosVisiveis.reduce((acumulador, jogo) => {
        acumulador.quantidade += 1;
        acumulador.somaAnos += jogo.ano;
        acumulador.maisAntigo = Math.min(acumulador.maisAntigo, jogo.ano);
        acumulador.maisRecente = Math.max(acumulador.maisRecente, jogo.ano);
        return acumulador;
    }, {
        quantidade: 0,
        somaAnos: 0,
        maisAntigo: Infinity,
        maisRecente: -Infinity
    });

    const media = Math.round(totais.somaAnos / totais.quantidade);

    resumo.textContent =
        `${totais.quantidade} jogo(s) no resultado · ` +
        `média dos anos: ${media} · ` +
        `mais antigo: ${totais.maisAntigo} · ` +
        `mais recente: ${totais.maisRecente}`;
}

function mostrarJogos() {
    const jogosVisiveis = obterJogosFiltrados();

    // replaceChildren evita concatenar dados dentro de HTML.
    const cartoes = jogosVisiveis.map(criarCartao);
    lista.replaceChildren(...cartoes);

    contador.textContent =
        `${jogosVisiveis.length} de ${jogos.length} jogo(s) exibido(s).`;

    mensagem.textContent = jogosVisiveis.length === 0
        ? "Nenhum jogo encontrado. Tente alterar a busca ou os filtros."
        : "";

    atualizarResumo(jogosVisiveis);
}

// Um único evento atende aos botões de favorito de todos os cartões.
lista.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".botao-favorito");

    if (!botao) return;

    const cartao = botao.closest(".cartao-jogo");
    const id = Number(cartao.dataset.id);

    if (favoritos.has(id)) {
        favoritos.delete(id);
    } else {
        favoritos.add(id);
    }

    localStorage.setItem("jogosFavoritos", JSON.stringify([...favoritos]));
    mostrarJogos();
});

// Atualiza a lista sempre que busca, categoria, ordenação ou favoritos mudarem.
filtros.addEventListener("input", mostrarJogos);
filtros.addEventListener("change", mostrarJogos);

carregarJogos();
