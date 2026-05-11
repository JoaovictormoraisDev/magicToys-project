document.addEventListener("DOMContentLoaded", () => {
  const openBtn = document.getElementById("abrir-auth");
  const overlay = document.getElementById("auth-overlay");
  const modal = document.getElementById("auth-modal");
  const closeBtn = document.getElementById("fechar-auth");
  const tabs = Array.from(document.querySelectorAll(".auth-tab"));
  const formLogin = document.getElementById("form-login");
  const formCadastro = document.getElementById("form-cadastro");
  const card = document.querySelector(".auth-card");
  const msgBox = document.getElementById("auth-msg");
  const loginEmail = document.getElementById("login-email");
  const loginSenha = document.getElementById("login-senha");
  const cadastroNome = document.getElementById("cadastro-nome");
  const cadastroEmail = document.getElementById("cadastro-email");
  const cadastroSenha = document.getElementById("cadastro-senha");

  if (!openBtn || !overlay || !modal || !formLogin || !formCadastro) return;

  function apiUrl(path) {
    return `${window.location.origin}${path}`;
  }

  function setMessage(text, type) {
    if (!msgBox) return;
    msgBox.textContent = text;
    msgBox.className = `auth-msg show ${type === "error" ? "error" : "success"}`;
  }

  function clearMessage() {
    if (!msgBox) return;
    msgBox.textContent = "";
    msgBox.className = "auth-msg";
  }

  function updateAccountState(usuario) {
    if (!openBtn) return;

    if (!usuario) {
      openBtn.title = "Entrar";
      openBtn.setAttribute("aria-label", "Entrar");
      return;
    }

    const nome = usuario.nome || usuario.email || "Minha conta";
    openBtn.title = nome;
    openBtn.setAttribute("aria-label", nome);
  }

  function show(tab) {
    const exibirLogin = tab === "login";

    formLogin.style.display = exibirLogin ? "grid" : "none";
    formCadastro.style.display = exibirLogin ? "none" : "grid";

    tabs.forEach((button) => {
      button.classList.toggle("active", button.dataset.tab === tab);
    });
  }

  function openModal(tab = "login") {
    clearMessage();
    show(tab);
    overlay.classList.add("active");
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    clearMessage();
    overlay.classList.remove("active");
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function salvarSessao(data) {
    try {
      if (data?.token) {
        localStorage.setItem("authToken", data.token);
      }

      if (data?.usuario) {
        localStorage.setItem("authUser", JSON.stringify(data.usuario));
        updateAccountState(data.usuario);
      }
    } catch (erro) {
      console.warn("Nao foi possivel salvar a sessao localmente.", erro);
    }
  }

  function carregarSessaoSalva() {
    try {
      const usuarioSalvo = localStorage.getItem("authUser");
      if (!usuarioSalvo) return;

      updateAccountState(JSON.parse(usuarioSalvo));
    } catch (erro) {
      console.warn("Nao foi possivel ler a sessao salva.", erro);
    }
  }

  openBtn.addEventListener("click", (event) => {
    event.preventDefault();

    try {
      if (localStorage.getItem("authUser")) {
        window.dispatchEvent(new CustomEvent("perfil:abrir"));
        return;
      }
    } catch (erro) {
      console.warn("Nao foi possivel verificar a sessao salva.", erro);
    }

    openModal("login");
  });

  window.addEventListener("auth:open", (event) => {
    openModal(event.detail?.tab || "login");
  });

  window.addEventListener("auth:logout", () => {
    updateAccountState(null);
  });

  overlay.addEventListener("click", closeModal);
  closeBtn?.addEventListener("click", closeModal);
  card?.addEventListener("click", (event) => event.stopPropagation());

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });

  tabs.forEach((button) => {
    button.addEventListener("click", () => {
      clearMessage();
      show(button.dataset.tab);
    });
  });

  document.querySelectorAll(".auth-link").forEach((button) => {
    button.addEventListener("click", () => {
      clearMessage();
      show(button.dataset.go);
    });
  });

  formLogin.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const email = loginEmail?.value.trim() || "";
    const senha = loginSenha?.value.trim() || "";

    if (!email || !senha) {
      setMessage("Preencha email e senha.", "error");
      return;
    }

    try {
      const resp = await fetch(apiUrl("/auth/login"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, senha })
      });

      const data = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        setMessage(data.mensagem || "Erro ao efetuar login.", "error");
        return;
      }

      salvarSessao(data);
      window.dispatchEvent(
        new CustomEvent("auth:login", {
          detail: data?.usuario || null
        })
      );
      setMessage(data.mensagem || "Login realizado com sucesso!", "success");
      formLogin.reset();

      setTimeout(() => {
        closeModal();
      }, 900);
    } catch (erro) {
      console.error("Erro ao efetuar login:", erro);
      setMessage("Falha de conexao com o servidor.", "error");
    }
  });

  formCadastro.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const nome = cadastroNome?.value.trim() || "";
    const email = cadastroEmail?.value.trim() || "";
    const senha = cadastroSenha?.value.trim() || "";

    if (!nome || !email || !senha) {
      setMessage("Preencha nome, email e senha.", "error");
      return;
    }

    if (senha.length < 6) {
      setMessage("A senha precisa ter pelo menos 6 caracteres.", "error");
      return;
    }

    try {
      const resp = await fetch(apiUrl("/auth/register"), {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ nome, email, senha })
      });

      const data = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        setMessage(data.mensagem || "Erro ao cadastrar usuario.", "error");
        return;
      }

      setMessage(data.mensagem || "Usuario cadastrado com sucesso.", "success");
      formCadastro.reset();

      if (loginEmail) {
        loginEmail.value = email;
      }

      if (loginSenha) {
        loginSenha.value = "";
      }

      setTimeout(() => {
        clearMessage();
        show("login");
      }, 900);
    } catch (erro) {
      console.error("Erro ao cadastrar usuario:", erro);
      setMessage("Falha de conexao com o servidor.", "error");
    }
  });

  carregarSessaoSalva();
});
