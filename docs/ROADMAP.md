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
- [x] Imagens ilustrativas dos 12 produtos no ar (2026-12-29): geradas,
      fundo branco, WebP 900x900 otimizadas (9–84 KB) em
      assets/img/products/, exibidas em card/produto/carrinho com nota
      "Imagem ilustrativa" na página do produto e fallback de ícone se a
      imagem falhar. Não são foto do produto real.
- [ ] Pedido-teste e foto real do fornecedor de cada produto aprovado
      (obrigatório antes de vender: trocar as ilustrativas)
- [ ] Fechar margem e preço final de cada produto

## 2. Pagamento
- [ ] Escolher o gateway (ex.: Mercado Pago, Pagar.me, Asaas, Stripe)
- [ ] Conectar Pix e cartão no checkout (hoje é demonstração)
- [ ] Confirmar pedido automaticamente após o pagamento

## 3. Operação
- [ ] Fluxo do pedido até o fornecedor (manual no início ou automatizado)
- [ ] Frete e prazo reais por região
- [x] E-mail/WhatsApp oficiais de atendimento no site (ziezomkt@gmail.com /
      (34) 99185-2876, confirmados pelo dono em 2026-12-27)
- [ ] Newsletter só volta com serviço de e-mail conectado (formulário
      removido: não prometer envio que não acontece)
- [ ] Logo vetorial (SVG/AI/EPS/PDF) ou PNG transparente ≥2000px do dono;
      hoje só há JPG 240px do Instagram, ok para header/footer/favicon
- [ ] CNPJ/MEI e emissão de nota, conforme o volume

## 4. Publicação e domínio
- [x] Publicar para teste no GitHub Pages (2026-12-27, repo público):
      https://ziezo.com.br/ziezo-dropshipping/
- [ ] Domínio definitivo da loja (ex.: loja.ziezo.com.br)
- [ ] SEO de publicação: pré-renderizar uma página HTML por rota
      (produto/departamento) com title/meta/OG/JSON-LD próprios — rota por
      hash não indexa produto nem gera preview de link; og:image absoluta
      1200x630, canonical, robots.txt, sitemap.xml e 404 real entram aqui
- [ ] Instalar analytics e pixel de anúncios

## 5. Vendas
- [ ] Perfis da loja nas redes sociais
- [ ] Primeiros anúncios e testes de produto
- [ ] Página de rastreio do pedido para o cliente

- 2026-12-27: layout refeito em padrão profissional de marketplace (fundo claro, neutros, um acento azul, sem gradiente/emoji/glow), com componentes adaptados do 21st.dev ecommerce (Product Card Aspect Ratio, Product List 01, Ecommerce Category Page, Shop by Category Grid, Product Detail Page, Shipping Info Cards). Feedback do Henzo sobre o redesign anterior: "tá muito (IA), faça profissional".

- 2026-12-27: rodada final de polimento com auditoria de 9 especialistas
  (referências 21st.dev/marketplace, design system, copy, QA/UX, imagem/
  ícones, conversão, SEO, mobile, marca). Verdade comercial: precoAntigo
  zerado (desconto nunca praticado não é exibido), fora "compra protegida"/
  rastreio/aprovação imediata/ordenação por vendas-avaliação zero/textos de
  bastidor/newsletter sem serviço/horário inventado; contato oficial real;
  subtotal rotulado enquanto frete não é calculado. Marca: CTA de compra
  preto #0a0a0a, acento azul próprio #0b4fd6, wordmark ajustado. Mobile de
  app: inputs 16px (sem zoom iOS), alvos ≥44px, departamentos em fileira
  rolável, CTA fixo inferior em produto/carrinho/checkout com safe-area,
  resumo recolhível no checkout. Conversão: busca sem acento com sinônimos,
  filtros ao trocar + chips removíveis, toast com ações e desfazer remoção,
  sugestão de item para fechar frete grátis, economia real do kit
  espelho+nécessaire (R$ 9,90), vazios com destaques, máscaras CEP/telefone,
  erro de checkout específico com foco. SEO: title/description por rota,
  OG/Twitter estáticos (og:image na publicação), JSON-LD sem dado inventado.

- 2026-12-29: imagens ilustrativas integradas aos 12 produtos
  (assets/img/products/<id>.webp, 900x900, qualidade 80). Cards com
  loading lazy, galeria eager/fetchpriority, object-fit contain sobre
  branco, aspect-ratio 1/1 sem salto de layout, alt descritivo e
  placeholder de ícone como fallback via onerror. Nota de honestidade na
  página do produto; foto real do fornecedor segue pendente antes de
  vender de verdade.
