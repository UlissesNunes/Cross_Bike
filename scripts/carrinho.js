(function () {
  'use strict';

  const CHAVE_ARMAZENAMENTO = 'crossbike:carrinho:v1';
  const QUANTIDADE_MAXIMA = 10;
  const LIMITE_OBSERVACAO = 200;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const Catalogo = window.CatalogoCrossBike;
  if (!Catalogo) {
    console.error('Carrinho: catalogo.js precisa ser carregado antes de carrinho.js.');
    return;
  }

  let itens = [];
  const ui = {};
  let ultimoFoco = null;
  let temporizadorAviso = null;

  function criar(tag, atributos, filhos) {
    const el = document.createElement(tag);
    Object.entries(atributos || {}).forEach(([chave, valor]) => {
      if (valor === null || valor === undefined || valor === false) return;
      if (chave === 'texto') el.textContent = valor;
      else if (chave === 'classe') el.className = valor;
      else el.setAttribute(chave, valor === true ? '' : valor);
    });
    (filhos || []).forEach((filho) => {
      if (filho) el.appendChild(typeof filho === 'string' ? document.createTextNode(filho) : filho);
    });
    return el;
  }

  function iconeCarrinho() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    [
      'M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
      'M17 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
      'M17 17h-11v-14h-2',
      'M6 5l14 1l-1 7h-13'
    ].forEach((d) => {
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', d);
      svg.appendChild(path);
    });
    return svg;
  }

  function caminhoPagina(arquivo) {
    return /\/pages\//.test(window.location.pathname) ? arquivo : 'pages/' + arquivo;
  }

  function lerArmazenamento() {
    try {
      const bruto = JSON.parse(localStorage.getItem(CHAVE_ARMAZENAMENTO) || '[]');
      if (!Array.isArray(bruto)) return [];
      return bruto
        .filter((item) => item && typeof item.id === 'string' && Number.isInteger(item.quantidade))
        .filter((item) => Catalogo.disponivel(Catalogo.obter(item.id)))
        .map((item) => ({ id: item.id, quantidade: Math.min(Math.max(item.quantidade, 1), QUANTIDADE_MAXIMA) }));
    } catch (erro) {
      return [];
    }
  }

  function salvarArmazenamento() {
    try {
      localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(itens));
    } catch (erro) {
      console.warn('Carrinho: não foi possível salvar no navegador.');
    }
  }

  function itensDetalhados() {
    return itens
      .map((item) => ({ ...item, produto: Catalogo.obter(item.id) }))
      .filter((item) => item.produto);
  }

  function totais() {
    return itensDetalhados().reduce(
      (acc, item) => {
        acc.quantidade += item.quantidade;
        acc.pix += item.produto.pix * item.quantidade;
        acc.cartao += Catalogo.precoCartao(item.produto) * item.quantidade;
        acc.de += item.produto.de * item.quantidade;
        return acc;
      },
      { quantidade: 0, pix: 0, cartao: 0, de: 0 }
    );
  }

  function adicionar(id, quantidade) {
    const produto = Catalogo.obter(id);
    if (!Catalogo.disponivel(produto)) return false;
    const qtd = Number.isInteger(quantidade) && quantidade > 0 ? quantidade : 1;
    const existente = itens.find((item) => item.id === id);
    if (existente) existente.quantidade = Math.min(existente.quantidade + qtd, QUANTIDADE_MAXIMA);
    else itens.push({ id, quantidade: Math.min(qtd, QUANTIDADE_MAXIMA) });
    persistir();
    return true;
  }

  function alterarQuantidade(id, quantidade) {
    const item = itens.find((i) => i.id === id);
    if (!item) return;
    if (quantidade <= 0) {
      remover(id);
      return;
    }
    item.quantidade = Math.min(quantidade, QUANTIDADE_MAXIMA);
    persistir();
  }

  function remover(id) {
    itens = itens.filter((item) => item.id !== id);
    persistir();
  }

  function limpar() {
    itens = [];
    persistir();
  }

  function persistir() {
    salvarArmazenamento();
    renderizar();
    document.dispatchEvent(new CustomEvent('carrinho:atualizado', { detail: { itens: itens.slice(), totais: totais() } }));
  }

  function montarGatilho() {
    const cabecalho = document.querySelector('header .container-header');
    if (!cabecalho) return;

    ui.contador = criar('span', { classe: 'carrinho-gatilho__contador', 'aria-hidden': 'true' });
    ui.gatilho = criar('button', {
      type: 'button',
      classe: 'carrinho-gatilho',
      'aria-controls': 'carrinho',
      'aria-expanded': 'false'
    }, [iconeCarrinho(), ui.contador]);
    ui.gatilho.addEventListener('click', abrir);

    const hamburguer = cabecalho.querySelector('.btn-hamburguer');
    if (hamburguer) {
      ui.gatilho.classList.add('carrinho-gatilho--com-menu');
      cabecalho.insertBefore(ui.gatilho, hamburguer);
    } else {
      cabecalho.appendChild(ui.gatilho);
    }
  }

  function montarGaveta() {
    ui.fundo = criar('div', { classe: 'carrinho-fundo', 'aria-hidden': 'true' });
    ui.fundo.addEventListener('click', fechar);

    ui.contagemTitulo = criar('span', { classe: 'carrinho__contagem' });
    ui.fechar = criar('button', { type: 'button', classe: 'carrinho__fechar', 'aria-label': 'Fechar carrinho', texto: '×' });
    ui.fechar.addEventListener('click', fechar);

    ui.lista = criar('ul', { classe: 'carrinho__lista' });
    ui.vazio = criar('div', { classe: 'carrinho__vazio' }, [
      criar('p', { classe: 'carrinho__vazio-titulo', texto: 'Seu carrinho está vazio' }),
      criar('p', { texto: 'Escolha sua bike ou as peças que precisa e finalize pelo WhatsApp.' }),
      criar('div', { classe: 'carrinho__vazio-acoes' }, [
        criar('a', { href: caminhoPagina('nossasbikes.html'), classe: 'carrinho__botao carrinho__botao--secundario', texto: 'Ver bikes' }),
        criar('a', { href: caminhoPagina('nossositens.html'), classe: 'carrinho__botao carrinho__botao--secundario', texto: 'Ver peças' })
      ])
    ]);

    ui.campoNome = criar('input', {
      id: 'carrinho-nome',
      name: 'nome',
      type: 'text',
      autocomplete: 'name',
      maxlength: '60',
      required: true,
      'aria-describedby': 'carrinho-nome-erro'
    });
    ui.erroNome = criar('p', { id: 'carrinho-nome-erro', classe: 'carrinho__erro', role: 'alert' });
    ui.campoNome.addEventListener('input', () => {
      ui.erroNome.textContent = '';
      ui.campoNome.removeAttribute('aria-invalid');
    });

    const opcaoPagamento = (valor, rotulo, marcado) => criar('label', { classe: 'carrinho__opcao' }, [
      criar('input', { type: 'radio', name: 'pagamento', value: valor, checked: marcado }),
      criar('span', { texto: rotulo })
    ]);

    ui.campoObservacao = criar('textarea', {
      id: 'carrinho-observacao',
      name: 'observacao',
      rows: '2',
      maxlength: String(LIMITE_OBSERVACAO),
      placeholder: 'Ex.: tamanho do quadro, cor alternativa, horário de retirada'
    });

    ui.formulario = criar('form', { classe: 'carrinho__formulario', novalidate: true }, [
      criar('div', { classe: 'carrinho__retirada' }, [
        criar('p', { classe: 'carrinho__retirada-titulo', texto: Catalogo.loja.retirada }),
        criar('p', { texto: Catalogo.loja.endereco }),
        criar('p', { texto: Catalogo.loja.referencia + ' · ' + Catalogo.loja.horario })
      ]),
      criar('div', { classe: 'carrinho__campo' }, [
        criar('label', { for: 'carrinho-nome', texto: 'Seu nome' }),
        ui.campoNome,
        ui.erroNome
      ]),
      criar('fieldset', { classe: 'carrinho__campo carrinho__pagamento' }, [
        criar('legend', { texto: 'Forma de pagamento' }),
        opcaoPagamento('pix', 'Pix', true),
        opcaoPagamento('cartao', 'Cartão de crédito', false)
      ]),
      criar('div', { classe: 'carrinho__campo' }, [
        criar('label', { for: 'carrinho-observacao', texto: 'Observação (opcional)' }),
        ui.campoObservacao
      ])
    ]);
    ui.formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      finalizar();
    });

    ui.limpar = criar('button', { type: 'button', classe: 'carrinho__limpar', texto: 'Esvaziar carrinho' });
    ui.limpar.addEventListener('click', () => {
      if (ui.limpar.dataset.confirmar === 'sim') {
        delete ui.limpar.dataset.confirmar;
        ui.limpar.textContent = 'Esvaziar carrinho';
        limpar();
        return;
      }
      ui.limpar.dataset.confirmar = 'sim';
      ui.limpar.textContent = 'Toque de novo para confirmar';
      setTimeout(() => {
        if (ui.limpar.dataset.confirmar !== 'sim') return;
        delete ui.limpar.dataset.confirmar;
        ui.limpar.textContent = 'Esvaziar carrinho';
      }, 3500);
    });

    ui.conteudo = criar('div', { classe: 'carrinho__conteudo' }, [ui.lista, ui.formulario, ui.limpar]);
    ui.corpo = criar('div', { classe: 'carrinho__corpo' }, [ui.vazio, ui.conteudo]);

    ui.totalPix = criar('strong', { classe: 'carrinho__valor-pix' });
    ui.totalCartao = criar('span');
    ui.economia = criar('p', { classe: 'carrinho__economia' });
    ui.enviar = criar('button', { type: 'button', classe: 'carrinho__botao carrinho__botao--principal', texto: 'Enviar pedido pelo WhatsApp' });
    ui.enviar.addEventListener('click', finalizar);

    ui.rodape = criar('div', { classe: 'carrinho__rodape' }, [
      criar('div', { classe: 'carrinho__linha-total' }, [criar('span', { texto: 'Total no Pix' }), ui.totalPix]),
      criar('div', { classe: 'carrinho__linha-total carrinho__linha-total--secundaria' }, [criar('span', { texto: 'No cartão' }), ui.totalCartao]),
      ui.economia,
      ui.enviar,
      criar('p', { classe: 'carrinho__nota', texto: 'Valores e disponibilidade são confirmados pela loja no atendimento.' })
    ]);

    ui.gaveta = criar('aside', {
      id: 'carrinho',
      classe: 'carrinho',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'carrinho-titulo',
      'aria-hidden': 'true'
    }, [
      criar('div', { classe: 'carrinho__topo' }, [
        criar('h2', { id: 'carrinho-titulo', classe: 'carrinho__titulo' }, ['Seu carrinho ', ui.contagemTitulo]),
        ui.fechar
      ]),
      ui.corpo,
      ui.rodape
    ]);
    ui.gaveta.inert = true;
    ui.gaveta.addEventListener('keydown', prenderFoco);

    ui.aviso = criar('div', { classe: 'carrinho-aviso', role: 'status', 'aria-live': 'polite' });

    document.body.append(ui.fundo, ui.gaveta, ui.aviso);
  }

  function criarItemLista(item) {
    const { produto, quantidade } = item;

    const menos = criar('button', { type: 'button', classe: 'carrinho__qtd-botao', 'aria-label': 'Diminuir quantidade de ' + produto.nome, texto: '−' });
    const mais = criar('button', { type: 'button', classe: 'carrinho__qtd-botao', 'aria-label': 'Aumentar quantidade de ' + produto.nome, texto: '+', disabled: quantidade >= QUANTIDADE_MAXIMA });
    const removerBotao = criar('button', { type: 'button', classe: 'carrinho__remover', texto: 'Remover', 'aria-label': 'Remover ' + produto.nome });

    menos.addEventListener('click', () => alterarQuantidade(produto.id, quantidade - 1));
    mais.addEventListener('click', () => alterarQuantidade(produto.id, quantidade + 1));
    removerBotao.addEventListener('click', () => remover(produto.id));

    return criar('li', { classe: 'carrinho__item', 'data-id': produto.id }, [
      criar('img', { src: Catalogo.caminhoImagem(produto), alt: '', width: '72', height: '72', loading: 'lazy', decoding: 'async', classe: 'carrinho__imagem' }),
      criar('div', { classe: 'carrinho__info' }, [
        criar('p', { classe: 'carrinho__nome', texto: produto.nome }),
        criar('p', { classe: 'carrinho__unitario', texto: Catalogo.formatarMoeda(produto.pix) + ' no Pix' }),
        criar('div', { classe: 'carrinho__acoes' }, [
          criar('div', { classe: 'carrinho__quantidade', role: 'group', 'aria-label': 'Quantidade' }, [
            menos,
            criar('span', { classe: 'carrinho__qtd-valor', 'aria-live': 'polite', texto: String(quantidade) }),
            mais
          ]),
          removerBotao
        ])
      ]),
      criar('p', { classe: 'carrinho__subtotal', texto: Catalogo.formatarMoeda(produto.pix * quantidade) })
    ]);
  }

  function renderizar() {
    if (!ui.gaveta) return;
    const detalhados = itensDetalhados();
    const t = totais();
    const temItens = detalhados.length > 0;

    ui.lista.replaceChildren(...detalhados.map(criarItemLista));
    ui.vazio.hidden = temItens;
    ui.conteudo.hidden = !temItens;
    ui.rodape.hidden = !temItens;

    ui.contagemTitulo.textContent = temItens ? '(' + t.quantidade + (t.quantidade === 1 ? ' item)' : ' itens)') : '';
    ui.totalPix.textContent = Catalogo.formatarMoeda(t.pix);
    ui.totalCartao.textContent = Catalogo.formatarMoeda(t.cartao);
    const economia = t.de - t.pix;
    ui.economia.textContent = economia > 0 ? 'Você economiza ' + Catalogo.formatarMoeda(economia) + ' pagando no Pix' : '';

    if (ui.gatilho) {
      ui.contador.textContent = t.quantidade > 9 ? '9+' : String(t.quantidade);
      ui.contador.hidden = t.quantidade === 0;
      ui.gatilho.setAttribute('aria-label', t.quantidade === 0
        ? 'Abrir carrinho, vazio'
        : 'Abrir carrinho, ' + t.quantidade + (t.quantidade === 1 ? ' item' : ' itens'));
    }
  }

  function abrir() {
    if (!ui.gaveta || ui.gaveta.classList.contains('carrinho--aberto')) return;
    ultimoFoco = document.activeElement;
    clearTimeout(temporizadorAviso);
    esconderAviso();
    ui.gaveta.inert = false;
    ui.gaveta.setAttribute('aria-hidden', 'false');
    ui.gaveta.classList.add('carrinho--aberto');
    ui.fundo.classList.add('carrinho-fundo--visivel');
    document.body.classList.add('carrinho-aberto');
    if (ui.gatilho) ui.gatilho.setAttribute('aria-expanded', 'true');
    ui.fechar.focus();
  }

  function fechar() {
    if (!ui.gaveta || !ui.gaveta.classList.contains('carrinho--aberto')) return;
    ui.gaveta.classList.remove('carrinho--aberto');
    ui.fundo.classList.remove('carrinho-fundo--visivel');
    ui.gaveta.setAttribute('aria-hidden', 'true');
    ui.gaveta.inert = true;
    document.body.classList.remove('carrinho-aberto');
    if (ui.gatilho) ui.gatilho.setAttribute('aria-expanded', 'false');
    if (ultimoFoco && typeof ultimoFoco.focus === 'function') ultimoFoco.focus();
  }

  function prenderFoco(evento) {
    if (evento.key !== 'Tab') return;
    const focaveis = Array.from(ui.gaveta.querySelectorAll('button, a[href], input, textarea, select'))
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  function mostrarAviso(texto, comAcao) {
    clearTimeout(temporizadorAviso);
    const filhos = [criar('span', { texto })];
    if (comAcao) {
      const ver = criar('button', { type: 'button', classe: 'carrinho-aviso__acao', texto: 'Ver carrinho' });
      ver.addEventListener('click', () => {
        esconderAviso();
        abrir();
      });
      filhos.push(ver);
    }
    ui.aviso.replaceChildren(...filhos);
    ui.aviso.classList.add('carrinho-aviso--visivel');
    temporizadorAviso = setTimeout(esconderAviso, 4000);
  }

  function esconderAviso() {
    ui.aviso.classList.remove('carrinho-aviso--visivel');
  }

  function codigoPedido() {
    const agora = new Date();
    const doisDigitos = (n) => String(n).padStart(2, '0');
    return 'CB-' + doisDigitos(agora.getDate()) + doisDigitos(agora.getMonth() + 1) + '-' + doisDigitos(agora.getHours()) + doisDigitos(agora.getMinutes());
  }

  function limparTexto(texto, limite) {
    return String(texto || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, limite);
  }

  function montarMensagem(nome, pagamento, observacao) {
    const detalhados = itensDetalhados();
    const t = totais();
    const linhas = [
      'Olá, ' + Catalogo.loja.nome + '! Gostaria de reservar os itens abaixo para retirada na loja.',
      '',
      'Pedido: ' + codigoPedido(),
      'Cliente: ' + nome,
      ''
    ];

    detalhados.forEach(({ produto, quantidade }) => {
      if (pagamento === 'cartao') {
        const parcelas = Catalogo.parcelamento(produto);
        const totalItem = Catalogo.precoCartao(produto) * quantidade;
        linhas.push(quantidade + 'x ' + produto.nome + ' | ' + Catalogo.formatarMoeda(totalItem) + ' no cartão (' + parcelas.vezes + 'x de ' + Catalogo.formatarMoeda(totalItem / parcelas.vezes) + ')');
      } else {
        linhas.push(quantidade + 'x ' + produto.nome + ' | ' + Catalogo.formatarMoeda(produto.pix * quantidade) + ' no Pix');
      }
    });

    linhas.push('');
    linhas.push(pagamento === 'cartao'
      ? 'Total no cartão: ' + Catalogo.formatarMoeda(t.cartao)
      : 'Total no Pix: ' + Catalogo.formatarMoeda(t.pix));
    linhas.push('Pagamento: ' + (pagamento === 'cartao' ? 'Cartão de crédito' : 'Pix'));
    if (observacao) linhas.push('Observação: ' + observacao);
    linhas.push('');
    linhas.push('Retirada na loja: ' + Catalogo.loja.endereco);
    linhas.push('Aguardo a confirmação de disponibilidade.');
    return linhas.join('\n');
  }

  function finalizar() {
    if (!itensDetalhados().length) return;
    const nome = limparTexto(ui.campoNome.value, 60);
    if (nome.length < 2) {
      ui.erroNome.textContent = 'Informe seu nome para a loja identificar o pedido.';
      ui.campoNome.setAttribute('aria-invalid', 'true');
      ui.campoNome.focus();
      return;
    }
    const pagamento = ui.formulario.querySelector('input[name="pagamento"]:checked')?.value === 'cartao' ? 'cartao' : 'pix';
    const observacao = limparTexto(ui.campoObservacao.value, LIMITE_OBSERVACAO);
    const mensagem = montarMensagem(nome, pagamento, observacao);
    const url = 'https://wa.me/' + Catalogo.loja.telefone + '?text=' + encodeURIComponent(mensagem);
    window.open(url, '_blank', 'noopener,noreferrer');
    document.dispatchEvent(new CustomEvent('carrinho:pedido-enviado', { detail: { totais: totais(), pagamento } }));
    mostrarAviso('Pedido enviado para o WhatsApp da loja.', false);
  }

  function marcarBotaoAdicionado(botao) {
    if (!botao.dataset.textoOriginal) botao.dataset.textoOriginal = botao.textContent.trim();
    botao.textContent = 'Adicionado';
    botao.classList.add('carrinho-adicionado');
    clearTimeout(Number(botao.dataset.temporizador));
    botao.dataset.temporizador = String(setTimeout(() => {
      botao.textContent = botao.dataset.textoOriginal;
      botao.classList.remove('carrinho-adicionado');
    }, 1600));
  }

  function ligarBotoesAdicionar() {
    document.addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-adicionar]');
      if (!botao) return;
      evento.preventDefault();
      const produto = Catalogo.obter(botao.dataset.adicionar);
      if (!produto) return;
      if (!Catalogo.disponivel(produto)) {
        mostrarAviso(produto.nome + ' está esgotado no momento.', false);
        return;
      }
      if (adicionar(produto.id, 1)) {
        marcarBotaoAdicionado(botao);
        mostrarAviso(produto.nome + ' foi adicionado ao carrinho.', true);
      }
    });
  }

  function iniciar() {
    itens = lerArmazenamento();
    montarGatilho();
    montarGaveta();
    ligarBotoesAdicionar();
    renderizar();

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') fechar();
    });

    window.addEventListener('storage', (evento) => {
      if (evento.key !== CHAVE_ARMAZENAMENTO) return;
      itens = lerArmazenamento();
      renderizar();
    });
  }

  window.CarrinhoCrossBike = Object.freeze({
    adicionar,
    remover,
    alterarQuantidade,
    limpar,
    abrir,
    fechar,
    itens: () => itensDetalhados().map(({ id, quantidade }) => ({ id, quantidade })),
    totais
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();