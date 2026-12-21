// Menú desplegable, vídeos de YouTube sota demanda i selector de proposta (només versió de prova)
(function () {
  var boto = document.querySelector('.boto-menu');
  var menu = document.getElementById('menu-plafo');
  if (boto && menu) {
    boto.addEventListener('click', function () {
      var obert = boto.getAttribute('aria-expanded') === 'true';
      boto.setAttribute('aria-expanded', String(!obert));
      menu.hidden = obert;
      if (!obert) { var a = menu.querySelector('a'); if (a) a.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { menu.hidden = true; boto.setAttribute('aria-expanded', 'false'); boto.focus(); }
    });
  }

  // Selector d'idioma desplegable
  var botoIdioma = document.querySelector('.boto-idioma');
  var llistaIdiomes = document.getElementById('llista-idiomes');
  if (botoIdioma && llistaIdiomes) {
    function tancaIdiomes(retornaFocus) {
      llistaIdiomes.hidden = true; botoIdioma.setAttribute('aria-expanded', 'false');
      if (retornaFocus) botoIdioma.focus();
    }
    botoIdioma.addEventListener('click', function () {
      var obert = botoIdioma.getAttribute('aria-expanded') === 'true';
      if (obert) { tancaIdiomes(false); return; }
      llistaIdiomes.hidden = false; botoIdioma.setAttribute('aria-expanded', 'true');
      var a = llistaIdiomes.querySelector('a'); if (a) a.focus();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !llistaIdiomes.hidden) tancaIdiomes(true);
    });
    document.addEventListener('click', function (e) {
      if (!llistaIdiomes.hidden && !e.target.closest('.idiomes')) tancaIdiomes(false);
    });
  }

  // Els vídeos només es carreguen (amb youtube-nocookie) quan algú els vol veure
  document.querySelectorAll('.video-marc').forEach(function (marc) {
    var a = marc.querySelector('.video-inici');
    if (window.UTAC_PROVA) return; // a la versió de prova el vídeo s'obre a YouTube
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var id = marc.getAttribute('data-youtube');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      f.title = a.textContent.trim() || 'Vídeo';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      marc.replaceChildren(f);
      f.focus();
    });
  });

  // Selector de proposta de disseny (versió de prova)
  var radios = document.querySelectorAll('input[name="tema"]');
  if (radios.length) {
    var guardat = null;
    try { guardat = localStorage.getItem('utac-tema'); } catch (e) {}
    var params = new URLSearchParams(location.search);
    var inicial = params.get('tema') || guardat || 'plafo';
    function aplica(t) {
      document.documentElement.setAttribute('data-proposta', t);
      radios.forEach(function (r) { r.checked = r.value === t; });
      try { localStorage.setItem('utac-tema', t); } catch (e) {}
    }
    aplica(inicial);
    radios.forEach(function (r) { r.addEventListener('change', function () { aplica(r.value); }); });
  }

  // Fitxes d'icones: tots els requadres de la pàgina fan la mateixa alçada
  var fitxesIcones = document.querySelectorAll('.fitxes-icones .fitxa');
  function igualaFitxes() {
    var max = 0;
    fitxesIcones.forEach(function (f) { f.style.minHeight = ''; });
    fitxesIcones.forEach(function (f) { max = Math.max(max, f.offsetHeight); });
    fitxesIcones.forEach(function (f) { f.style.minHeight = max + 'px'; });
  }
  if (fitxesIcones.length) {
    igualaFitxes();
    window.addEventListener('resize', igualaFitxes);
    if (document.fonts) document.fonts.ready.then(igualaFitxes);
  }

  // Taula comparativa d'apps: idioma, filtres, comparació de costat i PDF
  var comp = document.getElementById('comparativa');
  if (comp) {
    var MAX_TRIADES = 3;
    var q = function (s) { return comp.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(comp.querySelectorAll(s)); };
    var taula = comp.getAttribute('data-taula');
    var triades = [];
    var costat = q('.comp-costat'), obre = q('.comp-obre'), torna = q('.comp-torna'), estat = q('.comp-estat');
    var files = function () { return qa('.comp-taula[data-taula="' + taula + '"] tbody tr'); };

    var pinta = function () {
      var deCostat = !costat.hidden;
      var plataforma = q('.comp-plataforma').value, gratis = q('.comp-gratis').checked, visibles = 0;
      files().forEach(function (tr) {
        var ok = (!plataforma || tr.getAttribute('data-plataformes').split(' ').indexOf(plataforma) >= 0) &&
                 (!gratis || tr.getAttribute('data-gratuita') === '1');
        tr.hidden = !ok;
        if (ok) visibles++;
        var i = tr.querySelector('input'), nom = tr.getAttribute('data-app');
        // una app que els filtres amaguen deixa d'estar triada
        if (!ok) triades = triades.filter(function (n) { return n !== nom; });
        i.checked = triades.indexOf(nom) >= 0;
      });
      files().forEach(function (tr) {
        var i = tr.querySelector('input');
        i.disabled = !i.checked && triades.length >= MAX_TRIADES;
      });
      qa('.comp-taula').forEach(function (d) {
        d.hidden = deCostat || d.getAttribute('data-taula') !== taula;
        d.querySelector('.comp-buit').hidden = visibles > 0;
        d.querySelector('table').hidden = visibles === 0;
      });
      qa('[data-tria-taula]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-tria-taula') === taula)); });
      q('.comp-camp').hidden = q('.comp-check').hidden = q('.comp-ajuda').hidden = obre.hidden = deCostat;
      torna.hidden = !deCostat;
      obre.disabled = triades.length < 2;
      q('.comp-compte').textContent = '(' + triades.length + '/' + MAX_TRIADES + ')';
      return visibles;
    };

    var anuncia = function () { estat.textContent = pinta() + ' apps'; };

    var omple = function () {
      var trs = files().filter(function (tr) { return triades.indexOf(tr.getAttribute('data-app')) >= 0; });
      var cap = costat.querySelector('thead'), cos = costat.querySelector('tbody');
      costat.style.setProperty('--n', trs.length);
      var filaCap = document.createElement('tr');
      filaCap.appendChild(document.createElement('td'));
      trs.forEach(function (tr) {
        var th = tr.querySelector('th').cloneNode(true);
        th.setAttribute('scope', 'col');
        th.querySelector('.comp-tria').remove();
        filaCap.appendChild(th);
      });
      cap.replaceChildren(filaCap);
      var cel = trs.map(function (tr) { return tr.querySelectorAll('td'); });
      cos.replaceChildren.apply(cos, Array.prototype.map.call(cel[0], function (td, k) {
        var fila = document.createElement('tr'), th = document.createElement('th');
        th.scope = 'row';
        th.textContent = td.getAttribute('data-nom');
        fila.appendChild(th);
        cel.forEach(function (c) { fila.appendChild(c[k].cloneNode(true)); });
        if (cel.some(function (c) { return c[k].textContent.trim() !== td.textContent.trim(); })) fila.className = 'difereix';
        return fila;
      }));
    };

    qa('[data-tria-taula]').forEach(function (b) {
      b.addEventListener('click', function () {
        taula = b.getAttribute('data-tria-taula');
        var noms = files().map(function (tr) { return tr.getAttribute('data-app'); });
        triades = triades.filter(function (n) { return noms.indexOf(n) >= 0; });
        pinta(); // aplica els filtres a la taula nova abans de refer la comparació
        if (!costat.hidden) { if (triades.length < 2) costat.hidden = true; else omple(); }
        anuncia();
      });
    });
    q('.comp-plataforma').addEventListener('change', anuncia);
    q('.comp-gratis').addEventListener('change', anuncia);
    qa('.comp-tria input').forEach(function (i) {
      i.addEventListener('change', function () {
        var nom = i.closest('tr').getAttribute('data-app');
        triades = triades.filter(function (n) { return n !== nom; });
        if (i.checked) triades.push(nom);
        pinta();
      });
    });
    obre.addEventListener('click', function () { omple(); costat.hidden = false; pinta(); torna.focus(); comp.scrollIntoView(); });
    torna.addEventListener('click', function () { costat.hidden = true; pinta(); obre.focus(); });

    // El PDF el fa el mateix navegador («Desa com a PDF»), amb la taula tal com es veu
    var titolPagina = document.title;
    window.addEventListener('afterprint', function () {
      document.documentElement.classList.remove('desa-pdf');
      document.title = titolPagina;
    });
    q('.comp-pdf').addEventListener('click', function () {
      document.documentElement.classList.add('desa-pdf');
      document.title = q('#comp-titol').textContent + ' (' + taula + ') - UTAC';
      window.print();
    });

    comp.classList.add('activa');
    qa('.comp-idioma, .comp-eines, .comp-tria').forEach(function (e) { e.hidden = false; });
    pinta();
  }
})();
