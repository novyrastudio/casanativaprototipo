# Casa Nativa — protótipo imobiliário (versão 2)

Site completo de imobiliária com painel do proprietário. **Não precisa instalar nada**: dê dois cliques em `index.html` para ver o site e em `admin.html` para entrar no painel.

> Tudo aqui é demonstrativo: marca, imóveis, preços, pessoas, depoimentos e contatos são fictícios.

## O que mudou em relação à versão anterior

A versão anterior usava Vite, React e TypeScript (por isso existiam `node_modules`, `dist` e vários arquivos de configuração). Isso foi **removido de propósito**: o site agora é feito só de HTML, CSS e JavaScript simples.

- Abre com dois cliques, em qualquer computador.
- Não existe etapa de "compilar". O que você vê na pasta é o que vai para o ar.
- Qualquer hospedagem comum serve (basta enviar a pasta).

## Estrutura da pasta

| O que | Onde |
|---|---|
| Páginas do site | `index.html`, `imoveis.html`, `sobre.html`, `anunciar.html`, `contato.html`, `imovel/*.html` |
| Painel do proprietário | `admin.html` |
| **Configuração principal** | `assets/js/config.js` |
| Dados de exemplo (imóveis, textos) | `assets/js/dados.js` |
| Cores, fontes e espaçamentos | `assets/css/site.css` (começo do arquivo, em `:root`) |
| Fotos | `img/` |
| Banco de dados online (opcional) | `banco-de-dados/estrutura.sql` |
| Ferramenta para desenvolvedor | `ferramentas/gerar.js` (o cliente não precisa dela) |

## Usando o painel

1. Abra `admin.html` e clique em **Entrar na demonstração**.
2. **Imóveis**: cadastre, edite, publique/despublique, destaque, arquive ou exclua. Marque como vendido, alugado ou reservado em "Situação".
3. **Fotos**: adicione várias de uma vez. A primeira é a capa; use "Capa" e as setas para reordenar.
4. **Contatos**: veja quem preencheu formulários e acompanhe o atendimento.
5. **Textos do site**: telefone, WhatsApp, e-mail, endereço, textos da página inicial, corretores e depoimentos.

**Importante (modo demonstração):** sem banco de dados conectado, tudo o que você cadastra fica salvo **só no navegador que você está usando**. Outras pessoas não veem as alterações, e os contatos enviados por visitantes não chegam até você. Para uso real, conecte o banco (abaixo). Em "Ajuda e backup" há um botão para baixar uma cópia dos dados.

## Colocando no ar (resumo)

1. Em `assets/js/config.js`, troque `dominio` pelo endereço real do site e mude `demonstracao` para `false`.
2. Conecte o banco de dados (próxima seção).
3. Peça para um desenvolvedor rodar `node ferramentas/gerar.js` (gera as páginas dos imóveis, o `sitemap.xml`, o `robots.txt` e o `llms.txt`).
4. Envie **toda a pasta** para a hospedagem (Netlify, Cloudflare Pages, Vercel, Hostinger, etc.).

## Conectando o banco de dados (Supabase)

1. Crie um projeto gratuito em supabase.com.
2. Em **SQL Editor**, cole todo o conteúdo de `banco-de-dados/estrutura.sql` e execute.
3. Em **Authentication > Users**, crie o usuário do proprietário (e-mail e senha).
4. No SQL Editor, rode a linha comentada no final do arquivo, trocando pelo e-mail criado. Isso o torna administrador.
5. Em **Project Settings > API**, copie a **URL** e a chave **anon/public** para `assets/js/config.js`.
   **Nunca** coloque a chave `service_role` no site.

A segurança é feita no próprio banco (RLS): visitantes só leem imóveis publicados e só conseguem *enviar* contatos; somente o administrador lê contatos e altera imóveis, textos e fotos.

## Trocando os dados de exemplo

Pelo painel, edite ou exclua os imóveis demonstrativos e cadastre os reais. Para as páginas indexáveis (SEO), rode o gerador depois de publicar. Se preferir editar o código, os dados iniciais estão em `assets/js/dados.js`.

## SEO e GEO: o que já está pronto

- HTML semântico, um H1 por página, títulos e descrições individuais, URLs amigáveis (`imovel/casa-do-lago.html`), canonical e Open Graph.
- Dados estruturados Schema.org: `RealEstateAgent`, `WebSite`, `FAQPage`, `BreadcrumbList` e, em cada imóvel, `RealEstateListing` com `Offer` e o tipo de residência. Telefone e e-mail só entram nos dados estruturados quando `demonstracao` for `false`.
- `sitemap.xml`, `robots.txt` e `llms.txt` gerados pelo `ferramentas/gerar.js`.
- Imagens em WebP, carregamento preguiçoso, fontes locais, nenhuma biblioteca externa.
- Perguntas frequentes na página inicial, escritas para responder dúvidas reais de quem busca imóvel.

**Limites honestos**

- Nenhuma otimização garante posição no Google nem citação por sistemas de IA.
- Enquanto `demonstracao` for `true`, as páginas pedem aos buscadores que **não indexem** (de propósito, pois o conteúdo é fictício).
- Imóveis cadastrados depois pelo painel só ganham página indexável e entram no sitemap quando o gerador roda de novo. Enquanto isso, abrem normalmente para os visitantes por uma página dinâmica.
- Não medi o Lighthouse neste ambiente. Rode-o no site já hospedado.

## Sistema visual (como as referências foram traduzidas)

- **Soleira (base):** azul-marinho `#1b27a1` e off-white `#f4f4f2`; títulos em Manrope com uma palavra em Instrument Serif itálico; hero emoldurado com cantos grandes; busca em barra branca; seção "Sobre" com rótulo à esquerda e números em itálico; mosaico assimétrico de tipos de imóvel; carrossel de destaques.
- **Leon Home:** nome gigante em serifa atrás da arquitetura (a casa e o tronco passam na frente das letras, por uma camada recortada da foto) e faixa preta de contraste no meio da página.
- **Luxora "Haven":** profundidade entre texto e fotografia e busca flutuante sobre a imagem.
- **Cantos arredondados** só onde ajudam: moldura do hero, botões, busca e fotos (raio pequeno). O restante é reto.
- **Movimento:** entradas suaves ao rolar, zoom lento nas fotos, setas que deslizam nos botões e transição curta entre páginas. Tudo é desligado para quem usa "reduzir movimento" no sistema.

## Limitações desta entrega

- **Fotos:** não consegui baixar fotografias novas (o acesso a bancos de imagens estava bloqueado no meu ambiente). Usei as 5 fotografias que já estavam no projeto e criei recortes diferentes para a galeria de cada imóvel. Isso significa que há poucas imagens-fonte. Troque pelas fotos reais pelo painel assim que tiver. O efeito do nome gigante no hero depende de uma foto recortada (`img/hero-frente.webp`); para trocar a foto principal, esse recorte precisa ser refeito.
- **Corretores** aparecem com iniciais; fotos podem ser enviadas pelo painel.
- **Mapa:** é carregado do Google somente quando o visitante clica. Não há coordenadas exatas, apenas bairro e cidade, por privacidade.
- **Textos legais** (privacidade e cookies) são modelos e precisam de revisão jurídica antes de publicar.
- **Proteção contra spam** é básica (campo-armadilha, tempo mínimo de preenchimento e limite de envios por navegador). Em produção, considere acrescentar um serviço como Cloudflare Turnstile.
- O painel em modo demonstração **não tem senha**. Nunca publique com o Supabase desconectado.

Créditos das fotografias: veja `CREDITOS-DAS-FOTOS.md`.
