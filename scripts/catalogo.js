(function () {
  'use strict';

  const LOJA = Object.freeze({
    nome: 'Oficina CrossBike',
    telefone: '5571987261711',
    endereco: 'Rua das Árvores, S/N - Vila de Abrantes, Camaçari - BA, 42840-000',
    referencia: 'Próximo à UPA 24h de Abrantes',
    horario: 'Segunda a sábado, das 8h30 às 18h30',
    retirada: 'Retirada somente na loja'
  });

  const PRODUTOS = [
    { id: 'ecos-azul-preto-29', nome: 'Bicicleta Ecos azul e preto | aro 29', categoria: 'bike', aro: 29, de: 1789.99, pix: 1189.99, imagem: 'produtos-bikes/bike-aro29-ecos-azul-preto.webp', resumo: 'Qualidade e esportividade' },
    { id: 'evolo-verde-29', nome: 'Bicicleta Evolo verde | aro 29', categoria: 'bike', aro: 29, de: 1479.99, pix: 1189.99, imagem: 'produtos-bikes/bike-aro29-verde.webp', resumo: 'Suavidade e conforto' },
    { id: 'ecos-cinza-verde-29', nome: 'Bicicleta Ecos cinza e verde | aro 29', categoria: 'bike', aro: 29, de: 1479.99, pix: 1189.99, imagem: 'produtos-bikes/bike-aro29-ecos-cinza-verde.webp', resumo: 'Resistente e leve' },
    { id: 'evolo-azul-29', nome: 'Bicicleta Evolo azul | aro 29', categoria: 'bike', aro: 29, de: 1479.99, pix: 1189.99, imagem: 'produtos-bikes/bike-aro29-azul1.webp', resumo: 'Suavidade e conforto' },
    { id: 'evolo-preto-roxo-29', nome: 'Bicicleta Evolo preto e roxo | aro 29', categoria: 'bike', aro: 29, de: 1479.99, pix: 1199.99, imagem: 'produtos-bikes/bike-preto-roxo-29.webp', resumo: 'Freio a disco' },
    { id: 'evolo-amarela-29', nome: 'Bicicleta Evolo amarela | aro 29', categoria: 'bike', aro: 29, de: 1379.99, pix: 1199.99, imagem: 'produtos-bikes/bike-amarela-29.webp', resumo: 'Freio a disco' },
    { id: 'evolo-laranja-29', nome: 'Bicicleta Evolo laranja | aro 29', categoria: 'bike', aro: 29, de: 1579.99, pix: 1299.99, imagem: 'produtos-bikes/Imagem do WhatsApp de 2025-05-16 à(s) 09.46.25_f7b6acc5.jpg', resumo: 'Robusta e versátil' },
    { id: 'evolo-verde-militar-29', nome: 'Bicicleta Evolo verde militar | aro 29', categoria: 'bike', aro: 29, de: 1579.99, pix: 1299.99, imagem: 'produtos-bikes/29verde.png', resumo: 'Robusta e versátil' },
    { id: 'laranja-29', nome: 'Bicicleta laranja | aro 29', categoria: 'bike', aro: 29, de: 1379.99, pix: 1199.99, imagem: 'produtos-bikes/bike29laranja.webp', resumo: 'Elegante e leve' },
    { id: 'multicores-29', nome: 'Bicicleta multicores | aro 29', categoria: 'bike', aro: 29, de: 1879.99, pix: 1299.99, imagem: 'imagens/crossbike-trio500px.jpg', resumo: 'Várias cores disponíveis' },
    { id: 'monaco-preta-29', nome: 'Bicicleta Monaco preta | aro 29', categoria: 'bike', aro: 29, de: 1679.99, pix: 1399.99, imagem: 'produtos-bikes/29monaco.webp', resumo: 'Versão com câmbios Shimano', esgotado: true },
    { id: 'absolute-29', nome: 'Bicicleta Absolute | aro 29', categoria: 'bike', aro: 29, de: 1479.99, pix: 1299.99, imagem: 'produtos-bikes/29absolute.webp', resumo: 'Suavidade e conforto', esgotado: true },
    { id: 'ceci-verde-26', nome: 'Bicicleta Caloi Ceci verde | aro 26', categoria: 'bike', aro: 26, marca: 'Caloi Ceci', de: 1279.99, pix: 1000.00, imagem: 'produtos-bikes/bike-verde-1200.webp', resumo: 'Resistente e moderna' },
    { id: 'ceci-azul-26', nome: 'Bicicleta Caloi Ceci azul | aro 26', categoria: 'bike', aro: 26, marca: 'Caloi Ceci', de: 1279.99, pix: 1000.00, imagem: 'produtos-bikes/bike-azul1200.webp', resumo: 'Confiança e qualidade' },
    { id: 'ceci-preta-26', nome: 'Bicicleta Caloi Ceci preta | aro 26', categoria: 'bike', aro: 26, marca: 'Caloi Ceci', de: 1279.99, pix: 1000.00, imagem: 'produtos-bikes/bike-preta-branca-1200.webp', resumo: 'Design moderno e leve' },
    { id: 'ceci-rosa-26', nome: 'Bicicleta Caloi Ceci rosa | aro 26', categoria: 'bike', aro: 26, marca: 'Caloi Ceci', de: 1179.99, pix: 1000.00, imagem: 'produtos-bikes/image (3).webp', resumo: 'Resistente e moderna' },
    { id: 'zrader-retro-azul-26', nome: 'Bicicleta Z-Rader retrô azul | aro 26', categoria: 'bike', aro: 26, de: 1679.99, pix: 1389.99, imagem: 'produtos-bikes/retro-azul.webp', resumo: 'Conforto puro' },
    { id: 'rebaixada-branca-26', nome: 'Bicicleta quadro rebaixado branca | aro 26', categoria: 'bike', aro: 26, de: 1279.99, pix: 999.99, imagem: 'produtos-bikes/bike-aro26-branca-comcestamarrom.webp', resumo: 'Cestinha inclusa' },
    { id: 'marcha-azul-26', nome: 'Bicicleta com marcha azul | aro 26', categoria: 'bike', aro: 26, de: 779.99, pix: 699.99, imagem: 'produtos-bikes/bike-aro26-azul.webp', resumo: 'Descanso incluso' },
    { id: 'marcha-branca-26', nome: 'Bicicleta com marcha branca | aro 26', categoria: 'bike', aro: 26, de: 779.99, pix: 699.99, imagem: 'produtos-bikes/bike-aro26-branca-vermelha.webp', resumo: 'Com marcha' },
    { id: 'evolo-branca-26', nome: 'Bicicleta Evolo branca | aro 26', categoria: 'bike', aro: 26, de: 879.99, pix: 649.99, imagem: 'produtos-bikes/bike-branca-26.webp', resumo: 'Design único e leve' },
    { id: 'sans-violeta-26', nome: "Bicicleta San's violeta | aro 26", categoria: 'bike', aro: 26, de: 879.99, pix: 649.99, imagem: 'produtos-bikes/bike-violeta-26.webp', resumo: 'Custo-benefício' },
    { id: 'laranja-26', nome: 'Bicicleta laranja | aro 26', categoria: 'bike', aro: 26, de: 779.99, pix: 649.99, imagem: 'produtos-bikes/bike-laranja-26.webp', resumo: 'Design ergonômico' },
    { id: 'verde-26', nome: 'Bicicleta verde | aro 26', categoria: 'bike', aro: 26, de: 779.99, pix: 649.99, imagem: 'produtos-bikes/bike-verde-26.webp', resumo: 'Moderna e leve' },
    { id: 'azul-26', nome: 'Bicicleta azul | aro 26', categoria: 'bike', aro: 26, de: 879.99, pix: 699.99, imagem: 'produtos-bikes/bike-azul-26.webp', resumo: 'Leve e resistente' },
    { id: 'preta-26', nome: 'Bicicleta preta | aro 26', categoria: 'bike', aro: 26, de: 879.99, pix: 699.99, imagem: 'produtos-bikes/bike-preta-26.webp', resumo: 'Leve e resistente' },
    { id: 'montadinha-lilas-24', nome: 'Bicicleta montadinha lilás | aro 24', categoria: 'bike', aro: 24, de: 1479.99, pix: 849.99, imagem: 'produtos-bikes/bike-aro24-montadinha.webp', resumo: 'Suavidade e conforto' },
    { id: 'sport-xr-verde-24', nome: 'Bicicleta Sport XR verde | aro 24', categoria: 'bike', aro: 24, de: 979.99, pix: 849.99, imagem: 'produtos-bikes/bikearo24mobilete.webp', resumo: 'Resistente e moderna' },
    { id: 'preta-24', nome: 'Bicicleta preta | aro 24', categoria: 'bike', aro: 24, de: 979.99, pix: 649.99, imagem: 'produtos-bikes/bikearo24-preta.webp', resumo: 'Flexibilidade e resistência' },
    { id: 'vermelha-20', nome: 'Bicicleta vermelha | aro 20', categoria: 'bike', aro: 20, de: 719.99, pix: 599.99, imagem: 'produtos-bikes/bikearo20-vermelho.webp', resumo: 'Segura para o dia a dia' },
    { id: 'rosa-20', nome: 'Bicicleta rosa | aro 20', categoria: 'bike', aro: 20, de: 719.99, pix: 599.99, imagem: 'produtos-bikes/bikearo20-rosa.webp', resumo: 'Elegante' },
    { id: 'lilas-20', nome: 'Bicicleta lilás | aro 20', categoria: 'bike', aro: 20, de: 679.99, pix: 599.99, imagem: 'produtos-bikes/bikearo20-roxo.webp', resumo: 'Para o dia a dia' },
    { id: 'verde-16', nome: 'Bicicleta infantil verde | aro 16', categoria: 'bike', aro: 16, de: 779.99, pix: 549.99, imagem: 'produtos-bikes/bike-aro16-verde.webp', resumo: 'Resistente e leve' },
    { id: 'vermelha-16', nome: 'Bicicleta infantil vermelha | aro 16', categoria: 'bike', aro: 16, de: 679.99, pix: 599.99, imagem: 'imagens/bike-infantil-redimencionada.webp', resumo: 'Segura para o dia a dia' },

    { id: 'quadro-multicores', nome: 'Quadro para bike | várias cores', categoria: 'peca', grupo: 'quadros', de: 279.99, pix: 249.99, imagem: 'imagens/bikes-quadro-redimencionada.webp', resumo: 'Variedade e qualidade' },
    { id: 'camara-pirelli', nome: 'Câmara de ar Pirelli | aro 20 a 29', categoria: 'peca', grupo: 'camaras', de: 49.99, pix: 24.99, imagem: 'produtos-acessorios/camara-de-ar-pirelli.webp', resumo: 'Borracha butílica' },
    { id: 'camara-kenda', nome: 'Câmara de ar Kenda | aro 20 a 29', categoria: 'peca', grupo: 'camaras', de: 29.99, pix: 22.99, imagem: 'produtos-acessorios/camara-de-ar-kenda.webp', resumo: 'Vedação eficiente' },
    { id: 'camara-levorin', nome: 'Câmara de ar Levorin | aro 20 e 26', categoria: 'peca', grupo: 'camaras', de: 39.99, pix: 24.99, imagem: 'produtos-acessorios/camara-de-ar-levorin.webp', resumo: 'Performance' },
    { id: 'camara-veloforce-29', nome: 'Câmara de ar Veloforce | aro 29', categoria: 'peca', grupo: 'camaras', de: 39.99, pix: 29.99, imagem: 'produtos-acessorios/camara-de-ar-veloforce.webp', resumo: 'Alta durabilidade' },
    { id: 'camara-vulcanbor', nome: 'Câmara de ar VulcanBor | aro 16 e 20', categoria: 'peca', grupo: 'camaras', de: 29.99, pix: 22.99, imagem: 'produtos-acessorios/camara-de-ar-azul.webp', resumo: 'Para bikes infantis' },
    { id: 'camara-kb50-29', nome: 'Câmara de ar KB50 | aro 29', categoria: 'peca', grupo: 'camaras', de: 49.99, pix: 29.99, imagem: 'produtos-acessorios/camara-de-ar-kb50.webp', resumo: 'Alta durabilidade' },
    { id: 'guidao-prata', nome: 'Guidão esportivo de alumínio | prata', categoria: 'peca', grupo: 'guidoes', de: 49.99, pix: 34.99, imagem: 'produtos-acessorios/guidon-prata.webp', resumo: 'Marca nacional' },
    { id: 'guidao-reto-preto', nome: 'Guidão reto de alumínio | preto', categoria: 'peca', grupo: 'guidoes', de: 79.99, pix: 59.99, imagem: 'produtos-acessorios/guidon-preto (2).webp', resumo: 'Conforto e estilo' },
    { id: 'mesa-aluminio-preta', nome: 'Mesa de alumínio | preta', categoria: 'peca', grupo: 'mesas', de: 49.99, pix: 29.99, imagem: 'produtos-acessorios/mesa.webp', resumo: 'Leve e firme' },
    { id: 'mesa-aluminio-cross', nome: 'Mesa de alumínio curta | preta', categoria: 'peca', grupo: 'mesas', de: 39.99, pix: 29.99, imagem: 'produtos-acessorios/mesa-cross-removebg-preview.png', resumo: 'Leve e firme' },
    { id: 'mesa-esportiva', nome: 'Mesa esportiva | preta', categoria: 'peca', grupo: 'mesas', de: 79.99, pix: 69.99, imagem: 'produtos-acessorios/mesa-sport.webp', resumo: 'Ajuste esportivo' },
    { id: 'squeeze-ptk-trio', nome: 'Garrafas squeeze PTK', categoria: 'peca', grupo: 'garrafas', de: 29.99, pix: 19.99, imagem: 'produtos-acessorios/garrafa-trio.webp', resumo: 'Alta qualidade' },
    { id: 'garrafa-ptk-branca', nome: 'Garrafa PTK | branca', categoria: 'peca', grupo: 'garrafas', de: 29.99, pix: 19.99, imagem: 'produtos-acessorios/garrafa-branca.webp', resumo: 'Produto nacional' },
    { id: 'squeeze-ptk-branca', nome: 'Garrafa squeeze PTK | branca', categoria: 'peca', grupo: 'garrafas', de: 34.99, pix: 19.99, imagem: 'produtos-acessorios/garrafa-branca-ptk.webp', resumo: 'Produto nacional' },
    { id: 'squeeze-ptk-preta', nome: 'Garrafa squeeze PTK | preta', categoria: 'peca', grupo: 'garrafas', de: 39.99, pix: 19.99, imagem: 'produtos-acessorios/garrafa-preto-ptk.webp', resumo: 'Produto nacional' },
    { id: 'squeeze-ptk-laranja', nome: 'Garrafa squeeze PTK | laranja', categoria: 'peca', grupo: 'garrafas', de: 34.99, pix: 19.99, imagem: 'produtos-acessorios/garrafa-laranja-ptk.webp', resumo: 'Produto nacional' },
    { id: 'squeeze-ptk-ciano', nome: 'Garrafa squeeze PTK | ciano', categoria: 'peca', grupo: 'garrafas', de: 33.99, pix: 19.99, imagem: 'produtos-acessorios/garrafa-ciano-ptk.webp', resumo: 'Produto nacional' },
    { id: 'squeeze-jy-azul', nome: 'Garrafa squeeze JY | azul', categoria: 'peca', grupo: 'garrafas', de: 39.99, pix: 19.99, imagem: 'produtos-acessorios/garrafa-azul-jy.webp', resumo: 'Prática e leve' },
    { id: 'garrafa-termica-evolo', nome: 'Garrafa térmica Evolo | vermelha', categoria: 'peca', grupo: 'garrafas', de: 39.99, pix: 29.99, imagem: 'produtos-acessorios/garrafa-vermelha-evolo.webp', resumo: 'Mantém a temperatura' },
    { id: 'suporte-garrafa', nome: 'Suporte para garrafa', categoria: 'peca', grupo: 'garrafas', de: 29.99, pix: 19.99, imagem: 'produtos-acessorios/suporte-de-garrafas.webp', resumo: 'Fixação firme' },
    { id: 'pedal-aluminio-prata', nome: 'Pedal de alumínio | prata', categoria: 'peca', grupo: 'pedais', de: 89.99, pix: 49.99, imagem: 'produtos-acessorios/pedal-prata.webp', resumo: 'Alta durabilidade' },
    { id: 'pedal-vip-preto-prata', nome: 'Pedal de alumínio VIP | preto e prata', categoria: 'peca', grupo: 'pedais', de: 69.99, pix: 49.99, imagem: 'produtos-acessorios/pedal-vip-preto-prata-3.webp', resumo: 'Alumínio reforçado' },
    { id: 'pedal-preto', nome: 'Pedal | preto', categoria: 'peca', grupo: 'pedais', de: 59.99, pix: 49.99, imagem: 'produtos-acessorios/pedal-preto (2).webp', resumo: 'Alta aderência' },
    { id: 'pedal-vermelho', nome: 'Pedal | vermelho', categoria: 'peca', grupo: 'pedais', de: 32.99, pix: 24.99, imagem: 'produtos-acessorios/pedal-vermelhoo.webp', resumo: 'Leve e resistente' },
    { id: 'pedal-laranja', nome: 'Pedal | laranja', categoria: 'peca', grupo: 'pedais', de: 32.99, pix: 24.99, imagem: 'produtos-acessorios/padal-laranja.webp', resumo: 'Leve e resistente' },
    { id: 'pedal-verde', nome: 'Pedal | verde', categoria: 'peca', grupo: 'pedais', de: 31.99, pix: 24.99, imagem: 'produtos-acessorios/pedal-verde.webp', resumo: 'Leve e resistente' },
    { id: 'pedal-azul', nome: 'Pedal | azul', categoria: 'peca', grupo: 'pedais', de: 49.99, pix: 24.99, imagem: 'produtos-acessorios/pedal-azul.webp', resumo: 'Leve e resistente' },
    { id: 'corrente-9v', nome: 'Corrente | 9 velocidades', categoria: 'peca', grupo: 'transmissao', de: 109.99, pix: 79.99, imagem: 'produtos-acessorios/corrente-9velocidades-removebg-preview.webp', resumo: 'Troca de marcha precisa' },
    { id: 'corrente-sem-marcha-evolo', nome: 'Corrente para bike sem marcha | Evolo', categoria: 'peca', grupo: 'transmissao', de: 39.99, pix: 24.99, imagem: 'produtos-acessorios/corrente-evolo-bike-removebg-preview.webp', resumo: 'Produto Evolo' },
    { id: 'corrente-ybn-marcha', nome: 'Corrente YBN para bike com marcha', categoria: 'peca', grupo: 'transmissao', de: 49.99, pix: 29.99, imagem: 'produtos-acessorios/corrente-de-marcha-removebg-preview.webp', resumo: 'Custo-benefício' },
    { id: 'movimento-central', nome: 'Movimento central e rosca | Bracket', categoria: 'peca', grupo: 'transmissao', de: 79.99, pix: 54.99, imagem: 'produtos-acessorios/movimento-central-e-rosca-removebg-preview.webp', resumo: 'Marca Bracket' },
    { id: 'cubo-rolamento-par', nome: 'Par de cubos de rolamento | várias cores', categoria: 'peca', grupo: 'transmissao', de: 139.99, pix: 99.99, imagem: 'produtos-acessorios/tubo-de-enrolamento-removebg-preview.webp', resumo: 'Marca nacional' },
    { id: 'cambio-evolo', nome: 'Câmbio traseiro e dianteiro | Evolo', categoria: 'peca', grupo: 'transmissao', de: 154.99, pix: 129.99, imagem: 'produtos-acessorios/processed-image (5).webp', resumo: 'Conjunto completo' },
    { id: 'catraca-6v-evolo', nome: 'Catraca Evolo | 6 velocidades', categoria: 'peca', grupo: 'catracas', de: 64.99, pix: 54.99, imagem: 'produtos-acessorios/catraca-6velocidades-evolo-removebg-preview (1).webp', resumo: 'Troca suave' },
    { id: 'catraca-7v-shiftech', nome: 'Catraca Shiftech | 7 velocidades', categoria: 'peca', grupo: 'catracas', de: 69.99, pix: 59.99, imagem: 'produtos-acessorios/catraca-7velocidades-shiftech-removebg-preview.webp', resumo: 'Troca suave' },
    { id: 'catraca-16d-shiftech', nome: 'Catraca 16 dentes | Shiftech', categoria: 'peca', grupo: 'catracas', de: 34.99, pix: 24.99, imagem: 'produtos-acessorios/catraca-16dentes-shiftech-removebg-preview.webp', resumo: 'Marcha ágil' },
    { id: 'catraca-20d-evolo', nome: 'Catraca 20 dentes | Evolo', categoria: 'peca', grupo: 'catracas', de: 34.99, pix: 25.00, imagem: 'produtos-acessorios/catraca-20dentes-evolo-removebg-preview.webp', resumo: 'Marcha leve e ágil' },
    { id: 'catraca-22d-shiftech', nome: 'Catraca 22 dentes | Shiftech', categoria: 'peca', grupo: 'catracas', de: 39.99, pix: 29.99, imagem: 'produtos-acessorios/catraca-22dentes-shiftech-removebg-preview.webp', resumo: 'Alta qualidade' },
    { id: 'catraca-24d-inviktus', nome: 'Catraca 24 dentes | Inviktus', categoria: 'peca', grupo: 'catracas', de: 79.99, pix: 29.99, imagem: 'produtos-acessorios/catraca-24dentes-inviktus.webp', resumo: 'Marcha extremamente leve' },
    { id: 'disco-freio', nome: 'Disco de freio para bike', categoria: 'peca', grupo: 'freios', de: 49.99, pix: 19.99, imagem: 'produtos-acessorios/processed-image (8).webp', resumo: 'Frenagem segura' },
    { id: 'cadeado-evolo-p', nome: 'Cadeado Evolo com chave | P', categoria: 'peca', grupo: 'seguranca', de: 49.99, pix: 24.99, imagem: 'produtos-acessorios/cadeado-evelo-amplo.webp', resumo: 'Resistente e compacto' },
    { id: 'cadeado-evolo-g', nome: 'Cadeado Evolo com chaves | G', categoria: 'peca', grupo: 'seguranca', de: 49.99, pix: 34.99, imagem: 'produtos-acessorios/cadeado-evolo-chaves.webp', resumo: 'Mais resistente' }
  ];

  const indice = new Map(PRODUTOS.map((produto) => [produto.id, Object.freeze({ ...produto })]));

  const formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function arredondar(valor) {
    return Math.round(valor * 100) / 100;
  }

  function formatarMoeda(valor) {
    return formatador.format(arredondar(valor));
  }

  function obter(id) {
    return indice.get(id) || null;
  }

  function listar(filtro) {
    const todos = Array.from(indice.values());
    if (!filtro) return todos;
    return todos.filter((produto) => Object.keys(filtro).every((chave) => produto[chave] === filtro[chave]));
  }

  function precoCartao(produto) {
    const base = Math.round(produto.pix);
    if (produto.categoria === 'bike') return base + (base <= 700 ? 50 : 100);
    return base + 5;
  }

  function quantidadeParcelas(produto) {
    if (produto.categoria === 'bike') {
      if (produto.marca === 'Caloi Ceci') return 5;
      if (produto.aro === 29) return 6;
      return 4;
    }
    return precoCartao(produto) >= 200 ? 3 : 2;
  }

  function parcelamento(produto) {
    const total = precoCartao(produto);
    const vezes = quantidadeParcelas(produto);
    return { vezes, valor: arredondar(total / vezes), total };
  }

  function descontoPix(produto) {
    if (!produto.de || produto.de <= produto.pix) return 0;
    return Math.round((1 - produto.pix / produto.de) * 100);
  }

  function disponivel(produto) {
    return Boolean(produto) && !produto.esgotado;
  }

  function caminhoImagem(produto) {
    const prefixo = /\/pages\//.test(window.location.pathname) ? '../' : './';
    return prefixo + encodeURI(produto.imagem);
  }

  window.CatalogoCrossBike = Object.freeze({
    loja: LOJA,
    obter,
    listar,
    formatarMoeda,
    precoCartao,
    parcelamento,
    descontoPix,
    disponivel,
    caminhoImagem
  });
})();