(function () {
  'use strict';

  const INTERVALO_CARROSSEL = 4000;

  function iniciarCarrossel() {
    const slider = document.querySelector('.slider-principal-home');
    if (!slider) return;
    const radios = Array.from(slider.querySelectorAll('input[type="radio"][name="radio-button"]'));
    if (radios.length < 2) {
      if (radios[0]) radios[0].checked = true;
      return;
    }

    let atual = 0;
    let temporizador = null;
    radios[0].checked = true;

    const avancar = () => {
      atual = (atual + 1) % radios.length;
      radios[atual].checked = true;
    };
    const parar = () => {
      clearInterval(temporizador);
      temporizador = null;
    };
    const iniciar = () => {
      if (temporizador || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      temporizador = setInterval(avancar, INTERVALO_CARROSSEL);
    };

    radios.forEach((radio, indice) => {
      radio.addEventListener('change', () => {
        atual = indice;
      });
    });
    slider.addEventListener('pointerenter', (evento) => {
      if (evento.pointerType === 'mouse') parar();
    });
    slider.addEventListener('pointerleave', (evento) => {
      if (evento.pointerType === 'mouse') iniciar();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) parar();
      else iniciar();
    });
    iniciar();
  }

  function alturaCabecalho() {
    const header = document.querySelector('header');
    return header ? header.offsetHeight : 0;
  }

  function rolarAte(destino) {
    let correcoes = 0;
    const posicaoAlvo = () => destino.getBoundingClientRect().top + window.scrollY - alturaCabecalho();
    const conferir = () => {
      const diferenca = Math.abs(posicaoAlvo() - window.scrollY);
      const noFimDaPagina = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (diferenca > 8 && !noFimDaPagina && correcoes < 3) {
        correcoes += 1;
        window.scrollTo({ top: posicaoAlvo(), behavior: 'smooth' });
        aguardarFim(conferir);
      }
    };
    window.scrollTo({ top: posicaoAlvo(), behavior: 'smooth' });
    aguardarFim(conferir);
  }

  function aguardarFim(callback) {
    let temporizador = null;
    const finalizar = () => {
      clearTimeout(temporizador);
      window.removeEventListener('scroll', reiniciar);
      callback();
    };
    const reiniciar = () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(finalizar, 150);
    };
    window.addEventListener('scroll', reiniciar, { passive: true });
    reiniciar();
  }

  function iniciarMenuAncoras() {
    const links = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
    if (!links.length) return;

    links.forEach((link) => {
      link.addEventListener('click', (evento) => {
        const destino = document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)));
        if (!destino) return;
        evento.preventDefault();
        rolarAte(destino);
        history.replaceState(null, '', link.getAttribute('href'));
      });
    });

    const secoes = links
      .map((link) => document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1))))
      .filter(Boolean);
    if (!secoes.length || !('IntersectionObserver' in window)) return;

    const marcar = (id) => {
      links.forEach((link) => {
        const ativo = decodeURIComponent(link.getAttribute('href').slice(1)) === id;
        link.classList.toggle('active', ativo);
        if (ativo) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };

    const observador = new IntersectionObserver((entradas) => {
      entradas
        .filter((entrada) => entrada.isIntersecting)
        .forEach((entrada) => marcar(entrada.target.id));
    }, { rootMargin: '-45% 0px -50% 0px' });

    secoes.forEach((secao) => observador.observe(secao));
  }

  function iniciarVideos() {
    document.querySelectorAll('[data-video]').forEach((botao) => {
      botao.addEventListener('click', () => {
        const iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(botao.dataset.video) + '?autoplay=1&rel=0&modestbranding=1';
        iframe.title = botao.dataset.titulo || 'Vídeo';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.className = 'video-capa__player';
        botao.replaceWith(iframe);
      }, { once: true });
    });
  }

  function iniciar() {
    iniciarCarrossel();
    iniciarMenuAncoras();
    iniciarVideos();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();