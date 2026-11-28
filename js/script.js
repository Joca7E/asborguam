
/* =========================================
   ASBORGUAM - SITE INSTITUCIONAL
   Arquivo principal JavaScript
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // 1. Selecionar os links do menu
    const linksMenu = document.querySelectorAll('nav a[href^="#"]');

    // 2. Selecionar as seções correspondentes
    const secoes = document.querySelectorAll("main section[id]");

    // 3. Atualizar automaticamente o ano do rodapé
    const textoRodape = document.querySelector("footer p");

    if (textoRodape) {
        textoRodape.innerHTML = textoRodape.innerHTML.replace(
            /\d{4}/,
            new Date().getFullYear()
        );
    }

    // 4. Destacar a seção atual no menu
    function atualizarMenu(idSecao) {

        linksMenu.forEach((link) => {

            const destino = link.getAttribute("href");

            if (destino === `#${idSecao}`) {

                link.classList.add("active");
                link.setAttribute("aria-current", "location");

            } else {

                link.classList.remove("active");
                link.removeAttribute("aria-current");

            }

        });

    }

    // 5. Observar as seções durante a rolagem
    if ("IntersectionObserver" in window) {

        const observador = new IntersectionObserver((entradas) => {

            entradas.forEach((entrada) => {

                if (entrada.isIntersecting) {
                    atualizarMenu(entrada.target.id);
                }

            });

        }, {
            rootMargin: "-25% 0px -60% 0px",
            threshold: 0
        });

        secoes.forEach((secao) => {
            observador.observe(secao);
        });

    }

    // 6. Atualizar o menu ao clicar em um link
    linksMenu.forEach((link) => {

        link.addEventListener("click", () => {

            const idSecao = link.getAttribute("href").substring(1);

            atualizarMenu(idSecao);

        });

    });

});
