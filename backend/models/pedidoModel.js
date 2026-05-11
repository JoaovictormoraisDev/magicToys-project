const supabase = require("../config/db");
const Carrinho = require("./carrinhoModel");

function calcularTotal(itens) {
  return itens.reduce(
    (total, item) => total + Number(item.produto?.preco || 0) * Number(item.quantidade || 0),
    0
  );
}

const Pedido = {
  async criar(usuarioId, dadosEntrega) {
    const itens = await Carrinho.getByUserId(usuarioId);

    if (!itens.length) {
      throw new Error("Carrinho vazio");
    }

    const total = calcularTotal(itens);

    const { data: pedido, error: erroPedido } = await supabase
      .from("pedidos")
      .insert({
        usuario_id: Number(usuarioId),
        nome_cliente: dadosEntrega.nome,
        telefone: dadosEntrega.telefone,
        endereco: dadosEntrega.endereco,
        observacao: dadosEntrega.observacao || null,
        total
      })
      .select("id, data_criacao, total")
      .single();

    if (erroPedido) throw erroPedido;

    const { error: erroItens } = await supabase.from("pedido_itens").insert(
      itens.map((item) => ({
        pedido_id: pedido.id,
        produto_id: item.produtoId,
        nome_produto: item.produto?.nome || "Produto",
        preco_unitario: Number(item.produto?.preco || 0),
        quantidade: Number(item.quantidade || 1)
      }))
    );

    if (erroItens) throw erroItens;

    await Carrinho.clear(usuarioId);

    return {
      id: pedido.id,
      total: Number(pedido.total),
      dataCriacao: pedido.data_criacao,
      itens
    };
  },

  async listarPorUsuario(usuarioId) {
    const { data, error } = await supabase
      .from("pedidos")
      .select("id, total, status, data_criacao, pedido_itens(nome_produto, preco_unitario, quantidade)")
      .eq("usuario_id", Number(usuarioId))
      .order("data_criacao", { ascending: false });

    if (error) throw error;

    return (data || []).map((pedido) => ({
      id: pedido.id,
      total: Number(pedido.total),
      status: pedido.status,
      dataCriacao: pedido.data_criacao,
      itens: pedido.pedido_itens || []
    }));
  }
};

module.exports = Pedido;
