/* CONFIGURAÇÃO DO SITE
   Este é o único arquivo que normalmente precisa ser ajustado "no código".
   Textos, telefones, imóveis, corretores e depoimentos são editados pelo painel (admin.html). */
(function (g) {
  g.CN_CONFIG = {
    nome: 'Casa Nativa',

    // Endereço definitivo do site (usado no Google). Troque quando tiver o domínio.
    dominio: 'https://www.casanativa.exemplo',

    // true = mostra os avisos de "demonstração" e pede para o Google não indexar.
    demonstracao: true,

    // Banco de dados online (opcional). Em branco = os dados ficam só neste navegador.
    // Veja LEIA-ME.md. Use somente a chave PÚBLICA (anon). Nunca coloque aqui a chave "service_role".
    supabaseUrl: '',
    supabaseChavePublica: ''
  };
})(typeof window !== 'undefined' ? window : globalThis);
