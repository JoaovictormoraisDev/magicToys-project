const supabase = require("./db");

const IMAGEM_PADRAO = "assets/images/toy1.png";
const IMAGEM_BONECA_FADA = "assets/images/boneca-fada.jpg";
const IMAGEM_CARRINHO_TURBO = "assets/images/carrinho-turbo.jpg";
const IMAGEM_QUEBRA_CABECA = "assets/images/quebra-cabeca-kids.jpg";
const CATEGORIA_PADRAO = "maisVendidos";
const WIKIMEDIA_FILE_BASE = "https://commons.wikimedia.org/wiki/Special:Redirect/file/";

function imagemWikimedia(nomeArquivo) {
  return `${WIKIMEDIA_FILE_BASE}${encodeURIComponent(nomeArquivo)}`;
}

const produtosSemente = [
  {
    nome: "Boneca Fada",
    descricao: "Boneca encantada com acessorios magicos.",
    preco: 49.9,
    precoAntigo: 99.9,
    imagem: IMAGEM_BONECA_FADA,
    categoria: "maisVendidos",
    estoque: 20
  },
  {
    nome: "Carrinho Turbo",
    descricao: "Carrinho resistente para corridas cheias de aventura.",
    preco: 59.9,
    precoAntigo: 89.9,
    imagem: IMAGEM_CARRINHO_TURBO,
    categoria: "maisVendidos",
    estoque: 15
  },
  {
    nome: "Quebra-Cabeca Kids",
    descricao: "Jogo educativo com pecas grandes e coloridas.",
    preco: 39.9,
    precoAntigo: 69.9,
    imagem: IMAGEM_QUEBRA_CABECA,
    categoria: "maisVendidos",
    estoque: 25
  },
  {
    nome: "Kit Pintura",
    descricao: "Estojo criativo com 24 cores vibrantes.",
    preco: 29.9,
    precoAntigo: 44.9,
    imagem: imagemWikimedia("Hastie giving crayons to children - op takht.jpg"),
    categoria: "maisVendidos",
    estoque: 30
  },
  {
    nome: "Casa da Princesa",
    descricao: "Mini castelo com moveis e personagens.",
    preco: 119.9,
    precoAntigo: 159.9,
    imagem: imagemWikimedia("Back view of princess castle (5142512096).jpg"),
    categoria: "meninas",
    estoque: 10
  },
  {
    nome: "Kit Beleza Kids",
    descricao: "Maleta divertida com acessorios infantis.",
    preco: 54.9,
    precoAntigo: 74.9,
    imagem: imagemWikimedia("Makeup Kit 5-5-09 IMG 3543.jpg"),
    categoria: "meninas",
    estoque: 18
  },
  {
    nome: "Unicornio de Pelucia",
    descricao: "Pelucia macia para brincar e decorar.",
    preco: 45.5,
    precoAntigo: 65.5,
    imagem: imagemWikimedia("SAKIKO was bought a unicorn toy. (50028524768).jpg"),
    categoria: "meninas",
    estoque: 22
  },
  {
    nome: "Cozinha Magica",
    descricao: "Cozinha de brinquedo com utensilios coloridos.",
    preco: 139.9,
    precoAntigo: 179.9,
    imagem: imagemWikimedia("Toy kitchen set.jpg"),
    categoria: "meninas",
    estoque: 8
  },
  {
    nome: "Pista Radical",
    descricao: "Pista de corrida com loops e lancador.",
    preco: 129.9,
    precoAntigo: 169.9,
    imagem: imagemWikimedia("Slot car race track -- Kalamazoo Valley Museum 031 (6780374110).jpg"),
    categoria: "meninos",
    estoque: 12
  },
  {
    nome: "Robo Explorer",
    descricao: "Robo com luzes e sons para missões espaciais.",
    preco: 84.9,
    precoAntigo: 114.9,
    imagem: imagemWikimedia("Toy Robot, large.jpg"),
    categoria: "meninos",
    estoque: 14
  },
  {
    nome: "Dinossauro Attack",
    descricao: "Figura articulada com efeitos sonoros.",
    preco: 67.9,
    precoAntigo: 92.9,
    imagem: imagemWikimedia("Excavated toy dinosaur, Patterson Park (16149418030).jpg"),
    categoria: "meninos",
    estoque: 17
  },
  {
    nome: "Blocos de Montar",
    descricao: "Caixa com pecas para criar cidades e naves.",
    preco: 79.9,
    precoAntigo: 109.9,
    imagem: imagemWikimedia("Toy Blocks (50995087111).jpg"),
    categoria: "meninos",
    estoque: 19
  },
  {
    nome: "Mordedor Estrela",
    descricao: "Brinquedo seguro para os primeiros meses.",
    preco: 19.9,
    precoAntigo: 29.9,
    imagem: imagemWikimedia("Baby tattle toy.jpg"),
    categoria: "bebes",
    estoque: 40
  },
  {
    nome: "Tapete Sensorial",
    descricao: "Tapete acolchoado com texturas e cores.",
    preco: 89.9,
    precoAntigo: 119.9,
    imagem: imagemWikimedia("Personalized green lion padded play mat for small child or toddler and some toy bricks and ball on hardwood floor (16368925394).jpg"),
    categoria: "bebes",
    estoque: 11
  },
  {
    nome: "Chocalho Musical",
    descricao: "Chocalho leve com som suave e divertido.",
    preco: 24.9,
    precoAntigo: 34.9,
    imagem: imagemWikimedia("Plastic baby rattle toy.jpg"),
    categoria: "bebes",
    estoque: 32
  },
  {
    nome: "Andador Baby Fun",
    descricao: "Andador colorido com atividades interativas.",
    preco: 149.9,
    precoAntigo: 189.9,
    imagem: imagemWikimedia("Baby Walker (50842018142).jpg"),
    categoria: "bebes",
    estoque: 7
  }
];

async function seedProdutos() {
  for (const produto of produtosSemente) {
    const payload = {
      nome: produto.nome,
      descricao: produto.descricao,
      preco: produto.preco,
      preco_antigo: produto.precoAntigo,
      imagem: produto.imagem,
      categoria: produto.categoria,
      estoque: produto.estoque
    };

    const { data: produtoExistente, error: erroBusca } = await supabase
      .from("produtos")
      .select("id")
      .eq("nome", produto.nome)
      .maybeSingle();

    if (erroBusca) throw erroBusca;

    if (produtoExistente) {
      const { error: erroUpdate } = await supabase
        .from("produtos")
        .update(payload)
        .eq("id", produtoExistente.id);

      if (erroUpdate) throw erroUpdate;
      continue;
    }

    const { error: erroInsert } = await supabase.from("produtos").insert(payload);

    if (erroInsert) throw erroInsert;
  }
}

async function setupDatabase() {
  try {
    await seedProdutos();
    console.log("Supabase conectado e produtos iniciais conferidos.");
  } catch (erro) {
    if (erro.code === "42P01" || /relation .* does not exist/i.test(erro.message || "")) {
      throw new Error(
        "Tabelas do Supabase nao encontradas. Rode o SQL em backend/config/supabase.sql no SQL Editor do Supabase."
      );
    }

    throw erro;
  }
}

module.exports = setupDatabase;
