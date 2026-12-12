/* Blocos de página compartilhados entre o gerador de páginas e o navegador. */
(function (g) {
  const { esc, I, cartao, plural } = g.CN;
  const publicos = (l) => l.filter((p) => p.publicado && !p.arquivado);
  const cidades = (l) => [...new Set(publicos(l).map((p) => p.cidade))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const ativos = (l) => publicos(l).filter((p) => p.status === 'disponivel');

  const destaques = (l, r) => {
    const pub = publicos(l);
    const d = pub.filter((p) => p.destaque);
    return (d.length ? d : pub).slice(0, 8).map((p) => cartao(p, r)).join('');
  };

  const numeros = (l, c) => {
    const pub = publicos(l);
    return `<div><strong>${pub.length}</strong><span>${pub.length === 1 ? 'imóvel selecionado' : 'imóveis selecionados'}</span></div>
<div><strong>${cidades(l).length}</strong><span>${cidades(l).length === 1 ? 'cidade atendida' : 'cidades atendidas'}</span></div>
<div><strong>${(c.corretores || []).length}</strong><span>${(c.corretores || []).length === 1 ? 'consultor no time' : 'consultores no time'}</span></div>`;
  };

  const regioes = (l, r) => cidades(l).map((n) => {
    const doLugar = publicos(l).filter((p) => p.cidade === n);
    const uf = doLugar[0].uf;
    return `<a href="${r}imoveis.html?cidade=${encodeURIComponent(n)}"><strong>${esc(n)}${uf ? `<em>${esc(uf)}</em>` : ''}</strong><span>${plural(doLugar.length, 'imóvel', 'imóveis')}</span><i>${I.diag}</i></a>`;
  }).join('');

  const depoimentos = (c) => (c.depoimentos || []).filter((d) => d.texto);
  const equipe = (c) => (c.corretores || []).map((x) => {
    const ini = String(x.nome || '?').split(/\s+/).map((s) => s[0]).slice(0, 2).join('').toUpperCase();
    const foto = x.foto ? `<img class="av" style="object-fit:cover;width:100%" src="${esc(x.foto)}" alt="${esc(x.nome)}" loading="lazy">` : `<div class="av" aria-hidden="true">${esc(ini)}</div>`;
    return `<li>${foto}<b>${esc(x.nome)}</b><span>${esc(x.funcao)}</span></li>`;
  }).join('');

  const faq = (c, l) => {
    const n = cidades(l);
    return [
      ['Como funciona para comprar um imóvel com a Casa Nativa?', 'Você escolhe um imóvel no site ou conta o que procura. Um consultor agenda a visita, apresenta a documentação e acompanha a negociação até a entrega das chaves.'],
      ['Em quais cidades vocês atuam?', n.length ? `Atualmente apresentamos imóveis em ${n.join(', ')}. Se você procura outra cidade, fale conosco.` : 'Fale conosco para saber as regiões atendidas.'],
      ['Posso alugar com vocês?', 'Sim. O site reúne imóveis para comprar e para alugar. Na página de cada imóvel de locação, o consultor informa condomínio, IPTU e documentos exigidos.'],
      ['Como anuncio meu imóvel?', 'Envie as informações pela página Anunciar. Um consultor entra em contato para combinar a visita, a avaliação e a produção das fotos.'],
      ['O código do imóvel serve para quê?', 'Cada imóvel tem um código único (por exemplo, CN-101). Informe-o ao consultor ou use-o no campo de busca para encontrar o anúncio na hora.']
    ];
  };
  const faqHtml = (c, l) => faq(c, l).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');

  const tipos = ['Casa', 'Apartamento', 'Cobertura', 'Terreno', 'Comercial'];
  g.CN_PAGINAS = { tipos, publicos, cidades, ativos, destaques, numeros, regioes, depoimentos, equipe, faq, faqHtml };
})(typeof window !== 'undefined' ? window : globalThis);
