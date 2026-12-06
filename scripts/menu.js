(function () {
    var btnHamburguer = document.getElementById('btn-hamburguer');
    var sidebarNav = document.getElementById('sidebar-nav');
    var sidebarOverlay = document.getElementById('sidebar-overlay');
    var sidebarFechar = document.getElementById('sidebar-fechar');
    var statusLoja = sidebarNav ? sidebarNav.querySelector('[data-status-loja]') : null;

    if (!btnHamburguer || !sidebarNav) return;

    sidebarNav.inert = true;

    function horaNaBahia() {
        try {
            var partes = new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/Bahia',
                weekday: 'short',
                hour: 'numeric',
                minute: 'numeric',
                hourCycle: 'h23'
            }).formatToParts(new Date());
            var valores = {};
            partes.forEach(function (parte) { valores[parte.type] = parte.value; });
            var dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
            return { dia: dias[valores.weekday], minutos: Number(valores.hour) * 60 + Number(valores.minute) };
        } catch (erro) {
            return null;
        }
    }

    function atualizarStatus() {
        if (!statusLoja) return;
        var agora = horaNaBahia();
        if (!agora) return;
        var abre = 8 * 60 + 30;
        var fecha = 18 * 60 + 30;
        var diaUtil = agora.dia >= 1 && agora.dia <= 6;
        var aberto = diaUtil && agora.minutos >= abre && agora.minutos < fecha;
        var texto;
        if (aberto) {
            texto = 'Aberto agora · fecha às 18h30';
        } else if (diaUtil && agora.minutos < abre) {
            texto = 'Fechado agora · abre hoje às 8h30';
        } else if (agora.dia === 6 || agora.dia === 0) {
            texto = 'Fechado agora · abre segunda às 8h30';
        } else {
            texto = 'Fechado agora · abre amanhã às 8h30';
        }
        statusLoja.textContent = texto;
        statusLoja.classList.toggle('menu-lateral__status--aberto', aberto);
        statusLoja.hidden = false;
    }

    function abrirSidebar() {
        atualizarStatus();
        sidebarNav.classList.add('sidebar--aberta');
        sidebarOverlay.classList.add('sidebar--aberta');
        sidebarNav.inert = false;
        sidebarNav.setAttribute('aria-hidden', 'false');
        btnHamburguer.setAttribute('aria-expanded', 'true');
        btnHamburguer.classList.add('ativo');
        document.body.style.overflow = 'hidden';
        sidebarFechar.focus();
    }

    function fecharSidebar() {
        sidebarNav.classList.remove('sidebar--aberta');
        sidebarOverlay.classList.remove('sidebar--aberta');
        sidebarNav.setAttribute('aria-hidden', 'true');
        sidebarNav.inert = true;
        btnHamburguer.setAttribute('aria-expanded', 'false');
        btnHamburguer.classList.remove('ativo');
        document.body.style.overflow = '';
        btnHamburguer.focus();
    }

    btnHamburguer.addEventListener('click', abrirSidebar);
    sidebarFechar.addEventListener('click', fecharSidebar);
    sidebarOverlay.addEventListener('click', fecharSidebar);

    sidebarNav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', fecharSidebar);
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && sidebarNav.classList.contains('sidebar--aberta')) {
            fecharSidebar();
        }
    });
})();