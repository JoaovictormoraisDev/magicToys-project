document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("overlay");
  const sidebarCarrinho = document.getElementById("sidebar-carrinho");
  const sidebarPerfil = document.getElementById("sidebar-perfil");
  const abrirCarrinho = document.getElementById("abrir-carrinho");
  const fecharCarrinho = document.getElementById("fechar-carrinho");
  const fecharPerfil = document.getElementById("fechar-perfil");
  const botaoSairConta = document.getElementById("botao-sair-conta");
  const perfilAvatar = document.getElementById("perfil-avatar");
  const perfilNome = document.getElementById("perfil-nome");
  const perfilEmail = document.getElementById("perfil-email");
  const perfilId = document.getElementById("perfil-id");
  const perfilData = document.getElementById("perfil-data");
  const listaCarrinho = document.getElementById("lista-carrinho");
  const badge = document.getElementById("badge-carrinho");
  const footerCarrinho = document.querySelector(".footer-carrinho");
  const totalCarrinho = document.getElementById("total-carrinho");
  const botaoFinalizar = document.getElementById("botao-finalizar");
  const botaoLimparCarrinho = document.getElementById("botao-limpar-carrinho");
  const botaoContinuar = document.getElementById("botao-continuar");
  const botaoContinuarVazio = document.getElementById("sair-carrinho");
  const btnTopo = document.getElementById("btnTopo");
  const carouselTrack = document.getElementById("carousel-track");
  const slides = Array.from(document.querySelectorAll(".carousel-slide"));
  const carouselDots = document.getElementById("carousel-dots");
  const toggleCarousel = document.getElementById("toggle-carousel");
  const prevButton = document.getElementById("prev");
  const nextButton = document.getElementById("next");
  const secoesCatalogo = Array.from(document.querySelectorAll(".catalogo-secao"));
  const buscaInput = document.querySelector(".busca");
  const filtroPreco = document.getElementById("filtro-preco");
  const botoesFiltroCategoria = Array.from(document.querySelectorAll(".filtro-categoria"));
  const produtoModal = document.getElementById("produto-modal");
  const fecharProdutoModal = document.getElementById("fechar-produto-modal");
  const produtoModalImg = document.getElementById("produto-modal-img");
  const produtoModalCategoria = document.getElementById("produto-modal-categoria");
  const produtoModalNome = document.getElementById("produto-modal-nome");
  const produtoModalDesc = document.getElementById("produto-modal-desc");
  const produtoModalAntigo = document.getElementById("produto-modal-antigo");
  const produtoModalPreco = document.getElementById("produto-modal-preco");
  const produtoModalEstoque = document.getElementById("produto-modal-estoque");
  const produtoModalAdd = document.getElementById("produto-modal-add");
  const checkoutModal = document.getElementById("checkout-modal");
  const fecharCheckout = document.getElementById("fechar-checkout");
  const checkoutForm = document.getElementById("checkout-form");
  const checkoutResumo = document.getElementById("checkout-resumo");
  const checkoutNome = document.getElementById("checkout-nome");
  const checkoutTelefone = document.getElementById("checkout-telefone");
  const checkoutEndereco = document.getElementById("checkout-endereco");
  const checkoutObservacao = document.getElementById("checkout-observacao");
  const toast = document.getElementById("toast");

  const CARRINHO_LOCAL_KEY = "magicToysGuestCart";
  const secoesPorCategoria = {
    maisVendidos: document.querySelector("#maisVendidos .produtos"),
    meninas: document.querySelector("#meninas .produtos"),
    meninos: document.querySelector("#meninos .produtos"),
    bebes: document.querySelector("#bebes .produtos")
  };

  let currentIndex = 0;
  let carouselTimer = null;
  let carouselPaused = false;
  let touchStartX = 0;
  let produtos = [];
  let carrinho = [];
  let usuarioAtual = null;
  let produtoSelecionado = null;
  let filtroCategoriaAtual = "todos";
  let buscaAtual = "";
  let toastTimer = null;

  const moedaBRL = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  function getApiUrl(path) {
    return `${window.location.origin}${path}`;
  }

  function formatarPreco(valor) {
    const numero = Number(valor);
    if (!Number.isFinite(numero)) return "R$ 0,00";
    return moedaBRL.format(numero);
  }

  function mostrarToast(mensagem) {
    if (!toast) return;

    toast.textContent = mensagem;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 2600);
  }

  function abrirModal(modal) {
    if (!modal) return;

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function fecharModal(modal) {
    if (!modal) return;

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function normalizarTexto(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function tocarVideoSlide(slide) {
    const video = slide?.querySelector("video");
    if (!video) return;

    video.play().catch(() => {
      video.controls = true;
    });
  }

  function pausarVideoSlide(slide) {
    const video = slide?.querySelector("video");
    if (video) video.pause();
  }

  function atualizarCarousel(index) {
    if (!slides.length) return;

    currentIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const ativo = slideIndex === currentIndex;
      slide.classList.toggle("active", ativo);
      slide.setAttribute("aria-hidden", ativo ? "false" : "true");

      if (ativo && !carouselPaused) {
        tocarVideoSlide(slide);
      } else {
        pausarVideoSlide(slide);
      }
    });

    carouselDots?.querySelectorAll(".carousel-dot").forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === currentIndex);
      dot.setAttribute("aria-current", dotIndex === currentIndex ? "true" : "false");
    });
  }

  function iniciarCarousel() {
    if (carouselTimer || carouselPaused || slides.length <= 1) return;

    carouselTimer = window.setInterval(() => {
      atualizarCarousel(currentIndex + 1);
    }, 6500);
  }

  function pararCarousel() {
    if (!carouselTimer) return;

    window.clearInterval(carouselTimer);
    carouselTimer = null;
  }

  function alternarCarousel() {
    carouselPaused = !carouselPaused;
    toggleCarousel?.setAttribute(
      "aria-label",
      carouselPaused ? "Reproduzir carrossel" : "Pausar carrossel"
    );

    if (toggleCarousel) {
      toggleCarousel.innerHTML = carouselPaused
        ? '<i class="fa-solid fa-play"></i>'
        : '<i class="fa-solid fa-pause"></i>';
    }

    if (carouselPaused) {
      pararCarousel();
      slides.forEach(pausarVideoSlide);
    } else {
      tocarVideoSlide(slides[currentIndex]);
      iniciarCarousel();
    }
  }

  function criarDotsCarousel() {
    if (!carouselDots || !slides.length) return;

    carouselDots.innerHTML = "";
    slides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.className = `carousel-dot${index === currentIndex ? " active" : ""}`;
      dot.type = "button";
      dot.setAttribute("aria-label", `Ir para destaque ${index + 1}`);
      dot.setAttribute("aria-current", index === currentIndex ? "true" : "false");
      dot.addEventListener("click", () => {
        pararCarousel();
        atualizarCarousel(index);
        iniciarCarousel();
      });
      carouselDots.appendChild(dot);
    });
  }

  function configurarCarousel() {
    if (!slides.length) return;

    criarDotsCarousel();
    atualizarCarousel(0);
    iniciarCarousel();

    nextButton?.addEventListener("click", () => {
      pararCarousel();
      atualizarCarousel(currentIndex + 1);
      iniciarCarousel();
    });

    prevButton?.addEventListener("click", () => {
      pararCarousel();
      atualizarCarousel(currentIndex - 1);
      iniciarCarousel();
    });

    toggleCarousel?.addEventListener("click", alternarCarousel);

    carouselTrack?.addEventListener("touchstart", (event) => {
      touchStartX = event.touches[0]?.clientX || 0;
    });

    carouselTrack?.addEventListener("touchend", (event) => {
      const touchEndX = event.changedTouches[0]?.clientX || 0;
      const delta = touchStartX - touchEndX;

      if (Math.abs(delta) < 45) return;

      pararCarousel();
      atualizarCarousel(currentIndex + (delta > 0 ? 1 : -1));
      iniciarCarousel();
    });
  }

  function abrirSidebar(sidebar) {
    if (!sidebar || !overlay) return;

    sidebar.classList.add("ativo");
    sidebar.setAttribute("aria-hidden", "false");
    overlay.style.display = "block";
    document.body.style.overflow = "hidden";
  }

  function fecharSidebar(sidebar) {
    if (!sidebar || !overlay) return;

    sidebar.classList.remove("ativo");
    sidebar.setAttribute("aria-hidden", "true");

    if (
      !sidebarCarrinho?.classList.contains("ativo") &&
      !sidebarPerfil?.classList.contains("ativo")
    ) {
      overlay.style.display = "none";
      document.body.style.overflow = "";
    }
  }

  function formatarDataPerfil(data) {
    if (!data) return "-";

    const date = new Date(data);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("pt-BR");
  }

  function renderPerfil(usuario) {
    const nome = usuario?.nome || "Usuario";
    const email = usuario?.email || "email nao informado";

    if (perfilAvatar) {
      perfilAvatar.textContent = nome.trim().charAt(0).toUpperCase() || "U";
    }

    if (perfilNome) perfilNome.textContent = nome;
    if (perfilEmail) perfilEmail.textContent = email;
    if (perfilId) perfilId.textContent = usuario?.id ? `#${usuario.id}` : "-";
    if (perfilData) perfilData.textContent = formatarDataPerfil(usuario?.dataCriacao);
  }

  async function abrirPerfilUsuario() {
    const usuario = usuarioAtual || (await carregarUsuarioAtual());

    if (!usuario) {
      window.dispatchEvent(new CustomEvent("auth:open", { detail: { tab: "login" } }));
      return;
    }

    renderPerfil(usuario);
    abrirSidebar(sidebarPerfil);
  }

  function salvarCarrinhoLocal() {
    try {
      localStorage.setItem(CARRINHO_LOCAL_KEY, JSON.stringify(carrinho));
    } catch (erro) {
      console.warn("Nao foi possivel salvar o carrinho localmente.", erro);
    }
  }

  function limparCarrinhoLocal() {
    try {
      localStorage.removeItem(CARRINHO_LOCAL_KEY);
    } catch (erro) {
      console.warn("Nao foi possivel limpar o carrinho local.", erro);
    }
  }

  function carregarCarrinhoLocal() {
    try {
      const salvo = localStorage.getItem(CARRINHO_LOCAL_KEY);
      if (!salvo) return [];

      const itens = JSON.parse(salvo);
      return Array.isArray(itens) ? itens : [];
    } catch (erro) {
      console.warn("Nao foi possivel ler o carrinho local.", erro);
      return [];
    }
  }

  function limparSessaoLocal() {
    try {
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");
    } catch (erro) {
      console.warn("Nao foi possivel limpar a sessao local.", erro);
    }
  }

  function encontrarProduto(produtoId) {
    return produtos.find((produto) => Number(produto.id) === Number(produtoId)) || null;
  }

  function criarMensagemCarrinhoVazio() {
    const li = document.createElement("li");
    li.id = "carrinho-vazio";
    li.innerHTML = `
      <i class="fas fa-shopping-cart"></i>
      <p>Seu carrinho esta vazio</p>
      <button class="continuar-comprando" id="sair-carrinho">Continuar comprando</button>
    `;
    return li;
  }

  function atualizarResumoCarrinho() {
    if (!badge || !footerCarrinho || !totalCarrinho) return;

    const quantidadeItens = carrinho.reduce((total, item) => total + Number(item.quantidade || 0), 0);
    const total = carrinho.reduce(
      (soma, item) => soma + Number(item.produto?.preco || 0) * Number(item.quantidade || 0),
      0
    );

    badge.textContent = String(quantidadeItens);
    badge.style.display = quantidadeItens > 0 ? "inline-block" : "none";
    footerCarrinho.style.display = carrinho.length > 0 ? "flex" : "none";
    totalCarrinho.textContent = `Total: ${formatarPreco(total)}`;
  }

  function renderCarrinho() {
    if (!listaCarrinho) return;

    listaCarrinho.innerHTML = "";

    if (!carrinho.length) {
      listaCarrinho.appendChild(criarMensagemCarrinhoVazio());
      atualizarResumoCarrinho();
      document
        .getElementById("sair-carrinho")
        ?.addEventListener("click", () => fecharSidebar(sidebarCarrinho));
      return;
    }

    carrinho.forEach((item) => {
      const nome = item.produto?.nome || "Produto";
      const imagem = item.produto?.imagem || "assets/images/toy1.png";
      const preco = formatarPreco(item.produto?.preco);
      const precoAntigo = formatarPreco(item.produto?.precoAntigo ?? item.produto?.preco);

      const li = document.createElement("li");
      li.dataset.produtoId = String(item.produtoId);
      li.innerHTML = `
        <div class="carPord-img">
          <img src="${imagem}" alt="${nome}">
        </div>
        <div class="infos-prod">
          <p><strong>${nome}</strong></p>
          <p class="pecoAntigo">${precoAntigo}</p>
          <p><strong>${preco}</strong></p>
          <div class="cart-qty">
            <button type="button" class="qty-btn" data-acao="diminuir" data-produto-id="${item.produtoId}" aria-label="Diminuir quantidade">-</button>
            <span>${item.quantidade}</span>
            <button type="button" class="qty-btn" data-acao="aumentar" data-produto-id="${item.produtoId}" aria-label="Aumentar quantidade">+</button>
          </div>
        </div>
        <button class="remover" type="button" data-produto-id="${item.produtoId}" aria-label="Remover produto">
          <svg width="20" height="20" viewBox="0 0 22 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4.33325 24C3.59992 24 2.97214 23.7389 2.44992 23.2167C1.9277 22.6944 1.66659 22.0667 1.66659 21.3333V4H0.333252V1.33333H6.99992V0H14.9999V1.33333H21.6666V4H20.3333V21.3333C20.3333 22.0667 20.0721 22.6944 19.5499 23.2167C19.0277 23.7389 18.3999 24 17.6666 24H4.33325ZM17.6666 4H4.33325V21.3333H17.6666V4ZM6.99992 18.6667H9.66658V6.66667H6.99992V18.6667ZM12.3333 18.6667H14.9999V6.66667H12.3333V18.6667Z" fill="#572063"/>
          </svg>
        </button>
      `;

      listaCarrinho.appendChild(li);
    });

    atualizarResumoCarrinho();
  }

  function prepararCardsToggle(container, button) {
    if (!container) return;

    const cards = Array.from(container.querySelectorAll(".card"));
    const precisaToggle = cards.length > 4;

    cards.forEach((card, index) => {
      const esconder = index >= 4;
      card.classList.toggle("toggleable", esconder);
      card.classList.toggle("hidden", esconder);
    });

    if (!button) return;

    button.hidden = !precisaToggle;
    button.style.display = precisaToggle ? "inline-flex" : "none";
    button.textContent = "Ver mais";
    button.setAttribute("aria-expanded", "false");
  }

  function configurarBotoesVerMais() {
    secoesCatalogo.forEach((secao) => {
      const container = secao.querySelector(".produtos");
      const button = secao.querySelector(".vermais .showmore");
      prepararCardsToggle(container, button);
    });
  }

  function alternarVerMais(button) {
    const targetId = button.dataset.target;
    const secao =
      (targetId ? document.getElementById(targetId) : null) ||
      button.closest(".catalogo-secao");
    const container = secao?.querySelector(".produtos");

    if (!container) return;

    const expanded = button.getAttribute("aria-expanded") === "true";
    const toggleCards = container.querySelectorAll(".card.toggleable");

    toggleCards.forEach((card) => {
      card.classList.toggle("hidden", expanded);
    });

    button.textContent = expanded ? "Ver mais" : "Ver menos";
    button.setAttribute("aria-expanded", expanded ? "false" : "true");
  }

  function produtoPassaFiltros(produto) {
    const precoMaximo = filtroPreco?.value || "todos";
    const textoBusca = normalizarTexto(buscaAtual);
    const textoProduto = normalizarTexto(`${produto.nome} ${produto.descricao} ${produto.categoria}`);

    if (filtroCategoriaAtual !== "todos" && produto.categoria !== filtroCategoriaAtual) {
      return false;
    }

    if (precoMaximo !== "todos" && Number(produto.preco) > Number(precoMaximo)) {
      return false;
    }

    if (textoBusca && !textoProduto.includes(textoBusca)) {
      return false;
    }

    return true;
  }

  function atualizarVisibilidadeSecoes() {
    secoesCatalogo.forEach((secao) => {
      const temCards = secao.querySelectorAll(".card").length > 0;
      secao.style.display = temCards ? "" : "none";
    });
  }

  function renderizarCardsPorCategoria() {
    Object.entries(secoesPorCategoria).forEach(([categoria, container]) => {
      if (!container) return;

      const produtosDaCategoria = produtos.filter(
        (produto) =>
          String(produto.categoria || "maisVendidos") === categoria &&
          produtoPassaFiltros(produto)
      );

      container.innerHTML = "";

      produtosDaCategoria.forEach((produto) => {
        const card = document.createElement("div");
        card.className = "card";
        card.dataset.produtoId = String(produto.id);
        const precoAntigo = Number(produto.precoAntigo ?? produto.preco);
        const precoAtual = Number(produto.preco);
        const desconto =
          precoAntigo > precoAtual
            ? Math.round(((precoAntigo - precoAtual) / precoAntigo) * 100)
            : 0;

        card.innerHTML = `
          <div class="card-media">
            ${desconto ? `<span class="desconto-tag">-${desconto}%</span>` : ""}
            <img src="${produto.imagem || "assets/images/toy1.png"}" alt="${produto.nome}">
          </div>
          <span class="categoria-tag">${produto.categoria || "Produto"}</span>
          <h3>${produto.nome}</h3>
          <small class="desc">${produto.descricao || "Sem descricao."}</small>
          <div class="preco-box">
            <span class="preco-antigo">${formatarPreco(precoAntigo)}</span>
            <p class="preco-atual">${formatarPreco(precoAtual)}</p>
          </div>
          <div class="card-actions">
            <button class="ver-detalhes" type="button">Detalhes</button>
            <button class="adicionar" type="button" aria-label="Adicionar ${produto.nome} ao carrinho"><i class="fas fa-shopping-cart"></i></button>
          </div>
        `;

        container.appendChild(card);
      });

      const secao = container.closest(".catalogo-secao");
      const botaoVerMais = secao?.querySelector(".vermais .showmore");
      prepararCardsToggle(container, botaoVerMais);
    });

    atualizarVisibilidadeSecoes();
  }

  function aplicarCarrinhoServidor(itensServidor) {
    carrinho = Array.isArray(itensServidor) ? itensServidor : [];
    renderCarrinho();
  }

  async function carregarUsuarioAtual() {
    try {
      const resposta = await fetch(getApiUrl("/api/usuario"), {
        credentials: "include"
      });

      if (resposta.status === 401) {
        usuarioAtual = null;
        limparSessaoLocal();
        return null;
      }

      if (!resposta.ok) {
        throw new Error(`HTTP ${resposta.status}`);
      }

      const usuario = await resposta.json();
      usuarioAtual = usuario;
      renderPerfil(usuario);

      try {
        localStorage.setItem("authUser", JSON.stringify(usuario));
      } catch (erro) {
        console.warn("Nao foi possivel salvar usuario atual.", erro);
      }

      return usuario;
    } catch (erro) {
      console.error("Erro ao carregar usuario atual:", erro);
      usuarioAtual = null;
      return null;
    }
  }

  async function carregarCarrinhoServidor() {
    const resposta = await fetch(getApiUrl("/api/carrinho"), {
      credentials: "include"
    });

    if (resposta.status === 401) {
      usuarioAtual = null;
      throw new Error("Usuario nao autenticado");
    }

    if (!resposta.ok) {
      throw new Error(`HTTP ${resposta.status}`);
    }

    const itens = await resposta.json();
    aplicarCarrinhoServidor(itens);
  }

  async function adicionarItemServidor(produtoId, quantidade = 1) {
    const resposta = await fetch(getApiUrl("/api/carrinho"), {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ produtoId, quantidade })
    });

    const data = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(data.mensagem || "Nao foi possivel adicionar item ao carrinho");
    }

    aplicarCarrinhoServidor(data.itens);
  }

  async function removerItemServidor(produtoId) {
    const resposta = await fetch(getApiUrl(`/api/carrinho/${produtoId}`), {
      method: "DELETE",
      credentials: "include"
    });

    const data = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(data.mensagem || "Nao foi possivel remover item do carrinho");
    }

    aplicarCarrinhoServidor(data.itens);
  }

  async function atualizarQuantidadeServidor(produtoId, quantidade) {
    const resposta = await fetch(getApiUrl(`/api/carrinho/${produtoId}`), {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ quantidade })
    });

    const data = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(data.mensagem || "Nao foi possivel atualizar item");
    }

    aplicarCarrinhoServidor(data.itens);
  }

  async function limparCarrinhoServidor() {
    const resposta = await fetch(getApiUrl("/api/carrinho"), {
      method: "DELETE",
      credentials: "include"
    });

    const data = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(data.mensagem || "Nao foi possivel limpar carrinho");
    }

    aplicarCarrinhoServidor([]);
  }

  async function sincronizarCarrinhoLocalComServidor() {
    const carrinhoLocal = carregarCarrinhoLocal();
    if (!usuarioAtual || !carrinhoLocal.length) return;

    for (const item of carrinhoLocal) {
      await adicionarItemServidor(item.produtoId, item.quantidade);
    }

    limparCarrinhoLocal();
  }

  function adicionarItemLocal(produto) {
    const existente = carrinho.find((item) => Number(item.produtoId) === Number(produto.id));

    if (existente) {
      existente.quantidade += 1;
    } else {
      carrinho.push({
        produtoId: produto.id,
        quantidade: 1,
        produto: {
          id: produto.id,
          nome: produto.nome,
          descricao: produto.descricao || "",
          preco: Number(produto.preco),
          precoAntigo: Number(produto.precoAntigo ?? produto.preco),
          imagem: produto.imagem || "assets/images/toy1.png",
          categoria: produto.categoria || "maisVendidos"
        }
      });
    }

    salvarCarrinhoLocal();
    renderCarrinho();
  }

  function removerItemLocal(produtoId) {
    carrinho = carrinho.filter((item) => Number(item.produtoId) !== Number(produtoId));
    salvarCarrinhoLocal();
    renderCarrinho();
  }

  function atualizarQuantidadeLocal(produtoId, quantidade) {
    const item = carrinho.find((produto) => Number(produto.produtoId) === Number(produtoId));
    if (!item) return;

    item.quantidade = quantidade;
    salvarCarrinhoLocal();
    renderCarrinho();
  }

  async function adicionarAoCarrinho(produtoId) {
    const produto = encontrarProduto(produtoId);
    if (!produto) return;

    try {
      if (usuarioAtual) {
        await adicionarItemServidor(produto.id, 1);
      } else {
        adicionarItemLocal(produto);
      }
      mostrarToast(`${produto.nome} adicionado ao carrinho`);
    } catch (erro) {
      console.error("Erro ao adicionar no carrinho:", erro);
      alert("Nao foi possivel salvar este item no carrinho.");
    }
  }

  async function removerDoCarrinho(produtoId) {
    try {
      if (usuarioAtual) {
        await removerItemServidor(produtoId);
      } else {
        removerItemLocal(produtoId);
      }
    } catch (erro) {
      console.error("Erro ao remover item do carrinho:", erro);
      alert("Nao foi possivel remover este item do carrinho.");
    }
  }

  async function alterarQuantidadeCarrinho(produtoId, delta) {
    const item = carrinho.find((produto) => Number(produto.produtoId) === Number(produtoId));
    if (!item) return;

    const novaQuantidade = Number(item.quantidade || 1) + delta;

    if (novaQuantidade <= 0) {
      await removerDoCarrinho(produtoId);
      mostrarToast("Item removido do carrinho");
      return;
    }

    try {
      if (usuarioAtual) {
        await atualizarQuantidadeServidor(produtoId, novaQuantidade);
      } else {
        atualizarQuantidadeLocal(produtoId, novaQuantidade);
      }
    } catch (erro) {
      console.error("Erro ao alterar quantidade:", erro);
      mostrarToast("Nao foi possivel atualizar o carrinho");
    }
  }

  async function limparCarrinho() {
    try {
      if (usuarioAtual) {
        await limparCarrinhoServidor();
      } else {
        carrinho = [];
        salvarCarrinhoLocal();
        renderCarrinho();
      }

      mostrarToast("Carrinho limpo");
    } catch (erro) {
      console.error("Erro ao limpar carrinho:", erro);
      mostrarToast("Nao foi possivel limpar o carrinho");
    }
  }

  async function carregarProdutos() {
    try {
      const resposta = await fetch(getApiUrl("/api/produtos"), {
        credentials: "include"
      });

      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

      produtos = await resposta.json();
      renderizarCardsPorCategoria();
    } catch (erro) {
      console.error("Erro ao buscar produtos:", erro);
    }
  }

  function abrirProduto(produtoId) {
    const produto = encontrarProduto(produtoId);
    if (!produto) return;

    produtoSelecionado = produto;

    if (produtoModalImg) {
      produtoModalImg.src = produto.imagem || "assets/images/toy1.png";
      produtoModalImg.alt = produto.nome;
    }

    if (produtoModalCategoria) produtoModalCategoria.textContent = produto.categoria || "Produto";
    if (produtoModalNome) produtoModalNome.textContent = produto.nome;
    if (produtoModalDesc) produtoModalDesc.textContent = produto.descricao || "Sem descricao.";
    if (produtoModalAntigo) {
      produtoModalAntigo.textContent = formatarPreco(produto.precoAntigo ?? produto.preco);
    }
    if (produtoModalPreco) produtoModalPreco.textContent = formatarPreco(produto.preco);
    if (produtoModalEstoque) produtoModalEstoque.textContent = `Estoque: ${produto.estoque ?? 0} unidades`;

    abrirModal(produtoModal);
  }

  function calcularTotalCarrinho() {
    return carrinho.reduce(
      (soma, item) => soma + Number(item.produto?.preco || 0) * Number(item.quantidade || 0),
      0
    );
  }

  function abrirCheckout() {
    if (!carrinho.length) {
      mostrarToast("Seu carrinho esta vazio");
      return;
    }

    if (!usuarioAtual) {
      mostrarToast("Entre na conta para finalizar");
      window.dispatchEvent(new CustomEvent("auth:open", { detail: { tab: "login" } }));
      return;
    }

    if (checkoutResumo) {
      checkoutResumo.textContent = `${carrinho.length} produto(s), total ${formatarPreco(calcularTotalCarrinho())}`;
    }

    if (checkoutNome && usuarioAtual?.nome) checkoutNome.value = usuarioAtual.nome;
    abrirModal(checkoutModal);
  }

  async function enviarCheckout(event) {
    event.preventDefault();

    const payload = {
      nome: checkoutNome?.value.trim() || "",
      telefone: checkoutTelefone?.value.trim() || "",
      endereco: checkoutEndereco?.value.trim() || "",
      observacao: checkoutObservacao?.value.trim() || ""
    };

    try {
      const resposta = await fetch(getApiUrl("/api/pedidos"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(data.mensagem || "Nao foi possivel finalizar pedido");
      }

      carrinho = [];
      renderCarrinho();
      fecharModal(checkoutModal);
      fecharSidebar(sidebarCarrinho);
      checkoutForm?.reset();
      mostrarToast(`Pedido #${data.pedido?.id || ""} finalizado com sucesso`);
    } catch (erro) {
      console.error("Erro ao finalizar pedido:", erro);
      mostrarToast(erro.message || "Erro ao finalizar pedido");
    }
  }

  async function inicializarCarrinho() {
    usuarioAtual = await carregarUsuarioAtual();

    if (usuarioAtual) {
      await sincronizarCarrinhoLocalComServidor();
      await carregarCarrinhoServidor();
      return;
    }

    carrinho = carregarCarrinhoLocal();
    renderCarrinho();
  }

  async function sairDaConta() {
    try {
      await fetch(getApiUrl("/api/logout"), {
        method: "POST",
        credentials: "include"
      });
    } catch (erro) {
      console.warn("Nao foi possivel encerrar a sessao no servidor.", erro);
    }

    usuarioAtual = null;
    limparSessaoLocal();
    fecharSidebar(sidebarPerfil);
    carrinho = carregarCarrinhoLocal();
    renderCarrinho();
    window.dispatchEvent(new CustomEvent("auth:logout"));
  }

  configurarBotoesVerMais();

  document.addEventListener("click", (event) => {
    const botaoAdicionar = event.target.closest(".card .adicionar");
    if (botaoAdicionar) {
      event.preventDefault();

      const card = botaoAdicionar.closest(".card");
      const produtoId = Number(card?.dataset.produtoId);
      if (produtoId) {
        adicionarAoCarrinho(produtoId);
      }

      return;
    }

    const botaoDetalhes = event.target.closest(".card .ver-detalhes");
    if (botaoDetalhes) {
      event.preventDefault();

      const card = botaoDetalhes.closest(".card");
      const produtoId = Number(card?.dataset.produtoId);
      if (produtoId) abrirProduto(produtoId);

      return;
    }

    const botaoVerMais = event.target.closest(".showmore");
    if (botaoVerMais) {
      event.preventDefault();
      alternarVerMais(botaoVerMais);
    }
  });

  listaCarrinho?.addEventListener("click", (event) => {
    const botaoQuantidade = event.target.closest(".qty-btn");
    if (botaoQuantidade) {
      const produtoId = Number(botaoQuantidade.dataset.produtoId);
      const delta = botaoQuantidade.dataset.acao === "aumentar" ? 1 : -1;
      if (produtoId) alterarQuantidadeCarrinho(produtoId, delta);
      return;
    }

    const botaoRemover = event.target.closest(".remover");
    if (!botaoRemover) return;

    const produtoId = Number(botaoRemover.dataset.produtoId);
    if (produtoId) {
      removerDoCarrinho(produtoId);
    }
  });

  buscaInput?.addEventListener("input", () => {
    buscaAtual = buscaInput.value;
    renderizarCardsPorCategoria();
  });

  filtroPreco?.addEventListener("change", renderizarCardsPorCategoria);

  botoesFiltroCategoria.forEach((button) => {
    button.addEventListener("click", () => {
      filtroCategoriaAtual = button.dataset.categoria || "todos";
      botoesFiltroCategoria.forEach((item) => {
        item.classList.toggle("active", item === button);
      });
      renderizarCardsPorCategoria();
    });
  });

  window.addEventListener("auth:login", async () => {
    try {
      await carregarUsuarioAtual();
      await sincronizarCarrinhoLocalComServidor();
      await carregarCarrinhoServidor();
    } catch (erro) {
      console.error("Erro ao sincronizar carrinho apos login:", erro);
    }
  });

  window.addEventListener("perfil:abrir", abrirPerfilUsuario);

  abrirCarrinho?.addEventListener("click", () => abrirSidebar(sidebarCarrinho));
  fecharCarrinho?.addEventListener("click", () => fecharSidebar(sidebarCarrinho));
  fecharPerfil?.addEventListener("click", () => fecharSidebar(sidebarPerfil));
  botaoSairConta?.addEventListener("click", sairDaConta);
  fecharProdutoModal?.addEventListener("click", () => fecharModal(produtoModal));
  produtoModal?.addEventListener("click", (event) => {
    if (event.target === produtoModal) fecharModal(produtoModal);
  });
  produtoModalAdd?.addEventListener("click", async () => {
    if (!produtoSelecionado) return;
    await adicionarAoCarrinho(produtoSelecionado.id);
    fecharModal(produtoModal);
  });
  fecharCheckout?.addEventListener("click", () => fecharModal(checkoutModal));
  checkoutModal?.addEventListener("click", (event) => {
    if (event.target === checkoutModal) fecharModal(checkoutModal);
  });
  checkoutForm?.addEventListener("submit", enviarCheckout);
  overlay?.addEventListener("click", () => {
    fecharSidebar(sidebarCarrinho);
    fecharSidebar(sidebarPerfil);
  });
  botaoContinuar?.addEventListener("click", () => fecharSidebar(sidebarCarrinho));
  botaoContinuarVazio?.addEventListener("click", () => fecharSidebar(sidebarCarrinho));

  botaoFinalizar?.addEventListener("click", abrirCheckout);
  botaoLimparCarrinho?.addEventListener("click", limparCarrinho);

  configurarCarousel();

  if (btnTopo) {
    window.addEventListener("scroll", () => {
      btnTopo.style.display =
        document.documentElement.scrollTop > 200 ? "block" : "none";
    });

    btnTopo.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  renderCarrinho();
  carregarProdutos();
  inicializarCarrinho();
});
