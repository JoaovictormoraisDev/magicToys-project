const supabase = require("../config/db");

const IMAGEM_PADRAO = "assets/images/toy1.png";
const CATEGORIA_PADRAO = "maisVendidos";
const ORDEM_CATEGORIAS = ["maisVendidos", "meninas", "meninos", "bebes"];

function mapProduto(row) {
  if (!row) return null;

  return {
    id: row.id,
    nome: row.nome,
    descricao: row.descricao || "",
    preco: Number(row.preco),
    precoAntigo: Number(row.preco_antigo ?? row.preco),
    imagem: row.imagem || IMAGEM_PADRAO,
    categoria: row.categoria || CATEGORIA_PADRAO,
    estoque: Number(row.estoque ?? 0),
    dataCriacao: row.data_criacao || null,
    dataAtualizacao: row.data_atualizacao || null
  };
}

function ordenarProdutos(a, b) {
  const categoriaA = ORDEM_CATEGORIAS.indexOf(a.categoria);
  const categoriaB = ORDEM_CATEGORIAS.indexOf(b.categoria);
  const ordemA = categoriaA === -1 ? ORDEM_CATEGORIAS.length : categoriaA;
  const ordemB = categoriaB === -1 ? ORDEM_CATEGORIAS.length : categoriaB;

  return ordemA - ordemB || a.id - b.id;
}

function payloadProduto(dados) {
  return {
    nome: dados.nome,
    descricao: dados.descricao,
    preco: Number(dados.preco),
    preco_antigo: Number(dados.precoAntigo ?? dados.preco),
    imagem: dados.imagem || IMAGEM_PADRAO,
    categoria: dados.categoria || CATEGORIA_PADRAO,
    estoque: Number(dados.estoque ?? 0)
  };
}

const Produto = {
  async getAll() {
    const { data, error } = await supabase.from("produtos").select("*").order("id");

    if (error) throw error;

    return (data || []).map(mapProduto).sort(ordenarProdutos);
  },

  async getById(id) {
    const { data, error } = await supabase
      .from("produtos")
      .select("*")
      .eq("id", Number(id))
      .maybeSingle();

    if (error) throw error;

    return mapProduto(data);
  },

  async create(dados) {
    const { data, error } = await supabase
      .from("produtos")
      .insert(payloadProduto(dados))
      .select("id")
      .single();

    if (error) throw error;

    return data.id;
  },

  async update(id, dados) {
    const { data, error } = await supabase
      .from("produtos")
      .update(payloadProduto(dados))
      .eq("id", Number(id))
      .select("id");

    if (error) throw error;

    return data?.length || 0;
  },

  async delete(id) {
    const { data, error } = await supabase
      .from("produtos")
      .delete()
      .eq("id", Number(id))
      .select("id");

    if (error) throw error;

    return data?.length || 0;
  }
};

module.exports = Produto;
