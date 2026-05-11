const Carrinho = require("../models/carrinhoModel");
const Produto = require("../models/produtoModel");

function usuarioNaoAutenticado(res) {
  return res.status(401).json({ mensagem: "Usuario nao autenticado" });
}

function obterUsuarioId(req) {
  return Number(req.session?.userId || 0);
}

function validarProdutoId(produtoId) {
  const numero = Number(produtoId);
  return Number.isInteger(numero) && numero > 0;
}

exports.getItens = async (req, res) => {
  const usuarioId = obterUsuarioId(req);
  if (!usuarioId) return usuarioNaoAutenticado(res);

  try {
    const itens = await Carrinho.getByUserId(usuarioId);
    return res.json(itens);
  } catch (erro) {
    console.error("Erro ao carregar carrinho:", erro.message);
    return res.status(500).json({ mensagem: "Erro ao carregar carrinho" });
  }
};

exports.addItem = async (req, res) => {
  const usuarioId = obterUsuarioId(req);
  if (!usuarioId) return usuarioNaoAutenticado(res);

  const produtoId = Number(req.body?.produtoId);
  const quantidade = Number(req.body?.quantidade ?? 1);

  if (!validarProdutoId(produtoId)) {
    return res.status(400).json({ mensagem: "Produto invalido" });
  }

  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    return res.status(400).json({ mensagem: "Quantidade invalida" });
  }

  try {
    const produto = await Produto.getById(produtoId);
    if (!produto) {
      return res.status(404).json({ mensagem: "Produto nao encontrado" });
    }

    await Carrinho.addItem(usuarioId, produtoId, quantidade);
    const itens = await Carrinho.getByUserId(usuarioId);

    return res.status(201).json({
      mensagem: "Item adicionado ao carrinho",
      itens
    });
  } catch (erro) {
    console.error("Erro ao adicionar item no carrinho:", erro.message);
    return res.status(500).json({ mensagem: "Erro ao salvar carrinho" });
  }
};

exports.removeItem = async (req, res) => {
  const usuarioId = obterUsuarioId(req);
  if (!usuarioId) return usuarioNaoAutenticado(res);

  const produtoId = Number(req.params.produtoId);
  if (!validarProdutoId(produtoId)) {
    return res.status(400).json({ mensagem: "Produto invalido" });
  }

  try {
    const afetados = await Carrinho.removeItem(usuarioId, produtoId);
    if (!afetados) {
      return res.status(404).json({ mensagem: "Item nao encontrado no carrinho" });
    }

    const itens = await Carrinho.getByUserId(usuarioId);
    return res.json({
      mensagem: "Item removido do carrinho",
      itens
    });
  } catch (erro) {
    console.error("Erro ao remover item do carrinho:", erro.message);
    return res.status(500).json({ mensagem: "Erro ao remover item do carrinho" });
  }
};

exports.updateQuantidade = async (req, res) => {
  const usuarioId = obterUsuarioId(req);
  if (!usuarioId) return usuarioNaoAutenticado(res);

  const produtoId = Number(req.params.produtoId);
  const quantidade = Number(req.body?.quantidade);

  if (!validarProdutoId(produtoId)) {
    return res.status(400).json({ mensagem: "Produto invalido" });
  }

  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    return res.status(400).json({ mensagem: "Quantidade invalida" });
  }

  try {
    const afetados = await Carrinho.updateQuantidade(usuarioId, produtoId, quantidade);
    if (!afetados) {
      return res.status(404).json({ mensagem: "Item nao encontrado no carrinho" });
    }

    const itens = await Carrinho.getByUserId(usuarioId);
    return res.json({
      mensagem: "Quantidade atualizada",
      itens
    });
  } catch (erro) {
    console.error("Erro ao atualizar quantidade:", erro.message);
    return res.status(500).json({ mensagem: "Erro ao atualizar carrinho" });
  }
};

exports.clear = async (req, res) => {
  const usuarioId = obterUsuarioId(req);
  if (!usuarioId) return usuarioNaoAutenticado(res);

  try {
    await Carrinho.clear(usuarioId);
    return res.json({
      mensagem: "Carrinho limpo",
      itens: []
    });
  } catch (erro) {
    console.error("Erro ao limpar carrinho:", erro.message);
    return res.status(500).json({ mensagem: "Erro ao limpar carrinho" });
  }
};
