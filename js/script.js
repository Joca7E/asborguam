/* =========================================
   ASBORGUAM - SITE INSTITUCIONAL
   Arquivo principal JavaScript
========================================= */

// Ano atual no rodapé: <span data-ano>
const anoRodape = document.querySelector("[data-ano]");
if (anoRodape) {
    anoRodape.textContent = new Date().getFullYear();
}

// No celular o menu rola na horizontal: mostra o item da página atual
// (rola só a barra do menu, sem mexer na rolagem da página)
const paginaAtual = document.querySelector('nav a[aria-current="page"]');
const barraMenu = document.querySelector(".navigation-bar .container");
if (paginaAtual && barraMenu) {
    const caixa = barraMenu.getBoundingClientRect();
    const item = paginaAtual.getBoundingClientRect();
    const destino = barraMenu.scrollLeft + item.left - caixa.left
                    - (caixa.width - item.width) / 2;
    barraMenu.scrollTo({ left: Math.max(0, destino), behavior: "instant" });
}

// Aviso no console quando uma imagem não carregar (útil durante o desenvolvimento).
// Role a página inteira uma vez com o console aberto, por causa do loading="lazy".
document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
        console.warn("Imagem não carregou:", img.getAttribute("src"));
    });
});