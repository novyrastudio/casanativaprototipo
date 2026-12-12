/* Painel do proprietário. Em modo demonstração tudo fica neste navegador; com Supabase configurado exige login. */
(function () {
  const { esc, moeda, preco, STATUS, I, fotoUrl } = window.CN;
  const DB = window.CN_BANCO, cfg = window.CN_CONFIG, TIPOS = window.CN_PAGINAS.tipos;
  const app = document.getElementById('app');
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const est = { imoveis: [], leads: [], conteudo: {}, rascunho: null };
  const COMUNS = ['Jardim', 'Piscina', 'Área gourmet', 'Varanda', 'Churrasqueira', 'Lareira', 'Home office', 'Elevador', 'Portaria 24 horas', 'Ar-condicionado', 'Armários planejados', 'Aceita animais', 'Mobiliado', 'Vista panorâmica', 'Cozinha integrada', 'Escritório'];
  const STATUS_LEAD = { novo: 'Novo', atendimento: 'Em atendimento', concluido: 'Concluído' };

  const toast = (t) => { const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2800); };
  const slugar = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'imovel';
  const data = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
  const chipStatus = (p) => p.arquivado ? '<span class="chip arq">Arquivado</span>' : !p.publicado ? '<span class="chip rasc">Rascunho</span>' : p.status === 'disponivel' ? '<span class="chip ok">Publicado</span>' : `<span class="chip ${p.status === 'reservado' ? 'azul' : 'vend'}">${STATUS[p.status]}</span>`;

  async function carregar() {
    [est.imoveis, est.leads, est.conteudo] = await Promise.all([DB.imoveis(), DB.leads(), DB.conteudo()]);
  }

  /* ---------- Entrada ---------- */
  function telaLogin(msg = '') {
    app.innerHTML = `<div class="adm-login"><div class="cx">
<div class="marca">${I.marca}<span>Casa Nativa</span></div>
<h1>Painel do proprietário</h1>
${DB.online
    ? `<p>Entre com o e-mail e a senha cadastrados.</p><form id="fl" style="display:grid;gap:14px"><label class="campo">E-mail<input name="email" type="email" required autocomplete="username"></label><label class="campo">Senha<input name="senha" type="password" required autocomplete="current-password"></label><p class="form-aviso erro" role="alert">${esc(msg)}</p><button class="btn btn-azul" type="submit">Entrar ${I.seta}</button></form>`
    : `<p>Este é o <strong>modo demonstração</strong>: não há senha e tudo o que você fizer fica salvo apenas neste navegador. Para usar de verdade, conecte o banco de dados (instruções no arquivo LEIA-ME).</p><button class="btn btn-azul" id="entrar" type="button">Entrar na demonstração ${I.seta}</button>`}
<a href="index.html" style="color:var(--azul);font-weight:600;font-size:.9rem">← Voltar ao site</a></div></div>`;
    const ok = async (fn) => { try { await fn(); iniciar(); } catch (e) { telaLogin(e.message); } };
    const b = $('#entrar'); if (b) b.onclick = () => ok(() => DB.entrar());
    const f = $('#fl'); if (f) f.onsubmit = (e) => { e.preventDefault(); ok(() => DB.entrar(f.email.value, f.senha.value)); };
  }

  /* ---------- Estrutura ---------- */
  const NAV = [['painel', 'Painel'], ['imoveis', 'Imóveis'], ['contatos', 'Contatos'], ['conteudo', 'Textos do site'], ['ajuda', 'Ajuda e backup']];
  function moldura(atual, corpo) {
    const novos = est.leads.filter((l) => l.status === 'novo').length;
    app.innerHTML = `<div class="adm-app"><aside class="adm-lado"><div class="marca">${I.marca}<span>Casa Nativa</span></div>
${NAV.map(([k, t]) => `<a class="nav" href="#/${k}"${atual === k ? ' aria-current="page"' : ''}>${t}${k === 'contatos' && novos ? `<b>${novos}</b>` : ''}</a>`).join('')}
<div class="fim"><a class="nav" href="index.html" target="_blank" rel="noopener">Ver o site ${I.diag}</a><button class="nav" id="sair" type="button">Sair</button></div></aside>
<main class="adm-main" id="principal" tabindex="-1">${DB.online ? '' : '<div class="adm-faixa" role="note"><span>ⓘ</span><span><strong>Modo demonstração.</strong> As alterações ficam salvas só neste navegador e não aparecem para outras pessoas. Para publicar de verdade, conecte o banco de dados (veja o LEIA-ME).</span></div>'}${corpo}</main></div>`;
    $('#sair').onclick = () => { DB.sair(); telaLogin(); };
    scrollTo(0, 0);
  }

  /* ---------- Painel ---------- */
  function vPainel() {
    const l = est.imoveis, pub = l.filter((p) => p.publicado && !p.arquivado);
    const cont = (f) => l.filter(f).length;
    const novos = est.leads.filter((x) => x.status === 'novo').length;
    moldura('painel', `<div class="adm-cab"><div><h1>${saudacao()}!</h1><p>Veja como está o seu site hoje.</p></div><a class="btn btn-azul" href="#/imoveis/novo">+ Cadastrar imóvel</a></div>
<div class="cards">
<div class="card"><span>Imóveis cadastrados</span><strong>${l.length}</strong></div>
<div class="card"><span>Publicados no site</span><strong>${pub.length}</strong></div>
<div class="card"><span>Vendidos</span><strong>${cont((p) => p.status === 'vendido')}</strong></div>
<div class="card"><span>Alugados</span><strong>${cont((p) => p.status === 'alugado')}</strong></div>
<div class="card"><span>Em destaque</span><strong>${cont((p) => p.destaque && p.publicado && !p.arquivado)}</strong><small>aparecem na página inicial</small></div>
<div class="card dest"><span>Contatos recebidos</span><strong>${est.leads.length}</strong><small>${novos} ${novos === 1 ? 'novo' : 'novos'}</small></div></div>
<div class="caixa-adm"><h2>Contatos recentes</h2><p class="aj">Pessoas que preencheram um formulário no site.</p>
${est.leads.length ? `<div class="lista-adm">${est.leads.slice(0, 5).map((x) => `<div class="linha" style="grid-template-columns:1fr auto"><div><b>${esc(x.nome)}</b><small>${esc(x.telefone)}${x.codigo ? ' · imóvel ' + esc(x.codigo) : ''} · ${data(x.criado)}</small></div><span class="chip ${x.status === 'novo' ? 'azul' : x.status === 'concluido' ? 'ok' : 'rasc'}">${STATUS_LEAD[x.status] || x.status}</span></div>`).join('')}</div><p style="margin-top:14px"><a href="#/contatos" style="color:var(--azul);font-weight:600">Ver todos os contatos →</a></p>` : '<div class="vazio-adm"><p>Nenhum contato ainda. Os formulários do site chegam aqui.</p></div>'}</div>
<div class="caixa-adm"><h2>Por onde começar</h2><ul class="ajuda" style="padding:0;margin-top:12px"><li><strong>Imóveis</strong>: cadastre, edite fotos e preços, marque como vendido ou alugado.</li><li><strong>Textos do site</strong>: troque telefone, WhatsApp, equipe e depoimentos.</li><li><strong>Contatos</strong>: acompanhe quem pediu informações ou visitas.</li></ul></div>`);
  }

  /* ---------- Lista de imóveis ---------- */
  function vImoveis() {
    moldura('imoveis', `<div class="adm-cab"><div><h1>Imóveis</h1><p>Tudo o que aparece no site é gerenciado aqui.</p></div><a class="btn btn-azul" href="#/imoveis/novo">+ Cadastrar imóvel</a></div>
<div class="ferr"><input id="busca" type="search" placeholder="Buscar por nome, código ou bairro" aria-label="Buscar imóvel"><select id="filtro" aria-label="Mostrar"><option value="">Todos (sem arquivados)</option><option value="pub">Publicados</option><option value="rasc">Rascunhos</option><option value="arq">Arquivados</option></select></div>
<div class="caixa-adm" id="lista"></div>`);
    const pintar = () => {
      const q = $('#busca').value.toLowerCase(), f = $('#filtro').value;
      const r = est.imoveis.filter((p) => (f === 'arq' ? p.arquivado : f === 'pub' ? p.publicado && !p.arquivado : f === 'rasc' ? !p.publicado && !p.arquivado : !p.arquivado) && [p.titulo, p.codigo, p.bairro, p.cidade].join(' ').toLowerCase().includes(q));
      $('#lista').innerHTML = r.length ? `<div class="lista-adm">${r.map((p) => `<div class="linha"><img src="${fotoUrl((p.fotos || [])[0], '')}" alt=""><div><b>${esc(p.titulo)}</b><small>${esc(p.codigo)} · ${esc(p.bairro)}, ${esc(p.cidade)} · ${preco(p)}</small><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${chipStatus(p)}${p.destaque ? '<span class="chip azul">★ Destaque</span>' : ''}</div></div>
<div class="acoes"><a class="btn btn-azul btn-peq" href="#/imoveis/${encodeURIComponent(p.id)}">Editar</a><button class="btn btn-linha btn-peq" data-a="pub" data-id="${esc(p.id)}">${p.publicado ? 'Despublicar' : 'Publicar'}</button><button class="btn btn-linha btn-peq" data-a="dest" data-id="${esc(p.id)}">${p.destaque ? 'Tirar destaque' : 'Destacar'}</button><button class="btn btn-linha btn-peq" data-a="arq" data-id="${esc(p.id)}">${p.arquivado ? 'Desarquivar' : 'Arquivar'}</button><button class="btn btn-perigo btn-peq" data-a="del" data-id="${esc(p.id)}">Excluir</button></div></div>`).join('')}</div>` : '<div class="vazio-adm"><p>Nenhum imóvel encontrado.</p><a class="btn btn-azul" href="#/imoveis/novo">Cadastrar o primeiro imóvel</a></div>';
    };
    $('#busca').oninput = pintar; $('#filtro').onchange = pintar; pintar();
    $('#lista').onclick = async (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const p = est.imoveis.find((x) => x.id === b.dataset.id); b.disabled = true;
      try {
        if (b.dataset.a === 'del') {
          if (!confirm(`Excluir "${p.titulo}" para sempre?\n\nSe quiser apenas tirar do site, use "Arquivar" ou "Despublicar".`)) { b.disabled = false; return; }
          await DB.excluir(p.id); est.imoveis = est.imoveis.filter((x) => x.id !== p.id); toast('Imóvel excluído.');
        } else {
          const n = { ...p, ...({ pub: { publicado: !p.publicado }, dest: { destaque: !p.destaque }, arq: { arquivado: !p.arquivado, publicado: p.arquivado ? p.publicado : false } })[b.dataset.a] };
          await DB.salvar(n); Object.assign(p, n);
          toast({ pub: n.publicado ? 'Imóvel publicado no site.' : 'Imóvel removido do site.', dest: n.destaque ? 'Imóvel em destaque.' : 'Destaque removido.', arq: n.arquivado ? 'Imóvel arquivado.' : 'Imóvel desarquivado.' }[b.dataset.a]);
        }
      } catch (x) { toast(x.message); }
      pintar();
    };
  }

  /* ---------- Cadastro e edição ---------- */
  const proximoCodigo = () => 'CN-' + (Math.max(100, ...est.imoveis.map((p) => +String(p.codigo).replace(/\D/g, '') || 0)) + 1);
  const novoImovel = () => ({ id: DB.uid(), slug: '', codigo: proximoCodigo(), titulo: '', finalidade: 'venda', tipo: 'Casa', cidade: '', uf: '', bairro: '', preco: 0, quartos: 0, suites: 0, banheiros: 0, vagas: 0, area: 0, terreno: 0, resumo: '', descricao: '', diferenciais: [], caracteristicas: [], status: 'disponivel', destaque: false, publicado: false, arquivado: false, fotos: [] });

  async function reduzir(arquivo) {
    const bmp = await createImageBitmap(arquivo);
    const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((ok, falha) => c.toBlob((b) => (b ? ok(b) : falha(new Error('Imagem inválida'))), 'image/jpeg', 0.82));
  }

  function vEditar(id) {
    const novo = id === 'novo', orig = novo ? novoImovel() : est.imoveis.find((p) => p.id === id);
    if (!orig) { moldura('imoveis', '<div class="vazio-adm"><p>Imóvel não encontrado.</p><a class="btn btn-azul" href="#/imoveis">Voltar</a></div>'); return; }
    const p = est.rascunho && est.rascunho.id === orig.id ? est.rascunho : JSON.parse(JSON.stringify(orig));
    est.rascunho = p;
    const extras = (p.caracteristicas || []).filter((c) => !COMUNS.includes(c)).join(', ');
    const campo = (n, t, v, o = {}) => `<label class="campo ${o.larga ? 'larga' : ''}">${t}${o.aj ? `<small>${o.aj}</small>` : ''}<input name="${n}" value="${esc(v)}" ${o.tipo ? `type="${o.tipo}"` : ''} ${o.min !== undefined ? `min="${o.min}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${o.inputmode ? `inputmode="${o.inputmode}"` : ''}><span class="e" data-e="${n}"></span></label>`;
    moldura('imoveis', `<div class="adm-cab"><div><h1>${novo ? 'Cadastrar imóvel' : 'Editar imóvel'}</h1><p>Campos com * são obrigatórios. Nada vai ao site até você marcar “Publicar”.</p></div><a class="btn btn-linha" href="#/imoveis">← Voltar</a></div>
<form id="fi" novalidate>
<div class="erros" id="erros" role="alert" hidden></div>
<div class="caixa-adm"><h2>1. Informações básicas</h2><p class="aj">Como o imóvel aparece no cartão e no topo da página.</p><div class="grade-c">
<div class="campo larga">Finalidade *<div class="seg" role="radiogroup"><label><input type="radio" name="finalidade" value="venda" ${p.finalidade === 'venda' ? 'checked' : ''}><span>Venda</span></label><label><input type="radio" name="finalidade" value="aluguel" ${p.finalidade === 'aluguel' ? 'checked' : ''}><span>Aluguel</span></label></div></div>
${campo('titulo', 'Nome do imóvel *', p.titulo, { larga: true, max: 80, aj: 'Ex.: Casa Mata Atlântica' })}
<label class="campo">Tipo *<select name="tipo">${TIPOS.map((t) => `<option ${p.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
${campo('codigo', 'Código', p.codigo, { max: 16, aj: 'Gerado automaticamente' })}
<label class="campo larga">Frase de apresentação<small>Uma frase curta que resume o imóvel.</small><input name="resumo" value="${esc(p.resumo)}" maxlength="140"></label></div></div>
<div class="caixa-adm"><h2>2. Localização</h2><p class="aj">O endereço exato não é exibido ao público.</p><div class="grade-c">${campo('cidade', 'Cidade *', p.cidade)}${campo('uf', 'Estado (sigla) *', p.uf, { max: 2 })}${campo('bairro', 'Bairro *', p.bairro)}</div></div>
<div class="caixa-adm"><h2>3. Valor e medidas</h2><p class="aj">Para aluguel, informe o valor mensal.</p><div class="grade-c">
${campo('preco', p.finalidade === 'aluguel' ? 'Valor mensal (R$) *' : 'Preço (R$) *', p.preco || '', { tipo: 'number', min: 0, inputmode: 'numeric' })}${campo('area', 'Área construída (m²) *', p.area || '', { tipo: 'number', min: 0 })}${campo('terreno', 'Terreno (m²)', p.terreno || '', { tipo: 'number', min: 0 })}
${campo('quartos', 'Quartos', p.quartos, { tipo: 'number', min: 0 })}${campo('suites', 'Suítes', p.suites, { tipo: 'number', min: 0 })}${campo('banheiros', 'Banheiros', p.banheiros, { tipo: 'number', min: 0 })}${campo('vagas', 'Vagas de garagem', p.vagas, { tipo: 'number', min: 0 })}</div></div>
<div class="caixa-adm"><h2>4. Descrição e características</h2><p class="aj">Conte como é viver ali. Use parágrafos separados por uma linha em branco.</p><div class="grade-c">
<label class="campo larga">Descrição<textarea name="descricao" rows="7">${esc(p.descricao)}</textarea></label>
<label class="campo larga">Diferenciais<small>Um por linha. Ex.: Árvore preservada no jardim</small><textarea name="diferenciais" rows="4">${esc((p.diferenciais || []).join('\n'))}</textarea></label>
<div class="campo larga">Características<div class="checks">${COMUNS.map((c) => `<label><input type="checkbox" name="car" value="${esc(c)}" ${(p.caracteristicas || []).includes(c) ? 'checked' : ''}> ${c}</label>`).join('')}</div></div>
<label class="campo larga">Outras características<small>Separe por vírgula.</small><input name="extras" value="${esc(extras)}"></label></div></div>
<div class="caixa-adm"><h2>5. Fotos</h2><p class="aj">A <strong>primeira foto é a capa</strong>. Use “Tornar capa” e as setas para mudar a ordem. Formato horizontal funciona melhor.</p>
<label class="subir" id="drop"><span>+ Adicionar fotos</span><small>Clique ou arraste. As imagens são reduzidas automaticamente.</small><input type="file" id="arq" accept="image/*" multiple></label><div class="fotos" id="fotos"></div></div>
<div class="caixa-adm"><h2>6. Publicação</h2><div class="grade-c"><label class="campo">Situação<select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
<div class="campo">Visibilidade<div class="checks"><label><input type="checkbox" name="publicado" ${p.publicado ? 'checked' : ''}> Publicar no site</label><label><input type="checkbox" name="destaque" ${p.destaque ? 'checked' : ''}> Destacar na página inicial</label></div></div></div></div>
<div class="barra-salvar"><button class="btn btn-azul" type="submit">Salvar imóvel</button><a class="btn btn-linha" href="#/imoveis" id="cancelar">Cancelar</a><span class="form-aviso" id="st" aria-live="polite"></span></div></form>`);

    const pintarFotos = () => {
      $('#fotos').innerHTML = p.fotos.map((f, i) => `<div class="foto"><img src="${fotoUrl(f, '')}" alt="Foto ${i + 1}">${i === 0 ? '<span class="chip azul capa">Capa</span>' : ''}<div class="bts"><button type="button" data-m="-1" data-i="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Mover para antes">←</button><button type="button" data-m="1" data-i="${i}" ${i === p.fotos.length - 1 ? 'disabled' : ''} aria-label="Mover para depois">→</button>${i ? `<button type="button" data-capa="${i}">Capa</button>` : ''}<button type="button" data-rm="${i}" aria-label="Remover foto ${i + 1}">✕</button></div></div>`).join('');
    };
    pintarFotos();
    $('#fotos').onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { const i = +b.dataset.i, j = i + +b.dataset.m;[p.fotos[i], p.fotos[j]] = [p.fotos[j], p.fotos[i]]; }
      else if (b.dataset.capa) p.fotos.unshift(...p.fotos.splice(+b.dataset.capa, 1));
      else if (b.dataset.rm) p.fotos.splice(+b.dataset.rm, 1);
      pintarFotos();
    };
    const enviar = async (arquivos) => {
      const st = $('#st'); const imgs = [...arquivos].filter((f) => f.type.startsWith('image/'));
      for (let i = 0; i < imgs.length; i++) {
        st.className = 'form-aviso'; st.textContent = `Enviando foto ${i + 1} de ${imgs.length}…`;
        try { p.fotos.push(await DB.enviarFoto(await reduzir(imgs[i]))); pintarFotos(); } catch (x) { st.className = 'form-aviso erro'; st.textContent = 'Não foi possível usar uma das fotos: ' + x.message; return; }
      }
      st.textContent = imgs.length ? 'Fotos adicionadas.' : '';
    };
    $('#arq').onchange = (e) => { enviar(e.target.files); e.target.value = ''; };
    const dz = $('#drop');
    ['dragover', 'dragenter'].forEach((n) => dz.addEventListener(n, (e) => { e.preventDefault(); dz.classList.add('sobre'); }));
    ['dragleave', 'drop'].forEach((n) => dz.addEventListener(n, (e) => { e.preventDefault(); dz.classList.remove('sobre'); }));
    dz.addEventListener('drop', (e) => enviar(e.dataTransfer.files));
    $('#cancelar').onclick = () => { est.rascunho = null; };

    $('#fi').onsubmit = async (ev) => {
      ev.preventDefault();
      const f = ev.target, v = (n) => f.elements[n].value.trim(), num = (n) => Math.max(0, Number(f.elements[n].value) || 0);
      const erros = {};
      if (v('titulo').length < 3) erros.titulo = 'Informe o nome do imóvel.';
      if (!v('cidade')) erros.cidade = 'Informe a cidade.';
      if (!/^[A-Za-z]{2}$/.test(v('uf'))) erros.uf = 'Use a sigla com 2 letras (ex.: SP).';
      if (!v('bairro')) erros.bairro = 'Informe o bairro.';
      if (num('preco') <= 0) erros.preco = 'Informe um valor maior que zero.';
      if (num('area') <= 0) erros.area = 'Informe a área em m².';
      const publicar = f.elements.publicado.checked;
      const lista = Object.values(erros); if (publicar && !p.fotos.length) lista.push('Para publicar, adicione ao menos uma foto.');
      if (est.imoveis.some((x) => x.id !== p.id && x.codigo.toLowerCase() === v('codigo').toLowerCase())) lista.push('Esse código já é usado por outro imóvel.');
      $$('[data-e]', f).forEach((e) => { e.textContent = erros[e.dataset.e] || ''; f.elements[e.dataset.e].removeAttribute('aria-invalid'); if (erros[e.dataset.e]) f.elements[e.dataset.e].setAttribute('aria-invalid', 'true'); });
      const box = $('#erros');
      if (lista.length) { box.hidden = false; box.innerHTML = `<strong>Confira antes de salvar:</strong><ul>${lista.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`; box.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      box.hidden = true;
      const car = [...$$('[name=car]:checked', f).map((c) => c.value), ...v('extras').split(',').map((s) => s.trim()).filter(Boolean)];
      let slug = p.slug || slugar(v('titulo')); if (!p.slug) { let n = 2, base = slug; while (est.imoveis.some((x) => x.slug === slug)) slug = base + '-' + n++; }
      const salvo = {
        ...p, slug, codigo: v('codigo') || p.codigo, titulo: v('titulo'), finalidade: f.elements.finalidade.value, tipo: v('tipo'), resumo: v('resumo'), cidade: v('cidade'), uf: v('uf').toUpperCase(), bairro: v('bairro'),
        preco: num('preco'), area: num('area'), terreno: num('terreno'), quartos: num('quartos'), suites: num('suites'), banheiros: num('banheiros'), vagas: num('vagas'),
        descricao: v('descricao'), diferenciais: v('diferenciais').split('\n').map((s) => s.trim()).filter(Boolean), caracteristicas: car,
        status: v('status'), publicado: publicar, destaque: f.elements.destaque.checked
      };
      delete salvo.estatica;
      const b = $('button[type=submit]', f); b.disabled = true; $('#st').textContent = 'Salvando…';
      try {
        await DB.salvar(salvo); await carregar(); est.rascunho = null;
        toast(publicar ? 'Imóvel salvo e publicado no site.' : 'Imóvel salvo como rascunho.');
        location.hash = '#/imoveis';
      } catch (x) { b.disabled = false; $('#st').className = 'form-aviso erro'; $('#st').textContent = x.message; }
    };
  }

  /* ---------- Contatos ---------- */
  function vContatos() {
    const zapNum = String(est.conteudo.whatsapp || '').replace(/\D/g, '');
    moldura('contatos', `<div class="adm-cab"><div><h1>Contatos</h1><p>Quem preencheu um formulário no site. Retorne o quanto antes.</p></div></div>
<div class="ferr"><select id="fl" aria-label="Filtrar"><option value="">Todos</option>${Object.entries(STATUS_LEAD).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div><div id="ls"></div>`);
    const pintar = () => {
      const f = $('#fl').value, r = est.leads.filter((x) => !f || x.status === f);
      $('#ls').innerHTML = r.length ? r.map((x) => {
        const tel = String(x.telefone || '').replace(/\D/g, '');
        return `<div class="ctt"><div class="topo-l"><div><b>${esc(x.nome)}</b> <span class="chip azul">${esc({ imovel: 'Página do imóvel', contato: 'Contato', anunciar: 'Quer anunciar' }[x.origem] || x.origem)}</span>${x.codigo ? ` <span class="chip">${esc(x.codigo)}</span>` : ''}</div>
<select data-id="${esc(x.id)}" aria-label="Situação do contato">${Object.entries(STATUS_LEAD).map(([k, v]) => `<option value="${k}" ${x.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
<div class="meta"><span>${data(x.criado)}</span><a href="tel:+${tel.length <= 11 ? '55' + tel : tel}">${esc(x.telefone)}</a>${x.email ? `<a href="mailto:${esc(x.email)}">${esc(x.email)}</a>` : ''}<a target="_blank" rel="noopener" href="https://wa.me/${tel.length <= 11 ? '55' + tel : tel}?text=${encodeURIComponent('Olá, ' + x.nome.split(' ')[0] + '! Aqui é da Casa Nativa, retornando o seu contato.')}">Responder no WhatsApp</a></div>
${[x.assunto && 'Assunto: ' + x.assunto, x.finalidade && 'Finalidade: ' + x.finalidade, x.tipo && 'Tipo: ' + x.tipo, x.local && 'Local: ' + x.local].filter(Boolean).length ? `<div class="meta">${[x.assunto && 'Assunto: ' + x.assunto, x.finalidade && 'Finalidade: ' + x.finalidade, x.tipo && 'Tipo: ' + x.tipo, x.local && 'Local: ' + x.local].filter(Boolean).map(esc).join(' · ')}</div>` : ''}
${x.mensagem ? `<div class="msg">${esc(x.mensagem)}</div>` : ''}<div><button class="btn btn-perigo btn-peq" data-del="${esc(x.id)}">Excluir contato</button></div></div>`;
      }).join('') : '<div class="caixa-adm vazio-adm"><p>Nenhum contato por aqui.</p></div>';
    };
    void zapNum; pintar(); $('#fl').onchange = pintar;
    $('#ls').onchange = async (e) => { const s = e.target.closest('select'); if (!s) return; try { await DB.mudarLead(s.dataset.id, s.value); est.leads.find((x) => x.id === s.dataset.id).status = s.value; toast('Situação atualizada.'); } catch (x) { toast(x.message); } };
    $('#ls').onclick = async (e) => { const b = e.target.closest('[data-del]'); if (!b || !confirm('Excluir este contato?')) return; try { await DB.excluirLead(b.dataset.del); est.leads = est.leads.filter((x) => x.id !== b.dataset.del); pintar(); toast('Contato excluído.'); } catch (x) { toast(x.message); } };
  }

  /* ---------- Textos do site ---------- */
  function vConteudo() {
    const c = JSON.parse(JSON.stringify(est.conteudo));
    const t = (n, rot, aj = '', area = false) => `<label class="campo larga">${rot}${aj ? `<small>${aj}</small>` : ''}${area ? `<textarea name="${n}" rows="3">${esc(c[n])}</textarea>` : `<input name="${n}" value="${esc(c[n])}">`}</label>`;
    moldura('conteudo', `<div class="adm-cab"><div><h1>Textos do site</h1><p>Altere o que aparece na página inicial, no rodapé e na página de contato.</p></div></div>
<form id="fc"><div class="caixa-adm"><h2>Página inicial</h2><p class="aj">O destaque em itálico é a parte da frase com a letra serifada.</p><div class="grade-c">${t('heroTitulo', 'Título principal')}${t('heroDestaque', 'Palavras em destaque (itálico)')}${t('heroTexto', 'Texto de apoio', '', true)}${t('sobreTitulo', 'Título da seção “Sobre”')}${t('sobreDestaque', 'Destaque do título “Sobre”')}${t('sobreTexto', 'Texto “Sobre nós”', '', true)}</div></div>
<div class="caixa-adm"><h2>Contato e informações comerciais</h2><p class="aj">Aparecem no rodapé, na página de contato e nos botões de WhatsApp.</p><div class="grade-c">${t('telefone', 'Telefone')}${t('whatsapp', 'WhatsApp', 'Somente números, com país e DDD. Ex.: 5511999999999')}${t('email', 'E-mail')}${t('endereco', 'Endereço')}${t('horario', 'Horário de atendimento')}${t('creci', 'Registro profissional (CRECI)', 'Ex.: CRECI 00000-J. Deixe em branco se não quiser exibir.')}</div></div>
<div class="caixa-adm"><h2>Corretores</h2><p class="aj">Aparecem na página “Sobre”. A foto é opcional.</p><div class="rep" id="cs"></div><p style="margin-top:14px"><button class="btn btn-linha btn-peq" type="button" id="mais-c">+ Adicionar corretor</button></p></div>
<div class="caixa-adm"><h2>Depoimentos</h2><p class="aj">Passam na página inicial. Use apenas depoimentos reais e autorizados.</p><div class="rep" id="ds"></div><p style="margin-top:14px"><button class="btn btn-linha btn-peq" type="button" id="mais-d">+ Adicionar depoimento</button></p></div>
<div class="barra-salvar"><button class="btn btn-azul" type="submit">Salvar alterações</button><span class="form-aviso" id="st" aria-live="polite"></span></div></form>`);
    const pc = () => {
      $('#cs').innerHTML = c.corretores.map((x, i) => `<div><label class="campo">Nome<input data-k="corretores.${i}.nome" value="${esc(x.nome)}"></label><label class="campo">Função<input data-k="corretores.${i}.funcao" value="${esc(x.funcao)}"></label><button class="btn btn-perigo btn-peq" type="button" data-rc="${i}">Remover</button>
<label class="campo larga" style="grid-column:1/-1">Foto (opcional) ${x.foto ? `<img src="${esc(x.foto)}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:8px">` : ''}<input type="file" accept="image/*" data-foto="${i}"></label></div>`).join('');
      $('#ds').innerHTML = c.depoimentos.map((x, i) => `<div class="t"><div style="display:grid;gap:10px"><label class="campo">Depoimento<textarea data-k="depoimentos.${i}.texto">${esc(x.texto)}</textarea></label><div class="grade-c"><label class="campo">Quem disse<input data-k="depoimentos.${i}.autor" value="${esc(x.autor)}"></label><label class="campo">Contexto<input data-k="depoimentos.${i}.contexto" value="${esc(x.contexto)}"></label></div></div><button class="btn btn-perigo btn-peq" type="button" data-rd="${i}">Remover</button></div>`).join('');
    };
    pc();
    const fc = $('#fc');
    fc.addEventListener('input', (e) => {
      const k = e.target.dataset.k; if (k) { const [a, i, f] = k.split('.'); c[a][i][f] = e.target.value; } else if (e.target.name) c[e.target.name] = e.target.value;
    });
    fc.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.rc !== undefined) c.corretores.splice(+b.dataset.rc, 1);
      else if (b.dataset.rd !== undefined) c.depoimentos.splice(+b.dataset.rd, 1);
      else if (b.id === 'mais-c') c.corretores.push({ nome: '', funcao: '', foto: '' });
      else if (b.id === 'mais-d') c.depoimentos.push({ texto: '', autor: '', contexto: '' });
      else return;
      pc();
    });
    fc.addEventListener('change', async (e) => {
      if (e.target.dataset.foto === undefined) return;
      try { c.corretores[+e.target.dataset.foto].foto = await DB.enviarFoto(await reduzir(e.target.files[0])); pc(); } catch (x) { toast('Não foi possível usar essa foto.'); }
    });
    fc.onsubmit = async (e) => {
      e.preventDefault(); c.corretores = c.corretores.filter((x) => x.nome.trim()); c.depoimentos = c.depoimentos.filter((x) => x.texto.trim());
      if (!c.depoimentos.length) { $('#st').className = 'form-aviso erro'; $('#st').textContent = 'Mantenha ao menos um depoimento.'; return; }
      try { await DB.salvarConteudo(c); est.conteudo = c; toast('Textos salvos. Já aparecem no site.'); pc(); } catch (x) { $('#st').className = 'form-aviso erro'; $('#st').textContent = x.message; }
    };
  }

  /* ---------- Ajuda ---------- */
  function vAjuda() {
    moldura('ajuda', `<div class="adm-cab"><div><h1>Ajuda e backup</h1></div></div>
<div class="caixa-adm"><h2>Perguntas rápidas</h2><ul class="ajuda" style="padding:0;margin-top:12px"><li><strong>Como tiro um imóvel do site?</strong> Em Imóveis, clique em “Despublicar” (volta quando quiser) ou “Arquivar”.</li><li><strong>Vendi um imóvel. E agora?</strong> Edite o imóvel e mude a Situação para “Vendido”. Ele continua visível com a etiqueta, ou despublique.</li><li><strong>Como troco a foto de capa?</strong> Na edição do imóvel, clique em “Capa” na foto desejada.</li><li><strong>Onde troco o telefone e o WhatsApp?</strong> Em “Textos do site”.</li></ul></div>
${DB.online ? `<div class="caixa-adm"><h2>Banco de dados</h2><p class="aj" style="margin:0">Conectado ao Supabase. Os dados são salvos online e visíveis a todos os visitantes do site publicado.</p></div>`
    : `<div class="caixa-adm"><h2>Dados desta demonstração</h2><p class="aj">Ficam salvos só neste navegador. Faça um backup antes de limpar os dados do navegador.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn btn-azul" id="exp">Baixar backup (.json)</button><button class="btn btn-perigo" id="rst">Restaurar dados de exemplo</button></div></div>`}`);
    const e = $('#exp'); if (e) e.onclick = () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ imoveis: est.imoveis, conteudo: est.conteudo, contatos: est.leads }, null, 1)], { type: 'application/json' })); a.download = 'casa-nativa-backup.json'; a.click();
    };
    const r = $('#rst'); if (r) r.onclick = async () => { if (!confirm('Isso apaga tudo o que você cadastrou nesta demonstração e volta aos dados de exemplo. Continuar?')) return; await DB.restaurar(); await carregar(); toast('Dados de exemplo restaurados.'); vAjuda(); };
  }

  /* ---------- Rotas ---------- */
  const rota = () => {
    const [, a, b] = (location.hash || '#/painel').split('/');
    if (a === 'imoveis' && b) vEditar(decodeURIComponent(b));
    else ({ imoveis: vImoveis, contatos: vContatos, conteudo: vConteudo, ajuda: vAjuda }[a] || vPainel)();
    const m = $('#principal'); if (m) m.focus({ preventScroll: true });
  };
  async function iniciar() {
    if (!DB.logado()) return telaLogin();
    try { await carregar(); } catch (x) { DB.sair(); return telaLogin(x.message); }
    rota();
  }
  addEventListener('hashchange', () => { if (DB.logado() && est.conteudo.heroTitulo !== undefined) rota(); });
  iniciar();
})();
