/* Conteúdo DEMONSTRATIVO inicial. Marca, imóveis, preços, pessoas e contatos são fictícios. */
(function (g) {
  const fotos = (k) => [1, 2, 3, 4].map((n) => `img/${k}-${n}.webp`);

  const imoveis = [
    {
      id: 'casa-mata', slug: 'casa-mata-atlantica', codigo: 'CN-101', titulo: 'Casa Mata Atlântica',
      finalidade: 'venda', tipo: 'Casa', cidade: 'Itacaré', uf: 'BA', bairro: 'Praia da Concha',
      preco: 3850000, quartos: 4, suites: 3, banheiros: 5, vagas: 3, area: 328, terreno: 900,
      resumo: 'Volumes em madeira e metal escuro abertos para um jardim com árvore centenária.',
      descricao: 'A casa se organiza em torno do jardim. No térreo, sala, jantar e cozinha ficam integrados e se abrem para a área externa por grandes panos de vidro, de modo que a vida acontece metade dentro, metade fora.\n\nNo pavimento superior, brises verticais filtram o sol da tarde e preservam a privacidade dos quartos sem abrir mão da luz. O revestimento em madeira aquece a arquitetura de linhas retas e envelhece bem no clima do litoral.\n\nAo anoitecer, a iluminação interna transforma a fachada em uma lanterna entre as árvores.',
      diferenciais: ['Árvore preservada no centro do jardim', 'Salas integradas à área externa', 'Brises para controle de sol e privacidade'],
      caracteristicas: ['Jardim', 'Área gourmet', 'Varanda', 'Cozinha integrada', 'Pé-direito generoso', 'Iluminação cênica'],
      status: 'disponivel', destaque: true, publicado: true, arquivado: false, fotos: fotos('mata')
    },
    {
      id: 'casa-lago', slug: 'casa-do-lago', codigo: 'CN-102', titulo: 'Casa do Lago',
      finalidade: 'venda', tipo: 'Casa', cidade: 'Brasília', uf: 'DF', bairro: 'Lago Sul',
      preco: 4720000, quartos: 5, suites: 4, banheiros: 6, vagas: 4, area: 410, terreno: 800,
      resumo: 'Estar amplo com parede de madeira, lareira e abertura total para o deck.',
      descricao: 'O coração da casa é um estar contínuo que reúne sala, lareira e cozinha. As portas de correr desaparecem no canto e ampliam o ambiente até o deck.\n\nA parede revestida em madeira percorre a sala e esconde um banco com armários, solução que organiza o espaço sem pesar. A cozinha tem ilha central e fica à vista, pensada para quem gosta de receber.\n\nSão cinco quartos, quatro deles suítes, em uma ala reservada.',
      diferenciais: ['Portas de correr que abrem o estar para o deck', 'Lareira integrada à sala', 'Cozinha com ilha e área de refeição'],
      caracteristicas: ['Lareira', 'Deck', 'Cozinha com ilha', 'Marcenaria sob medida', 'Ventilação cruzada', 'Escritório'],
      status: 'disponivel', destaque: true, publicado: true, arquivado: false, fotos: fotos('lago')
    },
    {
      id: 'cobertura-luz', slug: 'cobertura-luz', codigo: 'CN-103', titulo: 'Cobertura Luz',
      finalidade: 'venda', tipo: 'Cobertura', cidade: 'Rio de Janeiro', uf: 'RJ', bairro: 'Leblon',
      preco: 5680000, quartos: 4, suites: 2, banheiros: 4, vagas: 2, area: 265, terreno: 0,
      resumo: 'Janelas altas, sol da manhã e vista aberta sobre a cidade.',
      descricao: 'Nesta cobertura, a luz é o principal material. As janelas de pé-direito alto iluminam o estar durante boa parte do dia e enquadram o horizonte da cidade.\n\nA planta favorece a convivência, com sala ampla e espaço para composições de arte nas paredes. O piso em madeira unifica os ambientes.\n\nSão quatro quartos, dois deles suítes, e duas vagas de garagem.',
      diferenciais: ['Janelas de grande altura', 'Vista aberta para a cidade', 'Sala com parede ampla para acervo'],
      caracteristicas: ['Vista panorâmica', 'Piso de madeira', 'Pé-direito alto', 'Elevador', 'Portaria 24 horas', 'Varanda'],
      status: 'disponivel', destaque: true, publicado: true, arquivado: false, fotos: fotos('luz')
    },
    {
      id: 'apto-horizonte', slug: 'apartamento-horizonte', codigo: 'CN-104', titulo: 'Apartamento Horizonte',
      finalidade: 'aluguel', tipo: 'Apartamento', cidade: 'São Paulo', uf: 'SP', bairro: 'Jardins',
      preco: 18500, quartos: 3, suites: 2, banheiros: 3, vagas: 2, area: 186, terreno: 0,
      resumo: 'Jantar generoso, escada escultural e terraço interno nos Jardins.',
      descricao: 'Um apartamento em dois níveis, com jantar pensado para mesas longas e uma escada de degraus vazados que vira parte da decoração.\n\nOs fechamentos em vidro com caixilhos escuros separam os ambientes sem interromper a luz. A parede de concreto dá o tom contemporâneo, equilibrado pelo piso de madeira.\n\nDisponível para locação, com condomínio e IPTU informados na proposta.',
      diferenciais: ['Escada com degraus vazados', 'Jantar integrado ao terraço', 'Divisórias em vidro e madeira'],
      caracteristicas: ['Terraço', 'Cozinha integrada', 'Ar-condicionado', 'Armários planejados', 'Portaria 24 horas', 'Aceita animais'],
      status: 'disponivel', destaque: true, publicado: true, arquivado: false, fotos: fotos('horizonte')
    },
    {
      id: 'casa-patio', slug: 'casa-patio', codigo: 'CN-105', titulo: 'Casa Pátio',
      finalidade: 'aluguel', tipo: 'Casa', cidade: 'Curitiba', uf: 'PR', bairro: 'Santa Felicidade',
      preco: 14800, quartos: 3, suites: 1, banheiros: 4, vagas: 2, area: 274, terreno: 520,
      resumo: 'Fachada em madeira clara, pátio de pedra e telhado inclinado.',
      descricao: 'A entrada acontece por um pátio de pedra que conduz a uma fachada de vidro com pé-direito duplo. Os volumes em madeira clara e metal escuro se alternam e criam terraços nos níveis superiores.\n\nO telhado inclinado protege o último pavimento e abre espaço para janelas em fita, de onde se vê a copa das árvores.\n\nUma casa para quem quer morar com jardim e silêncio sem sair da cidade.',
      diferenciais: ['Entrada com pé-direito duplo', 'Terraços em diferentes níveis', 'Pátio de pedra com paisagismo'],
      caracteristicas: ['Jardim', 'Terraço', 'Garagem coberta', 'Home office', 'Aceita animais', 'Aquecimento'],
      status: 'disponivel', destaque: false, publicado: true, arquivado: false, fotos: fotos('patio')
    }
  ];

  const conteudo = {
    heroTitulo: 'Um lugar para chamar', heroDestaque: 'de seu.',
    heroTexto: 'Curadoria de casas, apartamentos e coberturas para comprar ou alugar, com atendimento próximo do primeiro contato à entrega das chaves.',
    sobreTitulo: 'Escolhemos cada imóvel como se fosse o', sobreDestaque: 'nosso lar.',
    sobreTexto: 'A Casa Nativa é uma curadoria imobiliária que prefere poucas e boas opções. Visitamos, fotografamos e conferimos a documentação antes de apresentar um imóvel, para que você decida com calma e sem letras miúdas.',
    telefone: '+55 (11) 4000-0000', whatsapp: '', email: 'oi@casanativa.exemplo',
    endereco: 'Alameda das Casas, 100 · São Paulo, SP', horario: 'Segunda a sexta, das 9h às 18h. Sábado, das 9h às 13h.', creci: '',
    corretores: [
      { nome: 'Clara Martins', funcao: 'Consultora de vendas', foto: '' },
      { nome: 'Theo Almeida', funcao: 'Consultor de locação', foto: '' },
      { nome: 'Lia Vasconcelos', funcao: 'Captação de imóveis', foto: '' }
    ],
    depoimentos: [
      { texto: 'Foi como se a casa estivesse esperando a gente chegar.', autor: 'Marina e Rafael', contexto: 'Compra · depoimento demonstrativo' },
      { texto: 'Visitamos três imóveis. Todos faziam sentido para o que tínhamos contado.', autor: 'Helena P.', contexto: 'Locação · depoimento demonstrativo' },
      { texto: 'Anunciar foi simples e sempre soubemos em que pé estava a venda.', autor: 'Sérgio T.', contexto: 'Proprietário · depoimento demonstrativo' }
    ]
  };

  g.CN_DADOS = { imoveis, conteudo };
})(typeof window !== 'undefined' ? window : globalThis);
