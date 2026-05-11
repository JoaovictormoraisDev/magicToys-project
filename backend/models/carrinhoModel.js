const supabase = require("../config/db");

const IMAGEM_PADRAO = "assets/images/toy1.png";
const CATEGORIA_PADRAO = "maisVendidos";

function mapItem(row) {
  const produto = row.produtos || {};

  return {
    produtoId: row.produto_id,
    quantidade: Number(row.quantidade),
    produto: {
      id: row.produto_id,
      nome: produto.nome,
      descricao: produto.descricao || "",
      preco: Number(produto.preco),
      precoAntigo: Number(produto.preco_antigo ?? produto.preco),
      imagem: produto.imagem || IMAGEM_PADRAO,
      categoria: produto.categoria || CATEGORIA_PADRAO
    }
  };
}

const Carrinho = {
  async getByUserId(usuarioId) {
    const { data, error } = await supabase
      .from("carrinho")
      .select(
        "produto_id, quantidade, data_criacao, produtos(nome, descricao, preco, preco_antigo, imagem, categoria)"
      )
      .eq("usuario_id", Number(usuarioId))
      .order("data_criacao", { ascending: false });

    if (error) throw error;

    return (data || []).map(mapItem);
  },

  async addItem(usuarioId, produtoId, quantidade = 1) {
    const incremento = Math.max(1, Number(quantidade) || 1);

    const { data: itemAtual, error: erroBusca } = await supabase
      .from("carrinho")
      .select("id, quantidade")
      .eq("usuario_id", Number(usuarioId))
      .eq("produto_id", Number(produtoId))
      .maybeSingle();

    if (erroBusca) throw erroBusca;

    if (itemAtual) {
      const { error } = await supabase
        .from("carrinho")
        .update({ quantidade: Number(itemAtual.quantidade) + incremento })
        .eq("id", itemAtual.id);

      if (error) throw error;
      return;
    }

    const { error } = await supabase.from("carrinho").insert({
      usuario_id: Number(usuarioId),
      produto_id: Number(produtoId),
      quantidade: incremento
    });

    if (error) throw error;
  },

  async removeItem(usuarioId, produtoId) {
    const { data, error } = await supabase
      .from("carrinho")
      .delete()
      .eq("usuario_id", Number(usuarioId))
      .eq("produto_id", Number(produtoId))
      .select("id");

    if (error) throw error;

    return data?.length || 0;
  },

  async updateQuantidade(usuarioId, produtoId, quantidade) {
    const novaQuantidade = Number(quantidade);

    if (!Number.isInteger(novaQuantidade) || novaQuantidade <= 0) {
      throw new Error("Quantidade invalida");
    }

    const { data, error } = await supabase
      .from("carrinho")
      .update({ quantidade: novaQuantidade })
      .eq("usuario_id", Number(usuarioId))
      .eq("produto_id", Number(produtoId))
      .select("id");

    if (error) throw error;

    return data?.length || 0;
  },

  async clear(usuarioId) {
    const { error } = await supabase
      .from("carrinho")
      .delete()
      .eq("usuario_id", Number(usuarioId));

    if (error) throw error;
  }
};

module.exports = Carrinho;
