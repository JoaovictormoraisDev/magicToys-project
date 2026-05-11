const path = require("path");
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const bcrypt = require("bcrypt");

require("dotenv").config();

const supabase = require("./config/db");
const setupDatabase = require("./config/setupDatabase");
const produtoRoutes = require("./routes/produtoRoutes");
const authRoutes = require("./routes/authRoutes");
const carrinhoRoutes = require("./routes/carrinhoRoutes");
const pedidoRoutes = require("./routes/pedidoRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret_super",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.get("/cadastro", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/cadastro.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/pages/login.html"));
});

app.get("/dashboard", (req, res) => {
  if (!req.session.userId) {
    return res.redirect("/login");
  }

  return res.sendFile(path.join(__dirname, "../frontend/pages/dashboard.html"));
});

app.post("/api/cadastro", async (req, res) => {
  try {
    const { nome, email, senha, confirmarSenha } = req.body;

    if (!nome || !email || !senha || !confirmarSenha) {
      return res.status(400).json({
        erro: "Preencha todos os campos"
      });
    }

    if (senha !== confirmarSenha) {
      return res.status(400).json({
        erro: "As senhas nao conferem"
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        erro: "Senha deve ter pelo menos 6 caracteres"
      });
    }

    const { data: usuarioExistente, error: erroBusca } = await supabase
      .from("usuarios")
      .select("email")
      .eq("email", email)
      .maybeSingle();

    if (erroBusca) throw erroBusca;

    if (usuarioExistente) {
      return res.status(400).json({
        erro: "Este email ja esta cadastrado"
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const { error: erroInsert } = await supabase
      .from("usuarios")
      .insert({ nome, email, senha: senhaHash });

    if (erroInsert) throw erroInsert;

    return res.status(201).json({
      mensagem: "Cadastro realizado com sucesso!",
      redirect: "/login"
    });
  } catch (erro) {
    console.error("Erro ao realizar cadastro:", erro.message);
    return res.status(500).json({
      erro: `Erro ao realizar cadastro: ${erro.message}`
    });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        erro: "Email e senha obrigatorios"
      });
    }

    const { data: usuario, error } = await supabase
      .from("usuarios")
      .select("id, nome, email, senha")
      .eq("email", email)
      .maybeSingle();

    if (error) throw error;

    if (!usuario) {
      return res.status(401).json({
        erro: "Email ou senha invalidos"
      });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({
        erro: "Email ou senha invalidos"
      });
    }

    req.session.userId = usuario.id;
    req.session.nomeUsuario = usuario.nome;
    req.session.email = usuario.email;

    return res.status(200).json({
      mensagem: "Login realizado com sucesso",
      redirect: "/dashboard"
    });
  } catch (erro) {
    console.error("Erro ao fazer login:", erro.message);
    return res.status(500).json({
      erro: `Erro ao fazer login: ${erro.message}`
    });
  }
});

app.get("/api/usuario", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      erro: "Nao autenticado"
    });
  }

  try {
    const { data: usuario, error } = await supabase
      .from("usuarios")
      .select("id, nome, email, data_criacao")
      .eq("id", req.session.userId)
      .maybeSingle();

    if (error) throw error;

    if (!usuario) {
      return res.status(404).json({
        erro: "Usuario nao encontrado"
      });
    }

    return res.json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      dataCriacao: usuario.data_criacao
    });
  } catch (erro) {
    console.error("Erro ao obter usuario:", erro.message);
    return res.status(500).json({
      erro: "Erro ao obter dados"
    });
  }
});

app.post("/api/logout", (req, res) => {
  req.session.destroy((erro) => {
    if (erro) {
      return res.status(500).json({
        erro: "Erro ao fazer logout"
      });
    }

    return res.json({
      mensagem: "Logout realizado com sucesso!"
    });
  });
});

app.use("/api", produtoRoutes);
app.use("/api", carrinhoRoutes);
app.use("/api", pedidoRoutes);
app.use("/auth", authRoutes);

app.use((req, res) => {
  res.status(404).json({ mensagem: "Rota nao encontrada" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ mensagem: "Erro interno do servidor" });
});

async function iniciarServidor() {
  try {
    await setupDatabase();

    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
      console.log(`Supabase: ${process.env.SUPABASE_URL || "https://qgavazmhbtszhounkwol.supabase.co"}`);
    });
  } catch (erro) {
    console.error("Falha ao iniciar servidor:", erro.message);
    process.exit(1);
  }
}

if (process.env.VERCEL) {
  module.exports = app;
} else {
  iniciarServidor();
}
