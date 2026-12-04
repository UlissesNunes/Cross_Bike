(function () {
  'use strict';

  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const REVELAR = [
    ['.categorias__topo', ''],
    ['.categoria', 'zoom'],
    ['.titulo-depoimentos', ''],
    ['#Serviços .rotulo-secao', ''],
    ['#Serviços .titulo-secao', ''],
    ['#Serviços .intro-secao', ''],
    ['.intro-pagina', ''],
    ['.vip-containe', 'zoom'],
    ['h2.destaque', ''],
    ['.intro-grupo', ''],
    ['.vitrine-grade .produto-item', ''],
    ['.oficina__foto', 'esquerda'],
    ['.oficina__info > *', 'direita'],
    ['.oficina__item', ''],
    ['.oficina__faixa', ''],
    ['#Sobre .titulo-secao', ''],
    ['#Sobre .img-centro-sobre', 'zoom'],
    ['.duvida', ''],
    ['.pagina-cta', ''],
    ['.contato__info > *', 'esquerda'],
    ['.contato__mapa', 'direita'],
    ['.rodape__colunas > *', '']
  ];

  function iniciarRevelacoes() {
    if (reduzirMovimento || !('IntersectionObserver' in window)) return;

    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('revelado');
        observador.unobserve(entrada.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    const vistos = new Set();
    REVELAR.forEach(([seletor, variante]) => {
      document.querySelectorAll(seletor).forEach((el) => {
        if (vistos.has(el) || el.closest('.carrinho, .vitrine-modal')) return;
        vistos.add(el);
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        const irmaos = Array.from(el.parentElement.children).filter((irmao) => irmao.matches(seletor));
        const posicao = irmaos.indexOf(el);
        el.classList.add('revelar');
        if (variante) el.classList.add('revelar--' + variante);
        if (posicao > 0) el.style.transitionDelay = Math.min(posicao % 6, 5) * 70 + 'ms';
        observador.observe(el);
      });
    });
  }

  function iniciarCabecalho() {
    const header = document.querySelector('header');
    if (!header) return;
    let agendado = false;
    const atualizar = () => {
      header.classList.toggle('header--rolado', window.scrollY > 40);
      agendado = false;
    };
    window.addEventListener('scroll', () => {
      if (agendado) return;
      agendado = true;
      window.requestAnimationFrame(atualizar);
    }, { passive: true });
    atualizar();
  }

  function iniciarFundoAnimado(canvas) {
    const secao = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    if (!ctx || !secao) return;

    const FOCO = 700;
    const AMARELO = '236, 203, 37';
    const BRANCO = '255, 255, 255';
    let largura = 0;
    let altura = 0;
    let objetos = [];
    let trilhas = [];
    let particulas = [];
    let visivel = false;
    let quadro = null;
    let mouseX = 0;
    let mouseY = 0;
    let anterior = 0;

    const aleatorio = (min, max) => min + Math.random() * (max - min);

    function criarCena() {
      const escala = Math.max(0.6, Math.min(largura / 1200, 1.3));
      const quantidade = largura < 640 ? 4 : 7;
      objetos = Array.from({ length: quantidade }, (_, i) => ({
        tipo: i % 3 === 2 ? 'engrenagem' : 'roda',
        x: aleatorio(0.05, 0.95) * largura,
        y: aleatorio(0.1, 0.9) * altura,
        z: aleatorio(-120, 260),
        raio: aleatorio(55, 120) * escala,
        rotX: aleatorio(0, Math.PI * 2),
        rotY: aleatorio(0, Math.PI * 2),
        giro: aleatorio(0, Math.PI * 2),
        velX: aleatorio(0.12, 0.3) * (Math.random() < 0.5 ? -1 : 1),
        velY: aleatorio(0.1, 0.25) * (Math.random() < 0.5 ? -1 : 1),
        velGiro: aleatorio(0.25, 0.6),
        deriva: aleatorio(6, 16),
        cor: i % 4 === 1 ? AMARELO : BRANCO
      }));
      trilhas = Array.from({ length: largura < 640 ? 4 : 6 }, () => ({
        y: aleatorio(0.1, 0.9),
        amplitude: aleatorio(14, 40),
        frequencia: aleatorio(0.0025, 0.006),
        fase: aleatorio(0, Math.PI * 2),
        velocidade: aleatorio(0.35, 0.8),
        alfa: aleatorio(0.05, 0.12)
      }));
      particulas = Array.from({ length: largura < 640 ? 22 : 46 }, () => ({
        x: Math.random() * largura,
        y: Math.random() * altura,
        raio: aleatorio(0.6, 2),
        vx: aleatorio(8, 22),
        vy: aleatorio(-6, -2),
        brilho: aleatorio(0, Math.PI * 2)
      }));
    }

    function redimensionar() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      largura = secao.clientWidth;
      altura = secao.clientHeight;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      criarCena();
      desenhar(0);
    }

    function projetar(px, py, pz, obj) {
      const cosG = Math.cos(obj.giro);
      const sinG = Math.sin(obj.giro);
      let x = px * cosG - py * sinG;
      let y = px * sinG + py * cosG;
      let z = pz;
      const cosX = Math.cos(obj.rotX);
      const sinX = Math.sin(obj.rotX);
      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;
      const cosY = Math.cos(obj.rotY);
      const sinY = Math.sin(obj.rotY);
      const x2 = x * cosY + z1 * sinY;
      const z2 = -x * sinY + z1 * cosY;
      const profundidade = obj.z + z2;
      const escala = FOCO / (FOCO + profundidade);
      const deslocX = mouseX * (1 - obj.z / 400) * 18;
      const deslocY = mouseY * (1 - obj.z / 400) * 12;
      return [obj.x + deslocX + x2 * escala, obj.y + deslocY + y1 * escala];
    }

    function contorno(pontos, fechar) {
      ctx.beginPath();
      pontos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (fechar) ctx.closePath();
      ctx.stroke();
    }

    function circulo(obj, raio, passos) {
      return Array.from({ length: passos }, (_, i) => {
        const a = (i / passos) * Math.PI * 2;
        return projetar(Math.cos(a) * raio, Math.sin(a) * raio, 0, obj);
      });
    }

    function desenharRoda(obj, alfa) {
      const r = obj.raio;
      ctx.strokeStyle = `rgba(${obj.cor}, ${alfa})`;
      ctx.lineWidth = 2;
      contorno(circulo(obj, r, 56), true);
      ctx.lineWidth = 1;
      contorno(circulo(obj, r * 0.88, 56), true);
      contorno(circulo(obj, r * 0.13, 18), true);
      ctx.strokeStyle = `rgba(${obj.cor}, ${alfa * 0.75})`;
      for (let i = 0; i < 18; i += 1) {
        const a = (i / 18) * Math.PI * 2;
        const b = a + (i % 2 ? 0.35 : -0.35);
        contorno([
          projetar(Math.cos(a) * r * 0.13, Math.sin(a) * r * 0.13, i % 2 ? 4 : -4, obj),
          projetar(Math.cos(b) * r * 0.88, Math.sin(b) * r * 0.88, 0, obj)
        ], false);
      }
    }

    function desenharEngrenagem(obj, alfa) {
      const r = obj.raio * 0.8;
      const dentes = 14;
      const pontos = [];
      for (let i = 0; i < dentes; i += 1) {
        const base = (i / dentes) * Math.PI * 2;
        const passo = (Math.PI * 2) / dentes;
        [[0, r], [0.18, r * 1.18], [0.5, r * 1.18], [0.68, r]].forEach(([fracao, raio]) => {
          const a = base + passo * fracao;
          pontos.push(projetar(Math.cos(a) * raio, Math.sin(a) * raio, 0, obj));
        });
      }
      ctx.strokeStyle = `rgba(${obj.cor}, ${alfa})`;
      ctx.lineWidth = 1.6;
      contorno(pontos, true);
      ctx.lineWidth = 1;
      contorno(circulo(obj, r * 0.62, 40), true);
      contorno(circulo(obj, r * 0.2, 20), true);
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * Math.PI * 2;
        contorno([
          projetar(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2, 0, obj),
          projetar(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0, obj)
        ], false);
      }
    }

    function desenharTrilhas(tempo) {
      trilhas.forEach((trilha) => {
        ctx.strokeStyle = `rgba(${BRANCO}, ${trilha.alfa})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let x = -20; x <= largura + 20; x += 14) {
          const y = trilha.y * altura + Math.sin(x * trilha.frequencia + trilha.fase + tempo * trilha.velocidade) * trilha.amplitude + mouseY * 8;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    }

    function desenharParticulas(tempo, delta) {
      particulas.forEach((p) => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        if (p.x > largura + 5) p.x = -5;
        if (p.y < -5) p.y = altura + 5;
        const alfa = 0.25 + Math.sin(tempo * 2 + p.brilho) * 0.2;
        ctx.fillStyle = `rgba(${BRANCO}, ${Math.max(alfa, 0.05)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.raio, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function desenhar(tempo, delta) {
      ctx.clearRect(0, 0, largura, altura);
      desenharTrilhas(tempo);
      objetos
        .slice()
        .sort((a, b) => b.z - a.z)
        .forEach((obj) => {
          if (delta) {
            obj.rotX += obj.velX * delta * 0.35;
            obj.rotY += obj.velY * delta * 0.35;
            obj.giro += obj.velGiro * delta;
            obj.x += obj.deriva * delta;
            if (obj.x - obj.raio * 1.5 > largura) obj.x = -obj.raio * 1.5;
          }
          const alfa = 0.1 + (260 - obj.z) / 380 * 0.16;
          if (obj.tipo === 'roda') desenharRoda(obj, alfa);
          else desenharEngrenagem(obj, alfa);
        });
      desenharParticulas(tempo, delta || 0);
    }

    function animar(agora) {
      const delta = anterior ? Math.min((agora - anterior) / 1000, 0.05) : 0;
      anterior = agora;
      desenhar(agora / 1000, delta);
      quadro = window.requestAnimationFrame(animar);
    }

    function iniciar() {
      if (quadro || reduzirMovimento || !visivel || document.hidden) return;
      anterior = 0;
      quadro = window.requestAnimationFrame(animar);
    }

    function parar() {
      if (quadro) window.cancelAnimationFrame(quadro);
      quadro = null;
    }

    redimensionar();

    if ('ResizeObserver' in window) {
      let temporizador = null;
      new ResizeObserver(() => {
        clearTimeout(temporizador);
        temporizador = setTimeout(redimensionar, 120);
      }).observe(secao);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entradas) => {
        visivel = entradas[0].isIntersecting;
        if (visivel) iniciar();
        else parar();
      }).observe(secao);
    } else {
      visivel = true;
      iniciar();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) parar();
      else iniciar();
    });

    secao.addEventListener('pointermove', (evento) => {
      if (evento.pointerType !== 'mouse') return;
      const caixa = secao.getBoundingClientRect();
      mouseX = (evento.clientX - caixa.left) / caixa.width - 0.5;
      mouseY = (evento.clientY - caixa.top) / caixa.height - 0.5;
    });
  }

  function iniciar() {
    iniciarRevelacoes();
    iniciarCabecalho();
    document.querySelectorAll('canvas.fundo-animado').forEach(iniciarFundoAnimado);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();