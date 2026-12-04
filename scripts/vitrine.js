(function () {
  'use strict';

  const Catalogo = window.CatalogoCrossBike;
  if (!Catalogo) {
    console.error('Vitrine: catalogo.js precisa ser carregado antes de vitrine.js.');
    return;
  }

  const SITE = 'https://oficinacrossbike.com.br';
  const SELETOR_CARD = '.produto-item[data-id], .produto-item-vip[data-id]';
  const SELETOR_DESTAQUE = '.hero-oferta[data-id]';
  const modal = {};
  let ultimoFoco = null;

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

  function linkWhatsApp(texto) {
    return 'https://wa.me/' + Catalogo.loja.telefone + '?text=' + encodeURIComponent(texto);
  }

  function linkAviseMe(produto, classe) {
    return criar('a', {
      href: linkWhatsApp('Olá! Tenho interesse na ' + produto.nome + ', que está esgotada no site. Pode me avisar quando chegar?'),
      target: '_blank',
      rel: 'noopener noreferrer',
      classe,
      'data-avise': produto.id,
      texto: 'Avise-me quando chegar'
    });
  }

  function botaoAdicionar(produto, classe) {
    return criar('button', { type: 'button', classe, 'data-adicionar': produto.id, texto: 'Adicionar ao carrinho' });
  }

  function preencherParcelado(el, produto) {
    const parcelas = Catalogo.parcelamento(produto);
    el.replaceChildren(
      'POR ' + parcelas.vezes + 'x de ',
      criar('span', { texto: Catalogo.formatarMoeda(parcelas.valor) }),
      ' sem juros'
    );
  }

  function atualizarCard(card) {
    const produto = Catalogo.obter(card.dataset.id);
    if (!produto) {
      card.hidden = true;
      return;
    }
    const desconto = Catalogo.descontoPix(produto);
    const esgotado = !Catalogo.disponivel(produto);
    const de = card.querySelector('[data-preco="de"]');
    const parcelado = card.querySelector('[data-preco="parcelado"]');
    const pix = card.querySelector('[data-preco="pix"]');
    const descontoTexto = card.querySelector('[data-preco="desconto"]');
    const midia = card.querySelector('.produto-midia');
    let selo = card.querySelector('[data-preco="selo"]');

    if (de) de.textContent = 'DE ' + Catalogo.formatarMoeda(produto.de);
    if (parcelado) preencherParcelado(parcelado, produto);
    if (pix) pix.textContent = 'OU ' + Catalogo.formatarMoeda(produto.pix) + ' no Pix';
    if (descontoTexto) descontoTexto.textContent = '(' + desconto + '% de desconto no Pix)';
    const pixDestaque = card.querySelector('[data-preco="pix-hero"]');
    const seloDestaque = card.querySelector('[data-preco="selo-hero"]');
    if (pixDestaque) pixDestaque.textContent = Catalogo.formatarMoeda(produto.pix) + ' no Pix';
    if (seloDestaque) {
      seloDestaque.textContent = esgotado ? 'Esgotado' : desconto + '% de desconto';
      seloDestaque.hidden = !esgotado && !desconto;
    }

    if (esgotado || !desconto) {
      if (selo) selo.remove();
    } else {
      if (!selo && midia) {
        selo = criar('span', { classe: 'selo-desconto', 'data-preco': 'selo' });
        midia.prepend(selo);
      }
      if (selo) selo.textContent = '-' + desconto + '% no Pix';
    }

    const imagem = card.querySelector('.produto-midia img');
    if (imagem) imagem.classList.toggle('estoque-zerado', esgotado);
    card.classList.toggle('produto--esgotado', esgotado);

    let aviso = card.querySelector('[data-estoque]');
    if (esgotado && !aviso) {
      aviso = criar('p', { classe: 'estoque-msg', 'data-estoque': true, texto: 'Esgotado' });
      card.querySelector('[class^="produto-detalhes"]')?.prepend(aviso);
    } else if (!esgotado && aviso) {
      aviso.remove();
    }

    const adicionar = card.querySelector('[data-adicionar]');
    const avise = card.querySelector('[data-avise]');
    if (esgotado && adicionar) adicionar.replaceWith(linkAviseMe(produto, adicionar.className));
    if (!esgotado && avise) avise.replaceWith(botaoAdicionar(produto, avise.className));
  }

  function atualizarDescontoMaximo() {
    document.querySelectorAll('[data-desconto-maximo]').forEach((el) => {
      const categoria = el.dataset.descontoMaximo;
      const maximo = Catalogo.listar({ categoria })
        .filter(Catalogo.disponivel)
        .reduce((maior, produto) => Math.max(maior, Catalogo.descontoPix(produto)), 0);
      el.textContent = maximo + '%';
    });
    document.querySelectorAll('[data-preco-minimo]').forEach((el) => {
      const precos = Catalogo.listar({ categoria: el.dataset.precoMinimo })
        .filter(Catalogo.disponivel)
        .map((produto) => produto.pix);
      if (precos.length) el.textContent = Catalogo.formatarMoeda(Math.min(...precos));
    });
  }

  function montarModal() {
    modal.imagem = criar('img', { classe: 'vitrine-modal__imagem', alt: '', width: '480', height: '360' });
    modal.titulo = criar('h2', { id: 'vitrine-modal-titulo', classe: 'vitrine-modal__titulo' });
    modal.resumo = criar('p', { classe: 'vitrine-modal__resumo' });
    modal.de = criar('p', { classe: 'vitrine-modal__de' });
    modal.pix = criar('p', { classe: 'vitrine-modal__pix' });
    modal.cartao = criar('p', { classe: 'vitrine-modal__cartao' });
    modal.selo = criar('p', { classe: 'vitrine-modal__selo' });
    modal.acoes = criar('div', { classe: 'vitrine-modal__acoes' });
    modal.fechar = criar('button', { type: 'button', classe: 'vitrine-modal__fechar', 'aria-label': 'Fechar detalhes', texto: '×' });

    modal.caixa = criar('div', { classe: 'vitrine-modal__caixa' }, [
      modal.fechar,
      criar('div', { classe: 'vitrine-modal__midia' }, [modal.imagem]),
      criar('div', { classe: 'vitrine-modal__info' }, [
        modal.titulo,
        modal.resumo,
        modal.de,
        modal.pix,
        modal.selo,
        modal.cartao,
        modal.acoes,
        criar('p', { classe: 'vitrine-modal__retirada', texto: 'Retirada na loja: ' + Catalogo.loja.endereco })
      ])
    ]);

    modal.raiz = criar('div', {
      classe: 'vitrine-modal',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'vitrine-modal-titulo',
      'aria-hidden': 'true'
    }, [modal.caixa]);
    modal.raiz.inert = true;

    modal.fechar.addEventListener('click', fecharModal);
    modal.raiz.addEventListener('click', (evento) => {
      if (evento.target === modal.raiz) fecharModal();
      if (evento.target.closest('[data-adicionar]')) setTimeout(fecharModal, 0);
    });
    document.body.appendChild(modal.raiz);
  }

  function abrirModal(id) {
    const produto = Catalogo.obter(id);
    if (!produto) return;
    if (!modal.raiz) montarModal();

    const parcelas = Catalogo.parcelamento(produto);
    const desconto = Catalogo.descontoPix(produto);
    const esgotado = !Catalogo.disponivel(produto);

    modal.imagem.src = Catalogo.caminhoImagem(produto);
    modal.imagem.alt = produto.nome.replace(' | ', ' ');
    modal.titulo.textContent = produto.nome;
    modal.resumo.textContent = produto.resumo || '';
    modal.de.textContent = 'De ' + Catalogo.formatarMoeda(produto.de);
    modal.pix.textContent = Catalogo.formatarMoeda(produto.pix) + ' no Pix';
    modal.selo.textContent = desconto && !esgotado ? 'Economia de ' + desconto + '% pagando no Pix' : '';
    modal.cartao.textContent = 'ou ' + parcelas.vezes + 'x de ' + Catalogo.formatarMoeda(parcelas.valor) + ' sem juros no cartão (' + Catalogo.formatarMoeda(parcelas.total) + ')';
    modal.acoes.replaceChildren(
      esgotado
        ? linkAviseMe(produto, 'vitrine-modal__botao')
        : botaoAdicionar(produto, 'vitrine-modal__botao')
    );

    ultimoFoco = document.activeElement;
    modal.raiz.inert = false;
    modal.raiz.setAttribute('aria-hidden', 'false');
    modal.raiz.classList.add('vitrine-modal--aberto');
    document.body.classList.add('modal-open');
    modal.fechar.focus();
    registrarEvento('view_item', {
      currency: 'BRL',
      value: produto.pix,
      items: [{ item_id: produto.id, item_name: produto.nome, item_category: produto.categoria, price: produto.pix }]
    });
  }

  function fecharModal() {
    if (!modal.raiz || !modal.raiz.classList.contains('vitrine-modal--aberto')) return;
    modal.raiz.classList.remove('vitrine-modal--aberto');
    modal.raiz.setAttribute('aria-hidden', 'true');
    modal.raiz.inert = true;
    document.body.classList.remove('modal-open');
    if (ultimoFoco && document.contains(ultimoFoco)) ultimoFoco.focus();
  }

  function dadosEstruturados() {
    const cards = Array.from(document.querySelectorAll(SELETOR_CARD));
    if (!cards.length) return;
    const vistos = new Set();
    const itens = [];
    cards.forEach((card) => {
      const produto = Catalogo.obter(card.dataset.id);
      if (!produto || vistos.has(produto.id)) return;
      vistos.add(produto.id);
      const url = SITE + window.location.pathname.replace(/index\.html$/, '') + '#produto-' + produto.id;
      itens.push({
        '@type': 'ListItem',
        position: itens.length + 1,
        item: {
          '@type': 'Product',
          '@id': url,
          name: produto.nome,
          sku: produto.id,
          image: SITE + '/' + encodeURI(produto.imagem),
          description: produto.resumo,
          category: produto.categoria === 'bike' ? 'Bicicletas' : 'Peças e acessórios para bicicleta',
          offers: {
            '@type': 'Offer',
            url,
            price: produto.pix.toFixed(2),
            priceCurrency: 'BRL',
            availability: Catalogo.disponivel(produto) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: { '@type': 'BikeStore', name: Catalogo.loja.nome },
            availableAtOrFrom: { '@type': 'Place', name: Catalogo.loja.nome, address: Catalogo.loja.endereco }
          }
        }
      });
    });
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: document.title,
      numberOfItems: itens.length,
      itemListElement: itens
    });
    document.head.appendChild(script);
  }

  function registrarEvento(nome, parametros) {
    if (typeof window.gtag === 'function') window.gtag('event', nome, parametros || {});
  }

  function ligarEventos() {
    document.addEventListener('click', (evento) => {
      const detalhes = evento.target.closest('[data-detalhes]');
      if (detalhes) {
        evento.preventDefault();
        abrirModal(detalhes.dataset.detalhes);
        return;
      }

      const adicionar = evento.target.closest('[data-adicionar]');
      if (adicionar) {
        const produto = Catalogo.obter(adicionar.dataset.adicionar);
        if (produto && Catalogo.disponivel(produto)) {
          registrarEvento('add_to_cart', {
            currency: 'BRL',
            value: produto.pix,
            items: [{ item_id: produto.id, item_name: produto.nome, item_category: produto.categoria, price: produto.pix, quantity: 1 }]
          });
        }
        return;
      }

      const whatsapp = evento.target.closest('a[href*="wa.me/"]');
      if (whatsapp) {
        registrarEvento('contato_whatsapp', { origem: whatsapp.dataset.avise ? 'avise_me' : (whatsapp.closest('section')?.id || 'pagina') });
      }

      const rota = evento.target.closest('a[href*="google.com/maps/dir"]');
      if (rota) registrarEvento('tracar_rota');
    });

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape') fecharModal();
    });

    document.addEventListener('carrinho:pedido-enviado', (evento) => {
      const detalhe = evento.detail || {};
      registrarEvento('generate_lead', {
        currency: 'BRL',
        value: detalhe.pagamento === 'cartao' ? detalhe.totais?.cartao : detalhe.totais?.pix,
        forma_pagamento: detalhe.pagamento
      });
    });
  }

  function atualizarAno() {
    document.querySelectorAll('[data-ano]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function iniciar() {
    document.querySelectorAll(SELETOR_CARD + ', ' + SELETOR_DESTAQUE).forEach(atualizarCard);
    atualizarDescontoMaximo();
    atualizarAno();
    dadosEstruturados();
    ligarEventos();
  }

  window.VitrineCrossBike = Object.freeze({ abrirModal, fecharModal });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();