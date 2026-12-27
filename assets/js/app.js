/**
 * ZIEZO Store — aplicação da loja (sem dependências).
 * Rotas por hash: #/  #/catalogo  #/produto/:slug  #/carrinho  #/checkout
 *                 #/sobre  #/contato  #/trocas
 * Carrinho persistido em localStorage (ziezo_cart_v1).
 * Layout inspirado nos padrões de grandes marketplaces (busca em destaque,
 * barra de departamentos, cards densos com preço/parcelamento) com a
 * identidade preto/branco da ZIEZO.
 */
(function () {
  "use strict";

  var PRODUCTS = window.ZIEZO_PRODUCTS || [];
  var CART_KEY = "ziezo_cart_v1";
  var FREE_SHIPPING = 199;
  var app = document.getElementById("app");
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

  /* Ícones provisórios por produto (substituídos pela foto real quando
     o campo `imagem` for preenchido após o pedido-teste). */
  var PRODUCT_ICONS = {
    "light-bar-monitor": "💡",
    "fita-led-rgb": "🌈",
    "suporte-headset": "🎧",
    "kit-organizador-cabos": "🔌",
    "luminaria-sensor-kit3": "🔆",
    "escova-limpeza-eletrica": "🧽",
    "organizador-giratorio": "🍳",
    "organizador-gavetas-kit": "🗄️",
    "kit-espelho-necessaire": "🪞",
    "espelho-led-portatil": "✨",
    "escova-facial-eletrica": "🧴",
    "necessaire-organizadora": "👝",
  };

  var DEPT_META = {
    "Setup & Tech": {
      icon: "🎮",
      tagline: "Setup bonito, mesa limpa e luz na medida para jogar e trabalhar.",
      gradient: ["#1e1b4b", "#6d28d9"],
    },
    "Casa & Organização": {
      icon: "🏠",
      tagline: "Casa prática: limpeza sem esforço e cada coisa no seu lugar.",
      gradient: ["#7c2d12", "#ea580c"],
    },
    "Beleza & Autocuidado": {
      icon: "✨",
      tagline: "Autocuidado em casa ou na viagem, sem complicação.",
      gradient: ["#500724", "#db2777"],
    },
  };

  /* ---------- utilidades ---------- */

  function money(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function esc(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function bySlug(slug) {
    return PRODUCTS.filter(function (p) { return p.slug === slug; })[0] || null;
  }

  function byId(id) {
    return PRODUCTS.filter(function (p) { return p.id === id; })[0] || null;
  }

  function categories() {
    var seen = {};
    PRODUCTS.forEach(function (p) { seen[p.categoria] = true; });
    return Object.keys(seen).sort();
  }

  function discount(p) {
    if (!p.precoAntigo || p.precoAntigo <= p.preco) return 0;
    return Math.round((1 - p.preco / p.precoAntigo) * 100);
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  /* ---------- carrinho ---------- */

  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (item) {
        return item && byId(item.id) && Number(item.qtd) > 0;
      }).map(function (item) {
        return { id: item.id, qtd: Math.min(99, Math.floor(Number(item.qtd))) };
      });
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* sem persistência */ }
    updateCartBadge(cart);
  }

  function cartCount(cart) {
    return cart.reduce(function (sum, item) { return sum + item.qtd; }, 0);
  }

  function cartSubtotal(cart) {
    return cart.reduce(function (sum, item) {
      var p = byId(item.id);
      return sum + (p ? p.preco * item.qtd : 0);
    }, 0);
  }

  function updateCartBadge(cart) {
    var badge = document.getElementById("cart-count");
    var count = cartCount(cart || loadCart());
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  function addToCart(id, qtd) {
    var cart = loadCart();
    var found = cart.filter(function (i) { return i.id === id; })[0];
    if (found) found.qtd = Math.min(99, found.qtd + (qtd || 1));
    else cart.push({ id: id, qtd: qtd || 1 });
    saveCart(cart);
    var p = byId(id);
    toast("✓ " + (p ? p.nome : "Produto") + " adicionado ao carrinho.");
  }

  function setQty(id, qtd) {
    var cart = loadCart()
      .map(function (i) { return i.id === id ? { id: id, qtd: qtd } : i; })
      .filter(function (i) { return i.qtd > 0; });
    saveCart(cart);
    render();
  }

  /* ---------- componentes ---------- */

  function productVisual(p, large) {
    if (p.imagem) {
      return '<img class="product-img" src="' + esc(p.imagem) + '" alt="' + esc(p.nome) + '" loading="lazy" />';
    }
    var g = p.gradiente || ["#6366f1", "#06b6d4"];
    var icon = PRODUCT_ICONS[p.id] || "🛍️";
    return (
      '<div class="product-visual' + (large ? " product-visual--large" : "") + '" aria-hidden="true" ' +
      'style="background:radial-gradient(120% 120% at 20% 10%, rgba(255,255,255,.35), transparent 55%),' +
      "linear-gradient(135deg," + esc(g[0]) + "," + esc(g[1]) + ')">' +
      '<span class="product-visual__icon">' + icon + "</span>" +
      '<span class="product-visual__tag">Foto em breve</span></div>'
    );
  }

  function priceHtml(p, big) {
    var off = discount(p);
    return (
      '<div class="price' + (big ? " price--big" : "") + '">' +
      (off ? '<span class="price__old">' + money(p.precoAntigo) + "</span>" : "") +
      '<span class="price__row"><span class="price__now">' + money(p.preco) + "</span>" +
      (off ? '<span class="price__off">' + off + "% OFF</span>" : "") + "</span>" +
      '<span class="price__install">em até <strong>3x de ' + money(p.preco / 3) + "</strong> sem juros</span>" +
      "</div>"
    );
  }

  function ratingHtml(p) {
    if (!p.avaliacao) return "";
    return (
      '<p class="card__rating" aria-label="Avaliação ' + p.avaliacao + ' de 5">★ ' +
      String(p.avaliacao).replace(".", ",") +
      (p.vendas ? " <span>(" + p.vendas.toLocaleString("pt-BR") + " vendidos)</span>" : "") +
      "</p>"
    );
  }

  function productCard(p) {
    var off = discount(p);
    return (
      '<article class="card">' +
      '<a class="card__media" href="#/produto/' + esc(p.slug) + '" aria-label="' + esc(p.nome) + '">' +
      productVisual(p) +
      (off ? '<span class="card__badge">-' + off + "%</span>" : "") +
      "</a>" +
      '<div class="card__body">' +
      '<h3 class="card__title"><a class="card__link" href="#/produto/' + esc(p.slug) + '">' + esc(p.nome) + "</a></h3>" +
      ratingHtml(p) +
      priceHtml(p) +
      (p.preco >= FREE_SHIPPING
        ? '<p class="card__ship">Frete grátis</p>'
        : '<p class="card__ship card__ship--muted">Frete grátis em pedidos acima de R$ 199</p>') +
      '<button class="btn btn--primary btn--block card__add" type="button" data-add="' + esc(p.id) + '">Adicionar ao carrinho</button>' +
      "</div></article>"
    );
  }

  function sectionHead(title, href, linkLabel) {
    return (
      '<div class="section__head"><h2 class="section__title">' + esc(title) + "</h2>" +
      (href ? '<a class="section__more" href="' + href + '">' + esc(linkLabel || "Ver todos") + " →</a>" : "") +
      "</div>"
    );
  }

  function emptyState(title, text, ctaHref, ctaLabel) {
    return (
      '<section class="container empty"><div class="empty__icon" aria-hidden="true">🛒</div><h1>' +
      esc(title) + "</h1><p>" + esc(text) + "</p>" +
      (ctaHref ? '<a class="btn btn--primary btn--lg" href="' + ctaHref + '">' + esc(ctaLabel) + "</a>" : "") +
      "</section>"
    );
  }

  /* ---------- páginas ---------- */

  function deptCard(cat, featured) {
    var meta = DEPT_META[cat] || { icon: "🛍️", tagline: "", gradient: ["#111827", "#374151"] };
    var count = PRODUCTS.filter(function (p) { return p.categoria === cat; }).length;
    return (
      '<a class="dept-card' + (featured ? " dept-card--featured" : "") +
      '" href="#/catalogo?cat=' + encodeURIComponent(cat) + '" ' +
      'style="background:radial-gradient(130% 130% at 85% 0%, rgba(255,255,255,.28), transparent 55%),' +
      "linear-gradient(135deg," + meta.gradient[0] + "," + meta.gradient[1] + ')">' +
      '<span class="dept-card__icon" aria-hidden="true">' + meta.icon + "</span>" +
      "<strong>" + esc(cat) + "</strong>" +
      "<span>" + esc(meta.tagline) + "</span>" +
      '<small>' + count + (count === 1 ? " produto" : " produtos") + " · Comprar agora →</small></a>"
    );
  }

  function viewHome() {
    var destaques = PRODUCTS.filter(function (p) { return p.destaque; });
    var cats = categories();

    var deptSections = cats.map(function (cat) {
      var items = PRODUCTS.filter(function (p) { return p.categoria === cat; });
      var meta = DEPT_META[cat] || { icon: "" };
      return (
        '<section class="container section">' +
        sectionHead(meta.icon + " " + cat, "#/catalogo?cat=" + encodeURIComponent(cat)) +
        '<div class="grid">' + items.map(productCard).join("") + "</div></section>"
      );
    }).join("");

    return (
      '<section class="hero"><div class="container hero__grid">' +
      '<div class="hero__copy">' +
      '<p class="hero__kicker"><img src="data:image/jpeg;base64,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" alt="" width="22" height="22" /> ZIEZO Store</p>' +
      "<h1>Produtos que resolvem,<br />preço que cabe no bolso.</h1>" +
      "<p>Setup &amp; Tech, Casa &amp; Organização e Beleza &amp; Autocuidado — seleção enxuta, compra simples e entrega para todo o Brasil.</p>" +
      '<div class="hero__cta"><a class="btn btn--light btn--lg" href="#/catalogo">Ver catálogo</a>' +
      '<a class="btn btn--outline-light btn--lg" href="#/sobre">Conhecer a ZIEZO</a></div>' +
      '<ul class="hero__chips">' +
      "<li>🚚 Frete grátis acima de R$ 199</li>" +
      "<li>💳 Até 3x sem juros</li>" +
      "<li>↩️ Troca em até 7 dias</li></ul>" +
      "</div>" +
      '<div class="hero__bento" aria-label="Departamentos em destaque">' +
      cats.map(function (cat, i) { return deptCard(cat, i === 0); }).join("") +
      "</div></div></section>" +

      '<section class="container section">' +
      sectionHead("🔥 Destaques da loja", "#/catalogo") +
      '<div class="grid">' + destaques.map(productCard).join("") + "</div></section>" +

      deptSections
    );
  }

  function viewCatalog(params) {
    var cat = params.get("cat") || "";
    var q = (params.get("q") || "").toLowerCase();
    var sort = params.get("ordem") || "relevancia";

    var list = PRODUCTS.filter(function (p) {
      var okCat = !cat || p.categoria === cat;
      var okQ = !q || (p.nome + " " + p.categoria).toLowerCase().indexOf(q) !== -1;
      return okCat && okQ;
    });

    if (sort === "menor-preco") list.sort(function (a, b) { return a.preco - b.preco; });
    else if (sort === "maior-preco") list.sort(function (a, b) { return b.preco - a.preco; });
    else if (sort === "avaliacao") list.sort(function (a, b) { return b.avaliacao - a.avaliacao; });
    else list.sort(function (a, b) { return b.vendas - a.vendas; });

    var catOptions = ['<option value="">Todas as categorias</option>'].concat(
      categories().map(function (c) {
        return '<option value="' + esc(c) + '"' + (c === cat ? " selected" : "") + ">" + esc(c) + "</option>";
      })
    ).join("");

    var chips = ['<a class="chip' + (!cat ? " chip--active" : "") + '" href="#/catalogo">Todos</a>'].concat(
      categories().map(function (c) {
        var meta = DEPT_META[c] || { icon: "" };
        return (
          '<a class="chip' + (c === cat ? " chip--active" : "") + '" href="#/catalogo?cat=' +
          encodeURIComponent(c) + '">' + meta.icon + " " + esc(c) + "</a>"
        );
      })
    ).join("");

    return (
      '<section class="container section">' +
      '<p class="breadcrumb"><a href="#/">Início</a> / Catálogo' +
      (cat ? " / " + esc(cat) : "") + "</p>" +
      '<h1 class="section__title">' + esc(cat || "Catálogo") + "</h1>" +
      '<div class="chips" aria-label="Filtrar por departamento">' + chips + "</div>" +
      '<form class="filters" id="filters">' +
      '<label>Buscar<input type="search" name="q" value="' + esc(params.get("q") || "") + '" placeholder="Nome do produto…" /></label>' +
      '<label>Categoria<select name="cat">' + catOptions + "</select></label>" +
      '<label>Ordenar por<select name="ordem">' +
      '<option value="relevancia"' + (sort === "relevancia" ? " selected" : "") + ">Mais vendidos</option>" +
      '<option value="menor-preco"' + (sort === "menor-preco" ? " selected" : "") + ">Menor preço</option>" +
      '<option value="maior-preco"' + (sort === "maior-preco" ? " selected" : "") + ">Maior preço</option>" +
      '<option value="avaliacao"' + (sort === "avaliacao" ? " selected" : "") + ">Melhor avaliação</option>" +
      "</select></label>" +
      '<button class="btn btn--primary" type="submit">Filtrar</button>' +
      "</form>" +
      '<p class="result-count">' + list.length + (list.length === 1 ? " produto encontrado" : " produtos encontrados") + "</p>" +
      (list.length
        ? '<div class="grid">' + list.map(productCard).join("") + "</div>"
        : '<div class="empty"><div class="empty__icon" aria-hidden="true">🔎</div><h2>Nenhum produto encontrado</h2><p>Tente outra busca ou limpe os filtros.</p>' +
          '<a class="btn btn--primary" href="#/catalogo">Limpar filtros</a></div>') +
      "</section>"
    );
  }

  function viewProduct(slug) {
    var p = bySlug(slug);
    if (!p) return emptyState("Produto não encontrado", "Esse produto não existe ou saiu do catálogo.", "#/catalogo", "Voltar ao catálogo");

    var relacionados = PRODUCTS.filter(function (x) {
      return x.categoria === p.categoria && x.id !== p.id;
    }).slice(0, 4);
    var meta = DEPT_META[p.categoria] || { icon: "" };

    return (
      '<section class="container section">' +
      '<p class="breadcrumb"><a href="#/">Início</a> / <a href="#/catalogo?cat=' + encodeURIComponent(p.categoria) + '">' +
      esc(p.categoria) + "</a> / <span>" + esc(p.nome) + "</span></p>" +
      '<div class="product">' +
      '<div class="product__media">' + productVisual(p, true) +
      '<p class="product__media-note">Imagem ilustrativa — foto real do produto em breve.</p></div>' +
      '<div class="product__info">' +
      '<p class="card__cat">' + meta.icon + " " + esc(p.categoria) + "</p>" +
      "<h1>" + esc(p.nome) + "</h1>" +
      ratingHtml(p) +
      '<p class="product__desc">' + esc(p.descricao) + "</p>" +
      '<ul class="product__perks">' +
      "<li>🚚 Entrega para todo o Brasil, com rastreio</li>" +
      "<li>↩️ Troca ou devolução em até 7 dias após o recebimento</li>" +
      "<li>🛡️ Compra protegida do pedido à entrega</li>" +
      "</ul>" +
      "</div>" +
      '<aside class="buybox" aria-label="Comprar ' + esc(p.nome) + '">' +
      priceHtml(p, true) +
      '<p class="buybox__pay">Pix, cartão de crédito ou boleto</p>' +
      (p.preco >= FREE_SHIPPING
        ? '<p class="buybox__ship">🚚 <strong>Frete grátis</strong> neste produto</p>'
        : '<p class="buybox__ship">🚚 Frete calculado no checkout<br /><span>Grátis em pedidos acima de R$ 199</span></p>') +
      '<label class="qty">Quantidade' +
      '<span class="qty__controls">' +
      '<button type="button" data-qty="-1" aria-label="Diminuir quantidade">−</button>' +
      '<input id="buy-qty" type="number" value="1" min="1" max="99" inputmode="numeric" />' +
      '<button type="button" data-qty="1" aria-label="Aumentar quantidade">+</button>' +
      "</span></label>" +
      '<button class="btn btn--dark btn--lg btn--block" type="button" data-buy-now="' + esc(p.id) + '">Comprar agora</button>' +
      '<button class="btn btn--primary btn--lg btn--block" type="button" data-add="' + esc(p.id) + '" data-from-qty="1">Adicionar ao carrinho</button>' +
      '<p class="buybox__note">🔒 Pagamento em ambiente seguro</p>' +
      "</aside></div>" +
      (relacionados.length
        ? '<div class="related">' + sectionHead("Você também pode gostar", "#/catalogo?cat=" + encodeURIComponent(p.categoria)) +
          '<div class="grid">' + relacionados.map(productCard).join("") + "</div></div>"
        : "") +
      "</section>"
    );
  }

  function cartRows(cart) {
    return cart.map(function (item) {
      var p = byId(item.id);
      return (
        '<div class="cart-row">' +
        '<a class="cart-row__media" href="#/produto/' + esc(p.slug) + '">' + productVisual(p) + "</a>" +
        '<div class="cart-row__info"><a href="#/produto/' + esc(p.slug) + '">' + esc(p.nome) + "</a>" +
        "<span>" + esc(p.categoria) + " · " + money(p.preco) + " cada</span>" +
        '<button class="link-btn" type="button" data-cart-remove="' + esc(p.id) + '">Remover</button></div>' +
        '<div class="qty__controls">' +
        '<button type="button" data-cart-dec="' + esc(p.id) + '" aria-label="Diminuir">−</button>' +
        "<span aria-label=\"Quantidade\">" + item.qtd + "</span>" +
        '<button type="button" data-cart-inc="' + esc(p.id) + '" aria-label="Aumentar">+</button>' +
        "</div>" +
        '<strong class="cart-row__total">' + money(p.preco * item.qtd) + "</strong>" +
        "</div>"
      );
    }).join("");
  }

  function orderSummary(cart, showCheckoutBtn) {
    var subtotal = cartSubtotal(cart);
    var missing = FREE_SHIPPING - subtotal;
    var pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING) * 100));
    return (
      '<aside class="summary"><h2>Resumo do pedido</h2>' +
      '<div class="summary__line"><span>Produtos (' + cartCount(cart) + ")</span><strong>" + money(subtotal) + "</strong></div>" +
      '<div class="summary__line"><span>Frete</span><span>' +
      (missing <= 0 ? '<strong class="summary__free-ok">Grátis 🎉</strong>' : "Calculado no checkout") + "</span></div>" +
      '<div class="ship-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + FREE_SHIPPING +
      '" aria-valuenow="' + Math.min(FREE_SHIPPING, Math.round(subtotal)) + '" aria-label="Progresso para frete grátis">' +
      '<span style="width:' + pct + '%"></span></div>' +
      (missing > 0
        ? '<p class="summary__free">Faltam <strong>' + money(missing) +
          "</strong> para você ganhar <strong>frete grátis</strong>.</p>"
        : '<p class="summary__free">Você ganhou <strong>frete grátis</strong> neste pedido. 🎉</p>') +
      '<div class="summary__line summary__line--total"><span>Total</span><strong>' + money(subtotal) + "</strong></div>" +
      '<p class="summary__install">ou em até 3x de ' + money(subtotal / 3) + " sem juros no cartão</p>" +
      (showCheckoutBtn
        ? '<a class="btn btn--primary btn--block btn--lg" href="#/checkout">Finalizar compra</a>' +
          '<a class="btn btn--ghost btn--block" href="#/catalogo">Continuar comprando</a>'
        : "") +
      '<p class="summary__secure">🔒 Compra protegida · Troca em até 7 dias</p>' +
      "</aside>"
    );
  }

  function stepsHtml(current) {
    var steps = ["Carrinho", "Entrega e pagamento", "Confirmação"];
    return (
      '<ol class="steps" aria-label="Etapas da compra">' +
      steps.map(function (label, i) {
        var state = i < current ? " steps__item--done" : i === current ? " steps__item--current" : "";
        return '<li class="steps__item' + state + '"><span>' + (i < current ? "✓" : i + 1) + "</span>" + label + "</li>";
      }).join("") +
      "</ol>"
    );
  }

  function viewCart() {
    var cart = loadCart();
    if (!cart.length) {
      return emptyState("Seu carrinho está vazio", "Que tal dar uma olhada nos destaques da loja?", "#/catalogo", "Ver catálogo");
    }
    return (
      '<section class="container section"><h1 class="section__title">Carrinho</h1>' + stepsHtml(0) +
      '<div class="checkout-grid"><div class="cart-list">' + cartRows(cart) + "</div>" +
      orderSummary(cart, true) + "</div></section>"
    );
  }

  function viewCheckout() {
    var cart = loadCart();
    if (!cart.length) {
      return emptyState("Nada para finalizar ainda", "Adicione produtos ao carrinho antes de fechar o pedido.", "#/catalogo", "Ver catálogo");
    }
    return (
      '<section class="container section"><h1 class="section__title">Finalizar compra</h1>' + stepsHtml(1) +
      '<div class="checkout-grid">' +
      '<form class="form" id="checkout-form" novalidate>' +
      '<fieldset class="form__card"><legend>👤 Seus dados</legend>' +
      '<label>Nome completo<input name="nome" required autocomplete="name" /></label>' +
      '<div class="form__row">' +
      '<label>E-mail<input name="email" type="email" required autocomplete="email" /></label>' +
      '<label>WhatsApp<input name="telefone" type="tel" required autocomplete="tel" placeholder="(11) 99999-9999" /></label>' +
      "</div></fieldset>" +
      '<fieldset class="form__card"><legend>🚚 Entrega</legend>' +
      '<label>CEP<input name="cep" required inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" /></label>' +
      '<label>Endereço<input name="endereco" required autocomplete="street-address" placeholder="Rua, número e complemento" /></label>' +
      '<div class="form__row">' +
      '<label>Cidade<input name="cidade" required autocomplete="address-level2" /></label>' +
      '<label>UF<input name="uf" required maxlength="2" autocomplete="address-level1" placeholder="SP" /></label>' +
      "</div></fieldset>" +
      '<fieldset class="form__card"><legend>💳 Pagamento</legend>' +
      '<label class="pay-option"><input type="radio" name="pagamento" value="pix" checked />' +
      "<span><strong>Pix</strong><small>Aprovação imediata</small></span></label>" +
      '<label class="pay-option"><input type="radio" name="pagamento" value="cartao" />' +
      "<span><strong>Cartão de crédito</strong><small>Em até 3x sem juros</small></span></label>" +
      '<label class="pay-option"><input type="radio" name="pagamento" value="boleto" />' +
      "<span><strong>Boleto bancário</strong><small>Compensação em 1–2 dias úteis</small></span></label>" +
      '<p class="form__note">⚠️ Versão de demonstração: o gateway de pagamento ainda não está conectado e <strong>nenhum valor é cobrado</strong>. ' +
      "O parcelamento exibido é apenas o cálculo do preço em 3x.</p>" +
      "</fieldset>" +
      '<p class="form__error" id="checkout-error" role="alert" hidden></p>' +
      '<button class="btn btn--primary btn--lg btn--block" type="submit">Confirmar pedido</button>' +
      "</form>" +
      orderSummary(cart, false) +
      "</div></section>"
    );
  }

  function viewSimple(title, paragraphs) {
    return (
      '<section class="container section prose"><h1 class="section__title">' + esc(title) + "</h1>" +
      paragraphs.map(function (t) { return "<p>" + t + "</p>"; }).join("") +
      "</section>"
    );
  }

  /* ---------- roteador ---------- */

  function parseRoute() {
    var hash = location.hash.replace(/^#/, "") || "/";
    var parts = hash.split("?");
    return { path: parts[0], params: new URLSearchParams(parts[1] || "") };
  }

  function render() {
    var route = parseRoute();
    var path = route.path;
    var html;

    if (path === "/" || path === "") html = viewHome();
    else if (path === "/catalogo") html = viewCatalog(route.params);
    else if (path.indexOf("/produto/") === 0) html = viewProduct(decodeURIComponent(path.slice(9)));
    else if (path === "/carrinho") html = viewCart();
    else if (path === "/checkout") html = viewCheckout();
    else if (path === "/sobre") {
      html = viewSimple("Sobre a ZIEZO", [
        "A ZIEZO Store nasceu para simplificar a compra online: produtos úteis, preço justo e atendimento em português, sem letra miúda. São três departamentos — Setup &amp; Tech, Casa &amp; Organização e Beleza &amp; Autocuidado.",
        "Trabalhamos com fornecedores parceiros e acompanhamos cada pedido até a entrega, para você comprar com tranquilidade.",
      ]);
    } else if (path === "/contato") {
      html = viewSimple("Contato", [
        "Precisa de ajuda com um pedido ou quer tirar uma dúvida antes de comprar?",
        "E-mail: <strong>contato@ziezo.com.br</strong> (ajuste para o e-mail oficial da loja). Atendemos de segunda a sexta, das 9h às 18h.",
      ]);
    } else if (path === "/trocas") {
      html = viewSimple("Trocas e devoluções", [
        "Você pode desistir da compra em até 7 dias corridos após o recebimento do produto, conforme o Código de Defesa do Consumidor.",
        "Para iniciar uma troca ou devolução, fale com a gente pela página de contato informando o número do pedido.",
      ]);
    } else {
      html = emptyState("Página não encontrada", "O endereço que você acessou não existe nesta loja.", "#/", "Voltar ao início");
    }

    app.innerHTML = html;
    updateCartBadge();
    closeMenu();
    window.scrollTo(0, 0);
    bindPageEvents();
  }

  function bindPageEvents() {
    var filters = document.getElementById("filters");
    if (filters) {
      filters.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var data = new FormData(filters);
        var params = new URLSearchParams();
        ["q", "cat", "ordem"].forEach(function (key) {
          var v = String(data.get(key) || "").trim();
          if (v && !(key === "ordem" && v === "relevancia")) params.set(key, v);
        });
        var qs = params.toString();
        location.hash = "#/catalogo" + (qs ? "?" + qs : "");
        if (parseRoute().path === "/catalogo") render();
      });
    }

    var checkout = document.getElementById("checkout-form");
    if (checkout) {
      checkout.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var errorEl = document.getElementById("checkout-error");
        if (!checkout.checkValidity()) {
          errorEl.textContent = "Confira os campos obrigatórios antes de confirmar.";
          errorEl.hidden = false;
          checkout.reportValidity();
          return;
        }
        var data = new FormData(checkout);
        var cart = loadCart();
        var order = {
          codigo: "ZIEZO-" + Date.now().toString(36).toUpperCase(),
          nome: String(data.get("nome") || ""),
          email: String(data.get("email") || ""),
          pagamento: String(data.get("pagamento") || "pix"),
          total: cartSubtotal(cart),
          itens: cart,
          criadoEm: new Date().toISOString(),
        };
        try {
          var orders = JSON.parse(localStorage.getItem("ziezo_orders_v1") || "[]");
          orders.push(order);
          localStorage.setItem("ziezo_orders_v1", JSON.stringify(orders));
        } catch (e) { /* demonstração sem persistência */ }
        saveCart([]);
        app.innerHTML =
          '<section class="container empty"><div class="empty__icon" aria-hidden="true">🎉</div>' +
          "<h1>Pedido " + esc(order.codigo) + " registrado ✓</h1>" +
          "<p>Obrigado, " + esc(order.nome.split(" ")[0]) + "! Total de <strong>" + money(order.total) +
          "</strong> via " + esc(order.pagamento) + ".</p>" +
          "<p>Esta é a versão de demonstração: nenhum valor foi cobrado. " +
          "Ao conectar o gateway de pagamento, esta tela passa a confirmar a cobrança real.</p>" +
          '<a class="btn btn--primary btn--lg" href="#/catalogo">Continuar comprando</a></section>';
        window.scrollTo(0, 0);
      });
    }
  }

  /* ---------- eventos globais ---------- */

  document.addEventListener("click", function (ev) {
    var add = ev.target.closest("[data-add]");
    if (add) {
      var qtd = 1;
      if (add.hasAttribute("data-from-qty")) {
        var input = document.getElementById("buy-qty");
        qtd = Math.max(1, Math.min(99, parseInt(input && input.value, 10) || 1));
      }
      addToCart(add.getAttribute("data-add"), qtd);
      return;
    }

    var buyNow = ev.target.closest("[data-buy-now]");
    if (buyNow) {
      var input2 = document.getElementById("buy-qty");
      var qtd2 = Math.max(1, Math.min(99, parseInt(input2 && input2.value, 10) || 1));
      addToCart(buyNow.getAttribute("data-buy-now"), qtd2);
      location.hash = "#/checkout";
      return;
    }

    var qtyBtn = ev.target.closest("[data-qty]");
    if (qtyBtn) {
      var qtyInput = document.getElementById("buy-qty");
      var next = (parseInt(qtyInput.value, 10) || 1) + Number(qtyBtn.getAttribute("data-qty"));
      qtyInput.value = String(Math.max(1, Math.min(99, next)));
      return;
    }

    var inc = ev.target.closest("[data-cart-inc]");
    var dec = ev.target.closest("[data-cart-dec]");
    var remove = ev.target.closest("[data-cart-remove]");
    if (inc || dec || remove) {
      var id = (inc || dec || remove).getAttribute(
        inc ? "data-cart-inc" : dec ? "data-cart-dec" : "data-cart-remove"
      );
      var current = loadCart().filter(function (i) { return i.id === id; })[0];
      if (!current) return;
      if (remove) setQty(id, 0);
      else setQty(id, current.qtd + (inc ? 1 : -1));
    }
  });

  var headerSearch = document.getElementById("header-search");
  if (headerSearch) {
    headerSearch.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var q = String(new FormData(headerSearch).get("q") || "").trim();
      location.hash = "#/catalogo" + (q ? "?q=" + encodeURIComponent(q) : "");
      if (parseRoute().path === "/catalogo") render();
    });
  }

  var menuBtn = document.getElementById("menu-btn");
  var menu = document.getElementById("menu");

  function closeMenu() {
    menu.classList.remove("nav--open");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  menuBtn.addEventListener("click", function () {
    var open = menu.classList.toggle("nav--open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  var newsletter = document.getElementById("newsletter-form");
  newsletter.addEventListener("submit", function (ev) {
    ev.preventDefault();
    document.getElementById("newsletter-msg").textContent =
      "Inscrição registrada! (Conecte um serviço de e-mail para enviar as ofertas de verdade.)";
    newsletter.reset();
  });

  document.getElementById("ano").textContent = String(new Date().getFullYear());
  window.addEventListener("hashchange", render);
  render();
})();
