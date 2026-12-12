/* GERADOR DE PÁGINAS (uso do desenvolvedor — o cliente NÃO precisa disto para abrir ou usar o site)
   Gera as páginas HTML completas, o sitemap.xml, o robots.txt e o llms.txt a partir de assets/js/dados.js
   (ou, se o Supabase estiver configurado em config.js, a partir dos imóveis publicados no banco).
   Uso: node ferramentas/gerar.js */
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const js = (f) => require(path.join(raiz, 'assets/js', f));
js('config.js'); js('dados.js'); js('montar.js'); js('paginas.js');
const { CN_CONFIG: cfg, CN_DADOS: dados, CN, CN_PAGINAS: P } = globalThis;
const { esc, I } = CN;

const dominio = cfg.dominio.replace(/\/$/, '');
const escreve = (arq, txt) => { fs.mkdirSync(path.dirname(path.join(raiz, arq)), { recursive: true }); fs.writeFileSync(path.join(raiz, arq), txt); };
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

async function carregar() {
  let imoveis = dados.imoveis, conteudo = dados.conteudo;
  if (cfg.supabaseUrl && cfg.supabaseChavePublica) {
    try {
      const h = { apikey: cfg.supabaseChavePublica, Authorization: 'Bearer ' + cfg.supabaseChavePublica };
      const a = await (await fetch(cfg.supabaseUrl + '/rest/v1/imoveis?select=dados&publicado=eq.true', { headers: h })).json();
      const c = await (await fetch(cfg.supabaseUrl + '/rest/v1/conteudo?id=eq.1&select=dados', { headers: h })).json();
      if (Array.isArray(a)) imoveis = a.map((x) => x.dados);
      if (c[0]) conteudo = { ...conteudo, ...c[0].dados };
      console.log('Dados lidos do Supabase:', imoveis.length, 'imóveis.');
    } catch (e) { console.warn('Supabase indisponível, usando dados.js:', e.message); }
  }
  const slugs = new Set(imoveis.map((p) => p.slug));
  return { imoveis: imoveis.map((p) => ({ ...p, estatica: slugs.has(p.slug) })), conteudo };
}

function pagina({ arq, titulo, desc, corpo, classe = '', ativo = '', og = 'img/og.jpg', schema = [], noindex = false, preload = [] }) {
  const r = '../'.repeat(arq.split('/').length - 1);
  const url = `${dominio}/${arq === 'index.html' ? '' : arq}`;
  const robots = cfg.demonstracao || noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow, max-image-preview:large">';
  const t = esc(titulo.length > 60 ? titulo.slice(0, 57) + '…' : titulo);
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title>
<meta name="description" content="${esc(desc)}">
${robots}
<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#f4f4f2">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Casa Nativa">
<meta property="og:title" content="${t}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(/^https?:/.test(og) ? og : dominio + '/' + og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}favicon.svg" type="image/svg+xml">
<link rel="manifest" href="${r}manifest.webmanifest">
${preload.map((p) => `<link rel="preload" as="image" href="${r}${p}">`).join('\n')}
<link rel="stylesheet" href="${r}assets/css/site.css">
<script>document.documentElement.classList.add('js');if(/^https?:/.test(location.protocol)){['manrope-latin-500-normal','instrument-serif-latin-400-normal'].forEach(function(f){var l=document.createElement('link');l.rel='preload';l.as='font';l.type='font/woff2';l.crossOrigin='';l.href='${r}assets/fontes/'+f+'.woff2';document.head.appendChild(l)})}</script>
${schema.map(json).join('\n')}
</head>
<body class="${classe}" data-raiz="${r}" data-pagina="${esc(arq.replace(/\.html$/, '').replace(/^imovel\/.*/, 'imovel'))}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${CN.cabecalho(r, ativo)}
<main id="conteudo">
${corpo(r)}
</main>
${CN.rodape(r, ctx.conteudo, P.cidades(ctx.imoveis))}
<script src="${r}assets/js/config.js"></script>
<script src="${r}assets/js/dados.js"></script>
<script src="${r}assets/js/montar.js"></script>
<script src="${r}assets/js/paginas.js"></script>
<script src="${r}assets/js/banco.js"></script>
<script src="${r}assets/js/app.js"></script>
</body>
</html>
`;
}

let ctx;
const abs = (u) => `${dominio}/${u}`;
const cidadesTxt = () => P.cidades(ctx.imoveis);

function schemaAgente() {
  const c = ctx.conteudo;
  const a = {
    '@context': 'https://schema.org', '@type': 'RealEstateAgent', '@id': dominio + '/#imobiliaria', name: 'Casa Nativa', url: dominio + '/',
    description: 'Curadoria de casas, apartamentos e coberturas para comprar ou alugar.',
    areaServed: cidadesTxt().map((n) => ({ '@type': 'City', name: n })),
    image: abs('img/og.jpg')
  };
  // Dados de contato só entram no Google quando forem reais (demonstracao = false em config.js).
  if (!cfg.demonstracao) { if (c.telefone) a.telephone = c.telefone; if (c.email) a.email = c.email; }
  return a;
}
const schemaSite = () => ({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Casa Nativa', url: dominio + '/', inLanguage: 'pt-BR', potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: dominio + '/imoveis.html?q={busca}' }, 'query-input': 'required name=busca' } });
const schemaMigalhas = (itens) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: itens.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) });

function schemaImovel(p) {
  const tipoSchema = { Casa: 'SingleFamilyResidence', Apartamento: 'Apartment', Cobertura: 'Apartment' }[p.tipo] || 'Residence';
  const disp = { disponivel: 'https://schema.org/InStock', reservado: 'https://schema.org/LimitedAvailability', vendido: 'https://schema.org/SoldOut', alugado: 'https://schema.org/SoldOut' }[p.status];
  const oferta = {
    '@type': 'Offer', availability: disp, url: abs(`imovel/${p.slug}.html`), priceCurrency: 'BRL',
    ...(p.finalidade === 'aluguel' ? { priceSpecification: { '@type': 'UnitPriceSpecification', price: p.preco, priceCurrency: 'BRL', unitCode: 'MON' } } : { price: p.preco }),
    itemOffered: {
      '@type': tipoSchema, name: p.titulo, numberOfBedrooms: p.quartos, numberOfBathroomsTotal: p.banheiros,
      floorSize: { '@type': 'QuantitativeValue', value: p.area, unitCode: 'MTK' },
      address: { '@type': 'PostalAddress', addressLocality: p.cidade, addressRegion: p.uf, addressCountry: 'BR' },
      ...(p.vagas ? { amenityFeature: [{ '@type': 'LocationFeatureSpecification', name: 'Vagas de garagem', value: p.vagas }] } : {})
    }
  };
  return {
    '@context': 'https://schema.org', '@type': 'RealEstateListing', name: `${p.titulo} — ${p.codigo}`, description: p.resumo || p.descricao.slice(0, 200),
    url: abs(`imovel/${p.slug}.html`), image: p.fotos.map((f) => abs(f)), inLanguage: 'pt-BR', mainEntity: oferta
  };
}

(async () => {
  ctx = await carregar();
  const publicos = P.publicos(ctx.imoveis);
  const c = ctx.conteudo;
  const arquivos = [];
  const sai = (o) => { arquivos.push(o.arq); escreve(o.arq, pagina(o)); };

  /* ---------- Início ---------- */
  const palavra = 'Nativa'.split('').map((l, i) => `<span style="--i:${i}">${l}</span>`).join('');
  const optsTipo = P.tipos.map((t) => `<option>${t}</option>`).join('');
  sai({
    arq: 'index.html', classe: 'home', ativo: 'index.html', preload: ['img/mata-1.webp', 'img/hero-frente.webp'],
    titulo: 'Casa Nativa | Imóveis para comprar e alugar',
    desc: 'Curadoria de casas, apartamentos e coberturas para comprar ou alugar, com atendimento próximo do primeiro contato à entrega das chaves.',
    schema: [schemaAgente(), schemaSite(), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: P.faq(c, ctx.imoveis).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
    corpo: (r) => `
<section class="hero" aria-label="Apresentação">
<img class="f" src="${r}img/mata-1.webp" alt="" width="1920" height="1280" fetchpriority="high">
<p class="gigante" aria-hidden="true">${palavra}</p>
<img class="f f-frente" src="${r}img/hero-frente.webp" alt="Casa contemporânea de madeira e metal escuro ao entardecer, com árvore centenária no jardim" width="1920" height="1280">
<div class="hero-prova"><i>${I.marca}</i><span><b data-n-imoveis>${publicos.length} imóveis</b>em curadoria agora</span></div>
<div class="hero-corpo">
<div class="hero-dupla">
<h1><span data-c="heroTitulo">${esc(c.heroTitulo)}</span> <em data-c="heroDestaque">${esc(c.heroDestaque)}</em></h1>
<div class="hero-lado"><p data-c="heroTexto">${esc(c.heroTexto)}</p>
<div class="hero-botoes"><a class="btn btn-azul" href="${r}imoveis.html">Ver imóveis ${I.seta}</a><a class="btn btn-vidro" href="${r}contato.html">Falar com um consultor</a></div></div>
</div>
<form class="busca" action="${r}imoveis.html" method="get" role="search" aria-label="Buscar imóveis">
<div class="busca-abas" role="radiogroup" aria-label="Finalidade"><label><input type="radio" name="finalidade" value="venda" checked><span>Comprar</span></label><label><input type="radio" name="finalidade" value="aluguel"><span>Alugar</span></label></div>
<div class="busca-barra">
<label><small>Localização</small><input name="q" placeholder="Bairro, cidade ou código" autocomplete="off"></label>
<label><small>Tipo de imóvel</small><select name="tipo"><option value="">Todos</option>${optsTipo}</select></label>
<label><small>Preço máximo</small><select name="max" data-preco-max><option value="">Qualquer valor</option><option value="1000000">até R$ 1 mi</option><option value="2000000">até R$ 2 mi</option><option value="3000000">até R$ 3 mi</option><option value="5000000">até R$ 5 mi</option></select></label>
<label><small>Quartos</small><select name="quartos"><option value="">Todos</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option></select></label>
<button class="btn btn-azul" type="submit">${I.busca} Buscar</button>
</div></form>
</div>
</section>

<section class="sec" id="sobre"><div class="limite sobre">
<div class="eyebrow rv">${I.marca} Sobre nós</div>
<div><h2 class="t-sec rv"><span data-c="sobreTitulo">${esc(c.sobreTitulo)}</span> <em data-c="sobreDestaque">${esc(c.sobreDestaque)}</em></h2>
<p class="lead rv" data-c="sobreTexto">${esc(c.sobreTexto)}</p>
<div class="numeros rv" data-numeros>${P.numeros(ctx.imoveis, c)}</div></div>
</div></section>

<section class="sec" style="padding-top:0"><div class="limite">
<div class="sec-cab rv"><div><div class="eyebrow" style="margin-bottom:16px">${I.marca} Tipos de imóvel</div><h2 class="t-sec">Encontre o imóvel que <em>combina com você.</em></h2></div><p>De casas com jardim a coberturas e apartamentos urbanos, reunimos opções para cada momento da vida.</p></div>
<div class="mosaico rv">
<a href="${r}imoveis.html?tipo=Casa"><img src="${r}img/mata-2.webp" alt="" loading="lazy" width="1400" height="900"><span>Casas</span><i>${I.diag}</i></a>
<a href="${r}imoveis.html?tipo=Apartamento"><img src="${r}img/horizonte-2.webp" alt="" loading="lazy" width="1400" height="900"><span>Apartamentos</span><i>${I.diag}</i></a>
<a href="${r}imoveis.html?tipo=Cobertura"><img src="${r}img/luz-2.webp" alt="" loading="lazy" width="1400" height="900"><span>Coberturas</span><i>${I.diag}</i></a>
<a href="${r}imoveis.html?finalidade=aluguel"><img src="${r}img/patio-3.webp" alt="" loading="lazy" width="1400" height="900"><span>Para alugar</span><i>${I.diag}</i></a>
</div></div></section>

<section class="sec" style="padding-top:0" id="destaques"><div class="limite">
<div class="sec-cab rv"><div><div class="eyebrow" style="margin-bottom:16px">${I.marca} Imóveis em destaque</div><h2 class="t-sec">Selecionados <em>a dedo,</em><br>prontos para você.</h2></div>
<div style="display:flex;gap:14px;align-items:center"><a class="btn btn-linha" href="${r}imoveis.html">Ver todos ${I.seta}</a><div class="setas" role="group" aria-label="Rolar destaques"><button type="button" data-rolar="-1" aria-label="Anteriores">${I.seta}</button><button type="button" data-rolar="1" aria-label="Próximos">${I.seta}</button></div></div></div>
<div class="trilho" data-destaques tabindex="0" aria-label="Imóveis em destaque">${P.destaques(ctx.imoveis, r)}</div>
</div></section>

<section class="escuro"><div class="limite escuro-grid">
<div><div class="eyebrow rv">${I.marca} Por que a Casa Nativa</div><h2 class="t-sec rv" style="margin-top:18px">Menos opções, <em>melhores encontros.</em></h2>
<ol class="pontos rv">
<li><b>01</b><h3>Curadoria antes do anúncio</h3><p>Visitamos cada imóvel e só o apresentamos quando faz sentido para quem procura.</p></li>
<li><b>02</b><h3>Documentação conferida</h3><p>Matrícula, débitos e condições são revisados antes da proposta, sem surpresas no fim.</p></li>
<li><b>03</b><h3>Acompanhamento até as chaves</h3><p>Um consultor cuida de visitas, negociação e contratos, do primeiro contato à entrega.</p></li>
</ol></div>
<div class="escuro-foto rv"><img src="${r}img/lago-2.webp" alt="Sala ampla com parede de madeira e portas de vidro abertas para o jardim" loading="lazy" width="1400" height="1100"></div>
</div></section>

<section class="sec"><div class="limite">
<div class="sec-cab rv"><div><div class="eyebrow" style="margin-bottom:16px">${I.marca} Onde atuamos</div><h2 class="t-sec">Regiões <em>de atuação.</em></h2></div><p>Escolha uma cidade para ver os imóveis disponíveis.</p></div>
<nav class="regioes rv" aria-label="Cidades atendidas" data-regioes>${P.regioes(ctx.imoveis, r)}</nav>
</div></section>

<section class="sec" style="padding-top:0"><div class="limite"><div class="anuncie rv">
<div class="anuncie-foto"><img src="${r}img/patio-2.webp" alt="Fachada de madeira clara com pátio de pedra" loading="lazy" width="1400" height="900"></div>
<div class="anuncie-txt"><div class="eyebrow">${I.marca} Para proprietários</div><h2 class="t-sec">Seu imóvel nas <em>melhores mãos.</em></h2><p>Fotografamos, avaliamos e apresentamos o seu imóvel para quem realmente procura. Conte o que você quer vender ou alugar e retornamos com uma proposta de trabalho.</p><a class="btn btn-claro" href="${r}anunciar.html">Quero anunciar ${I.seta}</a></div>
</div></div></section>

<section class="sec" style="padding-top:0"><div class="limite"><figure class="depo rv" data-depo>
<div class="eyebrow" style="justify-content:center">${I.marca} Palavras de quem encontrou</div>
<blockquote><p>“${esc(P.depoimentos(c)[0].texto)}”</p></blockquote>
<figcaption>${esc(P.depoimentos(c)[0].autor)} · ${esc(P.depoimentos(c)[0].contexto)}</figcaption>
<div class="depo-pontos" role="group" aria-label="Depoimentos"></div></figure></div></section>

<section class="sec faq" style="padding-top:0"><div class="limite faq-grid">
<div class="rv"><div class="eyebrow" style="margin-bottom:16px">${I.marca} Perguntas frequentes</div><h2 class="t-sec">Antes de <em>começar.</em></h2></div>
<div class="rv" data-faq>${P.faqHtml(c, ctx.imoveis)}</div>
</div></section>`
  });

  /* ---------- Imóveis (busca) ---------- */
  const optCidades = P.cidades(ctx.imoveis).map((n) => `<option>${esc(n)}</option>`).join('');
  const nums = (n, suf) => [1, 2, 3, 4, 5].slice(0, n).map((v) => `<option value="${v}">${v}+${suf}</option>`).join('');
  sai({
    arq: 'imoveis.html', ativo: 'imoveis.html',
    titulo: 'Imóveis para comprar e alugar | Casa Nativa',
    desc: 'Busque casas, apartamentos e coberturas para comprar ou alugar. Filtre por cidade, bairro, preço, quartos, suítes, vagas e área.',
    schema: [schemaMigalhas([['Início', dominio + '/'], ['Imóveis', dominio + '/imoveis.html']])],
    corpo: (r) => `<div class="limite">
<header class="pag-cab"><div class="eyebrow">${I.marca} Catálogo</div><h1>Imóveis com <em>histórias para viver.</em></h1></header>
<div class="res">
<button class="btn btn-linha filtros-btn" type="button" aria-expanded="false" aria-controls="filtros">Filtrar imóveis</button>
<form class="filtros" id="filtros" aria-label="Filtros" onsubmit="return false">
<h2>Filtrar</h2>
<div class="f-abas" role="radiogroup" aria-label="Finalidade"><label><input type="radio" name="finalidade" value="" checked><span>Todos</span></label><label><input type="radio" name="finalidade" value="venda"><span>Comprar</span></label><label><input type="radio" name="finalidade" value="aluguel"><span>Alugar</span></label></div>
<label>Localização ou título<input name="q" placeholder="Bairro, cidade..." autocomplete="off"></label>
<label>Tipo de imóvel<select name="tipo"><option value="">Todos</option>${P.tipos.map((t) => `<option>${t}</option>`).join('')}</select></label>
<label>Cidade<select name="cidade"><option value="">Todas</option>${optCidades}</select></label>
<label>Bairro<input name="bairro" placeholder="Ex.: Jardins" autocomplete="off"></label>
<div class="f-par"><label>Preço mínimo<input name="min" type="number" min="0" step="1000" inputmode="numeric" placeholder="R$"></label><label>Preço máximo<input name="max" type="number" min="0" step="1000" inputmode="numeric" placeholder="R$"></label></div>
<div class="f-par"><label>Quartos<select name="quartos"><option value="">Todos</option>${nums(5, '')}</select></label><label>Suítes<select name="suites"><option value="">Todas</option>${nums(4, '')}</select></label></div>
<div class="f-par"><label>Vagas<select name="vagas"><option value="">Todas</option>${nums(4, '')}</select></label><label>Área mínima (m²)<input name="area" type="number" min="0" step="10" inputmode="numeric"></label></div>
<label>Código do imóvel<input name="codigo" placeholder="Ex.: CN-101" autocomplete="off"></label>
<div class="f-acoes"><button class="link-limpar" type="button" data-limpar>Limpar filtros</button></div>
</form>
<section aria-live="polite">
<div class="res-topo"><p data-total>${publicos.length} imóveis</p><label>Ordenar por <select name="ordem" data-ordem><option value="relevancia">Relevância</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option><option value="area">Maior área</option></select></label></div>
<div class="grade" data-lista>${publicos.map((p) => CN.cartao(p, r)).join('')}</div>
<div class="mais" data-mais hidden><button class="btn btn-linha" type="button">Mostrar mais imóveis</button></div>
</section></div></div>`
  });

  /* ---------- Imóvel (modelo dinâmico) ---------- */
  sai({
    arq: 'imovel.html', ativo: 'imoveis.html', noindex: true,
    titulo: 'Imóvel | Casa Nativa', desc: 'Detalhes do imóvel: fotos, características, localização e contato.',
    corpo: () => `<div class="limite"><div class="vazio" data-carregando><p>Carregando imóvel…</p></div></div>`
  });

  /* ---------- Imóveis (páginas indexáveis) ---------- */
  for (const p of ctx.imoveis.filter((x) => x.publicado && !x.arquivado)) {
    const acao = p.finalidade === 'aluguel' ? 'Alugar' : 'Comprar';
    const t = `${p.tipo} ${p.finalidade === 'aluguel' ? 'para alugar' : 'à venda'} em ${p.bairro}, ${p.cidade} | ${p.codigo}`;
    sai({
      arq: `imovel/${p.slug}.html`, ativo: 'imoveis.html', titulo: t, og: p.fotos[0],
      desc: `${p.titulo}: ${p.tipo.toLowerCase()} com ${p.area} m², ${p.quartos} quartos, ${p.suites} suítes e ${p.vagas} vagas em ${p.bairro}, ${p.cidade}. ${CN.preco(p)}. Código ${p.codigo}.`.slice(0, 300),
      schema: [schemaImovel(p), schemaMigalhas([['Início', dominio + '/'], ['Imóveis', dominio + '/imoveis.html'], [p.cidade, `${dominio}/imoveis.html?cidade=${encodeURIComponent(p.cidade)}`], [p.titulo, abs(`imovel/${p.slug}.html`)]])],
      preload: [], classe: 'pg-imovel',
      corpo: (r) => `<div data-imovel-id="${esc(p.id)}">${CN.paginaImovel(p, r, ctx.imoveis.filter((x) => x.publicado && !x.arquivado))}</div>`
    });
    void acao;
  }

  /* ---------- Sobre ---------- */
  sai({
    arq: 'sobre.html', ativo: 'sobre.html', titulo: 'Sobre a Casa Nativa | Curadoria imobiliária',
    desc: 'Conheça a Casa Nativa, uma curadoria imobiliária que prefere poucas e boas opções, com atendimento próximo até a entrega das chaves.',
    schema: [schemaAgente(), schemaMigalhas([['Início', dominio + '/'], ['Sobre', dominio + '/sobre.html']])],
    corpo: (r) => `<div class="limite"><header class="pag-cab"><div class="eyebrow">${I.marca} Sobre nós</div><h1>Um lar é onde <em>a vida acontece.</em></h1></header>
<div class="escuro-grid" style="padding-bottom:clamp(50px,8vw,110px)"><div class="escuro-foto" style="aspect-ratio:4/3"><img src="${r}img/luz-1.webp" alt="Sala iluminada com janelas altas e sofá de couro" width="1400" height="1050"></div>
<div class="texto"><p class="lead" data-c="sobreTexto">${esc(c.sobreTexto)}</p><p>Trabalhamos com poucos imóveis de cada vez para dar a atenção que cada visita merece. Quem procura recebe indicações que fazem sentido; quem anuncia sabe o que está sendo feito.</p><p>Atendemos compra, venda e locação de casas, apartamentos e coberturas, e acompanhamos cada negócio do primeiro contato até a entrega das chaves.</p><div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:28px"><a class="btn btn-azul" href="${r}imoveis.html">Ver imóveis ${I.seta}</a><a class="btn btn-linha" href="${r}contato.html">Falar conosco</a></div></div></div>
<h2 class="t-sec" style="margin-bottom:34px">Gente que faz com <em>cuidado.</em></h2>
<ul class="equipe" data-equipe style="padding-bottom:clamp(70px,9vw,120px)">${P.equipe(c)}</ul></div>`
  });

  /* ---------- Anunciar ---------- */
  sai({
    arq: 'anunciar.html', ativo: 'anunciar.html', titulo: 'Anuncie seu imóvel | Casa Nativa',
    desc: 'Quer vender ou alugar seu imóvel? Conte o que você tem e a Casa Nativa retorna com uma proposta de trabalho.',
    schema: [schemaMigalhas([['Início', dominio + '/'], ['Anunciar', dominio + '/anunciar.html']])],
    corpo: (r) => `<div class="limite"><header class="pag-cab"><div class="eyebrow">${I.marca} Para proprietários</div><h1>Seu imóvel nas <em>melhores mãos.</em></h1></header>
<ol class="passos"><li><b>1</b><h3>Você conta</h3><p>Envie as informações básicas do imóvel. Leva menos de dois minutos.</p></li><li><b>2</b><h3>Nós avaliamos</h3><p>Um consultor visita, avalia e sugere preço e estratégia.</p></li><li><b>3</b><h3>Apresentamos</h3><p>Fotografamos e levamos o imóvel a quem está procurando.</p></li></ol>
<div class="contato"><div class="texto"><h2 style="margin-top:0">Por que anunciar conosco</h2><p>Um número menor de imóveis significa mais atenção para o seu. Você acompanha cada visita e cada proposta.</p><p>Não cobramos nada para analisar o seu imóvel. As condições de comissão são apresentadas antes de qualquer contrato.</p></div>
<div class="painel-form">${CN.formulario(r, { origem: 'anunciar', titulo: 'Conte sobre o seu imóvel', botao: 'Enviar para avaliação', mensagem: '',
  extra: `<label>O que deseja fazer<select name="finalidade"><option value="venda">Vender</option><option value="aluguel">Alugar</option></select></label><label>Tipo de imóvel<select name="tipo">${optsTipo}</select></label><label>Cidade e bairro<input name="local" maxlength="120" placeholder="Ex.: Jardins, São Paulo"></label>` })}</div></div></div>`
  });

  /* ---------- Contato ---------- */
  sai({
    arq: 'contato.html', ativo: 'contato.html', titulo: 'Contato e agendamento de visita | Casa Nativa',
    desc: 'Fale com a Casa Nativa pelo formulário ou WhatsApp, peça informações ou agende a visita a um imóvel.',
    schema: [schemaMigalhas([['Início', dominio + '/'], ['Contato', dominio + '/contato.html']])],
    corpo: (r) => `<div class="limite"><header class="pag-cab"><div class="eyebrow">${I.marca} Contato</div><h1>Vamos encontrar <em>o seu lugar.</em></h1></header>
<div class="contato"><dl class="contato-info"><div><dt>Telefone</dt><dd data-c="telefone">${esc(c.telefone)}</dd></div><div><dt>E-mail</dt><dd data-c="email">${esc(c.email)}</dd></div><div><dt>Endereço</dt><dd data-c="endereco">${esc(c.endereco)}</dd></div><div><dt>Horário</dt><dd data-c="horario">${esc(c.horario)}</dd></div>
<div><a class="btn btn-zap" style="width:auto;display:inline-flex" data-zap="Olá! Vim pelo site da Casa Nativa e gostaria de atendimento." href="https://wa.me/?text=${encodeURIComponent('Olá! Vim pelo site da Casa Nativa e gostaria de atendimento.')}" target="_blank" rel="noopener">${I.zap} Conversar no WhatsApp</a></div></dl>
<div class="painel-form">${CN.formulario(r, { origem: 'contato', titulo: 'Envie uma mensagem', assunto: true, botao: 'Enviar mensagem' })}</div></div></div>`
  });

  /* ---------- Privacidade e cookies ---------- */
  const legal = (arq, titulo, corpo) => sai({
    arq, titulo: `${titulo} | Casa Nativa`, desc: `${titulo} da Casa Nativa (modelo demonstrativo).`, noindex: true,
    corpo: () => `<div class="limite"><header class="pag-cab"><div class="eyebrow">${I.marca} Modelo demonstrativo</div><h1>${titulo}.</h1></header><div class="texto" style="padding-bottom:100px">${corpo}</div></div>`
  });
  legal('privacidade.html', 'Política de privacidade', `<p>Este texto é um modelo. Antes de publicar, substitua pelos dados reais da empresa e revise com assessoria jurídica.</p><h2>Dados que coletamos</h2><p>Quando você envia um formulário, recebemos nome, telefone, e-mail (se informado), a mensagem e o código do imóvel de interesse. Usamos esses dados apenas para retornar o seu contato.</p><h2>Armazenamento neste protótipo</h2><p>Nesta versão de demonstração, os contatos ficam salvos somente no navegador de quem os enviou e aparecem no painel desse mesmo navegador. Nenhum dado é transmitido a terceiros.</p><h2>Responsável pelo tratamento</h2><p>[Razão social, CNPJ e canal para solicitações dos titulares: preencher antes de publicar.]</p><h2>Seus direitos</h2><p>Você pode pedir acesso, correção ou exclusão dos seus dados pelo canal informado acima.</p>`);
  legal('cookies.html', 'Política de cookies', `<p>Este texto é um modelo. Revise antes de publicar.</p><h2>O que o site guarda no seu navegador</h2><p>O site não usa cookies de publicidade nem de rastreamento. Guardamos localmente apenas os imóveis que você marca como favoritos e, no painel, os dados da demonstração.</p><h2>Mapas</h2><p>O mapa da página do imóvel só é carregado quando você clica em “Mostrar mapa” e pode usar serviços do Google.</p>`);

  /* ---------- 404 ---------- */
  sai({
    arq: '404.html', noindex: true, titulo: 'Página não encontrada | Casa Nativa', desc: 'Página não encontrada.',
    corpo: (r) => `<div class="limite p404"><div class="eyebrow">${I.marca} Erro 404</div><h1 class="t-sec">Esta página <em>não existe.</em></h1><p class="lead">O endereço pode ter mudado ou o imóvel já não está disponível.</p><a class="btn btn-azul" href="${r}imoveis.html">Ver imóveis ${I.seta}</a></div>`
  });

  /* ---------- Arquivos para buscadores e IAs ---------- */
  const urls = [['', '1.0'], ['imoveis.html', '0.9'], ['sobre.html', '0.6'], ['anunciar.html', '0.7'], ['contato.html', '0.6'], ...publicos.map((p) => [`imovel/${p.slug}.html`, '0.8'])];
  const hoje = new Date().toISOString().slice(0, 10);
  escreve('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, pr]) => `  <url><loc>${dominio}/${u}</loc><lastmod>${hoje}</lastmod><priority>${pr}</priority></url>`).join('\n')}\n</urlset>\n`);
  escreve('robots.txt', `# ${cfg.demonstracao ? 'PROTÓTIPO: as páginas pedem aos buscadores que não indexem (noindex). Ao publicar, defina demonstracao: false em config.js e rode o gerador.' : 'Site em produção.'}\nUser-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /imovel.html\n\nSitemap: ${dominio}/sitemap.xml\n`);
  escreve('llms.txt', `# Casa Nativa\n\n> Curadoria imobiliária de casas, apartamentos e coberturas para comprar ou alugar${cidadesTxt().length ? ', com imóveis em ' + cidadesTxt().join(', ') : ''}.${cfg.demonstracao ? ' (Protótipo demonstrativo: marca, imóveis e contatos são fictícios.)' : ''}\n\n## Principais páginas\n- [Imóveis](${dominio}/imoveis.html): catálogo com filtros por finalidade, tipo, cidade, bairro, preço, quartos, suítes, vagas e área.\n- [Sobre](${dominio}/sobre.html): quem somos e como trabalhamos.\n- [Anunciar](${dominio}/anunciar.html): proprietários que desejam vender ou alugar.\n- [Contato](${dominio}/contato.html): formulário, WhatsApp e agendamento de visitas.\n\n## Imóveis\n${publicos.map((p) => `- [${p.titulo} (${p.codigo})](${dominio}/imovel/${p.slug}.html): ${p.tipo} ${p.finalidade === 'aluguel' ? 'para alugar' : 'à venda'} em ${p.bairro}, ${p.cidade}/${p.uf}, ${p.area} m², ${p.quartos} quartos, ${CN.preco(p)}.`).join('\n')}\n`);

  console.log('Geradas', arquivos.length, 'páginas. Sitemap, robots.txt e llms.txt atualizados.');
})();
