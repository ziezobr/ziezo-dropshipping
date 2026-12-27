/**
 * Catálogo da ZIEZO Store — 3 departamentos definidos em 2026-12-27:
 * Setup & Tech, Casa & Organização e Beleza & Autocuidado.
 * Ver docs/NICHO-E-PRODUTOS.md para a estratégia e os fornecedores candidatos.
 *
 * ATENÇÃO: os produtos e preços abaixo são a LINHA INICIAL planejada.
 * Antes de vender de verdade, cada item precisa de fornecedor validado
 * (custo + frete + prazo confirmados e pedido-teste) e foto real no campo
 * `imagem`. `avaliacao` e `vendas` ficam em 0 até existirem dados reais —
 * a loja não exibe avaliação inventada.
 */
window.ZIEZO_PRODUCTS = [
  /* ---------------- Setup & Tech ---------------- */
  {
    id: "light-bar-monitor",
    slug: "light-bar-monitor-led",
    nome: "Light Bar LED para Monitor — Iluminação de Setup",
    categoria: "Setup & Tech",
    preco: 149.9,
    precoAntigo: 229.9,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    gradiente: ["#6366f1", "#06b6d4"],
    imagem: "",
    descricao:
      "Barra de luz que encaixa no topo do monitor e ilumina a mesa sem reflexo na tela. Temperatura de cor ajustável para jogar, trabalhar e gravar com o setup bonito na câmera.",
  },
  {
    id: "fita-led-rgb",
    slug: "fita-led-rgb-5m",
    nome: "Kit 2 Fitas LED RGB 5m com Controle — Setup e Quarto",
    categoria: "Setup & Tech",
    preco: 99.9,
    precoAntigo: 159.9,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    gradiente: ["#8b5cf6", "#ec4899"],
    imagem: "",
    descricao:
      "Dois rolos de 5 metros de LED RGB autoadesivo com controle remoto: um para a mesa/monitor e outro para prateleira ou quarto. Instalação em minutos, sem ferramentas.",
  },
  {
    id: "suporte-headset",
    slug: "suporte-headset-mesa",
    nome: "Suporte de Headset RGB com Hub USB",
    categoria: "Setup & Tech",
    preco: 109.9,
    precoAntigo: 169.9,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    gradiente: ["#334155", "#6366f1"],
    imagem: "",
    descricao:
      "Headset sempre à mão, iluminação RGB que combina com o setup e hub USB para conectar periféricos e carregar o celular. Base estável antiderrapante.",
  },
  {
    id: "kit-organizador-cabos",
    slug: "kit-organizador-cabos-setup",
    nome: "Kit Organizador de Cabos para Setup",
    categoria: "Setup & Tech",
    preco: 49.9,
    precoAntigo: 89.9,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    gradiente: ["#0ea5e9", "#22c55e"],
    imagem: "",
    descricao:
      "Canaleta, clips adesivos e abraçadeiras reutilizáveis para esconder os cabos do PC, monitor e carregadores. Setup limpo em uma tarde.",
  },

  /* ---------------- Casa & Organização ---------------- */
  {
    id: "luminaria-sensor-kit3",
    slug: "kit-3-luminarias-sensor-recarregavel",
    nome: "Kit 3 Luminárias com Sensor Recarregáveis",
    categoria: "Casa & Organização",
    preco: 89.9,
    precoAntigo: 149.9,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    gradiente: ["#f59e0b", "#ef4444"],
    imagem: "",
    descricao:
      "Acende sozinha ao detectar movimento e apaga depois de alguns segundos. Recarregável via USB, instalação magnética sem furos: corredor, armário, escada e banheiro.",
  },
  {
    id: "escova-limpeza-eletrica",
    slug: "escova-limpeza-eletrica-recarregavel",
    nome: "Escova de Limpeza Elétrica 5 em 1 Recarregável",
    categoria: "Casa & Organização",
    preco: 89.9,
    precoAntigo: 149.9,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    gradiente: ["#06b6d4", "#3b82f6"],
    imagem: "",
    descricao:
      "Limpeza pesada sem esfregar na mão: banheiro, rejunte, fogão e pia com 5 cabeças intercambiáveis e bateria recarregável. O antes/depois que vende sozinho.",
  },
  {
    id: "organizador-giratorio",
    slug: "organizador-giratorio-cozinha",
    nome: "Organizador Giratório 360° de 2 Andares para Cozinha",
    categoria: "Casa & Organização",
    preco: 69.9,
    precoAntigo: 119.9,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    gradiente: ["#ec4899", "#f59e0b"],
    imagem: "",
    descricao:
      "Dois andares giratórios para temperos, molhos e utensílios sempre à mão. Base antiderrapante, borda de contenção e material fácil de limpar.",
  },
  {
    id: "organizador-gavetas-kit",
    slug: "kit-organizadores-gaveta-dobraveis",
    nome: "Kit 6 Organizadores de Gaveta Dobráveis",
    categoria: "Casa & Organização",
    preco: 79.9,
    precoAntigo: 129.9,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    gradiente: ["#10b981", "#84cc16"],
    imagem: "",
    descricao:
      "Divisórias dobráveis para roupas, acessórios e miudezas. Gaveta arrumada em minutos e kit que se guarda ocupando quase nada de espaço.",
  },

  /* ---------------- Beleza & Autocuidado ---------------- */
  {
    id: "kit-espelho-necessaire",
    slug: "kit-espelho-led-necessaire",
    nome: "Kit Espelho LED Portátil + Nécessaire Organizadora",
    categoria: "Beleza & Autocuidado",
    preco: 119.9,
    precoAntigo: 189.9,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    gradiente: ["#db2777", "#8b5cf6"],
    imagem: "",
    descricao:
      "O kit completo de autocuidado: espelho LED recarregável com intensidade ajustável e nécessaire com compartimentos para maquiagem e skincare. Em casa ou na viagem, tudo no lugar.",
  },
  {
    id: "espelho-led-portatil",
    slug: "espelho-led-portatil-recarregavel",
    nome: "Espelho LED Portátil Recarregável",
    categoria: "Beleza & Autocuidado",
    preco: 79.9,
    precoAntigo: 129.9,
    avaliacao: 0,
    vendas: 0,
    destaque: true,
    gradiente: ["#f97316", "#facc15"],
    imagem: "",
    descricao:
      "Iluminação uniforme para maquiagem e skincare em qualquer lugar, com intensidade ajustável e bateria recarregável. Dobra e cabe na bolsa.",
  },
  {
    id: "escova-facial-eletrica",
    slug: "escova-facial-eletrica-silicone",
    nome: "Escova Facial Elétrica 6 em 1 de Silicone",
    categoria: "Beleza & Autocuidado",
    preco: 79.9,
    precoAntigo: 129.9,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    gradiente: ["#06b6d4", "#a78bfa"],
    imagem: "",
    descricao:
      "Limpeza facial suave com cerdas de silicone e vibração ajustável, à prova de respingos. Recarregável e fácil de higienizar.",
  },
  {
    id: "necessaire-organizadora",
    slug: "necessaire-organizadora-viagem",
    nome: "Nécessaire Organizadora de Viagem",
    categoria: "Beleza & Autocuidado",
    preco: 49.9,
    precoAntigo: 89.9,
    avaliacao: 0,
    vendas: 0,
    destaque: false,
    gradiente: ["#db2777", "#f59e0b"],
    imagem: "",
    descricao:
      "Compartimentos para maquiagem, skincare e acessórios, com gancho para pendurar e material impermeável. Tudo no lugar, em casa ou na viagem.",
  },
];
