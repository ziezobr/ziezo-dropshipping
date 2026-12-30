/**
 * Catálogo da ZIEZO Store — 3 departamentos definidos em 2026-12-27:
 * Setup & Tech, Casa & Organização e Beleza & Autocuidado.
 * Ver docs/NICHO-E-PRODUTOS.md para a estratégia e os fornecedores candidatos.
 *
 * ATENÇÃO: os produtos e preços abaixo são a LINHA INICIAL planejada.
 * Antes de vender de verdade, cada item precisa de fornecedor validado
 * (custo + frete + prazo confirmados e pedido-teste) e foto real do
 * fornecedor no campo `imagem` — hoje as imagens são ILUSTRATIVAS
 * (geradas, fundo branco), e a página do produto avisa isso. `avaliacao` e `vendas` ficam em 0 até existirem dados reais —
 * a loja não exibe avaliação inventada. `precoAntigo` fica em 0 até existir
 * preço anterior efetivamente praticado — desconto sem histórico real é
 * propaganda enganosa; a loja não exibe riscado nem "% OFF" sem esse dado.
 * `componentes` (kits) lista os ids dos itens vendidos separadamente, para
 * mostrar a economia real do kit com a conta.
 */
window.ZIEZO_PRODUCTS = [
  /* ---------------- Setup & Tech ---------------- */
  {
    id: "light-bar-monitor",
    slug: "light-bar-monitor-led",
    nome: "Light Bar LED para Monitor — Iluminação de Setup",
    categoria: "Setup & Tech",
    preco: 149.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    imagem: "assets/img/products/light-bar-monitor.webp",
    descricao:
      "Encaixa no topo do monitor e ilumina a mesa sem reflexo na tela. Temperatura de cor ajustável.",
  },
  {
    id: "fita-led-rgb",
    slug: "fita-led-rgb-5m",
    nome: "Kit 2 Fitas LED RGB 5m com Controle — Setup e Quarto",
    categoria: "Setup & Tech",
    preco: 99.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    imagem: "assets/img/products/fita-led-rgb.webp",
    descricao:
      "Dois rolos de 5 metros com controle remoto e fita autoadesiva. Um para a mesa, outro para prateleira ou quarto.",
  },
  {
    id: "suporte-headset",
    slug: "suporte-headset-mesa",
    nome: "Suporte de Headset RGB com Hub USB",
    categoria: "Setup & Tech",
    preco: 109.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    imagem: "assets/img/products/suporte-headset.webp",
    descricao:
      "Suporte de mesa com iluminação RGB e hub USB para periféricos. Base antiderrapante.",
  },
  {
    id: "kit-organizador-cabos",
    slug: "kit-organizador-cabos-setup",
    nome: "Kit Organizador de Cabos para Setup",
    categoria: "Setup & Tech",
    preco: 49.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    imagem: "assets/img/products/kit-organizador-cabos.webp",
    descricao:
      "Canaleta, clips adesivos e abraçadeiras reutilizáveis para organizar os cabos do PC, do monitor e dos carregadores.",
  },

  /* ---------------- Casa & Organização ---------------- */
  {
    id: "luminaria-sensor-kit3",
    slug: "kit-3-luminarias-sensor-recarregavel",
    nome: "Kit 3 Luminárias com Sensor Recarregáveis",
    categoria: "Casa & Organização",
    preco: 89.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    imagem: "assets/img/products/luminaria-sensor-kit3.webp",
    descricao:
      "Acendem ao detectar movimento e apagam sozinhas. Recarregáveis via USB, fixação magnética sem furos. Para corredor, armário, escada e banheiro.",
  },
  {
    id: "escova-limpeza-eletrica",
    slug: "escova-limpeza-eletrica-recarregavel",
    nome: "Escova de Limpeza Elétrica 5 em 1 Recarregável",
    categoria: "Casa & Organização",
    preco: 89.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    imagem: "assets/img/products/escova-limpeza-eletrica.webp",
    descricao:
      "Escova elétrica recarregável com 5 cabeças intercambiáveis, para banheiro, rejunte, fogão e pia.",
  },
  {
    id: "organizador-giratorio",
    slug: "organizador-giratorio-cozinha",
    nome: "Organizador Giratório 360° de 2 Andares para Cozinha",
    categoria: "Casa & Organização",
    preco: 69.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    imagem: "assets/img/products/organizador-giratorio.webp",
    descricao:
      "Dois andares giratórios para temperos, molhos e utensílios. Base antiderrapante e borda de contenção.",
  },
  {
    id: "organizador-gavetas-kit",
    slug: "kit-organizadores-gaveta-dobraveis",
    nome: "Kit 6 Organizadores de Gaveta Dobráveis",
    categoria: "Casa & Organização",
    preco: 79.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    imagem: "assets/img/products/organizador-gavetas-kit.webp",
    descricao:
      "Seis divisórias dobráveis para roupas e acessórios. Dobram para guardar ocupando pouco espaço.",
  },

  /* ---------------- Beleza & Autocuidado ---------------- */
  {
    id: "kit-espelho-necessaire",
    slug: "kit-espelho-led-necessaire",
    nome: "Kit Espelho LED Portátil + Nécessaire Organizadora",
    categoria: "Beleza & Autocuidado",
    preco: 119.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    imagem: "assets/img/products/kit-espelho-necessaire.webp",
    componentes: ["espelho-led-portatil", "necessaire-organizadora"],
    descricao:
      "Espelho LED recarregável com intensidade ajustável e nécessaire com compartimentos para maquiagem e skincare.",
  },
  {
    id: "espelho-led-portatil",
    slug: "espelho-led-portatil-recarregavel",
    nome: "Espelho LED Portátil Recarregável",
    categoria: "Beleza & Autocuidado",
    preco: 79.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    imagem: "assets/img/products/espelho-led-portatil.webp",
    descricao:
      "Iluminação uniforme com intensidade ajustável, bateria recarregável. Dobra e cabe na bolsa.",
  },
  {
    id: "escova-facial-eletrica",
    slug: "escova-facial-eletrica-silicone",
    nome: "Escova Facial Elétrica 6 em 1 de Silicone",
    categoria: "Beleza & Autocuidado",
    preco: 79.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    imagem: "assets/img/products/escova-facial-eletrica.webp",
    descricao:
      "Cerdas de silicone com vibração ajustável, resistente a respingos. Recarregável.",
  },
  {
    id: "necessaire-organizadora",
    slug: "necessaire-organizadora-viagem",
    nome: "Nécessaire Organizadora de Viagem",
    categoria: "Beleza & Autocuidado",
    preco: 49.9,
    precoAntigo: 0,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    imagem: "assets/img/products/necessaire-organizadora.webp",
    descricao:
      "Compartimentos para maquiagem e skincare, gancho para pendurar e tecido impermeável.",
  },
];
