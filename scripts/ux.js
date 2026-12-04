(function () {
  const WHATSAPP_URL = 'https://wa.me/5571987261711?text=' + encodeURIComponent('Olá! Vim pelo site da CrossBike e gostaria de atendimento.');
  const WHATSAPP_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z';

  function voltarAoTopo(event) {
    if (event) event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.voltarAoTopo = voltarAoTopo;

  function injectSkipLink() {
    if (document.querySelector('.skip-link')) return;
    const main = document.querySelector('main') || document.querySelector('.section');
    const targetId = main?.id || main?.closest('.section')?.id || 'Home';
    const link = document.createElement('a');
    link.href = `#${targetId}`;
    link.className = 'skip-link';
    link.textContent = 'Ir para o conteúdo';
    link.addEventListener('click', (e) => {
      const el = document.getElementById(targetId) || document.querySelector('main');
      if (el) {
        e.preventDefault();
        el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
        el.scrollIntoView({ behavior: 'smooth' });
      }
    });
    document.body.insertBefore(link, document.body.firstChild);
  }

  function initHeaderScroll() {
    const header = document.querySelector('header');
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle('header--scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initWhatsAppFab() {
    if (document.querySelector('.btn-whatsapp-flutuante')) return;
    const svgNs = 'http://www.w3.org/2000/svg';
    const link = document.createElement('a');
    link.href = WHATSAPP_URL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'btn-whatsapp-flutuante';
    link.setAttribute('aria-label', 'Falar com a Oficina CrossBike pelo WhatsApp');

    const icone = document.createElement('span');
    icone.className = 'btn-whatsapp-flutuante__icone';
    const svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(svgNs, 'path');
    path.setAttribute('d', WHATSAPP_PATH);
    svg.appendChild(path);
    icone.appendChild(svg);

    const texto = document.createElement('span');
    texto.className = 'btn-whatsapp-flutuante__texto';
    const titulo = document.createElement('strong');
    titulo.textContent = 'Fale com a loja';
    const subtitulo = document.createElement('span');
    subtitulo.textContent = 'Atendimento no WhatsApp';
    texto.append(titulo, subtitulo);

    link.append(icone, texto);
    document.body.appendChild(link);
  }

  function initComprarLinks() {
    document.querySelectorAll('a.compra-agora, a.compra-agora-vip').forEach((link) => {
      link.addEventListener('click', (e) => {
        if (link.getAttribute('onclick')) {
          e.preventDefault();
        }
      });
    });
  }

  function initExternalLinks() {
    document.querySelectorAll('a[target="_blank"]').forEach((link) => {
      if (!link.rel?.includes('noopener')) {
        link.rel = `${link.rel || ''} noopener noreferrer`.trim();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectSkipLink();
    initHeaderScroll();
    initWhatsAppFab();
    initComprarLinks();
    initExternalLinks();
  });
})();