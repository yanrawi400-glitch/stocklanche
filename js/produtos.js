const produtoForm =
    document.getElementById("produtoForm");

const listaProdutos =
    document.getElementById("listaProdutos");

const mensagemProduto =
    document.getElementById("mensagemProduto");

const campoNome =
    document.getElementById("nome");

const campoDescricao =
    document.getElementById("descricao");

const campoUnidade =
    document.getElementById("unidade");

const campoQuantidade =
    document.getElementById("quantidade");

const btnSalvar =
    document.getElementById("btnSalvar");

const btnCancelar =
    document.getElementById("btnCancelar");


let produtos = [];
let produtoEmEdicao = null;


// ======================================================
// MENSAGEM
// ======================================================

function mostrarMensagem(
    mensagem,
    tipo = "sucesso"
) {

    mensagemProduto.textContent =
        mensagem;

    mensagemProduto.style.color =
        tipo === "erro"
            ? "#c62828"
            : "#15803d";

    setTimeout(() => {

        mensagemProduto.textContent = "";

    }, 3000);
}


// ======================================================
// TRATAMENTO DE ERROS DA API
// ======================================================

function obterMensagemErro(
    erro,
    mensagemPadrao
) {

    if (
        erro.response &&
        erro.response.data &&
        erro.response.data.mensagem
    ) {

        return erro.response.data.mensagem;
    }

    if (erro.response) {

        return mensagemPadrao;
    }

    return "Não foi possível conectar à API.";
}


// ======================================================
// EXIBIR PRODUTOS
// ======================================================

function exibirProdutos() {

    listaProdutos.innerHTML = "";

    produtos.forEach(function (produto) {

        const linha =
            document.createElement("tr");

        linha.innerHTML = `

            <td>${produto.nome || ""}</td>

            <td>${produto.descricao || ""}</td>

            <td>${produto.unidade || ""}</td>

            <td>${produto.quantidade ?? 0}</td>

            <td>

                <button
                    type="button"
                    class="btn-editar"
                    data-id="${produto.id}"
                    style="
                        background:#2563eb;
                        color:white;
                        border:none;
                        padding:7px 10px;
                        border-radius:5px;
                        cursor:pointer;
                    "
                >
                    Editar
                </button>


                <button
                    type="button"
                    class="btn-entrada"
                    data-id="${produto.id}"
                    style="
                        background:#16a34a;
                        color:white;
                        border:none;
                        padding:7px 10px;
                        border-radius:5px;
                        margin-left:4px;
                        cursor:pointer;
                    "
                >
                    Entrada
                </button>


                <button
                    type="button"
                    class="btn-saida"
                    data-id="${produto.id}"
                    style="
                        background:#f59e0b;
                        color:white;
                        border:none;
                        padding:7px 10px;
                        border-radius:5px;
                        margin-left:4px;
                        cursor:pointer;
                    "
                >
                    Saída
                </button>


                <button
                    type="button"
                    class="btn-excluir"
                    data-id="${produto.id}"
                    style="
                        background:#dc3545;
                        color:white;
                        border:none;
                        padding:7px 10px;
                        border-radius:5px;
                        margin-left:4px;
                        cursor:pointer;
                    "
                >
                    Excluir
                </button>

            </td>
        `;

        listaProdutos.appendChild(
            linha
        );
    });
}


// ======================================================
// CARREGAR PRODUTOS COM AXIOS
// ======================================================

async function carregarProdutos() {

    try {

        const resposta =
            await api.get(
                "/produtos"
            );

        const dados =
            resposta.data;

        produtos =
            dados.produtos || [];

        exibirProdutos();

    } catch (erro) {

        console.error(
            "Erro ao carregar produtos:",
            erro
        );

        mostrarMensagem(
            obterMensagemErro(
                erro,
                "Erro ao carregar produtos."
            ),
            "erro"
        );
    }
}


// ======================================================
// LIMPAR FORMULÁRIO
// ======================================================

function limparFormulario() {

    produtoForm.reset();

    campoQuantidade.value = 0;

    produtoEmEdicao = null;

    btnSalvar.textContent =
        "+ Salvar Produto";

    btnCancelar.hidden = true;
}


// ======================================================
// EDITAR
// ======================================================

function iniciarEdicao(id) {

    const produto =
        produtos.find(
            item =>
                Number(item.id) ===
                Number(id)
        );

    if (!produto) {
        return;
    }

    produtoEmEdicao =
        produto.id;

    campoNome.value =
        produto.nome || "";

    campoDescricao.value =
        produto.descricao || "";

    campoUnidade.value =
        produto.unidade || "";

    campoQuantidade.value =
        produto.quantidade ?? 0;

    btnSalvar.textContent =
        "Salvar Alterações";

    btnCancelar.hidden =
        false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ======================================================
// MOVIMENTAÇÃO DE ESTOQUE COM AXIOS
// ======================================================

async function movimentarProduto(
    id,
    tipo
) {

    const produto =
        produtos.find(
            item =>
                Number(item.id) ===
                Number(id)
        );

    if (!produto) {

        mostrarMensagem(
            "Produto não encontrado.",
            "erro"
        );

        return;
    }


    const acao =
        tipo === "entrada"
            ? "entrada"
            : "saída";


    const valor =
        window.prompt(
            `Informe a quantidade de ${acao} para "${produto.nome}":`
        );


    if (valor === null) {
        return;
    }


    const quantidade =
        Number(valor);


    if (
        Number.isNaN(quantidade) ||
        quantidade <= 0
    ) {

        mostrarMensagem(
            "Informe uma quantidade válida maior que zero.",
            "erro"
        );

        return;
    }


    try {

        const resposta =
            await api.post(
                `/produtos/${id}/${tipo}`,
                {
                    quantidade: quantidade
                }
            );

        const dados =
            resposta.data;

        mostrarMensagem(
            dados.mensagem
        );

        await carregarProdutos();

    } catch (erro) {

        console.error(
            "Erro ao movimentar estoque:",
            erro
        );

        mostrarMensagem(
            obterMensagemErro(
                erro,
                "Erro ao movimentar estoque."
            ),
            "erro"
        );
    }
}


// ======================================================
// EXCLUIR PRODUTO COM AXIOS
// ======================================================

async function excluirProduto(id) {

    const produto =
        produtos.find(
            item =>
                Number(item.id) ===
                Number(id)
        );

    if (!produto) {
        return;
    }


    const confirmar =
        window.confirm(
            `Deseja realmente excluir "${produto.nome}"?`
        );


    if (!confirmar) {
        return;
    }


    try {

        const resposta =
            await api.delete(
                `/produtos/${id}`
            );

        const dados =
            resposta.data;

        mostrarMensagem(
            dados.mensagem
        );

        await carregarProdutos();

    } catch (erro) {

        console.error(
            "Erro ao excluir produto:",
            erro
        );

        mostrarMensagem(
            obterMensagemErro(
                erro,
                "Erro ao excluir produto."
            ),
            "erro"
        );
    }
}


// ======================================================
// CADASTRO E EDIÇÃO COM AXIOS
// ======================================================

produtoForm.addEventListener(
    "submit",

    async function (event) {

        event.preventDefault();


        const nome =
            campoNome.value.trim();

        const descricao =
            campoDescricao.value.trim();

        const unidade =
            campoUnidade.value;

        const quantidade =
            Number(
                campoQuantidade.value
            );


        if (
            !nome ||
            !descricao ||
            !unidade ||
            Number.isNaN(quantidade) ||
            quantidade < 0
        ) {

            mostrarMensagem(
                "Preencha corretamente todos os campos.",
                "erro"
            );

            return;
        }


        const dadosProduto = {
            nome: nome,
            descricao: descricao,
            unidade: unidade,
            quantidade: quantidade
        };


        try {

            let resposta;


            // ==================================================
            // EDITAR PRODUTO
            // ==================================================

            if (
                produtoEmEdicao !== null
            ) {

                resposta =
                    await api.put(
                        `/produtos/${produtoEmEdicao}`,
                        dadosProduto
                    );

            } else {

                // ==============================================
                // CADASTRAR PRODUTO
                // ==============================================

                resposta =
                    await api.post(
                        "/produtos",
                        dadosProduto
                    );
            }


            const dados =
                resposta.data;


            limparFormulario();

            mostrarMensagem(
                dados.mensagem
            );

            await carregarProdutos();


        } catch (erro) {

            console.error(
                "Erro na operação de produto:",
                erro
            );

            mostrarMensagem(
                obterMensagemErro(
                    erro,
                    "Erro na operação."
                ),
                "erro"
            );
        }
    }
);


// ======================================================
// BOTÕES DA TABELA
// ======================================================

listaProdutos.addEventListener(
    "click",

    function (event) {

        const id =
            Number(
                event.target.dataset.id
            );


        if (
            event.target.classList.contains(
                "btn-editar"
            )
        ) {

            iniciarEdicao(id);
        }


        if (
            event.target.classList.contains(
                "btn-entrada"
            )
        ) {

            movimentarProduto(
                id,
                "entrada"
            );
        }


        if (
            event.target.classList.contains(
                "btn-saida"
            )
        ) {

            movimentarProduto(
                id,
                "saida"
            );
        }


        if (
            event.target.classList.contains(
                "btn-excluir"
            )
        ) {

            excluirProduto(id);
        }
    }
);


// ======================================================
// CANCELAR EDIÇÃO
// ======================================================

btnCancelar.addEventListener(
    "click",
    limparFormulario
);


// ======================================================
// INICIALIZAÇÃO
// ======================================================

carregarProdutos();