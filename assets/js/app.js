/**
 * ZIEZO Store — aplicação da loja (sem dependências).
 * Rotas por hash: #/  #/catalogo  #/produto/:slug  #/carrinho  #/checkout
 *                 #/sobre  #/contato  #/trocas
 * Carrinho persistido em localStorage (ziezo_cart_v1).
 * Layout padrão marketplace (busca em destaque, barra de departamentos,
 * grade densa, buybox) com a identidade preto/branco da ZIEZO: CTA de
 * compra preto, um acento azul profundo só para links/foco/ação secundária.
 * Regra comercial: nada exibido sem dado/operação real — sem desconto,
 * avaliação, venda ou promessa que a operação ainda não cumpre.
 */
(function () {
  "use strict";

  var PRODUCTS = window.ZIEZO_PRODUCTS || [];
  var CART_KEY = "ziezo_cart_v1";
  var FREE_SHIPPING = 199;
  var app = document.getElementById("app");
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  var lastRemoved = null;
  var lastPath = null;

  /* Ícones de linha (grade 24, traço currentColor) — sistema único.
     Placeholder de fallback quando o produto não tem imagem ou ela falha;
     hoje o campo `imagem` traz imagem ilustrativa gerada, a trocar pela
     foto real do fornecedor após o pedido-teste. */
  function lineIcon(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + "</svg>";
  }
  var PRODUCT_ICONS = {
    "light-bar-monitor": lineIcon('<rect x="3" y="4.5" width="18" height="3" rx="1.5"/><path d="M6.5 10.5v2M12 10.5v2.5M17.5 10.5v2"/><path d="M4.5 16.5h15M12 16.5V20M8.5 20h7"/>'),
    "fita-led-rgb": lineIcon('<circle cx="8" cy="11" r="5.5"/><circle cx="8" cy="11" r="1.8"/><path d="M13.5 11H18a2.5 2.5 0 0 1 0 5h-4"/><circle cx="16" cy="11" r=".4" fill="currentColor"/><circle cx="18.5" cy="13.5" r=".4" fill="currentColor"/>'),
    "suporte-headset": lineIcon('<path d="M5 15v-2.5a7 7 0 0 1 14 0V15"/><rect x="3.5" y="14" width="3.5" height="5.5" rx="1.5"/><rect x="17" y="14" width="3.5" height="5.5" rx="1.5"/><path d="M12 12v6.5"/><rect x="7.5" y="18.5" width="9" height="2.5" rx="1.25"/>'),
    "kit-organizador-cabos": lineIcon('<path d="M4 5.5h6.5a3.5 3.5 0 0 1 0 7H8a3.5 3.5 0 0 0 0 7H20"/><rect x="6" y="3.5" width="3.5" height="4" rx="1"/><rect x="14.5" y="16.5" width="3.5" height="4" rx="1"/>'),
    "luminaria-sensor-kit3": lineIcon('<path d="M6 8.5A2.5 2.5 0 0 1 8.5 6h.5M18 8.5A2.5 2.5 0 0 0 15.5 6h-.5"/><rect x="8" y="5" width="8" height="13" rx="4"/><circle cx="12" cy="14.5" r="1.4"/><path d="M12 8.5v2M9.5 20.5h5"/>'),
    "escova-limpeza-eletrica": lineIcon('<rect x="9" y="3" width="6" height="9" rx="2.5"/><circle cx="12" cy="7" r="1"/><path d="M12 12v2.5"/><path d="M5.5 18.5a6.5 2.8 0 0 0 13 0Z"/><path d="M8 20.8v.7M12 21.3v.2M16 20.8v.7"/>'),
    "organizador-giratorio": lineIcon('<ellipse cx="12" cy="6.5" rx="7.5" ry="2.2"/><path d="M4.5 6.5v2.3c0 1.2 3.4 2.2 7.5 2.2s7.5-1 7.5-2.2V6.5"/><ellipse cx="12" cy="15.5" rx="7.5" ry="2.2"/><path d="M4.5 15.5v2.3c0 1.2 3.4 2.2 7.5 2.2s7.5-1 7.5-2.2v-2.3"/><path d="M12 4.3v15.4"/>'),
    "organizador-gavetas-kit": lineIcon('<rect x="3" y="6" width="18" height="13" rx="1.5"/><path d="M3 10h18M9 10v9M15 10v9"/><path d="M10.5 8h3"/>'),
    "kit-espelho-necessaire": lineIcon('<circle cx="9" cy="9" r="5.5"/><circle cx="9" cy="9" r="3"/><path d="M9 14.5V19M5.5 19h7"/><path d="M14.5 15.5h5a1.5 1.5 0 0 1 1.5 1.5v2.5a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5V17a1.5 1.5 0 0 1 1.5-1.5Z"/><path d="M13 17.5h8"/>'),
    "espelho-led-portatil": lineIcon('<rect x="7" y="3" width="10" height="14" rx="5"/><rect x="9.2" y="5.2" width="5.6" height="9.6" rx="2.8"/><path d="M12 17v3M8.5 20.5h7"/>'),
    "escova-facial-eletrica": lineIcon('<ellipse cx="12" cy="7.5" rx="4.8" ry="5"/><path d="M9.8 5.5h.01M14.2 5.5h.01M9.8 8.5h.01M14.2 8.5h.01M12 7h.01"/><path d="M10 12.2 10.8 20a1.2 1.2 0 0 0 2.4 0l.8-7.8"/>'),
    "necessaire-organizadora": lineIcon('<path d="M4.5 9.5h15l-.8 9A2 2 0 0 1 16.7 20H7.3a2 2 0 0 1-2-1.5Z"/><path d="M4.5 12.5h15"/><path d="M9 9.5V7a3 3 0 0 1 6 0v2.5"/><path d="M9.5 16h5"/>'),
  };
  var ICON_PACKAGE = lineIcon('<path d="M12 3 4 7v10l8 4 8-4V7Z"/><path d="M4 7l8 4 8-4M12 11v10"/>');
  var ICON_SEARCH = lineIcon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>');
  var ICON_CART = lineIcon('<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 3.5h2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 7H6"/>');
  var ICON_STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7l-5.4 2.9 1.1-6L3.2 9.4l6.1-.8Z"/></svg>';

  var DEPT_META = {
    "Setup & Tech": { exemplos: "Light bar, fita LED e suporte de headset" },
    "Casa & Organização": { exemplos: "Luminárias com sensor, escova elétrica e organizadores" },
    "Beleza & Autocuidado": { exemplos: "Espelho LED, escova facial e nécessaire" },
  };

  /* Termos extras de busca por produto (como o cliente digita). */
  var SEARCH_EXTRA = {
    "light-bar-monitor": "barra de luz luminaria monitor setup",
    "fita-led-rgb": "fita led rgb quarto",
    "suporte-headset": "fone ouvido headset suporte",
    "kit-organizador-cabos": "cabo fios organizador",
    "luminaria-sensor-kit3": "luminaria sensor presenca luz corredor",
    "escova-limpeza-eletrica": "escova limpeza banheiro rejunte",
    "organizador-giratorio": "organizador cozinha tempero giratorio",
    "organizador-gavetas-kit": "organizador gaveta divisoria roupa",
    "kit-espelho-necessaire": "kit espelho necessaire maquiagem",
    "espelho-led-portatil": "espelho led maquiagem",
    "escova-facial-eletrica": "escova facial pele limpeza",
    "necessaire-organizadora": "necessaire bolsa viagem maquiagem",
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

  function norm(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function bySlug(slug) {
    return PRODUCTS.filter(function (p) { return p.slug === slug; })[0] || null;
  }

  function byId(id) {
    return PRODUCTS.filter(function (p) { return p.id === id; })[0] || null;
  }

  function categories() {
    var order = ["Setup & Tech", "Casa & Organização", "Beleza & Autocuidado"];
    var seen = {};
    PRODUCTS.forEach(function (p) { seen[p.categoria] = true; });
    return order.filter(function (c) { return seen[c]; })
      .concat(Object.keys(seen).filter(function (c) { return order.indexOf(c) === -1; }).sort());
  }

  function discount(p) {
    if (!p.precoAntigo || p.precoAntigo <= p.preco) return 0;
    return Math.round((1 - p.preco / p.precoAntigo) * 100);
  }

  /* Economia real de kit: soma dos componentes separados − preço do kit. */
  function kitSavings(p) {
    if (!p.componentes || !p.componentes.length) return 0;
    var sum = p.componentes.reduce(function (total, id) {
      var item = byId(id);
      return total + (item ? item.preco : 0);
    }, 0);
    var diff = Math.round((sum - p.preco) * 100) / 100;
    return diff > 0 ? diff : 0;
  }

  function toast(msg, actions) {
    var html = '<span class="toast__msg">' + esc(msg) + "</span>";
    (actions || []).forEach(function (action, i) {
      if (action.href) {
        html += '<a class="toast__action" href="' + esc(action.href) + '">' + esc(action.label) + "</a>";
      } else {
        html += '<button class="toast__action" type="button" data-toast-action="' + i + '">' + esc(action.label) + "</button>";
      }
    });
    toastEl.innerHTML = html;
    toastEl._actions = actions || [];
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, actions && actions.length ? 6000 : 3000);
  }

  function setMeta(title, description) {
    document.title = title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta && description) meta.setAttribute("content", description);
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
    if (!badge) return;
    var count = cartCount(cart || loadCart());
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  function addToCart(id, qtd, silent) {
    var cart = loadCart();
    var found = cart.filter(function (i) { return i.id === id; })[0];
    if (found) found.qtd = Math.min(99, found.qtd + (qtd || 1));
    else cart.push({ id: id, qtd: qtd || 1 });
    saveCart(cart);
    if (!silent) {
      var p = byId(id);
      toast((p ? p.nome : "Produto") + " adicionado ao carrinho.", [
        { label: "Ver carrinho", href: "#/carrinho" },
        { label: "Continuar comprando", onClick: function () { toastEl.hidden = true; } },
      ]);
    }
  }

  function removeFromCart(id) {
    var cart = loadCart();
    var item = cart.filter(function (i) { return i.id === id; })[0];
    if (!item) return;
    lastRemoved = { id: item.id, qtd: item.qtd };
    saveCart(cart.filter(function (i) { return i.id !== id; }));
    render();
    var p = byId(id);
    toast((p ? p.nome : "Produto") + " removido do carrinho.", [
      {
        label: "Desfazer",
        onClick: function () {
          if (lastRemoved) {
            addToCart(lastRemoved.id, lastRemoved.qtd, true);
            lastRemoved = null;
            render();
            toast("Item restaurado no carrinho.");
          }
        },
      },
    ]);
  }

  function setQty(id, qtd) {
    if (qtd <= 0) { removeFromCart(id); return; }
    var cart = loadCart().map(function (i) {
      return i.id === id ? { id: id, qtd: Math.min(99, qtd) } : i;
    });
    saveCart(cart);
    render();
  }

  /* ---------- componentes ---------- */

  function productVisual(p, large) {
    var icon = PRODUCT_ICONS[p.id] || ICON_PACKAGE;
    var placeholder =
      '<div class="product-visual' + (large ? " product-visual--large" : "") + '" aria-hidden="true">' +
      '<span class="product-visual__icon">' + icon + "</span>" +
      '<span class="product-visual__tag">Foto em breve</span></div>';
    if (!p.imagem) return placeholder;
    /* Imagem ilustrativa sobre branco; se falhar, volta o placeholder. */
    return (
      '<span class="product-media">' +
      '<img class="product-img" src="' + esc(p.imagem) + '" alt="' + esc(p.nome) +
      ' — imagem ilustrativa" loading="' + (large ? "eager" : "lazy") + '"' +
      (large ? ' fetchpriority="high"' : "") +
      ' decoding="async" width="900" height="900" ' +
      'onerror="this.classList.add(\'is-broken\')" />' +
      placeholder +
      "</span>"
    );
  }

  function priceHtml(p, big) {
    var off = discount(p);
    var savings = kitSavings(p);
    return (
      '<div class="price' + (big ? " price--big" : "") + '">' +
      (off ? '<span class="price__old">' + money(p.precoAntigo) + "</span>" : "") +
      '<span class="price__row"><span class="price__now">' + money(p.preco) + "</span>" +
      (off ? '<span class="price__off">' + off + "% OFF</span>" : "") + "</span>" +
      '<span class="price__install">em até 3x de ' + money(p.preco / 3) + " sem juros</span>" +
      (savings
        ? '<span class="price__kit">No kit você economiza ' + money(savings) +
          " (itens separados: " + money(p.preco + savings) + ")</span>"
        : "") +
      "</div>"
    );
  }

  function ratingHtml(p) {
    if (!p.avaliacao) return "";
    return (
      '<p class="card__rating" aria-label="Avaliação ' + p.avaliacao + ' de 5">' +
      '<span class="card__star" aria-hidden="true">' + ICON_STAR + "</span>" +
      String(p.avaliacao).replace(".", ",") +
      (p.vendas ? " <span>(" + p.vendas.toLocaleString("pt-BR") + " vendidos)</span>" : "") +
      "</p>"
    );
  }

  function productCard(p) {
    return (
      '<article class="card">' +
      '<div class="card__media" aria-hidden="true">' + productVisual(p) + "</div>" +
      '<div class="card__body">' +
      '<h3 class="card__title"><a class="card__link" href="#/produto/' + esc(p.slug) + '">' + esc(p.nome) + "</a></h3>" +
      ratingHtml(p) +
      priceHtml(p) +
      (p.preco >= FREE_SHIPPING ? '<p class="card__ship">Frete grátis</p>' : "") +
      '<button class="btn btn--outline btn--block card__add" type="button" data-add="' + esc(p.id) + '">Adicionar ao carrinho</button>' +
      "</div></article>"
    );
  }

  function sectionHead(title, href, linkLabel) {
    return (
      '<div class="section__head"><h2 class="section__title">' + esc(title) + "</h2>" +
      (href ? '<a class="section__more" href="' + href + '">' + esc(linkLabel || "Ver todos") + "</a>" : "") +
      "</div>"
    );
  }

  function destaquesGrid(limit) {
    var items = PRODUCTS.filter(function (p) { return p.destaque; }).slice(0, limit || 4);
    return '<div class="grid">' + items.map(productCard).join("") + "</div>";
  }

  function emptyState(title, text, ctaHref, ctaLabel, showDestaques) {
    return (
      '<section class="container empty"><div class="empty__icon" aria-hidden="true">' + ICON_CART + '</div><h1 tabindex="-1">' +
      esc(title) + "</h1><p>" + esc(text) + "</p>" +
      (ctaHref ? '<a class="btn btn--buy btn--lg" href="' + ctaHref + '">' + esc(ctaLabel) + "</a>" : "") +
      "</section>" +
      (showDestaques
        ? '<section class="container section">' + sectionHead("Destaques", "#/catalogo") + destaquesGrid(4) + "</section>"
        : "")
    );
  }

  /* ---------- páginas ---------- */

  function deptCard(cat) {
    var meta = DEPT_META[cat] || { exemplos: "" };
    var count = PRODUCTS.filter(function (p) { return p.categoria === cat; }).length;
    return (
      '<a class="dept-card" href="#/catalogo?cat=' + encodeURIComponent(cat) + '">' +
      "<strong>" + esc(cat) + "</strong>" +
      "<span>" + esc(meta.exemplos) + "</span>" +
      "<small>" + count + (count === 1 ? " produto" : " produtos") + "</small></a>"
    );
  }

  function viewHome() {
    var cats = categories();
    var deptSections = cats.map(function (cat) {
      var items = PRODUCTS.filter(function (p) { return p.categoria === cat; });
      return (
        '<section class="container section">' +
        sectionHead(cat, "#/catalogo?cat=" + encodeURIComponent(cat)) +
        '<div class="grid">' + items.map(productCard).join("") + "</div></section>"
      );
    }).join("");

    return (
      '<section class="banner"><div class="container banner__inner">' +
      '<div><h1 tabindex="-1">Setup, casa e autocuidado</h1>' +
      "<p>12 produtos em três departamentos. Frete grátis em pedidos acima de R$ 199 e pagamento por Pix, cartão ou boleto.</p></div>" +
      '<a class="btn btn--buy btn--lg" href="#/catalogo">Ver produtos</a>' +
      "</div></section>" +

      '<section class="container section">' +
      sectionHead("Departamentos") +
      '<div class="dept-grid">' + cats.map(deptCard).join("") + "</div></section>" +

      '<section class="container section">' +
      sectionHead("Destaques", "#/catalogo") +
      destaquesGrid(4) + "</section>" +

      deptSections
    );
  }

  function catalogHref(cat, q, sort) {
    var params = new URLSearchParams();
    if (cat) params.set("cat", cat);
    if (q) params.set("q", q);
    if (sort && sort !== "relevancia") params.set("ordem", sort);
    var qs = params.toString();
    return "#/catalogo" + (qs ? "?" + qs : "");
  }

  function viewCatalog(params) {
    var cat = params.get("cat") || "";
    var qRaw = params.get("q") || "";
    var q = norm(qRaw).trim();
    var sort = params.get("ordem") || "relevancia";
    if (["relevancia", "menor-preco", "maior-preco"].indexOf(sort) === -1) sort = "relevancia";

    var list = PRODUCTS.map(function (p, i) { return { p: p, i: i }; }).filter(function (entry) {
      var p = entry.p;
      var okCat = !cat || p.categoria === cat;
      var haystack = norm(p.nome + " " + p.categoria + " " + p.descricao + " " + (SEARCH_EXTRA[p.id] || ""));
      var okQ = !q || q.split(/\s+/).every(function (term) { return haystack.indexOf(term) !== -1; });
      return okCat && okQ;
    });

    if (sort === "menor-preco") list.sort(function (a, b) { return a.p.preco - b.p.preco || a.i - b.i; });
    else if (sort === "maior-preco") list.sort(function (a, b) { return b.p.preco - a.p.preco || a.i - b.i; });
    else list.sort(function (a, b) {
      return (b.p.destaque ? 1 : 0) - (a.p.destaque ? 1 : 0) || a.i - b.i;
    });
    var items = list.map(function (entry) { return entry.p; });

    var chips = ['<a class="chip' + (!cat ? " chip--active" : "") + '" href="' + catalogHref("", qRaw, sort) + '">Todos</a>'].concat(
      categories().map(function (c) {
        return (
          '<a class="chip' + (c === cat ? " chip--active" : "") + '" href="' + catalogHref(c, qRaw, sort) + '">' + esc(c) + "</a>"
        );
      })
    ).join("");

    var activeFilters = "";
    if (qRaw || cat) {
      activeFilters = '<div class="active-filters" aria-label="Filtros ativos">';
      if (qRaw) {
        activeFilters += '<a class="active-filter" href="' + catalogHref(cat, "", sort) +
          '" aria-label="Remover busca ' + esc(qRaw) + '">Busca: ' + esc(qRaw) + ' <span aria-hidden="true">×</span></a>';
      }
      if (cat) {
        activeFilters += '<a class="active-filter" href="' + catalogHref("", qRaw, sort) +
          '" aria-label="Remover departamento ' + esc(cat) + '">' + esc(cat) + ' <span aria-hidden="true">×</span></a>';
      }
      activeFilters += '<a class="active-filter active-filter--clear" href="#/catalogo">Limpar tudo</a></div>';
    }

    return (
      '<section class="container section">' +
      '<p class="breadcrumb"><a href="#/">Início</a> / Catálogo' +
      (cat ? " / " + esc(cat) : "") + "</p>" +
      '<h1 class="section__title" tabindex="-1">' + esc(cat || "Todos os produtos") + "</h1>" +
      '<div class="chips" aria-label="Filtrar por departamento">' + chips + "</div>" +
      '<form class="filters" id="filters">' +
      '<input type="hidden" name="cat" value="' + esc(cat) + '" />' +
      '<label class="filters__search">Buscar<input type="search" name="q" value="' + esc(qRaw) +
      '" placeholder="Luminária, espelho LED, fita RGB…" autocomplete="off" enterkeyhint="search" /></label>' +
      '<label class="filters__sort">Ordenar por<select name="ordem">' +
      '<option value="relevancia"' + (sort === "relevancia" ? " selected" : "") + ">Destaques</option>" +
      '<option value="menor-preco"' + (sort === "menor-preco" ? " selected" : "") + ">Menor preço</option>" +
      '<option value="maior-preco"' + (sort === "maior-preco" ? " selected" : "") + ">Maior preço</option>" +
      "</select></label>" +
      '<button class="btn btn--buy filters__submit" type="submit">Filtrar</button>' +
      "</form>" +
      activeFilters +
      '<p class="result-count">' + items.length + (items.length === 1 ? " produto" : " produtos") + "</p>" +
      (items.length
        ? '<div class="grid">' + items.map(productCard).join("") + "</div>"
        : '<div class="empty"><div class="empty__icon" aria-hidden="true">' + ICON_SEARCH +
          "</div><h2>Nenhum produto encontrado</h2><p>Confira a ortografia ou limpe os filtros para ver o catálogo completo.</p>" +
          '<a class="btn btn--buy" href="#/catalogo">Limpar filtros</a></div>' +
          '<div class="related">' + sectionHead("Destaques", "#/catalogo") + destaquesGrid(4) + "</div>") +
      "</section>"
    );
  }

  function viewProduct(slug) {
    var p = bySlug(slug);
    if (!p) return emptyState("Produto não encontrado", "Esse produto não existe ou saiu do catálogo.", "#/catalogo", "Voltar ao catálogo", true);

    var relacionados = PRODUCTS.filter(function (x) {
      return x.categoria === p.categoria && x.id !== p.id;
    }).slice(0, 4);

    return (
      '<section class="container section">' +
      '<p class="breadcrumb"><a href="#/">Início</a> / <a href="#/catalogo?cat=' + encodeURIComponent(p.categoria) + '">' +
      esc(p.categoria) + "</a> / <span>" + esc(p.nome) + "</span></p>" +
      '<div class="product">' +
      '<div class="product__media">' + productVisual(p, true) +
      '<p class="product__media-note">Imagem ilustrativa. O produto enviado pode ter pequenas variações de acabamento.</p></div>' +
      '<div class="product__info">' +
      '<p class="card__cat">' + esc(p.categoria) + "</p>" +
      '<h1 tabindex="-1">' + esc(p.nome) + "</h1>" +
      ratingHtml(p) +
      '<div class="product__price-mobile">' + priceHtml(p) + "</div>" +
      '<p class="product__desc">' + esc(p.descricao) + "</p>" +
      '<ul class="product__perks">' +
      "<li>Envio para todo o Brasil</li>" +
      "<li>Troca ou devolução em até 7 dias após o recebimento</li>" +
      "<li>Pagamento por Pix, cartão de crédito ou boleto</li>" +
      "</ul>" +
      "</div>" +
      '<aside class="buybox" aria-label="Comprar ' + esc(p.nome) + '">' +
      priceHtml(p, true) +
      '<p class="buybox__pay">Pix, cartão de crédito ou boleto</p>' +
      (p.preco >= FREE_SHIPPING
        ? '<p class="buybox__ship"><strong>Frete grátis</strong> neste produto</p>'
        : '<p class="buybox__ship">Frete calculado no checkout<br /><span>Grátis em pedidos acima de R$ 199</span></p>') +
      '<div class="qty"><span id="qty-label">Quantidade</span>' +
      '<span class="qty__controls" role="group" aria-labelledby="qty-label">' +
      '<button type="button" data-qty="-1" aria-label="Diminuir quantidade">−</button>' +
      '<input id="buy-qty" type="number" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantidade" />' +
      '<button type="button" data-qty="1" aria-label="Aumentar quantidade">+</button>' +
      "</span></div>" +
      '<button class="btn btn--buy btn--lg btn--block" type="button" data-buy-now="' + esc(p.id) + '">Comprar agora</button>' +
      '<button class="btn btn--outline btn--lg btn--block" type="button" data-add="' + esc(p.id) + '" data-from-qty="1">Adicionar ao carrinho</button>' +
      '<p class="buybox__note">Troca ou devolução em até 7 dias após o recebimento</p>' +
      "</aside></div>" +
      (relacionados.length
        ? '<div class="related">' + sectionHead("Mais de " + p.categoria, "#/catalogo?cat=" + encodeURIComponent(p.categoria)) +
          '<div class="grid">' + relacionados.map(productCard).join("") + "</div></div>"
        : "") +
      '<div class="mobile-buybar" aria-label="Comprar ' + esc(p.nome) + '">' +
      '<span class="mobile-buybar__price">' + money(p.preco) + "</span>" +
      '<button class="btn btn--outline" type="button" data-add="' + esc(p.id) + '" data-from-qty="1">Adicionar</button>' +
      '<button class="btn btn--buy" type="button" data-buy-now="' + esc(p.id) + '">Comprar agora</button>' +
      "</div>" +
      "</section>"
    );
  }

  function cartRows(cart) {
    return cart.map(function (item) {
      var p = byId(item.id);
      return (
        '<div class="cart-row">' +
        '<a class="cart-row__media" href="#/produto/' + esc(p.slug) + '" aria-label="' + esc(p.nome) + '">' + productVisual(p) + "</a>" +
        '<div class="cart-row__info"><a href="#/produto/' + esc(p.slug) + '">' + esc(p.nome) + "</a>" +
        "<span>" + esc(p.categoria) + " · " + money(p.preco) + " cada</span>" +
        '<button class="link-btn" type="button" data-cart-remove="' + esc(p.id) + '">Remover</button></div>' +
        '<div class="qty__controls" role="group" aria-label="Quantidade de ' + esc(p.nome) + '">' +
        '<button type="button" data-cart-dec="' + esc(p.id) + '" aria-label="Diminuir">−</button>' +
        '<span aria-label="Quantidade">' + item.qtd + "</span>" +
        '<button type="button" data-cart-inc="' + esc(p.id) + '" aria-label="Aumentar">+</button>' +
        "</div>" +
        '<strong class="cart-row__total">' + money(p.preco * item.qtd) + "</strong>" +
        "</div>"
      );
    }).join("");
  }

  function freeShippingSuggestion(cart, missing) {
    if (missing <= 0) return "";
    var inCart = {};
    cart.forEach(function (i) { inCart[i.id] = true; });
    var candidates = PRODUCTS.filter(function (p) { return p.preco >= missing; })
      .sort(function (a, b) { return a.preco - b.preco; });
    var suggestion = candidates.filter(function (p) { return !inCart[p.id]; })[0] || candidates[0];
    if (!suggestion) return "";
    return (
      '<div class="summary__suggest">' +
      "<p>Adicione <strong>" + esc(suggestion.nome) + "</strong> (" + money(suggestion.preco) +
      ") e este pedido ganha frete grátis.</p>" +
      '<button class="btn btn--outline btn--block" type="button" data-add="' + esc(suggestion.id) +
      '" data-rerender="1">Adicionar ao carrinho</button></div>'
    );
  }

  function orderSummary(cart, opts) {
    opts = opts || {};
    var subtotal = cartSubtotal(cart);
    var missing = FREE_SHIPPING - subtotal;
    var pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING) * 100));
    var itemsHtml = "";
    if (opts.showItems) {
      itemsHtml = '<ul class="summary__items">' + cart.map(function (item) {
        var p = byId(item.id);
        return "<li><span>" + item.qtd + "× " + esc(p.nome) + "</span><strong>" +
          money(p.preco * item.qtd) + "</strong></li>";
      }).join("") + "</ul>";
    }
    return (
      '<aside class="summary"><h2>Resumo do pedido</h2>' + itemsHtml +
      '<div class="summary__line"><span>Produtos (' + cartCount(cart) + ")</span><strong>" + money(subtotal) + "</strong></div>" +
      '<div class="summary__line"><span>Frete</span><span>' +
      (missing <= 0 ? '<strong class="summary__free-ok">Grátis</strong>' : "Calculado no checkout") + "</span></div>" +
      '<div class="ship-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + FREE_SHIPPING +
      '" aria-valuenow="' + Math.min(FREE_SHIPPING, Math.round(subtotal)) + '" aria-label="Progresso para frete grátis">' +
      '<span style="width:' + pct + '%"></span></div>' +
      (missing > 0
        ? '<p class="summary__free">Faltam <strong>' + money(missing) + "</strong> para o frete grátis.</p>"
        : '<p class="summary__free">Este pedido tem <strong>frete grátis</strong>.</p>') +
      freeShippingSuggestion(cart, missing) +
      '<div class="summary__line summary__line--total"><span>' +
      (missing <= 0 ? "Total" : "Subtotal") + "</span><strong>" + money(subtotal) + "</strong></div>" +
      (missing > 0 ? '<p class="summary__note">Frete calculado no checkout, antes da confirmação.</p>' : "") +
      '<p class="summary__install">ou em até 3x de ' + money(subtotal / 3) + " sem juros no cartão</p>" +
      (opts.showCheckoutBtn
        ? '<a class="btn btn--buy btn--block btn--lg" href="#/checkout">Finalizar compra</a>' +
          '<a class="btn btn--ghost btn--block" href="#/catalogo">Continuar comprando</a>'
        : "") +
      '<p class="summary__secure">Troca ou devolução em até 7 dias após o recebimento</p>' +
      "</aside>"
    );
  }

  function stepsHtml(current) {
    var steps = ["Carrinho", "Entrega e pagamento", "Confirmação"];
    return (
      '<ol class="steps" aria-label="Etapas da compra">' +
      steps.map(function (label, i) {
        var state = i < current ? " steps__item--done" : i === current ? " steps__item--current" : "";
        return '<li class="steps__item' + state + '"><span>' + (i + 1) + "</span>" + label + "</li>";
      }).join("") +
      "</ol>"
    );
  }

  function viewCart() {
    var cart = loadCart();
    if (!cart.length) {
      return emptyState("Seu carrinho está vazio", "Adicione produtos do catálogo para fechar o pedido.", "#/catalogo", "Ver catálogo", true);
    }
    var subtotal = cartSubtotal(cart);
    return (
      '<section class="container section"><h1 class="section__title" tabindex="-1">Carrinho</h1>' + stepsHtml(0) +
      '<div class="checkout-grid"><div class="cart-list">' + cartRows(cart) + "</div>" +
      orderSummary(cart, { showCheckoutBtn: true }) + "</div>" +
      '<div class="mobile-buybar">' +
      '<span class="mobile-buybar__price">' + money(subtotal) +
      '<small>' + (subtotal >= FREE_SHIPPING ? "Frete grátis" : "Subtotal, sem frete") + "</small></span>" +
      '<a class="btn btn--buy mobile-buybar__cta" href="#/checkout">Finalizar compra</a>' +
      "</div></section>"
    );
  }

  function viewCheckout() {
    var cart = loadCart();
    if (!cart.length) {
      return emptyState("Nada para finalizar ainda", "Adicione produtos ao carrinho antes de fechar o pedido.", "#/catalogo", "Ver catálogo", true);
    }
    var subtotal = cartSubtotal(cart);
    var summary = orderSummary(cart, { showItems: true });
    return (
      '<section class="container section"><h1 class="section__title" tabindex="-1">Finalizar compra</h1>' + stepsHtml(1) +
      '<details class="checkout-summary-mobile"><summary>' + cartCount(cart) +
      (cartCount(cart) === 1 ? " item" : " itens") + " · " +
      (subtotal >= FREE_SHIPPING ? "Total " : "Subtotal ") + money(subtotal) +
      " — ver resumo</summary>" + summary + "</details>" +
      '<div class="checkout-grid">' +
      '<form class="form" id="checkout-form" novalidate>' +
      '<fieldset class="form__card"><legend>Seus dados</legend>' +
      '<label>Nome completo<input name="nome" required autocomplete="name" autocapitalize="words" enterkeyhint="next" /></label>' +
      '<div class="form__row">' +
      '<label>E-mail<input name="email" type="email" required autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" enterkeyhint="next" /></label>' +
      '<label>WhatsApp<input name="telefone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="(34) 99999-9999" enterkeyhint="next" /></label>' +
      "</div></fieldset>" +
      '<fieldset class="form__card"><legend>Entrega</legend>' +
      '<label>CEP<input name="cep" required inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9" enterkeyhint="next" /></label>' +
      '<label>Endereço<input name="endereco" required autocomplete="street-address" autocapitalize="words" placeholder="Rua, número e complemento" enterkeyhint="next" /></label>' +
      '<div class="form__row form__row--city">' +
      '<label>Cidade<input name="cidade" required autocomplete="address-level2" autocapitalize="words" enterkeyhint="next" /></label>' +
      '<label>UF<input name="uf" required maxlength="2" autocomplete="address-level1" autocapitalize="characters" placeholder="MG" enterkeyhint="done" /></label>' +
      "</div></fieldset>" +
      '<fieldset class="form__card"><legend>Pagamento</legend>' +
      '<label class="pay-option"><input type="radio" name="pagamento" value="pix" checked />' +
      "<span><strong>Pix</strong><small>Pagamento pelo aplicativo do seu banco</small></span></label>" +
      '<label class="pay-option"><input type="radio" name="pagamento" value="cartao" />' +
      "<span><strong>Cartão de crédito</strong><small>Em até 3x sem juros</small></span></label>" +
      '<label class="pay-option"><input type="radio" name="pagamento" value="boleto" />' +
      "<span><strong>Boleto bancário</strong><small>Pagamento em banco ou aplicativo</small></span></label>" +
      '<p class="form__note"><strong>Loja em demonstração:</strong> o pagamento ainda não está ativo e ' +
      "<strong>nenhum valor será cobrado</strong>. Os preços e o parcelamento são os valores planejados de venda.</p>" +
      "</fieldset>" +
      '<p class="form__error" id="checkout-error" role="alert" hidden></p>' +
      '<button class="btn btn--buy btn--lg btn--block" type="submit">Registrar pedido (demonstração) · ' + money(subtotal) + "</button>" +
      "</form>" +
      '<div class="checkout-summary-desktop">' + summary + "</div>" +
      "</div>" +
      '<div class="mobile-buybar">' +
      '<span class="mobile-buybar__price">' + money(subtotal) +
      '<small>' + (subtotal >= FREE_SHIPPING ? "Total, frete grátis" : "Subtotal, sem frete") + "</small></span>" +
      '<button class="btn btn--buy mobile-buybar__cta" type="submit" form="checkout-form">Registrar pedido</button>' +
      "</div></section>"
    );
  }

  function viewSimple(title, paragraphs) {
    return (
      '<section class="container section prose"><h1 class="section__title" tabindex="-1">' + esc(title) + "</h1>" +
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

  var ROUTE_META = {
    "/": ["ZIEZO Store — Setup, Casa e Autocuidado",
      "Produtos para setup, casa e autocuidado com envio para todo o Brasil. Frete grátis em pedidos acima de R$ 199. Pague no Pix, cartão ou boleto."],
    "/catalogo": ["Catálogo completo | ZIEZO Store",
      "Todos os produtos da ZIEZO Store: Setup & Tech, Casa & Organização e Beleza & Autocuidado. Frete grátis acima de R$ 199 e troca em até 7 dias."],
    "/carrinho": ["Carrinho | ZIEZO Store", "Carrinho de compras da ZIEZO Store."],
    "/checkout": ["Finalizar compra | ZIEZO Store", "Finalize sua compra na ZIEZO Store."],
    "/sobre": ["Sobre a ZIEZO | ZIEZO Store",
      "A ZIEZO Store vende produtos de setup, casa e autocuidado, com envio para todo o Brasil."],
    "/contato": ["Contato e ajuda | ZIEZO Store",
      "Fale com a ZIEZO Store: dúvidas sobre pedidos, trocas e produtos."],
    "/trocas": ["Trocas e devoluções | ZIEZO Store",
      "Você pode desistir da compra em até 7 dias após o recebimento, conforme o Código de Defesa do Consumidor."],
  };
  var CAT_META = {
    "Setup & Tech": ["Setup & Tech — iluminação e organização | ZIEZO Store",
      "Light bar para monitor, fita LED RGB, suporte de headset e organizador de cabos. Envio para todo o Brasil."],
    "Casa & Organização": ["Casa & Organização | ZIEZO Store",
      "Luminárias com sensor, escova de limpeza elétrica e organizadores para cozinha e gavetas. Frete grátis em pedidos acima de R$ 199."],
    "Beleza & Autocuidado": ["Beleza & Autocuidado | ZIEZO Store",
      "Espelho LED portátil, escova facial elétrica e nécessaire organizadora para casa ou viagem."],
  };

  function render() {
    var route = parseRoute();
    var path = route.path;
    var html;
    var meta = ROUTE_META[path] || ["Página não encontrada | ZIEZO Store", "O endereço acessado não existe nesta loja."];

    if (path === "/" || path === "") html = viewHome();
    else if (path === "/catalogo") {
      html = viewCatalog(route.params);
      var cat = route.params.get("cat") || "";
      if (CAT_META[cat]) meta = CAT_META[cat];
    } else if (path.indexOf("/produto/") === 0) {
      var slug = decodeURIComponent(path.slice(9));
      html = viewProduct(slug);
      var p = bySlug(slug);
      if (p) {
        meta = [p.nome + " | ZIEZO Store",
          p.descricao + " — " + money(p.preco) + " na ZIEZO Store."];
      }
    } else if (path === "/carrinho") html = viewCart();
    else if (path === "/checkout") html = viewCheckout();
    else if (path === "/sobre") {
      html = viewSimple("Sobre a ZIEZO", [
        "A ZIEZO Store vende produtos de setup, casa e autocuidado em três departamentos: Setup &amp; Tech, Casa &amp; Organização e Beleza &amp; Autocuidado.",
        "O catálogo inicial tem 12 produtos, com envio para todo o Brasil, frete grátis em pedidos acima de R$ 199 e troca ou devolução em até 7 dias após o recebimento.",
      ]);
    } else if (path === "/contato") {
      html = viewSimple("Contato", [
        "Dúvida sobre um produto ou um pedido? Fale com a gente:",
        'E-mail: <a href="mailto:ziezomkt@gmail.com"><strong>ziezomkt@gmail.com</strong></a><br />' +
        'WhatsApp: <a href="https://wa.me/5534991852876" target="_blank" rel="noopener"><strong>(34) 99185-2876</strong></a>',
        "Respondemos em dias úteis.",
      ]);
    } else if (path === "/trocas") {
      html = viewSimple("Trocas e devoluções", [
        "Você pode desistir da compra em até 7 dias corridos após o recebimento do produto, conforme o Código de Defesa do Consumidor.",
        "Para trocar ou devolver, fale com a gente pela <a href=\"#/contato\">página de contato</a> informando o número do pedido. O produto deve estar sem uso e na embalagem original.",
      ]);
    } else {
      html = emptyState("Página não encontrada", "O endereço que você acessou não existe nesta loja.", "#/", "Voltar ao início", true);
    }

    app.innerHTML = html;
    setMeta(meta[0], meta[1]);
    updateCartBadge();
    closeMenu();
    if (document.body && document.body.classList) {
      document.body.classList.toggle("has-sticky-bar", !!app.querySelector(".mobile-buybar"));
    }
    bindPageEvents();

    if (path !== lastPath) {
      window.scrollTo(0, 0);
      var heading = app.querySelector("h1");
      if (heading && lastPath !== null && heading.focus) {
        try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
      }
    }
    lastPath = path;
  }

  function applyFilters(form) {
    var data = new FormData(form);
    var cat = String(data.get("cat") || "").trim();
    var q = String(data.get("q") || "").trim();
    var sort = String(data.get("ordem") || "relevancia").trim();
    var target = catalogHref(cat, q, sort);
    if (location.hash === target) render();
    else location.hash = target;
  }

  function maskPhone(value) {
    var d = value.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }

  function maskCep(value) {
    var d = value.replace(/\D/g, "").slice(0, 8);
    return d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d;
  }

  function bindPageEvents() {
    var filters = document.getElementById("filters");
    if (filters) {
      filters.addEventListener("submit", function (ev) {
        ev.preventDefault();
        applyFilters(filters);
      });
      var sortSelect = filters.querySelector('select[name="ordem"]');
      if (sortSelect) {
        sortSelect.addEventListener("change", function () { applyFilters(filters); });
      }
    }

    var checkout = document.getElementById("checkout-form");
    if (checkout) {
      var phone = checkout.querySelector('input[name="telefone"]');
      if (phone) phone.addEventListener("input", function () { phone.value = maskPhone(phone.value); });
      var cep = checkout.querySelector('input[name="cep"]');
      if (cep) cep.addEventListener("input", function () { cep.value = maskCep(cep.value); });
      var uf = checkout.querySelector('input[name="uf"]');
      if (uf) uf.addEventListener("input", function () { uf.value = uf.value.toUpperCase().replace(/[^A-Z]/g, ""); });

      checkout.addEventListener("input", function (ev) {
        if (ev.target.removeAttribute) ev.target.removeAttribute("aria-invalid");
      });

      checkout.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var errorEl = document.getElementById("checkout-error");
        var invalid = null;
        var fields = checkout.querySelectorAll("input[required]");
        for (var i = 0; i < fields.length; i++) {
          if (!fields[i].checkValidity()) { invalid = fields[i]; break; }
        }
        if (invalid) {
          var label = invalid.closest ? invalid.closest("label") : null;
          var labelText = label ? label.childNodes[0].textContent.trim() : "campo obrigatório";
          errorEl.textContent = "Preencha o campo \"" + labelText + "\" para continuar.";
          errorEl.hidden = false;
          invalid.setAttribute("aria-invalid", "true");
          if (invalid.scrollIntoView) invalid.scrollIntoView({ block: "center" });
          invalid.focus();
          return;
        }
        errorEl.hidden = true;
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
        var payLabel = { pix: "Pix", cartao: "cartão de crédito", boleto: "boleto" }[order.pagamento] || order.pagamento;
        app.innerHTML =
          '<section class="container empty"><div class="empty__icon" aria-hidden="true">' + ICON_PACKAGE + "</div>" +
          '<h1 tabindex="-1">Pedido ' + esc(order.codigo) + " registrado</h1>" +
          "<p>Obrigado, " + esc(order.nome.split(" ")[0]) + ". Total de <strong>" + money(order.total) +
          "</strong> via " + esc(payLabel) + ".</p>" +
          "<p>Esta é uma demonstração: nenhum valor foi cobrado e o pedido não será enviado.</p>" +
          '<a class="btn btn--buy btn--lg" href="#/catalogo">Continuar comprando</a></section>';
        setMeta("Pedido registrado | ZIEZO Store", "Pedido registrado na ZIEZO Store.");
        if (document.body && document.body.classList) document.body.classList.remove("has-sticky-bar");
        window.scrollTo(0, 0);
        var heading = app.querySelector("h1");
        if (heading && heading.focus) {
          try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
        }
      });
    }
  }

  /* ---------- eventos globais ---------- */

  document.addEventListener("click", function (ev) {
    var toastAction = ev.target.closest("[data-toast-action]");
    if (toastAction) {
      var action = (toastEl._actions || [])[Number(toastAction.getAttribute("data-toast-action"))];
      if (action && action.onClick) action.onClick();
      return;
    }
    if (ev.target.closest(".toast__action")) { toastEl.hidden = true; return; }

    var add = ev.target.closest("[data-add]");
    if (add) {
      var qtd = 1;
      if (add.hasAttribute("data-from-qty")) {
        var input = document.getElementById("buy-qty");
        qtd = Math.max(1, Math.min(99, parseInt(input && input.value, 10) || 1));
      }
      addToCart(add.getAttribute("data-add"), qtd);
      if (add.hasAttribute("data-rerender")) render();
      return;
    }

    var buyNow = ev.target.closest("[data-buy-now]");
    if (buyNow) {
      var input2 = document.getElementById("buy-qty");
      var qtd2 = Math.max(1, Math.min(99, parseInt(input2 && input2.value, 10) || 1));
      addToCart(buyNow.getAttribute("data-buy-now"), qtd2, true);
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
      if (remove) removeFromCart(id);
      else setQty(id, current.qtd + (inc ? 1 : -1));
    }
  });

  var skipLink = document.querySelector(".skip-link");
  if (skipLink) {
    skipLink.addEventListener("click", function (ev) {
      ev.preventDefault();
      var main = document.getElementById("conteudo");
      if (main) {
        if (main.scrollIntoView) main.scrollIntoView();
        if (main.focus) {
          try { main.focus({ preventScroll: true }); } catch (e) { main.focus(); }
        }
      }
    });
  }

  var headerSearch = document.getElementById("header-search");
  if (headerSearch) {
    headerSearch.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var q = String(new FormData(headerSearch).get("q") || "").trim();
      var target = "#/catalogo" + (q ? "?q=" + encodeURIComponent(q) : "");
      if (location.hash === target) render();
      else location.hash = target;
    });
  }

  var menuBtn = document.getElementById("menu-btn");
  var menu = document.getElementById("menu");

  function closeMenu() {
    if (menu) menu.classList.remove("nav--open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.classList.toggle("nav--open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeMenu();
    });
  }

  var anoEl = document.getElementById("ano");
  if (anoEl) anoEl.textContent = String(new Date().getFullYear());
  window.addEventListener("hashchange", render);
  render();
})();
