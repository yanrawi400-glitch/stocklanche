const loginForm =
    document.getElementById("loginForm");

const mensagemErro =
    document.getElementById("mensagemErro");

const btnLogin =
    loginForm.querySelector(
        'button[type="submit"]'
    );


let loginEmAndamento = false;


// ======================================================
// EXIBIR MENSAGEM DE ERRO
// ======================================================

function mostrarErro(mensagem) {

    if (mensagemErro) {

        mensagemErro.textContent =
            mensagem;

    } else {

        alert(mensagem);
    }
}


// ======================================================
// FORMULÁRIO DE LOGIN
// ======================================================

loginForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        // Impede múltiplos envios
        if (loginEmAndamento) {
            return;
        }


        const email =
            document
                .getElementById("email")
                .value
                .trim();

        const senha =
            document
                .getElementById("senha")
                .value;


        if (mensagemErro) {

            mensagemErro.textContent = "";
        }


        // ==================================================
        // VALIDAÇÃO DOS CAMPOS
        // ==================================================

        if (!email || !senha) {

            mostrarErro(
                "Preencha o e-mail e a senha."
            );

            return;
        }


        try {

            // ==================================================
            // ESTADO DE CARREGAMENTO
            // ==================================================

            loginEmAndamento = true;

            btnLogin.disabled = true;

            btnLogin.textContent =
                "Entrando...";


            // ==================================================
            // AUTENTICAÇÃO COM AXIOS
            // ==================================================

            const resposta =
                await api.post(
                    "/login",
                    {
                        email: email,
                        senha: senha
                    }
                );


            const dados =
                resposta.data;


            // ==================================================
            // ARMAZENA DADOS DO USUÁRIO
            // ==================================================

            sessionStorage.setItem(
                "usuarioLogado",
                "true"
            );

            sessionStorage.setItem(
                "usuario",
                JSON.stringify(
                    dados.usuario
                )
            );


            // ==================================================
            // REDIRECIONA PARA O DASHBOARD
            // ==================================================

            window.location.href =
                "dashboard.html";


        } catch (erro) {

            console.error(
                "Erro ao realizar login:",
                erro
            );


            // ==================================================
            // ERRO RETORNADO PELA API
            // ==================================================

            if (
                erro.response &&
                erro.response.data
            ) {

                mostrarErro(
                    erro.response.data.mensagem ||
                    "E-mail ou senha inválidos."
                );

                return;
            }


            // ==================================================
            // ERRO DE COMUNICAÇÃO
            // ==================================================

            mostrarErro(
                "Não foi possível conectar ao servidor."
            );


        } finally {

            // ==================================================
            // RESTAURA O BOTÃO
            // ==================================================

            loginEmAndamento = false;

            btnLogin.disabled = false;

            btnLogin.textContent =
                "Entrar";
        }
    }
);