/* Comportamento do site público. Funciona abrindo o index.html direto no navegador (sem servidor). */
(function () {
  const { esc, I, cartao, paginaImovel } = window.CN;
  const P = window.CN_PAGINAS, DB = window.CN_BANCO;
  const R = document.body.dataset.raiz || '';
  const pagina = document.body.dataset.pagina;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  let conteudo = null;

  /* ---------- Armazenamento leve (nunca quebra se o navegador bloquear) ---------- */
  const mem = {};
  const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { mem[k] = v; } };
  const lerChave = (k, padrao) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : (mem[k] ?? padrao); } catch { return mem[k] ?? padrao; } };

  const aviso = (t) => { const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2600); };

  /* ---------- Favoritos ---------- */
  const favoritos = () => new Set(lerChave('cn-fav', []));
  const pintarFavoritos = (raiz = document) => {
    const f = favoritos();
    $$('[data-fav]', raiz).forEach((b) => b.setAttribute('aria-pressed', f.has(b.dataset.fav) ? 'true' : 'false'));
    $$('[data-fav-total]').forEach((e) => { e.textContent = f.size || ''; });
  };
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-fav]');
    if (!b) return;
    ev.preventDefault();
    const f = favoritos(); const id = b.dataset.fav;
    if (f.has(id)) f.delete(id); else f.add(id);
    guardar('cn-fav', [...f]);
    pintarFavoritos();
    aviso(f.has(id) ? 'Adicionado aos favoritos' : 'Removido dos favoritos');
    if (new URLSearchParams(location.search).get('favoritos') === '1' && pagina === 'imoveis') document.dispatchEvent(new Event('cn-refiltrar'));
  });

  /* ---------- Cabeçalho, menu e transição entre páginas ---------- */
  const menuBtn = $('.menu-btn'), menu = $('#menu');
  if (menuBtn) {
    const alternar = (abrir) => { menu.classList.toggle('aberto', abrir); menuBtn.setAttribute('aria-expanded', abrir); };
    menuBtn.addEventListener('click', () => alternar(!menu.classList.contains('aberto')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') alternar(false); });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    if (a.origin !== location.origin || (a.pathname === location.pathname && a.search === location.search)) return;
    if (movimentoReduzido) return;
    e.preventDefault(); document.body.classList.add('sai');
    setTimeout(() => { location.href = a.href; }, 170);
  });
  addEventListener('pageshow', () => document.body.classList.remove('sai'));

  /* ---------- Entrada suave ao rolar ---------- */
  const revelar = (raiz = document) => {
    const alvos = $$('.rv:not(.on)', raiz);
    if (!('IntersectionObserver' in window)) return alvos.forEach((e) => e.classList.add('on'));
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    alvos.forEach((e, i) => { e.style.setProperty('--d', (i % 3) * 0.08 + 's'); io.observe(e); });
  };

  /* ---------- Conteúdo editável pelo painel + WhatsApp ---------- */
  const digitos = (s) => String(s || '').replace(/\D/g, '');
  const aplicarConteudo = (c) => {
    conteudo = c;
    $$('[data-c]').forEach((e) => { const v = c[e.dataset.c]; if (typeof v === 'string' && e.textContent !== v) e.textContent = v; });
    const num = digitos(c.whatsapp);
    $$('[data-zap]').forEach((a) => { a.href = `https://wa.me/${num}?text=${encodeURIComponent(a.dataset.zap)}`; });
  };

  /* ---------- Preço máximo muda conforme comprar/alugar ---------- */
  const FAIXAS = {
    venda: [['', 'Qualquer valor'], [1e6, 'até R$ 1 mi'], [2e6, 'até R$ 2 mi'], [3e6, 'até R$ 3 mi'], [5e6, 'até R$ 5 mi']],
    aluguel: [['', 'Qualquer valor'], [5000, 'até R$ 5 mil'], [10000, 'até R$ 10 mil'], [15000, 'até R$ 15 mil'], [20000, 'até R$ 20 mil'], [30000, 'até R$ 30 mil']]
  };
  const iniciarBuscaHome = () => {
    const form = $('form.busca'), sel = $('[data-preco-max]');
    if (!form || !sel) return;
    $$('input[name=finalidade]', form).forEach((r) => r.addEventListener('change', () => {
      sel.innerHTML = FAIXAS[r.value].map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
    }));
    if (!movimentoReduzido) {
      const palavra = $('.gigante'); let t = false;
      addEventListener('scroll', () => { if (t) return; t = true; requestAnimationFrame(() => { palavra.style.transform = `translateY(${Math.min(scrollY, 900) * 0.16}px)`; t = false; }); }, { passive: true });
    }
  };

  /* ---------- Início: partes que vêm do painel ---------- */
  const iniciarHome = async () => {
    iniciarBuscaHome();
    const lista = await DB.imoveis();
    const trilho = $('[data-destaques]');
    const novo = P.destaques(lista, R);
    if (trilho && novo) { trilho.innerHTML = novo; pintarFavoritos(trilho); }
    const reg = $('[data-regioes]'); if (reg) reg.innerHTML = P.regioes(lista, R);
    const c = conteudo || await DB.conteudo();
    const num = $('[data-numeros]'); if (num) num.innerHTML = P.numeros(lista, c);
    const n = P.publicos(lista).length; const hp = $('[data-n-imoveis]'); if (hp) hp.textContent = `${n} ${n === 1 ? 'imóvel' : 'imóveis'}`;
    const faq = $('[data-faq]'); if (faq) faq.innerHTML = P.faqHtml(c, lista);

    // carrossel
    const setas = $$('[data-rolar]');
    const atualizar = () => { if (!trilho) return; const max = trilho.scrollWidth - trilho.clientWidth - 4; setas[0].disabled = trilho.scrollLeft <= 4; setas[1].disabled = trilho.scrollLeft >= max; };
    setas.forEach((b) => b.addEventListener('click', () => { const w = (trilho.firstElementChild?.getBoundingClientRect().width || 400) + 24; trilho.scrollBy({ left: w * +b.dataset.rolar, behavior: movimentoReduzido ? 'auto' : 'smooth' }); }));
    if (trilho) { trilho.addEventListener('scroll', atualizar, { passive: true }); atualizar(); }

    // depoimentos
    const dep = $('[data-depo]'); const ds = P.depoimentos(c);
    if (dep && ds.length) {
      const q = $('blockquote', dep), cap = $('figcaption', dep), pts = $('.depo-pontos', dep);
      let i = 0, timer;
      const mostrar = (k) => {
        i = k; q.innerHTML = `<p>“${esc(ds[k].texto)}”</p>`; cap.textContent = `${ds[k].autor} · ${ds[k].contexto}`;
        $$('button', pts).forEach((b, j) => b.setAttribute('aria-current', j === k));
      };
      pts.innerHTML = ds.map((_, k) => `<button type="button" aria-label="Depoimento ${k + 1}"></button>`).join('');
      $$('button', pts).forEach((b, k) => b.addEventListener('click', () => { mostrar(k); parar(); }));
      const parar = () => clearInterval(timer);
      if (ds.length > 1 && !movimentoReduzido) timer = setInterval(() => mostrar((i + 1) % ds.length), 7000);
      dep.addEventListener('mouseenter', parar);
      mostrar(0);
    }
    revelar();
  };

  /* ---------- Página de busca ---------- */
  const iniciarBusca = async () => {
    const form = $('#filtros'), lista = $('[data-lista]'), total = $('[data-total]'), ordemSel = $('[data-ordem]'), mais = $('[data-mais]');
    const TAM = 6; let visiveis = TAM, todos = await DB.imoveis();
    todos = P.publicos(todos);
    const qs = new URLSearchParams(location.search);

    // cidades vindas do painel
    const cid = $('select[name=cidade]', form);
    cid.innerHTML = '<option value="">Todas</option>' + P.cidades(todos).map((n) => `<option>${esc(n)}</option>`).join('');
    for (const [k, v] of qs) { const el = form.elements[k]; if (!el) continue; if (el.length && el[0]?.type === 'radio') [...el].forEach((r) => { r.checked = r.value === v; }); else el.value = v; }
    if (qs.get('ordem')) ordemSel.value = qs.get('ordem');

    const valores = () => Object.fromEntries(new FormData(form).entries());
    const filtrar = () => {
      const v = valores(), fav = qs.get('favoritos') === '1' ? favoritos() : null;
      const q = norm(v.q), cod = norm(v.codigo), bairro = norm(v.bairro);
      let r = todos.filter((p) =>
        (!v.finalidade || p.finalidade === v.finalidade) && (!v.tipo || p.tipo === v.tipo) && (!v.cidade || p.cidade === v.cidade) &&
        (!bairro || norm(p.bairro).includes(bairro)) && (!v.min || p.preco >= +v.min) && (!v.max || p.preco <= +v.max) &&
        (!v.quartos || p.quartos >= +v.quartos) && (!v.suites || p.suites >= +v.suites) && (!v.vagas || p.vagas >= +v.vagas) && (!v.area || p.area >= +v.area) &&
        (!cod || norm(p.codigo).includes(cod)) && (!q || norm([p.titulo, p.bairro, p.cidade, p.codigo, p.tipo].join(' ')).includes(q)) && (!fav || fav.has(p.id)));
      const o = ordemSel.value;
      const grupo = (p) => (p.finalidade === 'venda' ? 0 : 1);
      if (o === 'menor') r.sort((a, b) => grupo(a) - grupo(b) || a.preco - b.preco);
      else if (o === 'maior') r.sort((a, b) => grupo(a) - grupo(b) || b.preco - a.preco);
      else if (o === 'area') r.sort((a, b) => b.area - a.area);
      else r.sort((a, b) => (b.status === 'disponivel') - (a.status === 'disponivel') || !!b.destaque - !!a.destaque);
      return r;
    };
    const desenhar = () => {
      const r = filtrar();
      total.textContent = `${r.length} ${r.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`;
      lista.innerHTML = r.length ? r.slice(0, visiveis).map((p) => cartao(p, R)).join('') : `<div class="vazio" style="grid-column:1/-1"><p><strong>Nenhum imóvel com esses filtros.</strong></p><p>Tente ampliar a faixa de preço ou remover algum filtro.</p><button class="btn btn-azul" type="button" data-limpar>Limpar filtros</button></div>`;
      mais.hidden = r.length <= visiveis;
      pintarFavoritos(lista);
      const p = new URLSearchParams(); const v = valores();
      Object.entries(v).forEach(([k, x]) => { if (x) p.set(k, x); });
      if (ordemSel.value !== 'relevancia') p.set('ordem', ordemSel.value);
      if (qs.get('favoritos') === '1') p.set('favoritos', '1');
      try { history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '')); } catch { /* abrir por arquivo pode bloquear */ }
    };
    let t; const agendar = () => { clearTimeout(t); t = setTimeout(() => { visiveis = TAM; desenhar(); }, 160); };
    form.addEventListener('input', agendar); form.addEventListener('change', agendar); ordemSel.addEventListener('change', agendar);
    $('button', mais).addEventListener('click', () => { visiveis += TAM; desenhar(); });
    document.addEventListener('cn-refiltrar', desenhar);
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-limpar]')) return;
      form.reset(); qs.delete('favoritos'); ordemSel.value = 'relevancia'; visiveis = TAM; desenhar();
    });
    const fb = $('.filtros-btn'); fb.addEventListener('click', () => { const a = form.classList.toggle('aberto'); fb.setAttribute('aria-expanded', a); });
    desenhar();
  };

  /* ---------- Página do imóvel ---------- */
  const iniciarImovel = (raiz) => {
    $$('[data-galeria]', raiz).forEach((b) => b.addEventListener('click', () => abrirVisor(raiz, +b.dataset.galeria)));
    const mapa = $('[data-ver-mapa]', raiz);
    if (mapa) mapa.addEventListener('click', () => {
      const box = mapa.closest('.mapa'); const f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent(box.dataset.mapa) + '&output=embed'; f.loading = 'lazy'; f.title = 'Mapa da região do imóvel'; f.referrerPolicy = 'no-referrer-when-downgrade';
      box.append(f); mapa.remove();
    });
    iniciarFormularios(raiz); pintarFavoritos(raiz); if (conteudo) aplicarConteudo(conteudo);
  };
  const abrirVisor = (raiz, inicio) => {
    const d = $('.visor', raiz); const fotos = JSON.parse($('template', d).innerHTML); const img = $('img', d), leg = $('p', d); let i = inicio;
    const ir = (k) => { i = (k + fotos.length) % fotos.length; img.src = fotos[i]; leg.textContent = `${i + 1} de ${fotos.length}`; };
    if (!d.dataset.pronto) {
      d.dataset.pronto = 1;
      $('.visor-x', d).onclick = () => d.close(); $('.visor-ant', d).onclick = () => ir(i - 1); $('.visor-prox', d).onclick = () => ir(i + 1);
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
      d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') ir(i - 1); if (e.key === 'ArrowRight') ir(i + 1); });
    }
    ir(i); d.showModal();
  };
  const montarImovel = (p, lista, local) => {
    document.title = `${p.titulo} | ${p.codigo} | Casa Nativa`;
    local.innerHTML = paginaImovel(p, R, lista);
    iniciarImovel(local);
  };
  const iniciarPaginaImovel = async () => {
    const base = $('[data-imovel-id]'); const pub = P.publicos(await DB.imoveis());
    if (base) { // página indexável: mantém o HTML pronto e só atualiza se o painel mudou algo
      const p = pub.find((x) => x.id === base.dataset.imovelId);
      const original = window.CN_DADOS.imoveis.find((x) => x.id === base.dataset.imovelId);
      const igual = p && !DB.online && JSON.stringify({ ...p, estatica: undefined }) === JSON.stringify({ ...original, estatica: undefined });
      if (!p) { base.innerHTML = `<div class="limite"><div class="vazio" style="margin-top:40px"><p><strong>Este imóvel não está mais disponível.</strong></p><a class="btn btn-azul" href="${R}imoveis.html">Ver outros imóveis ${I.seta}</a></div></div>`; return; }
      if (!igual) montarImovel(p, pub, base); else iniciarImovel(base);
      return;
    }
    const id = new URLSearchParams(location.search).get('id'); const p = pub.find((x) => x.id === id);
    const alvo = $('main');
    if (!p) { alvo.innerHTML = `<div class="limite"><div class="vazio" style="margin-top:40px"><p><strong>Imóvel não encontrado.</strong></p><a class="btn btn-azul" href="${R}imoveis.html">Ver imóveis ${I.seta}</a></div></div>`; return; }
    if (p.estatica) { location.replace(window.CN.link(p, R)); return; }
    montarImovel(p, pub, alvo);
  };

  /* ---------- Formulários: validação, proteção contra spam e confirmação ---------- */
  const mascara = (e) => {
    let d = digitos(e.target.value).slice(0, 11);
    e.target.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3') : d.length > 6 ? d.replace(/(\d{2})(\d{4})(\d*)/, '($1) $2-$3') : d.length > 2 ? d.replace(/(\d{2})(\d*)/, '($1) $2') : d;
  };
  const iniciarFormularios = (raiz = document) => {
    $$('form[data-lead]', raiz).forEach((f) => {
      if (f.dataset.pronto) return; f.dataset.pronto = 1;
      const aberto = Date.now(), msg = $('.form-aviso', f);
      const params = new URLSearchParams(location.search);
      if (f.elements.assunto && params.get('assunto')) f.elements.assunto.value = params.get('assunto');
      $('input[name=telefone]', f).addEventListener('input', mascara);
      const erro = (el, t) => { el.setAttribute('aria-invalid', 'true'); msg.className = 'form-aviso erro'; msg.textContent = t; el.focus(); };
      f.addEventListener('input', (e) => e.target.removeAttribute('aria-invalid'));
      f.addEventListener('submit', async (ev) => {
        ev.preventDefault(); msg.className = 'form-aviso'; msg.textContent = '';
        $$('[aria-invalid]', f).forEach((x) => x.removeAttribute('aria-invalid'));
        const e = f.elements, nome = e.nome.value.trim(), tel = digitos(e.telefone.value), mail = e.email.value.trim();
        if (nome.length < 2) return erro(e.nome, 'Informe o seu nome.');
        if (tel.length < 10 || tel.length > 13) return erro(e.telefone, 'Informe um telefone com DDD.');
        if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) return erro(e.email, 'Esse e-mail não parece correto.');
        if (!e.aceite.checked) return erro(e.aceite, 'Marque a autorização para podermos retornar.');
        // spam: campo-armadilha preenchido ou envio rápido demais
        if (e.site.value) { f.innerHTML = '<p class="form-aviso ok">Mensagem enviada.</p>'; return; }
        if (Date.now() - aberto < 2500) return erro(e.nome, 'Um instante… confira os dados e envie novamente.');
        const recentes = lerChave('cn-envios', []).filter((t) => Date.now() - t < 600000);
        if (recentes.length >= 3) { msg.className = 'form-aviso erro'; msg.textContent = 'Recebemos vários envios seus. Aguarde alguns minutos ou fale pelo WhatsApp.'; return; }
        const botao = $('button[type=submit]', f); botao.disabled = true;
        const dados = { origem: f.dataset.lead, codigo: f.dataset.imovel || '', nome, telefone: e.telefone.value, email: mail, mensagem: e.mensagem.value.trim() };
        ['assunto', 'finalidade', 'tipo', 'local'].forEach((k) => { if (e[k]) dados[k] = e[k].value; });
        try {
          await DB.novoLead(dados); guardar('cn-envios', [...recentes, Date.now()]);
          const txt = `Olá! Sou ${nome}. ${dados.codigo ? 'Enviei um contato sobre o imóvel ' + dados.codigo + ' pelo site.' : 'Enviei um contato pelo site.'}`;
          const num = digitos(conteudo && conteudo.whatsapp);
          f.outerHTML = `<div class="confirma" role="status">${I.ok}<h3>Recebemos o seu contato, ${esc(nome.split(' ')[0])}.</h3><p>Um consultor retorna pelo telefone informado. Se preferir, adiante a conversa pelo WhatsApp.</p><a class="btn btn-zap" style="width:auto" target="_blank" rel="noopener" href="https://wa.me/${num}?text=${encodeURIComponent(txt)}">${I.zap} Continuar no WhatsApp</a></div>`;
        } catch (x) { botao.disabled = false; msg.className = 'form-aviso erro'; msg.textContent = x.message || 'Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.'; }
      });
    });
  };

  /* ---------- Início da página ---------- */
  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'loading') init();
  let iniciou = false;
  async function init() {
    if (iniciou) return; iniciou = true;
    revelar(); pintarFavoritos(); iniciarFormularios();
    if (document.body.classList.contains('home')) { const m = () => document.body.classList.toggle('rolou', scrollY > innerHeight * 0.7); addEventListener('scroll', m, { passive: true }); m(); }
    try {
      aplicarConteudo(await DB.conteudo());
      if (pagina === 'index') await iniciarHome();
      else if (pagina === 'imoveis') await iniciarBusca();
      else if (pagina === 'imovel') await iniciarPaginaImovel();
      else if (pagina === 'sobre') { const eq = $('[data-equipe]'); if (eq) eq.innerHTML = P.equipe(conteudo); }
    } catch (x) { console.error(x); }
    revelar();
  }
})();
