/* Armazenamento. Sem Supabase configurado: tudo fica neste navegador (IndexedDB).
   Com Supabase: leitura pública, escrita somente por administradores autenticados (ver banco-de-dados/estrutura.sql). */
(function () {
  const cfg = window.CN_CONFIG, semente = window.CN_DADOS;
  const online = !!(cfg.supabaseUrl && cfg.supabaseChavePublica);
  const copia = (x) => JSON.parse(JSON.stringify(x));
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const estaticos = new Map(semente.imoveis.map((p) => [p.id, p.slug]));
  const preparar = (lista) => lista.map((p) => ({ ...p, estatica: estaticos.get(p.id) === p.slug }));

  /* ---------- Local ---------- */
  const memoria = new Map();
  let dbp;
  const abrir = () => dbp || (dbp = new Promise((ok) => {
    try {
      const q = indexedDB.open('casa-nativa', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('kv');
      q.onsuccess = () => ok(q.result);
      q.onerror = () => ok(null);
    } catch { ok(null); }
  }));
  const ler = async (k) => {
    const db = await abrir();
    if (!db) return memoria.get(k);
    return new Promise((ok) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(undefined); });
  };
  const gravar = async (k, v) => {
    const db = await abrir();
    if (!db) { memoria.set(k, v); throw new Error('Este navegador bloqueou a gravação. As alterações serão perdidas ao fechar a página.'); }
    return new Promise((ok, falha) => {
      const t = db.transaction('kv', 'readwrite');
      t.objectStore('kv').put(v, k);
      t.oncomplete = () => ok();
      t.onerror = t.onabort = () => falha(new Error('Não foi possível salvar. O armazenamento do navegador pode estar cheio.'));
    });
  };

  // Aproveita imóveis cadastrados na versão anterior do protótipo.
  const antigos = () => {
    try {
      const v = JSON.parse(localStorage.getItem('nativa-properties') || '[]');
      return v.filter((a) => a.id && !estaticos.has(a.id)).map((a, i) => ({
        id: a.id, slug: a.id, codigo: 'CN-' + (201 + i), titulo: a.title || 'Imóvel', finalidade: 'venda', tipo: a.kind || 'Casa',
        cidade: (a.place || '').split('·').pop().trim(), uf: '', bairro: (a.place || '').split('·')[0].trim(), preco: a.price || 0,
        quartos: a.bed || 0, suites: 0, banheiros: a.bath || 0, vagas: 0, area: a.area || 0, terreno: 0, resumo: '', descricao: a.description || '',
        diferenciais: [], caracteristicas: [], status: 'disponivel', destaque: false, publicado: false, arquivado: false,
        fotos: String(a.image || '').startsWith('data:') ? [a.image] : []
      }));
    } catch { return []; }
  };

  const local = {
    async imoveis() { return preparar((await ler('imoveis')) || [...copia(semente.imoveis), ...antigos()]); },
    async salvar(p) {
      const l = await this.imoveis(); const i = l.findIndex((x) => x.id === p.id);
      if (i < 0) l.unshift(p); else l[i] = p;
      await gravar('imoveis', l);
    },
    async excluir(id) { await gravar('imoveis', (await this.imoveis()).filter((x) => x.id !== id)); },
    async conteudo() { return { ...copia(semente.conteudo), ...((await ler('conteudo')) || {}) }; },
    async salvarConteudo(c) { await gravar('conteudo', c); },
    async leads() { return (await ler('leads')) || []; },
    async novoLead(d) { await gravar('leads', [{ id: uid(), criado: new Date().toISOString(), status: 'novo', ...d }, ...(await this.leads())]); },
    async mudarLead(id, status) { await gravar('leads', (await this.leads()).map((x) => (x.id === id ? { ...x, status } : x))); },
    async excluirLead(id) { await gravar('leads', (await this.leads()).filter((x) => x.id !== id)); },
    async enviarFoto(blob) { return new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); }); },
    logado() { try { return sessionStorage.getItem('cn-demo') === '1'; } catch { return !!memoria.get('demo'); } },
    async entrar() { memoria.set('demo', 1); try { sessionStorage.setItem('cn-demo', '1'); } catch { /* sem sessão */ } },
    sair() { memoria.delete('demo'); try { sessionStorage.removeItem('cn-demo'); } catch { /* sem sessão */ } },
    async restaurar() { for (const k of ['imoveis', 'conteudo', 'leads']) await gravar(k, undefined); try { localStorage.removeItem('nativa-properties'); } catch { /* ignorar */ } }
  };

  /* ---------- Supabase (API REST, sem bibliotecas) ---------- */
  const sessao = () => { try { const s = JSON.parse(sessionStorage.getItem('cn-sessao')); return s && s.expira > Date.now() ? s : null; } catch { return null; } };
  const api = async (caminho, o = {}) => {
    const s = o.anonimo ? null : sessao();
    const r = await fetch(cfg.supabaseUrl + caminho, {
      ...o, headers: { apikey: cfg.supabaseChavePublica, Authorization: 'Bearer ' + (s ? s.token : cfg.supabaseChavePublica), ...(o.tipo === false ? {} : { 'Content-Type': o.tipo || 'application/json' }), ...(o.headers || {}) }
    });
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'Sem permissão. Entre novamente no painel.' : 'Não foi possível falar com o servidor (' + r.status + ').');
    const t = await r.text(); return t ? JSON.parse(t) : null;
  };
  const upsert = (tabela, linha) => api(`/rest/v1/${tabela}?on_conflict=id`, { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(linha) });
  const remoto = {
    async imoveis() { return preparar((await api('/rest/v1/imoveis?select=dados&order=atualizado.desc')).map((x) => x.dados)); },
    async salvar(p) { const { estatica, ...d } = p; await upsert('imoveis', { id: p.id, publicado: p.publicado && !p.arquivado, dados: d, atualizado: new Date().toISOString() }); },
    async excluir(id) { await api('/rest/v1/imoveis?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }); },
    async conteudo() { const r = await api('/rest/v1/conteudo?id=eq.1&select=dados'); return { ...copia(semente.conteudo), ...((r[0] && r[0].dados) || {}) }; },
    async salvarConteudo(c) { await upsert('conteudo', { id: 1, dados: c }); },
    async leads() { return (await api('/rest/v1/leads?select=*&order=criado.desc')).map((x) => ({ ...x.dados, id: x.id, criado: x.criado, status: x.status })); },
    async novoLead(d) { await api('/rest/v1/leads', { method: 'POST', anonimo: true, headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ dados: d }) }); },
    async mudarLead(id, status) { await api('/rest/v1/leads?id=eq.' + id, { method: 'PATCH', body: JSON.stringify({ status }) }); },
    async excluirLead(id) { await api('/rest/v1/leads?id=eq.' + id, { method: 'DELETE' }); },
    async enviarFoto(blob) {
      const nome = uid() + '.jpg';
      await api('/storage/v1/object/fotos/' + nome, { method: 'POST', tipo: 'image/jpeg', body: blob });
      return `${cfg.supabaseUrl}/storage/v1/object/public/fotos/${nome}`;
    },
    logado() { return !!sessao(); },
    async entrar(email, senha) {
      const r = await fetch(cfg.supabaseUrl + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: cfg.supabaseChavePublica, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: senha }) });
      if (!r.ok) throw new Error('E-mail ou senha incorretos.');
      const d = await r.json();
      sessionStorage.setItem('cn-sessao', JSON.stringify({ token: d.access_token, expira: Date.now() + d.expires_in * 1000 }));
      if (!(await api('/rest/v1/administradores?select=usuario')).length) { this.sair(); throw new Error('Este usuário não é administrador.'); }
    },
    sair() { sessionStorage.removeItem('cn-sessao'); }
  };

  window.CN_BANCO = { online, uid, ...(online ? remoto : local) };
})();
