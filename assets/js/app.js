/**
 * ZIEZO Store — aplicação da loja (sem dependências).
 * Rotas por hash: #/  #/catalogo  #/produto/:slug  #/carrinho  #/checkout
 *                 #/sobre  #/contato  #/trocas
 * Carrinho persistido em localStorage.
 */
(function () {
  "use strict";

  var PRODUCTS = window.ZIEZO_PRODUCTS || [];
  var CART_KEY = "ziezo_cart_v1";
  var app = document.getElementById("app");
  var toastEl = document.getElementById("toast");
  var toastTimer = null;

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
    toast((p ? p.nome : "Produto") + " adicionado ao carrinho.");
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
    var inicial = esc(p.nome.trim().charAt(0).toUpperCase());
    return (
      '<div class="product-visual' + (large ? " product-visual--large" : "") + '" aria-hidden="true" ' +
      'style="background:linear-gradient(135deg,' + esc(g[0]) + "," + esc(g[1]) + ')">' +
      "<span>" + inicial + "</span></div>"
    );
  }

  function priceHtml(p) {
    var off = discount(p);
    return (
      '<div class="price">' +
      (p.precoAntigo ? '<span class="price__old">' + money(p.precoAntigo) + "</span>" : "") +
      '<span class="price__now">' + money(p.preco) + "</span>" +
      (off ? '<span class="badge">-' + off + "%</span>" : "") +
      "</div>" +
      '<p class="price__install">ou 3x de ' + money(p.preco / 3) + " sem juros</p>"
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
    return (
      '<article class="card">' +
      '<a class="card__media" href="#/produto/' + esc(p.slug) + '">' + productVisual(p) + "</a>" +
      '<div class="card__body">' +
      '<p class="card__cat">' + esc(p.categoria) + "</p>" +
      '<h3 class="card__title"><a href="#/produto/' + esc(p.slug) + '">' + esc(p.nome) + "</a></h3>" +
      ratingHtml(p) +
      priceHtml(p) +
      '<button class="btn btn--primary btn--block" type="button" data-add="' + esc(p.id) + '">Adicionar ao carrinho</button>' +
      "</div></article>"
    );
  }

  function emptyState(title, text, ctaHref, ctaLabel) {
    return (
      '<section class="container empty"><h1>' + esc(title) + "</h1><p>" + esc(text) + "</p>" +
      (ctaHref ? '<a class="btn btn--primary" href="' + ctaHref + '">' + esc(ctaLabel) + "</a>" : "") +
      "</section>"
    );
  }

  /* ---------- páginas ---------- */

  function viewHome() {
    var destaques = PRODUCTS.filter(function (p) { return p.destaque; });
    var cats = categories();
    return (
      '<section class="hero"><div class="container hero__inner">' +
      '<p class="hero__kicker">ZIEZO Store</p>' +
      "<h1>Produtos que resolvem,<br />preço que cabe no bolso.</h1>" +
      "<p>Setup &amp; Tech, Casa &amp; Organização e Beleza &amp; Autocuidado — produtos úteis, compra simples e entrega para todo o Brasil.</p>" +
      '<div class="hero__cta"><a class="btn btn--primary btn--lg" href="#/catalogo">Ver catálogo</a>' +
      '<a class="btn btn--ghost btn--lg" href="#/sobre">Conhecer a ZIEZO</a></div>' +
      "</div></section>" +

      '<section class="container section"><h2 class="section__title">Compre por categoria</h2>' +
      '<div class="cat-grid">' +
      cats.map(function (c) {
        return '<a class="cat-card" href="#/catalogo?cat=' + encodeURIComponent(c) + '">' + esc(c) + "</a>";
      }).join("") +
      "</div></section>" +

      '<section class="container section"><div class="section__head">' +
      '<h2 class="section__title">Destaques da loja</h2>' +
      '<a href="#/catalogo">Ver todos →</a></div>' +
      '<div class="grid">' + destaques.map(productCard).join("") + "</div></section>" +

      '<section class="container section"><div class="benefits">' +
      "<div><h3>Compra protegida</h3><p>Pagamento via Pix, cartão ou boleto, com confirmação imediata do pedido.</p></div>" +
      "<div><h3>Entrega rastreada</h3><p>Você acompanha cada etapa até o produto chegar na sua casa.</p></div>" +
      "<div><h3>Troca fácil</h3><p>Arrependeu? Você tem até 7 dias após o recebimento para devolver.</p></div>" +
      "</div></section>"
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

    return (
      '<section class="container section">' +
      '<h1 class="section__title">Catálogo</h1>' +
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
        : '<div class="empty"><h2>Nenhum produto encontrado</h2><p>Tente outra busca ou limpe os filtros.</p>' +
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

    return (
      '<section class="container section">' +
      '<p class="breadcrumb"><a href="#/">Início</a> / <a href="#/catalogo?cat=' + encodeURIComponent(p.categoria) + '">' +
      esc(p.categoria) + "</a> / " + esc(p.nome) + "</p>" +
      '<div class="product">' +
      '<div class="product__media">' + productVisual(p, true) + "</div>" +
      '<div class="product__info">' +
      '<p class="card__cat">' + esc(p.categoria) + "</p>" +
      "<h1>" + esc(p.nome) + "</h1>" +
      ratingHtml(p) +
      priceHtml(p) +
      '<p class="product__desc">' + esc(p.descricao) + "</p>" +
      '<div class="product__buy">' +
      '<label class="qty">Quantidade' +
      '<span class="qty__controls">' +
      '<button type="button" data-qty="-1" aria-label="Diminuir quantidade">−</button>' +
      '<input id="buy-qty" type="number" value="1" min="1" max="99" inputmode="numeric" />' +
      '<button type="button" data-qty="1" aria-label="Aumentar quantidade">+</button>' +
      "</span></label>" +
      '<button class="btn btn--primary btn--lg" type="button" data-add="' + esc(p.id) + '" data-from-qty="1">Adicionar ao carrinho</button>' +
      '<button class="btn btn--dark btn--lg" type="button" data-buy-now="' + esc(p.id) + '">Comprar agora</button>' +
      "</div>" +
      '<ul class="product__perks">' +
      "<li>Entrega para todo o Brasil, com rastreio</li>" +
      "<li>Troca ou devolução em até 7 dias após o recebimento</li>" +
      "<li>Pagamento via Pix, cartão de crédito ou boleto</li>" +
      "</ul>" +
      "</div></div>" +
      (relacionados.length
        ? '<h2 class="section__title related-title">Você também pode gostar</h2><div class="grid">' +
          relacionados.map(productCard).join("") + "</div>"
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
        "<span>" + money(p.preco) + " cada</span></div>" +
        '<div class="qty__controls">' +
        '<button type="button" data-cart-dec="' + esc(p.id) + '" aria-label="Diminuir">−</button>' +
        "<span aria-label=\"Quantidade\">" + item.qtd + "</span>" +
        '<button type="button" data-cart-inc="' + esc(p.id) + '" aria-label="Aumentar">+</button>' +
        "</div>" +
        '<strong class="cart-row__total">' + money(p.preco * item.qtd) + "</strong>" +
        '<button class="link-btn" type="button" data-cart-remove="' + esc(p.id) + '">Remover</button>' +
        "</div>"
      );
    }).join("");
  }

  function orderSummary(cart, showCheckoutBtn) {
    var subtotal = cartSubtotal(cart);
    return (
      '<aside class="summary"><h2>Resumo do pedido</h2>' +
      '<div class="summary__line"><span>Subtotal</span><strong>' + money(subtotal) + "</strong></div>" +
      '<div class="summary__line"><span>Frete</span><span>' +
      (subtotal >= 199 ? "Grátis 🎉" : "Calculado no checkout") + "</span></div>" +
      (subtotal >= 199
        ? ""
        : '<p class="summary__free">Faltam <strong>' + money(199 - subtotal) +
          "</strong> para frete grátis (pedidos acima de R$ 199).</p>") +
      '<div class="summary__line summary__line--total"><span>Total</span><strong>' + money(subtotal) + "</strong></div>" +
      (showCheckoutBtn
        ? '<a class="btn btn--primary btn--block btn--lg" href="#/checkout">Finalizar compra</a>' +
          '<a class="btn btn--ghost btn--block" href="#/catalogo">Continuar comprando</a>'
        : "") +
      "</aside>"
    );
  }

  function viewCart() {
    var cart = loadCart();
    if (!cart.length) {
      return emptyState("Seu carrinho está vazio", "Que tal dar uma olhada nos destaques da loja?", "#/catalogo", "Ver catálogo");
    }
    return (
      '<section class="container section"><h1 class="section__title">Carrinho</h1>' +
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
      '<section class="container section"><h1 class="section__title">Finalizar compra</h1>' +
      '<div class="checkout-grid">' +
      '<form class="form" id="checkout-form" novalidate>' +
      "<fieldset><legend>Seus dados</legend>" +
      '<label>Nome completo<input name="nome" required autocomplete="name" /></label>' +
      '<label>E-mail<input name="email" type="email" required autocomplete="email" /></label>' +
      '<label>WhatsApp<input name="telefone" type="tel" required autocomplete="tel" placeholder="(11) 99999-9999" /></label>' +
      "</fieldset>" +
      "<fieldset><legend>Entrega</legend>" +
      '<label>CEP<input name="cep" required inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" /></label>' +
      '<label>Endereço<input name="endereco" required autocomplete="street-address" placeholder="Rua, número e complemento" /></label>' +
      '<div class="form__row">' +
      '<label>Cidade<input name="cidade" required autocomplete="address-level2" /></label>' +
      '<label>UF<input name="uf" required maxlength="2" autocomplete="address-level1" placeholder="SP" /></label>' +
      "</div></fieldset>" +
      "<fieldset><legend>Pagamento</legend>" +
      '<label class="radio"><input type="radio" name="pagamento" value="pix" checked /> Pix (aprovação imediata)</label>' +
      '<label class="radio"><input type="radio" name="pagamento" value="cartao" /> Cartão de crédito</label>' +
      '<label class="radio"><input type="radio" name="pagamento" value="boleto" /> Boleto bancário</label>' +
      '<p class="form__note">Estrutura pronta para conectar o gateway de pagamento (Pix/cartão). ' +
      "Nesta versão de demonstração, nenhum valor é cobrado.</p>" +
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
          '<section class="container empty"><h1>Pedido ' + esc(order.codigo) + " registrado ✓</h1>" +
          "<p>Obrigado, " + esc(order.nome.split(" ")[0]) + "! Total de <strong>" + money(order.total) +
          "</strong> via " + esc(order.pagamento) + ".</p>" +
          "<p>Esta é a versão de demonstração: nenhum valor foi cobrado. " +
          "Ao conectar o gateway de pagamento, esta tela passa a confirmar a cobrança real.</p>" +
          '<a class="btn btn--primary" href="#/catalogo">Continuar comprando</a></section>';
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
