/**
 * Catálogo da ZIEZO Store.
 *
 * Para trocar os produtos de exemplo pelos reais, edite apenas este arquivo:
 * - id: identificador único (sem espaços)
 * - slug: usado na URL do produto (#/produto/slug)
 * - nome, categoria, preco e precoAntigo (em reais; precoAntigo pode ser null)
 * - descricao: texto da página do produto
 * - destaque: true aparece na home
 * - gradiente: cores do visual provisório do produto [cor1, cor2]
 * - imagem: URL da foto real do produto (quando houver, ela substitui o visual)
 */
window.ZIEZO_PRODUCTS = [
  {
    id: "luminaria-led",
    slug: "luminaria-led-recarregavel",
    nome: "Luminária LED Recarregável com Sensor",
    categoria: "Casa",
    preco: 79.9,
    precoAntigo: 129.9,
    avaliacao: 4.8,
    vendas: 1240,
    destaque: true,
    gradiente: ["#f59e0b", "#ef4444"],
    imagem: "",
    descricao:
      "Iluminação automática com sensor de movimento, bateria recarregável via USB e instalação sem furos. Ideal para corredores, armários e escadas.",
  },
  {
    id: "fone-bluetooth",
    slug: "fone-bluetooth-pro",
    nome: "Fone Bluetooth Pro com Cancelamento de Ruído",
    categoria: "Tech",
    preco: 149.9,
    precoAntigo: 249.9,
    avaliacao: 4.9,
    vendas: 2310,
    destaque: true,
    gradiente: ["#6366f1", "#06b6d4"],
    imagem: "",
    descricao:
      "Som imersivo, cancelamento ativo de ruído, até 30 horas de bateria com o estojo e resistência a respingos para o dia a dia.",
  },
  {
    id: "garrafa-termica",
    slug: "garrafa-termica-1l",
    nome: "Garrafa Térmica Inox 1L — Gelada por 24h",
    categoria: "Fitness",
    preco: 89.9,
    precoAntigo: 139.9,
    avaliacao: 4.7,
    vendas: 980,
    destaque: true,
    gradiente: ["#10b981", "#0ea5e9"],
    imagem: "",
    descricao:
      "Parede dupla a vácuo em aço inox: mantém a bebida gelada por até 24 horas ou quente por até 12. Tampa antivazamento e alça de transporte.",
  },
  {
    id: "organizador-cozinha",
    slug: "organizador-de-cozinha-giratorio",
    nome: "Organizador de Cozinha Giratório 360°",
    categoria: "Casa",
    preco: 59.9,
    precoAntigo: 99.9,
    avaliacao: 4.6,
    vendas: 760,
    destaque: false,
    gradiente: ["#ec4899", "#f59e0b"],
    imagem: "",
    descricao:
      "Bandeja giratória que deixa temperos e utensílios sempre à mão. Base antiderrapante e material fácil de limpar.",
  },
  {
    id: "massageador",
    slug: "massageador-eletrico-portatil",
    nome: "Massageador Elétrico Portátil Recarregável",
    categoria: "Beleza e Saúde",
    preco: 119.9,
    precoAntigo: 199.9,
    avaliacao: 4.8,
    vendas: 1540,
    destaque: true,
    gradiente: ["#8b5cf6", "#ec4899"],
    imagem: "",
    descricao:
      "Alívio muscular em casa com 6 velocidades, 4 cabeças intercambiáveis e bateria de longa duração. Silencioso e leve para levar na bolsa.",
  },
  {
    id: "suporte-celular",
    slug: "suporte-celular-carro-magnetico",
    nome: "Suporte Magnético de Celular para Carro",
    categoria: "Tech",
    preco: 49.9,
    precoAntigo: 89.9,
    avaliacao: 4.5,
    vendas: 640,
    destaque: false,
    gradiente: ["#334155", "#6366f1"],
    imagem: "",
    descricao:
      "Fixação magnética firme, giro de 360° e compatibilidade com os principais modelos de celular. Instalação em segundos, sem ferramentas.",
  },
  {
    id: "kit-skincare",
    slug: "kit-skincare-vitamina-c",
    nome: "Kit Skincare Vitamina C — Limpeza e Hidratação",
    categoria: "Beleza e Saúde",
    preco: 99.9,
    precoAntigo: 169.9,
    avaliacao: 4.7,
    vendas: 1120,
    destaque: false,
    gradiente: ["#f97316", "#facc15"],
    imagem: "",
    descricao:
      "Rotina completa em 3 passos: sabonete facial, sérum de vitamina C e hidratante. Para todos os tipos de pele, com uso diário.",
  },
  {
    id: "faixas-treino",
    slug: "kit-faixas-elasticas-treino",
    nome: "Kit Faixas Elásticas de Treino — 5 Níveis",
    categoria: "Fitness",
    preco: 69.9,
    precoAntigo: 119.9,
    avaliacao: 4.6,
    vendas: 890,
    destaque: false,
    gradiente: ["#22c55e", "#84cc16"],
    imagem: "",
    descricao:
      "Cinco níveis de resistência para treinar em casa ou em qualquer lugar. Acompanha bolsa de transporte e guia de exercícios.",
  },
];
