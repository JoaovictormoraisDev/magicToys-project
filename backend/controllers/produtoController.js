const Produto = require("../models/produtoModel");

const CATEGORIAS_VALIDAS = ["maisVendidos", "meninas", "meninos", "bebes"];

function validarId(id) {
  const numero = Number(id);
  return Number.isInteger(numero) && numero > 0;
}

function validarProduto(body) {
  if (!body || typeof body !== "object") return "Body invalido";
  if (!body.nome || typeof body.nome !== "string") return "Campo nome obrigatorio";
  if (!body.descricao || typeof body.descricao !== "string") return "Campo descricao obrigatorio";

  const preco = Number(body.preco);
  if (!Number.isFinite(preco) || preco <= 0) return "Campo preco invalido";

  if (body.precoAntigo !== undefined) {
    const precoAntigo = Number(body.precoAntigo);
    if (!Number.isFinite(precoAntigo) || precoAntigo <= 0) {
      return "Campo precoAntigo invalido";
    }
  }

  if (body.estoque !== undefined) {
    const estoque = Number(body.estoque);
    if (!Number.isInteger(estoque) || estoque < 0) {
      return "Campo estoque invalido";
    }
  }

  if (
    body.categoria !== undefined &&
    !CATEGORIAS_VALIDAS.includes(String(body.categoria))
  ) {
    return "Campo categoria invalido";
  }

  return null;
}

exports.getAll = async (req, res) => {
  try {
    const produtos = await Produto.getAll();
    return res.json(produtos);
  } catch (erro) {
    console.error("Erro ao listar produtos:", erro.message);
    return res.status(500).json({ mensagem: "Erro interno do servidor" });
  }
};

exports.getById = async (req, res) => {
  if (!validarId(req.params.id)) {
    return res.status(400).json({ mensagem: "ID invalido" });
  }

  try {
    const produto = await Produto.getById(req.params.id);
    if (!produto) {
      return res.status(404).json({ mensagem: "Produto nao encontrado" });
    }

    return res.json(produto);
  } catch (erro) {
    console.error("Erro ao buscar produto:", erro.message);
    return res.status(500).json({ mensagem: "Erro interno do servidor" });
  }
};

exports.create = async (req, res) => {
  const erroValidacao = validarProduto(req.body);
  if (erroValidacao) {
    return res.status(400).json({ mensagem: erroValidacao });
  }

  try {
    const id = await Produto.create(req.body);

    return res.status(201).json({
      mensagem: "Produto criado com sucesso",
      id
    });
  } catch (erro) {
    console.error("Erro ao criar produto:", erro.message);
    return res.status(500).json({ mensagem: "Erro interno do servidor" });
  }
};

exports.update = async (req, res) => {
  if (!validarId(req.params.id)) {
    return res.status(400).json({ mensagem: "ID invalido" });
  }

  const erroValidacao = validarProduto(req.body);
  if (erroValidacao) {
    return res.status(400).json({ mensagem: erroValidacao });
  }

  try {
    const afetados = await Produto.update(req.params.id, req.body);
    if (!afetados) {
      return res.status(404).json({ mensagem: "Produto nao encontrado" });
    }

    return res.json({ mensagem: "Produto atualizado com sucesso" });
  } catch (erro) {
    console.error("Erro ao atualizar produto:", erro.message);
    return res.status(500).json({ mensagem: "Erro interno do servidor" });
  }
};

exports.delete = async (req, res) => {
  if (!validarId(req.params.id)) {
    return res.status(400).json({ mensagem: "ID invalido" });
  }

  try {
    const afetados = await Produto.delete(req.params.id);
    if (!afetados) {
      return res.status(404).json({ mensagem: "Produto nao encontrado" });
    }

    return res.json({ mensagem: "Produto deletado com sucesso" });
  } catch (erro) {
    console.error("Erro ao deletar produto:", erro.message);
    return res.status(500).json({ mensagem: "Erro interno do servidor" });
  }
};
