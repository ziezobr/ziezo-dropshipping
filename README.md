# ZIEZO Store — Dropshipping

Site/loja de dropshipping da ZIEZO, com três departamentos —
**Setup & Tech**, **Casa & Organização** e **Beleza & Autocuidado**
(decisão e estratégia em [docs/NICHO-E-PRODUTOS.md](docs/NICHO-E-PRODUTOS.md)).
Estrutura completa e funcional,
sem dependências e sem etapa de build: é HTML + CSS + JavaScript puro,
pronto para publicar em qualquer hospedagem estática (GitHub Pages,
Cloudflare Pages, Netlify etc.).

## O que já funciona

- **Home** com destaque, categorias, mais vendidos e benefícios
- **Catálogo** com busca, filtro por categoria e ordenação (preço/avaliação)
- **Página de produto** com descrição, avaliação, quantidade e relacionados
- **Carrinho** persistente (localStorage): adicionar, alterar quantidade, remover
- **Checkout** com dados do cliente, endereço e forma de pagamento
  (estrutura pronta para conectar o gateway — nesta versão é demonstração,
  nenhum valor é cobrado)
- Layout **responsivo** (PC e celular), menu mobile e acessibilidade básica

## Como rodar localmente

Abra o `index.html` no navegador, ou sirva a pasta:

```bash
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

## Como trocar os produtos

Edite **apenas** `assets/js/products.js`. Cada produto tem nome, categoria
(o departamento), preço, preço antigo, descrição e um campo `imagem` —
quando você colocar a URL da foto real, ela substitui o visual provisório
em gradiente. A linha atual é o planejamento inicial: cada produto só vai
à venda após a validação de fornecedor descrita em
[docs/NICHO-E-PRODUTOS.md](docs/NICHO-E-PRODUTOS.md).

## Estrutura

```
index.html              página principal (todas as telas são rotas por hash)
404.html                redireciona rotas desconhecidas para a home
assets/css/styles.css   estilos
assets/js/products.js   catálogo de produtos (edite aqui)
assets/js/app.js        rotas, telas e carrinho
docs/NICHO-E-PRODUTOS.md  decisão dos 3 departamentos, linha inicial e fornecedores
docs/ROADMAP.md         próximos passos para virar loja de verdade
```

## Próximos passos

Ver [docs/ROADMAP.md](docs/ROADMAP.md): nicho/produtos reais, gateway de
pagamento (Pix/cartão), fornecedor, domínio e publicação.
