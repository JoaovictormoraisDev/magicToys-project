const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const supabase = require("../config/db");

const JWT_SECRET = process.env.JWT_SECRET || "segredoJWT";

function nomePadrao(email) {
  const prefixo = String(email || "").split("@")[0].trim();
  return prefixo || "usuario";
}

exports.register = async (req, res) => {
  try {
    const { nome, email, senha, confirmarSenha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: "Email e senha sao obrigatorios"
      });
    }

    if (confirmarSenha !== undefined && senha !== confirmarSenha) {
      return res.status(400).json({
        mensagem: "As senhas nao conferem"
      });
    }

    if (String(senha).length < 6) {
      return res.status(400).json({
        mensagem: "Senha deve ter pelo menos 6 caracteres"
      });
    }

    const { data: usuarioExistente, error: erroBusca } = await supabase
      .from("usuarios")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (erroBusca) throw erroBusca;

    if (usuarioExistente) {
      return res.status(409).json({
        mensagem: "Este email ja esta cadastrado"
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const nomeFinal = nome && String(nome).trim() ? String(nome).trim() : nomePadrao(email);

    const { data: usuarioCriado, error: erroInsert } = await supabase
      .from("usuarios")
      .insert({ nome: nomeFinal, email, senha: senhaHash })
      .select("id")
      .single();

    if (erroInsert) throw erroInsert;

    return res.status(201).json({
      mensagem: "Usuario cadastrado com sucesso",
      usuario: {
        id: usuarioCriado.id,
        nome: nomeFinal,
        email
      }
    });
  } catch (erro) {
    console.error("Erro no register:", erro.message);
    return res.status(500).json({
      mensagem: "Erro ao cadastrar usuario"
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: "Email e senha sao obrigatorios"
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
        mensagem: "Email ou senha invalidos"
      });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({
        mensagem: "Email ou senha invalidos"
      });
    }

    if (req.session) {
      req.session.userId = usuario.id;
      req.session.nomeUsuario = usuario.nome;
      req.session.email = usuario.email;
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email
      },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.json({
      mensagem: "Login realizado com sucesso",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email
      }
    });
  } catch (erro) {
    console.error("Erro no login:", erro.message);
    return res.status(500).json({
      mensagem: "Erro ao realizar login"
    });
  }
};
