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

// Visualizador de fotos (<div data-viewer>), sem troca automática.
// Sem JavaScript, a lista continua rolável na horizontal.
document.querySelectorAll("[data-viewer]").forEach((viewer) => {
    const faixa = viewer.querySelector(".viewer-track");
    const slides = faixa ? Array.from(faixa.children) : [];
    if (slides.length < 2) return;

    const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    let atual = 0;
    let quadro = null;

    const controles = document.createElement("div");
    controles.className = "viewer-controls";
    controles.innerHTML =
        '<button type="button" class="viewer-btn" data-dir="-1">' +
            '<span aria-hidden="true">&larr;</span> Anterior</button>' +
        '<p class="viewer-count" aria-live="polite"></p>' +
        '<button type="button" class="viewer-btn" data-dir="1">' +
            'Próxima <span aria-hidden="true">&rarr;</span></button>';

    const anterior = controles.querySelector('[data-dir="-1"]');
    const proxima = controles.querySelector('[data-dir="1"]');
    const contador = controles.querySelector(".viewer-count");

    const miniaturas = document.createElement("ul");
    miniaturas.className = "viewer-thumbs";
    const botoesMini = slides.map((slide, i) => {
        const foto = slide.querySelector("img");
        const titulo = slide.querySelector("figcaption strong");
        const item = document.createElement("li");
        const botao = document.createElement("button");
        botao.type = "button";
        botao.setAttribute("aria-label",
            "Ir para a foto " + (i + 1) + " de " + slides.length +
            (titulo ? ": " + titulo.textContent.trim() : ""));
        const mini = document.createElement("img");
        mini.src = foto.getAttribute("src");
        mini.alt = "";
        mini.loading = "lazy";
        botao.appendChild(mini);
        botao.addEventListener("click", () => ir(i));
        item.appendChild(botao);
        miniaturas.appendChild(item);
        return botao;
    });

    function marcar(i) {
        atual = i;
        contador.textContent = "Foto " + (i + 1) + " de " + slides.length;
        anterior.setAttribute("aria-disabled", String(i === 0));
        proxima.setAttribute("aria-disabled", String(i === slides.length - 1));
        botoesMini.forEach((botao, n) => {
            if (n === i) botao.setAttribute("aria-current", "true");
            else botao.removeAttribute("aria-current");
        });
    }

    function ir(i, instantaneo) {
        i = Math.max(0, Math.min(slides.length - 1, i));
        faixa.scrollTo({
            left: slides[i].offsetLeft,
            behavior: instantaneo || reduzMovimento.matches ? "instant" : "smooth"
        });
        marcar(i);
    }

    anterior.addEventListener("click", () => ir(atual - 1));
    proxima.addEventListener("click", () => ir(atual + 1));

    faixa.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); ir(atual + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); ir(atual - 1); }
        else if (e.key === "Home") { e.preventDefault(); ir(0); }
        else if (e.key === "End") { e.preventDefault(); ir(slides.length - 1); }
    });

    // Acompanha o deslizar com o dedo ou com a barra de rolagem
    faixa.addEventListener("scroll", () => {
        cancelAnimationFrame(quadro);
        quadro = requestAnimationFrame(() => {
            const i = Math.round(faixa.scrollLeft / slides[0].offsetWidth);
            if (i !== atual) marcar(i);
        });
    }, { passive: true });

    window.addEventListener("resize", () => ir(atual, true));

    faixa.after(controles, miniaturas);
    viewer.classList.add("viewer--ativo");
    marcar(0);
});

// Aviso no console quando uma imagem não carregar (útil durante o desenvolvimento).
// Role a página inteira uma vez com o console aberto, por causa do loading="lazy".
document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
        console.warn("Imagem não carregou:", img.getAttribute("src"));
    });
});


// Ampliação de fotos (Galeria): clicar em uma foto abre uma janela com a
// imagem grande, a legenda e botões Anterior/Próxima.
// Sem JavaScript, o link abre a imagem em tamanho original.
const fotosAmpliaveis = document.querySelectorAll("a.foto-link");
if (fotosAmpliaveis.length && typeof HTMLDialogElement === "function") {
    const caixa = document.createElement("dialog");
    caixa.className = "lightbox";
    caixa.setAttribute("aria-label", "Foto ampliada");
    caixa.innerHTML =
        '<div class="lightbox-topo">' +
            '<button type="button" class="lightbox-fechar">Fechar <span aria-hidden="true">&times;</span></button>' +
        '</div>' +
        '<figure><img alt="">' +
            '<figcaption><strong></strong><span></span></figcaption></figure>' +
        '<div class="viewer-controls">' +
            '<button type="button" class="viewer-btn" data-dir="-1"><span aria-hidden="true">&larr;</span> Anterior</button>' +
            '<p class="viewer-count" aria-live="polite"></p>' +
            '<button type="button" class="viewer-btn" data-dir="1">Próxima <span aria-hidden="true">&rarr;</span></button>' +
        '</div>';
    document.body.appendChild(caixa);

    const imagem = caixa.querySelector("img");
    const titulo = caixa.querySelector("figcaption strong");
    const texto = caixa.querySelector("figcaption span");
    const contador = caixa.querySelector(".viewer-count");
    const botaoAnterior = caixa.querySelector('[data-dir="-1"]');
    const botaoProxima = caixa.querySelector('[data-dir="1"]');
    let grupo = [];
    let indice = 0;

    function mostrar(i) {
        indice = Math.max(0, Math.min(grupo.length - 1, i));
        const link = grupo[indice];
        const miniatura = link.querySelector("img");
        const legenda = link.closest("figure").querySelector("figcaption");
        imagem.src = link.getAttribute("href");
        imagem.alt = miniatura.alt;
        const forte = legenda.querySelector("strong");
        const detalhe = legenda.querySelector("span");
        titulo.textContent = forte ? forte.textContent : "";
        texto.textContent = detalhe ? detalhe.textContent : "";
        texto.hidden = !detalhe;
        contador.textContent = "Foto " + (indice + 1) + " de " + grupo.length;
        botaoAnterior.setAttribute("aria-disabled", String(indice === 0));
        botaoProxima.setAttribute("aria-disabled", String(indice === grupo.length - 1));
        caixa.setAttribute("aria-label", "Foto ampliada: " + titulo.textContent);
    }

    fotosAmpliaveis.forEach((link) => {
        link.addEventListener("click", (e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
            e.preventDefault();
            grupo = Array.from(link.closest(".gallery-grid").querySelectorAll("a.foto-link"));
            mostrar(grupo.indexOf(link));
            document.documentElement.classList.add("lb-aberto");
            caixa.showModal();
        });
    });

    botaoAnterior.addEventListener("click", () => mostrar(indice - 1));
    botaoProxima.addEventListener("click", () => mostrar(indice + 1));
    caixa.querySelector(".lightbox-fechar").addEventListener("click", () => caixa.close());
    caixa.addEventListener("click", (e) => { if (e.target === caixa) caixa.close(); });
    caixa.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); mostrar(indice + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); mostrar(indice - 1); }
    });
    caixa.addEventListener("close", () => {
        document.documentElement.classList.remove("lb-aberto");
        imagem.removeAttribute("src");
    });
}