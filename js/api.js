// ======================================================
// CONFIGURAÇÃO CENTRAL DA API - AXIOS
// ======================================================

const api = axios.create({
    baseURL: "/api",

    headers: {
        "Content-Type": "application/json"
    },

    timeout: 5000
});

// Disponibiliza a instância do Axios
// para os demais arquivos JavaScript
window.api = api;