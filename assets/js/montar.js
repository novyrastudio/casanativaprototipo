/* Peças visuais compartilhadas entre as páginas prontas (ferramentas/gerar.js) e o navegador. */
(function (g) {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const moeda = (n) => 'R$ ' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const preco = (p) => moeda(p.preco) + (p.finalidade === 'aluguel' ? ' /mês' : '');
  const STATUS = { disponivel: 'Disponível', reservado: 'Reservado', vendido: 'Vendido', alugado: 'Alugado' };
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const fotoUrl = (u, r) => {
    u = String(u || '');
    if (/^(data:image\/|https:\/\/)/.test(u)) return esc(u);
    if (/^img\/[\w.\-]+$/.test(u)) return r + u;
    return r + 'img/mata-1-p.webp';
  };
  const link = (p, r) => p.estatica ? `${r}imovel/${p.slug}.html` : `${r}imovel.html?id=${encodeURIComponent(p.id)}`;

  const I = {
    seta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    diag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
    coracao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 9c0 6.1-8 11-8 11Z"/></svg>',
    busca: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    zap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z"/><path d="M9 8.5c0 4 2.5 6.5 6.5 6.5l1-1.7-2.2-1-1 1c-1.3-.5-2.1-1.3-2.6-2.6l1-1-1-2.2L9 8.5Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    marca: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3v18h14M10 21V9l9-4v16"/></svg>'
  };

  const marca = (r) => `<a class="marca" href="${r}index.html" aria-label="Casa Nativa, página inicial">${I.marca}<span>Casa Nativa</span></a>`;

  const cabecalho = (r, atual) => {
    const itens = [['index.html', 'Início'], ['imoveis.html', 'Imóveis'], ['sobre.html', 'Sobre'], ['anunciar.html', 'Anunciar'], ['contato.html', 'Contato']];
    return `<header class="topo">${marca(r)}
<nav id="menu" aria-label="Principal">${itens.map(([u, t]) => `<a href="${r}${u}"${atual === u ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
<a href="${r}imoveis.html?favoritos=1">Favoritos <span data-fav-total></span></a></nav>
<a class="btn btn-azul topo-cta" href="${r}contato.html?assunto=visita">Agendar visita ${I.seta}</a>
<button class="menu-btn" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu">${I.menu}</button></header>`;
  };

  const rodape = (r, c, cidades) => `<footer class="rodape"><div class="limite">
<div class="rodape-chamada"><h2>Vamos encontrar <em>o seu lugar?</em></h2><a class="btn btn-claro" href="${r}contato.html">Falar com um consultor ${I.seta}</a></div>
<div class="rodape-colunas">
<div>${marca(r)}<p>Imóveis com essência.</p></div>
<div><h3>Imóveis</h3><a href="${r}imoveis.html?finalidade=venda">Comprar</a><a href="${r}imoveis.html?finalidade=aluguel">Alugar</a>${cidades.slice(0, 5).map((n) => `<a href="${r}imoveis.html?cidade=${encodeURIComponent(n)}">Imóveis em ${esc(n)}</a>`).join('')}</div>
<div><h3>Casa Nativa</h3><a href="${r}sobre.html">Sobre</a><a href="${r}anunciar.html">Anuncie seu imóvel</a><a href="${r}privacidade.html">Privacidade</a><a href="${r}cookies.html">Cookies</a><a href="${r}admin.html" rel="nofollow">Área do proprietário</a></div>
<div><h3>Contato</h3><span data-c="telefone">${esc(c.telefone)}</span><span data-c="email">${esc(c.email)}</span><span data-c="endereco">${esc(c.endereco)}</span><span data-c="horario">${esc(c.horario)}</span><span data-c="creci">${esc(c.creci)}</span></div>
</div>
<p class="rodape-base">© 2026 Casa Nativa. Protótipo demonstrativo: marca, imóveis, preços, pessoas e contatos são fictícios.</p>
</div></footer>
<a class="zap" data-zap="Olá! Vim pelo site da Casa Nativa e gostaria de atendimento." href="https://wa.me/" target="_blank" rel="noopener" aria-label="Conversar pelo WhatsApp">${I.zap}</a>`;

  const cartao = (p, r) => `<article class="cartao">
<a class="cartao-foto" href="${link(p, r)}" tabindex="-1" aria-hidden="true"><img src="${fotoUrl((p.fotos || [])[0], r).replace(/-1\.webp$/, '-1-p.webp')}" alt="" loading="lazy" width="800" height="600"></a>
<span class="selo">${p.status !== 'disponivel' ? STATUS[p.status] : p.finalidade === 'aluguel' ? 'Para alugar' : 'À venda'}</span>
<button class="fav" data-fav="${esc(p.id)}" aria-pressed="false" aria-label="Favoritar ${esc(p.titulo)}">${I.coracao}</button>
<p class="cartao-local">${esc(p.bairro)}, ${esc(p.cidade)} <span>${esc(p.codigo)}</span></p>
<h3><a href="${link(p, r)}">${esc(p.titulo)}</a></h3>
<p class="cartao-ficha">${p.area} m² · ${plural(p.quartos, 'quarto', 'quartos')} · ${plural(p.suites, 'suíte', 'suítes')} · ${plural(p.vagas, 'vaga', 'vagas')}</p>
<p class="cartao-preco">${preco(p)}</p></article>`;

  const campoZap = '<label class="mel" aria-hidden="true">Não preencha<input name="site" tabindex="-1" autocomplete="off"></label>';
  const consentimento = (r) => `<label class="aceite"><input type="checkbox" name="aceite" required> <span>Autorizo o contato e li a <a href="${r}privacidade.html">política de privacidade</a>.</span></label>`;

  const formulario = (r, o = {}) => `<form class="form" data-lead="${esc(o.origem || 'contato')}" data-imovel="${esc(o.codigo || '')}" novalidate>
${o.titulo ? `<h2>${o.titulo}</h2>` : ''}
<label>Nome<input name="nome" required minlength="2" maxlength="80" autocomplete="name"></label>
<label>Telefone ou WhatsApp<input name="telefone" required type="tel" maxlength="20" autocomplete="tel" placeholder="(00) 00000-0000"></label>
<label>E-mail<input name="email" type="email" maxlength="120" autocomplete="email"></label>
${o.assunto ? `<label>Assunto<select name="assunto"><option value="informacoes">Quero mais informações</option><option value="visita">Quero agendar uma visita</option><option value="comprar">Quero comprar</option><option value="alugar">Quero alugar</option><option value="anunciar">Quero anunciar meu imóvel</option></select></label>` : ''}
${o.extra || ''}
<label>Mensagem<textarea name="mensagem" rows="3" maxlength="1000">${esc(o.mensagem || '')}</textarea></label>
${campoZap}${consentimento(r)}
<button class="btn btn-azul" type="submit">${o.botao || 'Enviar mensagem'} ${I.seta}</button>
<p class="form-aviso" role="status" aria-live="polite"></p></form>`;

  const paginaImovel = (p, r, todos) => {
    const fotos = (p.fotos && p.fotos.length ? p.fotos : ['img/mata-1.webp']).map((f) => fotoUrl(f, r));
    const local = `${p.bairro}, ${p.cidade} - ${p.uf}`;
    const msg = `Olá! Tenho interesse no imóvel ${p.codigo} (${p.titulo}).`;
    const parecidos = todos.filter((x) => x.id !== p.id).map((x) => [x, (x.finalidade === p.finalidade ? 3 : 0) + (x.tipo === p.tipo ? 2 : 0) + (x.cidade === p.cidade ? 1 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
    const disponivel = p.status === 'disponivel';
    return `<div class="limite imovel">
<nav class="trilha" aria-label="Você está em"><a href="${r}index.html">Início</a><a href="${r}imoveis.html">Imóveis</a><a href="${r}imoveis.html?cidade=${encodeURIComponent(p.cidade)}">${esc(p.cidade)}</a><span>${esc(p.codigo)}</span></nav>
<div class="imovel-titulo"><div><h1>${esc(p.titulo)}</h1><p>${esc(p.tipo)} ${p.finalidade === 'aluguel' ? 'para alugar' : 'à venda'} em ${esc(local)}</p></div>
<div class="imovel-preco"><strong>${preco(p)}</strong><span class="status-${esc(p.status)}">${STATUS[p.status]} · Código ${esc(p.codigo)}</span></div></div>
<div class="galeria galeria-${Math.min(fotos.length, 4)}">${fotos.slice(0, 4).map((f, i) => `<button data-galeria="${i}" aria-label="Ampliar foto ${i + 1}"><img src="${f}" alt="${esc(p.titulo)}, ${esc(local)}: foto ${i + 1}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></button>`).join('')}
<button class="btn btn-claro ver-fotos" data-galeria="0">Ver ${plural(fotos.length, 'foto', 'fotos')}</button></div>
<dialog class="visor" aria-label="Fotos do imóvel"><button class="visor-x" aria-label="Fechar">×</button><button class="visor-ant" aria-label="Foto anterior">‹</button><img alt="${esc(p.titulo)}"><button class="visor-prox" aria-label="Próxima foto">›</button><p></p><template>${JSON.stringify(fotos.map((f) => f.replace(/&amp;/g, '&')))}</template></dialog>
<div class="imovel-corpo"><div>
<dl class="ficha"><div><dt>Área</dt><dd>${p.area} m²</dd></div><div><dt>Quartos</dt><dd>${p.quartos}</dd></div><div><dt>Suítes</dt><dd>${p.suites}</dd></div><div><dt>Banheiros</dt><dd>${p.banheiros}</dd></div><div><dt>Vagas</dt><dd>${p.vagas}</dd></div>${p.terreno ? `<div><dt>Terreno</dt><dd>${p.terreno} m²</dd></div>` : ''}</dl>
<h2 class="frase">${esc(p.resumo)}</h2>
${String(p.descricao || '').split(/\n+/).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('')}
${(p.diferenciais || []).length ? `<h2>O que torna este imóvel especial</h2><ul class="lista-linhas">${p.diferenciais.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
${(p.caracteristicas || []).length ? `<h2>Características</h2><ul class="lista-colunas">${p.caracteristicas.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
<h2>Localização aproximada</h2>
<div class="mapa" data-mapa="${esc(local)}"><p><strong>${esc(local)}</strong><br>O endereço exato é informado no agendamento da visita.</p><div><button class="btn btn-linha" type="button" data-ver-mapa>Mostrar mapa da região</button><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(local)}" target="_blank" rel="noopener">Abrir no Google Maps ${I.diag}</a></div></div>
</div>
<aside><div class="caixa">
<p class="caixa-preco">${preco(p)}</p>
${disponivel ? '' : `<p class="aviso">Este imóvel está ${STATUS[p.status].toLowerCase()}. Fale conosco para conhecer opções parecidas.</p>`}
<a class="btn btn-zap" data-zap="${esc(msg)}" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${I.zap} Conversar no WhatsApp</a>
${formulario(r, { origem: 'imovel', codigo: p.codigo, assunto: true, mensagem: msg, botao: 'Tenho interesse' })}
</div></aside></div>
${parecidos.length ? `<section class="parecidos"><h2>Você também pode <em>gostar.</em></h2><div class="grade">${parecidos.map((x) => cartao(x, r)).join('')}</div></section>` : ''}
</div>`;
  };

  g.CN = { esc, moeda, preco, STATUS, plural, fotoUrl, link, I, marca, cabecalho, rodape, cartao, formulario, paginaImovel };
})(typeof window !== 'undefined' ? window : globalThis);
