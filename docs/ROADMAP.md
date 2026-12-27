# Roadmap — ZIEZO Store

Estrutura inicial pronta. Para virar loja de verdade, nesta ordem:

- [x] Redesign profissional do layout (2026-12-27): logo ZIEZO no
      header/footer/favicon, busca em destaque, barra de departamentos,
      hero com bento dos 3 departamentos, cards padrão marketplace
      (preço, desconto dos dados, parcelamento 3x calculado), buybox na
      página do produto, barra de progresso de frete grátis no carrinho
      e checkout em etapas. Fotos reais seguem pendentes do pedido-teste.

## 1. Nicho e produtos reais
- [x] Nichos definidos (2026-12-27): Setup & Tech, Casa & Organização e
      Beleza & Autocuidado — ver docs/NICHO-E-PRODUTOS.md
- [x] Linha inicial de 12 produtos no catálogo (preços-alvo)
- [x] Levantamento público de custos/concorrência dos 12 produtos
      (docs/VALIDACAO-FORNECEDORES.md) e ajustes de versão/preço/kit
- [ ] Cotar custo real nas plataformas (depende de CNPJ/MEI) ou lote-teste no atacado
- [ ] Pedido-teste e foto real de cada produto aprovado
- [ ] Fechar margem e preço final de cada produto

## 2. Pagamento
- [ ] Escolher o gateway (ex.: Mercado Pago, Pagar.me, Asaas, Stripe)
- [ ] Conectar Pix e cartão no checkout (hoje é demonstração)
- [ ] Confirmar pedido automaticamente após o pagamento

## 3. Operação
- [ ] Fluxo do pedido até o fornecedor (manual no início ou automatizado)
- [ ] Frete e prazo reais por região
- [ ] E-mail/WhatsApp oficiais de atendimento
- [ ] CNPJ/MEI e emissão de nota, conforme o volume

## 4. Publicação e domínio
- [ ] Publicar (GitHub Pages ou Cloudflare Pages)
- [ ] Apontar o domínio (ex.: loja.ziezo.com.br)
- [ ] Instalar analytics e pixel de anúncios

## 5. Vendas
- [ ] Perfis da loja nas redes sociais
- [ ] Primeiros anúncios e testes de produto
- [ ] Página de rastreio do pedido para o cliente

- 2026-12-27: layout refeito em padrão profissional de marketplace (fundo claro, neutros, um acento azul, sem gradiente/emoji/glow), com componentes adaptados do 21st.dev ecommerce (Product Card Aspect Ratio, Product List 01, Ecommerce Category Page, Shop by Category Grid, Product Detail Page, Shipping Info Cards). Feedback do Henzo sobre o redesign anterior: "tá muito (IA), faça profissional".
