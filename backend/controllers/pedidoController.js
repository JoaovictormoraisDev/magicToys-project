const Pedido = require("../models/pedidoModel");

function usuarioNaoAutenticado(res) {
  return res.status(401).json({ mensagem: "Usuario nao autenticado" });
}

function obterUsuarioId(req) {
  return Number(req.session?.userId || 0);
}

function validarEntrega(body) {
  if (!body || typeof body !== "object") return "Dados de entrega invalidos";
  if (!body.nome || String(body.nome).trim().length < 3) return "Informe o nome completo";
  if (!body.telefone || String(body.telefone).trim().length < 8) return "Informe um telefone valido";
  if (!body.endereco || String(body.endereco).trim().length < 8) return "Informe o endereco";
  return null;
}

exports.create = async (req, res) => {
  const usuarioId = obterUsuarioId(req);
  if (!usuarioId) return usuarioNaoAutenticado(res);

  const erroValidacao = validarEntrega(req.body);
  if (erroValidacao) {
    return res.status(400).json({ mensagem: erroValidacao });
  }

  try {
    const pedido = await Pedido.criar(usuarioId, {
      nome: String(req.body.nome).trim(),
      telefone: String(req.body.telefone).trim(),
      endereco: String(req.body.endereco).trim(),
      observacao: String(req.body.observacao || "").trim()
    });

    return res.status(201).json({
      mensagem: "Pedido realizado com sucesso",
      pedido
    });
  } catch (erro) {
    console.error("Erro ao criar pedido:", erro.message);

    if (erro.message === "Carrinho vazio") {
      return res.status(400).json({ mensagem: "Seu carrinho esta vazio" });
    }

    return res.status(500).json({ mensagem: "Erro ao finalizar pedido" });
  }
};

exports.getMeusPedidos = async (req, res) => {
  const usuarioId = obterUsuarioId(req);
  if (!usuarioId) return usuarioNaoAutenticado(res);

  try {
    const pedidos = await Pedido.listarPorUsuario(usuarioId);
    return res.json(pedidos);
  } catch (erro) {
    console.error("Erro ao listar pedidos:", erro.message);
    return res.status(500).json({ mensagem: "Erro ao carregar pedidos" });
  }
};
