'use strict';
(function () {
  var M = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  var IC = {
    cesto: 'M3 5H6L8 15H18L20 8H7M9.5 19.5H9.6M16.5 19.5H16.6', casa: 'M4 11L12 4L20 11V20H14V14H10V20H4Z',
    carro: 'M4 16V12L6 6.5H18L20 12V16ZM4 12H20M7 16V18.5M17 16V18.5', copo: 'M5 8H16V13A5 5 0 0 1 11 18H10A5 5 0 0 1 5 13ZM16 9.5H18A2.5 2.5 0 0 1 18 14.5H15.6M8 3V5M12 3V5',
    filho: 'M12 11A3.5 3.5 0 1 0 12 4A3.5 3.5 0 0 0 12 11ZM5 20C5 16 8 14 12 14S19 16 19 20', saude: 'M12 5V19M5 12H19', agua: 'M12 3C15 7.5 18 10.5 18 14A6 6 0 0 1 6 14C6 10.5 9 7.5 12 3Z',
    mala: 'M4 8H20V19H4ZM9 8V5H15V8', prenda: 'M4 10H20V20H4ZM12 10V20M12 10C8 10 7 5 9.5 5S12 10 12 10S12 5 14.5 5S16 10 12 10', outro: 'M6 12H6.1M12 12H12.1M18 12H18.1'
  };
  var COR = [['#0B7A5A', '#fff', '#E4F7ED'], ['#1E3AA8', '#fff', '#E3EAFF'], ['#FFC83D', '#14205A', '#FFF2CC'], ['#D42A6B', '#fff', '#FFE9F0'], ['#F06A3A', '#14205A', '#FFE9DF'], ['#6C93FF', '#14205A', '#E9EFFF'],
    ['#14205A', '#fff', '#E1E4F0'], ['#5FD3A6', '#14205A', '#E2F8EF'], ['#FF9DC0', '#14205A', '#FFEDF4'], ['#8A6BE8', '#fff', '#EFEAFF'], ['#C98A00', '#fff', '#FBF0D6'], ['#7D88AE', '#fff', '#ECEEF5']];
  var S = { tela: 'inicio', d: null, mes: 1, quem: null, filtro: 'Todos', v: '0', cat: null, desc: '', data: '', dia: 1, vista: 'mes', plano: null, ocupado: false, cores: {}, lig: null, lido: 0, ed: null, fecho: {}, mover: false };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var eur = function (v, dec) {
    var p = Math.abs(v).toFixed(dec || Math.round(v * 100) % 100 ? 2 : 0).split('.');
    return (v < 0 ? '−' : '') + p[0].replace(/\B(?=(\d{3})+$)/g, ' ') + (p[1] ? ',' + p[1] : '') + ' €';
  };
  var dois = function (n) { return ('0' + n).slice(-2); };
  var iso = function (dia, mes) { return S.d.ano + '-' + dois(mes || S.mes) + '-' + dois(dia); };
  var hoje = function () { var h = new Date(); return { a: h.getFullYear(), m: h.getMonth() + 1, d: h.getDate() }; };
  var nDias = function (m) { return new Date(S.d.ano, m, 0).getDate(); };
  var diaBase = function () { var h = hoje(); return h.a === S.d.ano && h.m === S.mes ? h.d : 1; };
  var guarda = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  var veDom = function () { return S.quem === S.d.nomes[0]; };

  function icone(n) {
    var t = n.toLowerCase(), i = /super|mercad|compra/.test(t) ? 'cesto' : /combust|transp|carro|portag/.test(t) ? 'carro' : /refei|lazer|caf|almo/.test(t) ? 'copo' : /filho|escola|crian/.test(t) ? 'filho' : /sa[uú]de|farm/.test(t) ? 'saude' :
      /água|luz|g[aá]s|eletr/.test(t) ? 'agua' : /casa|roupa/.test(t) ? 'casa' : /pessoal/.test(t) ? 'filho' : /f[eé]rias|viag/.test(t) ? 'mala' : /natal|prend/.test(t) ? 'prenda' : 'outro';
    return IC[i];
  }
  function svg(p, cor, s) { return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="' + cor + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; }
  function cor(n) { return COR[S.cores[n] === undefined ? COR.length - 1 : S.cores[n]]; }
  function chapa(n, p) { var c = cor(n); return '<span class="ico' + (p ? ' p' : '') + '" style="background:' + c[0] + '">' + svg(icone(n), c[1], p ? 20 : 24) + '</span>'; }

  function aviso(t, erro) {
    var a = $('aviso'); a.textContent = t; a.className = erro ? 'erro' : ''; a.hidden = false;
    clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.hidden = true; }, erro ? 6000 : 2400);
  }
  function pede(fn, arg) {
    var ab = new AbortController(), t = setTimeout(function () { ab.abort(); }, 40000);
    // Sem cabeçalhos próprios: o Google não responde a pedidos com verificação prévia.
    return fetch(S.lig.u, { method: 'POST', body: JSON.stringify({ chave: S.lig.k, fn: fn, arg: arg }), signal: ab.signal, credentials: 'omit' })
      .then(function (r) { return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw { resposta: true }; } })
      .finally(function () { clearTimeout(t); });
  }
  function servidor(fn, arg, ok, falha, calado) {
    if (S.ocupado) return;
    S.ocupado = true; $('carga').hidden = false;
    arg = arg || {};
    // O mesmo código nas duas tentativas: a folha só escreve uma vez.
    if (fn !== 'dados') arg.op = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    var fim = function () { S.ocupado = false; $('carga').hidden = true; };
    pede(fn, arg).catch(function (e) { if (e && e.resposta) throw e; return new Promise(function (s) { setTimeout(s, 1200); }).then(function () { return pede(fn, arg); }); })
      .then(function (r) {
        fim();
        if (r.erro) { if (!calado) aviso(r.erro, true); if (falha) falha(r.erro, r.codigo); return; }
        if (!r.dados || r.dados.v !== 3) { var v = 'O código no Apps Script é de outra versão. Cola o novo e publica uma nova versão.'; aviso(v, true); if (falha) falha(v); return; }
        ok(r.dados);
      }, function (e) {
        fim();
        var m = e && e.resposta ? 'O Google não devolveu dados. Confirma o endereço e se o acesso está em "Qualquer pessoa".' : fn === 'dados' ? 'Sem ligação. Mostro os últimos valores guardados.' : 'Sem ligação. Confirma se ficou registado antes de repetir.';
        if (!calado) aviso(m, true);
        if (falha) falha(m);
      });
  }
  function recebe(d) {
    if (d.v !== 3) throw { versao: true };
    d.contas = d.pat.filter(function (c) { return ['Dia a dia', 'Poupança', 'Emergência'].indexOf(c.grupo) >= 0; });
    S.d = d; S.lido = Date.now(); guarda('contas-dados', JSON.stringify(d));
    d.categorias.forEach(function (c, i) { S.cores[c.nome] = i % COR.length; });
  }
  function vaiMes(m) { if (m < 1 || m > 12) return; S.mes = m; S.fecho = {}; S.dia = diaBase(); desenha(); }
  function ir(t) {
    S.tela = t;
    if (t === 'nova') { S.v = '0'; S.cat = null; S.desc = ''; S.data = iso(diaBase()); }
    desenha(); $('ecra').scrollTop = 0;
  }
  function doMes(m) { return S.d.despesas.filter(function (x) { return +x.data.slice(5, 7) === m; }); }
  function contasMes() {
    var g = {}, outro = 0;
    doMes(S.mes).forEach(function (x) { g[x.categoria] = (g[x.categoria] || 0) + x.valor; });
    var c = S.d.categorias.map(function (x) { var v = Math.round((g[x.nome] || 0) * 100) / 100; delete g[x.nome]; return { nome: x.nome, limite: x.limite, gasto: v }; });
    Object.keys(g).forEach(function (k) { outro += g[k]; });
    if (outro > 0) c.push({ nome: 'Sem categoria', limite: 0, gasto: Math.round(outro * 100) / 100 });
    return c;
  }
  /** Último dia já passado no mês escolhido: 0 se ainda não começou. */
  function ateDia() { var h = hoje(), a = h.a * 12 + h.m, b = S.d.ano * 12 + S.mes; return b < a ? nDias(S.mes) : b > a ? 0 : h.d; }

  function grafico(lim) {
    var n = nDias(S.mes), ate = ateDia(), ds = [], i, ac = 0, l = doMes(S.mes);
    for (i = 0; i <= n; i++) ds.push(0);
    l.forEach(function (x) { ds[+x.data.slice(8)] += x.valor; });
    var ult = l.reduce(function (a, x) { return Math.max(a, +x.data.slice(8)); }, 0), fim = Math.max(ate, ult), tot = l.reduce(function (a, x) { return a + x.valor; }, 0);
    var max = Math.max(lim, tot, 1) * 1.06, X = function (d) { return 8 + d / n * 304; }, Y = function (v) { return 138 - v / max * 122; };
    var p = 'M' + X(0) + ' ' + Y(0);
    for (i = 1; i <= fim; i++) { ac += ds[i]; p += 'H' + X(i).toFixed(1) + 'V' + Y(ac).toFixed(1); }
    var ref = ate || fim, prev = lim * ref / n, gasto = 0;
    for (i = 1; i <= ref; i++) gasto += ds[i];
    var dif = Math.round(prev) - Math.round(gasto), mau = dif < 0, k = mau ? '#C2215F' : '#0B7A5A';
    var txt = !ref ? 'O mês ainda não começou. O previsto é ' + eur(lim) + ' até ao fim.' : 'Até dia ' + ref + ': previsto <b>' + eur(Math.round(prev)) + '</b>, gasto <b>' + eur(Math.round(gasto)) + '</b>. ' + (dif === 0 ? 'Estão em linha.' : '<b>' + eur(Math.abs(dif)) + (mau ? ' acima' : ' abaixo') + '</b> do previsto.');
    return '<section class="cartao"><h2>Previsto e gasto até à data</h2><p>' + txt + '</p><svg class="graf" viewBox="0 0 320 160" role="img" aria-label="Despesas variáveis acumuladas no mês, comparadas com o previsto">' +
      '<path d="M8 138H312" stroke="#C9D1EC" stroke-width="1.5"/>' + (fim ? '<path d="' + p + 'V138H8Z" fill="' + k + '" opacity=".16"/><path d="' + p + '" fill="none" stroke="' + k + '" stroke-width="3.5" stroke-linejoin="round"/>' : '') +
      '<path d="M' + X(0) + ' ' + Y(0) + 'L' + X(n) + ' ' + Y(lim) + '" stroke="#14205A" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/>' +
      '<text x="8" y="155">1</text><text x="' + X(15) + '" y="155" text-anchor="middle">15</text><text x="312" y="155" text-anchor="end">' + n + '</text></svg>' +
      '<div class="leg"><span><i style="background:' + k + '"></i>Gasto</span><span><i style="background:repeating-linear-gradient(90deg,#14205A 0 4px,transparent 4px 7px)"></i>Previsto</span></div></section>';
  }
  function saldos() {
    var c = S.d.contas, tot = 0, ult = 0, G = ['Dia a dia', 'Poupança', 'Emergência'], N = { 'Dia a dia': 'Contas do dia a dia', 'Poupança': 'Poupanças', 'Emergência': 'Fundo de emergência' };
    if (!c.length) return '';
    c.forEach(function (x) { tot += x.saldos[S.mes]; x.meses.forEach(function (v, i) { if (v !== null && i < S.mes) ult = Math.max(ult, i + 1); }); });
    return '<section class="cartao"><h2>Contas e poupanças</h2><div class="total">' + eur(Math.round(tot)) + '</div><p style="margin:0">' + (ult ? 'Saldos de ' + M[ult - 1].toLowerCase() : 'Saldos do início do ano') + '</p>' + G.map(function (g) {
      var l = c.filter(function (x) { return x.grupo === g; }), t = l.reduce(function (a, x) { return a + x.saldos[S.mes]; }, 0);
      return l.length ? '<div class="grupo"><div class="lin f"><span>' + N[g] + '</span><span>' + eur(Math.round(t)) + '</span></div>' + l.filter(function (x) { return x.saldos[S.mes]; }).map(function (x) { return '<div class="lin"><span>' + esc(x.nome) + '</span><span>' + eur(Math.round(x.saldos[S.mes])) + '</span></div>'; }).join('') + '</div>' : '';
    }).join('') + '<button class="liga2" data-a="ir" data-v="pat">Ver e atualizar o património</button></section>';
  }

  function navMes() {
    return '<div class="mesnav"><button class="seta" data-a="mes" data-v="-1" aria-label="Mês anterior"' + (S.mes === 1 ? ' disabled' : '') + '>‹</button><h1>' + M[S.mes - 1] + '</h1><button class="seta" data-a="mes" data-v="1" aria-label="Mês seguinte"' + (S.mes === 12 ? ' disabled' : '') + '>›</button></div>';
  }
  function avatar() { var r = S.quem === S.d.nomes[0]; return '<button class="avatar" data-a="ir" data-v="mais" aria-label="' + esc(S.quem) + ', definições" style="background:' + (r ? '#D42A6B;color:#fff' : '#FFC83D;color:#14205A') + '">' + esc(S.quem.charAt(0)) + '</button>'; }

  var T = {
    inicio: function () {
      var c = contasMes(), lim = 0, g = 0;
      c.forEach(function (x) { lim += x.limite; g += x.gasto; });
      var livre = Math.round(lim - g), h = hoje(), resto = h.a === S.d.ano && h.m === S.mes ? nDias(S.mes) - h.d : null, base = Math.max(lim, g, 1);
      var ver = c.filter(function (x) { return x.limite > 0 || x.gasto > 0; });
      return '<section class="hero"><div class="topo">' + navMes() + avatar() + '</div><div class="grande">' + eur(Math.abs(livre)) + '</div><div class="sub">' + (livre < 0 ? 'acima do limite das despesas variáveis' : 'livres para despesas variáveis') + '<br><span style="opacity:.85;font-size:15px">' + eur(Math.round(g)) + ' gastos de ' + eur(lim) + (resto === null ? '' : resto === 0 ? ', último dia do mês' : resto === 1 ? ', falta 1 dia' : ', faltam ' + resto + ' dias') + '</span></div>' +
        '<div class="pilha" role="img" aria-label="Gastos ' + eur(g) + ' de ' + eur(lim) + '">' + ver.filter(function (x) { return x.gasto > 0; }).map(function (x) { return '<div style="width:' + (x.gasto / base * 100) + '%;background:' + (cor(x.nome)[0] === '#1E3AA8' ? '#A9BFFF' : cor(x.nome)[0] === '#14205A' ? '#fff' : cor(x.nome)[0]) + '"></div>'; }).join('') + '</div></section>' +
        avisoFecho() + grafico(lim) + saldos() + '<h2 class="tit">Por categoria</h2><div class="lista">' + ver.map(function (x) {
          var k = cor(x.nome), p = x.limite > 0 ? Math.min(100, x.gasto / x.limite * 100) : 100, ex = x.gasto - x.limite;
          return '<div class="cat">' + chapa(x.nome) + '<div style="flex:1;min-width:0"><div class="l"><span class="n">' + esc(x.nome) + '</span><span class="v"><b>' + eur(x.gasto) + '</b>' + (x.limite ? ' de ' + eur(x.limite) : '') + '</span></div><div class="barra" style="background:' + k[2] + '"><i style="width:' + p + '%;background:' + k[0] + '"></i></div>' + (ex > 0.004 ? '<div class="passou">' + (x.limite ? 'Passou ' + eur(ex) + ' do limite' : 'Sem limite definido') + '</div>' : '') + '</div></div>';
        }).join('') + '</div><div style="height:28px"></div>';
    },
    mov: function () {
      var f = ['Todos'].concat(S.d.nomes), l = doMes(S.mes).filter(function (x) { return S.filtro === 'Todos' || x.quem === S.filtro; }), ant = '', tot = l.reduce(function (a, x) { return a + x.valor; }, 0);
      return '<section class="cab"><div class="topo">' + navMes() + '<b style="font-size:22px">' + eur(tot) + '</b></div><div class="chips">' + f.map(function (n) { return '<button class="chip" data-a="filtro" data-v="' + esc(n) + '" aria-pressed="' + (n === S.filtro) + '">' + esc(n) + '</button>'; }).join('') + '</div></section>' +
        (l.length ? l.map(function (x) {
          var p = x.data.split('-'), dt = SEM[new Date(+p[0], p[1] - 1, +p[2]).getDay()] + ', ' + (+p[2]) + ' de ' + M[p[1] - 1].toLowerCase(), h = dt === ant ? '' : '<div class="dia">' + dt + '</div>'; ant = dt;
          return h + '<button class="mov" data-a="desp" data-v="' + x.linha + '">' + chapa(x.categoria || 'Outros', 1) + '<span class="t">' + esc(x.descricao || x.categoria) + '<small>' + esc([x.descricao ? x.categoria : '', x.quem].filter(Boolean).join(', ')) + '</small></span><span class="e">−' + eur(x.valor, 1) + '</span></button>';
        }).join('') + '<div style="height:20px"></div>' : '<div class="vazio">Ainda não há despesas ' + (S.filtro === 'Todos' ? '' : 'de ' + esc(S.filtro) + ' ') + 'em ' + M[S.mes - 1].toLowerCase() + '.<br>Toca no + para registar.</div>');
    },
    nova: function () {
      var v = parseFloat(S.v.replace(',', '.')) || 0;
      return '<section class="nova"><div class="topo" style="padding:6px 10px 0 20px"><b style="font-size:19px">Nova despesa</b><button class="seta" data-a="ir" data-v="inicio" aria-label="Fechar">×</button></div><div class="valor" aria-live="polite">' + S.v + ' €</div>' +
        '<div class="gcat">' + S.d.categorias.filter(function (c) { return !c.semLimite; }).map(function (c) { var on = c.nome === S.cat, k = cor(c.nome); return '<button data-a="cat" data-v="' + esc(c.nome) + '" aria-pressed="' + on + '">' + svg(icone(c.nome), on ? '#14205A' : '#fff', 22) + esc(c.nome) + '</button>'; }).join('') + '</div>' +
        '<div class="campos"><input id="desc" aria-label="Descrição" placeholder="Descrição" maxlength="80" autocomplete="off" value="' + esc(S.desc) + '"><input id="data" type="date" aria-label="Data" min="' + S.d.ano + '-01-01" max="' + S.d.ano + '-12-31" value="' + S.data + '"></div>' +
        '<div class="tecl"><div>' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map(function (t) { return '<button data-a="tecla" data-v="' + t + '" aria-label="' + (t === '⌫' ? 'Apagar' : t === ',' ? 'Vírgula' : t) + '">' + t + '</button>'; }).join('') + '</div><button class="guardar" data-a="guardar"' + (v > 0 && S.cat ? '' : ' disabled') + '>' + (v > 0 ? S.cat ? 'Guardar despesa' : 'Escolhe a categoria' : 'Escreve o valor') + '</button></div></section>';
    },
    dom: function () {
      var sem = S.vista === 'semana', h = hoje(), tot = S.d.totalDom[S.mes - 1], ate = ateDia(), feito = 0, corpo = '', i, seg = segunda();
      S.d.visitas.forEach(function (x) { if (x.mes === S.mes && x.dia <= ate) feito += x.valor; });
      var ehoje = function (m, d) { return h.a === S.d.ano && h.m === m && h.d === d; };
      if (!sem) {
        corpo = '<div class="sems" aria-hidden="true">' + ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div><div class="cal">';
        for (i = (new Date(S.d.ano, S.mes - 1, 1).getDay() + 6) % 7; i > 0; i--) corpo += '<span></span>';
        for (i = 1; i <= nDias(S.mes); i++) {
          var l = doDia(S.mes, i), n = l.length > 4 ? 3 : 4;
          corpo += '<button class="cel' + (ehoje(S.mes, i) ? ' hoje' : '') + '" data-a="dia" data-v="' + S.mes + '-' + i + '" aria-label="' + i + ' de ' + M[S.mes - 1].toLowerCase() + (l.length ? ': ' + esc(l.join(', ')) : ', livre') + '"><span class="d">' + i + '</span>' + l.slice(0, n).map(etiq).join('') + (l.length > n ? '<span class="m">+' + (l.length - n) + '</span>' : '') + '</button>';
        }
        corpo += '</div>';
      } else {
        corpo = '<div style="height:14px"></div>';
        for (i = 0; i < 7; i++) {
          var d = new Date(seg.getFullYear(), seg.getMonth(), seg.getDate() + i), m = d.getMonth() + 1, k = d.getDate();
          if (d.getFullYear() !== S.d.ano) continue;
          var w = doDia(m, k);
          corpo += '<button class="semana' + (ehoje(m, k) ? ' hoje' : '') + '" data-a="dia" data-v="' + m + '-' + k + '"><span class="q">' + SEM[d.getDay()] + '<span class="d">' + k + '</span></span><span class="es">' + (w.length ? w.map(etiq).join('') : '<span class="add">+ Planear</span>') + '</span></button>';
        }
      }
      var fs = new Date(seg.getFullYear(), seg.getMonth(), seg.getDate() + 6), nome = sem ? (seg.getMonth() === fs.getMonth() ? seg.getDate() + ' a ' + fs.getDate() + ' ' + M[fs.getMonth()].slice(0, 3).toLowerCase() : seg.getDate() + ' ' + M[seg.getMonth()].slice(0, 3).toLowerCase() + ' a ' + fs.getDate() + ' ' + M[fs.getMonth()].slice(0, 3).toLowerCase()) : M[S.mes - 1];
      var ini = sem ? seg <= new Date(S.d.ano, 0, 1) : S.mes === 1, fim = sem ? fs >= new Date(S.d.ano, 11, 31) : S.mes === 12, q = sem ? 'Semana' : 'Mês';
      return '<section class="cab"><div class="topo"><div class="mesnav"><button class="seta" data-a="anda" data-v="-1" aria-label="' + q + ' anterior"' + (ini ? ' disabled' : '') + '>‹</button><h1' + (sem ? ' style="font-size:19px"' : '') + '>' + nome + '</h1><button class="seta" data-a="anda" data-v="1" aria-label="' + q + ' seguinte"' + (fim ? ' disabled' : '') + '>›</button></div>' +
        '<div style="text-align:right"><b style="font-size:23px">' + eur(tot) + '</b><div style="font-size:13px">' + (ate > 0 && ate < nDias(S.mes) ? eur(feito) + ' até hoje' : 'em ' + M[S.mes - 1].toLowerCase()) + '</div></div></div>' +
        '<div class="chips"><button class="chip" data-a="vista" data-v="mes" aria-pressed="' + !sem + '">Mês</button><button class="chip" data-a="vista" data-v="semana" aria-pressed="' + sem + '">Semana</button></div></section>' + corpo;
    },
    mais: function () {
      var b = [['resumo', 'O mês', '#1E3AA8', '#fff'], ['fecho', 'Fechar o mês', '#FFC83D', '#14205A'], ['pat', 'Património', '#0B7A5A', '#fff'], ['inv', 'Investimentos', '#D42A6B', '#fff'], ['fil', 'Filhos', '#F06A3A', '#14205A'], ['poup', 'Poupanças', '#5FD3A6', '#14205A'], ['rend', 'Rendimentos', '#14205A', '#fff'], ['fix', 'Despesas fixas', '#6C93FF', '#14205A'], ['plano', 'Plano mensal', '#FF9DC0', '#14205A']];
      return '<section class="cab"><h1>Mais</h1></section><div class="menu">' + b.map(function (x) { return '<button data-a="ir" data-v="' + x[0] + '" style="background:' + x[2] + ';color:' + x[3] + '">' + x[1] + '</button>'; }).join('') + '</div><h2 class="tit" style="padding-bottom:12px">Neste telemóvel: ' + esc(S.quem) + '</h2>' +
        (S.instala ? '<button class="op" style="background:var(--yel)" data-a="instalar">Instalar a app</button>' : '') +
        '<button class="op" data-a="atualiza">Atualizar valores</button><button class="op" data-a="pessoa">Mudar de pessoa</button><button class="op" data-a="outro">Ligar outro telemóvel</button><a class="op" href="' + esc(/^https:\/\/docs\.google\.com\//.test(S.d.folha) ? S.d.folha : '#') + '" target="_blank" rel="noopener">Abrir a folha de cálculo</a><button class="op" data-a="desliga">Desligar este telemóvel</button><div style="height:16px"></div>';
    }
  };
  function desenha() {
    var e = $('ecra'), topo = e.scrollTop;
    if (S.tela === 'dom' && !veDom()) S.tela = 'inicio';
    e.innerHTML = T[S.tela](); e.scrollTop = topo;
    var n = [['inicio', 'Início'], ['mov', 'Movimentos'], ['nova', '+']].concat([veDom() ? ['dom', 'Domicílios'] : ['pat', 'Património']]).concat([['mais', 'Mais']]);
    $('nav').hidden = S.tela === 'nova';
    $('nav').innerHTML = n.map(function (x) { return x[0] === 'nova' ? '<button class="mais" data-a="ir" data-v="nova" aria-label="Nova despesa"><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3V23M3 13H23" stroke="#1E3AA8" stroke-width="4.5" stroke-linecap="round"/></svg></button>' : '<button data-a="ir" data-v="' + x[0] + '"' + (S.tela === x[0] || (x[0] === 'mais' && SUB.indexOf(S.tela) >= 0 && !(S.tela === 'pat' && !veDom())) ? ' aria-current="page"' : '') + '>' + x[1] + '</button>'; }).join('');
  }
  function folha(h, semFoco) { $('folha').innerHTML = '<div role="dialog" aria-modal="true">' + h + '</div>'; $('folha').hidden = false; $('aviso').hidden = true; var i = $('folha').querySelector('input,button'); if (i && !semFoco) i.focus(); }
  function fecha() { $('folha').hidden = true; $('folha').innerHTML = ''; }
  function escolhePessoa() {
    folha('<h3>Quem usa este telemóvel?</h3><p>Só ' + esc(S.d.nomes[0]) + ' vê os domicílios. Podes mudar em Mais.</p>' + S.d.nomes.map(function (n, i) { return '<button class="guardar" style="margin-bottom:10px;' + (i ? '' : 'background:#1E3AA8;color:#fff') + '" data-a="sou" data-v="' + esc(n) + '">' + esc(n) + '</button>'; }).join(''));
  }
  /** Domicílios marcados num dia, pela ordem da tabela. */
  function doDia(m, d) {
    var o = S.d.registo.map(function (r) { return r.id; });
    return S.d.visitas.filter(function (x) { return x.mes === m && x.dia === d; }).map(function (x) { return x.id; }).sort(function (a, b) { return o.indexOf(a) - o.indexOf(b); });
  }
  function etiq(id) {
    var i = S.d.registo.map(function (r) { return r.id; }).indexOf(id), k = COR[(i < 0 ? 11 : i) % COR.length];
    return '<span class="et" style="background:' + k[0] + ';color:' + k[1] + '">' + esc(id) + '</span>';
  }
  function segunda() { var d = new Date(S.d.ano, S.mes - 1, S.dia); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }
  function abreDia() {
    var P = S.plano, d = new Date(S.d.ano, P.m - 1, P.d), act = S.d.registo.filter(function (r) { return r.fim >= P.m; }).map(function (r) { return r.id; });
    P.antes.forEach(function (id) { if (act.indexOf(id) < 0) act.push(id); });
    var mud = act.some(function (id) { return !!P.sel[id] !== P.antes.indexOf(id) >= 0; }), nov = act.some(function (id) { return P.sel[id]; }), sobra = P.d + 7 <= nDias(P.m);
    folha('<h3>' + SEM[d.getDay()] + ', ' + P.d + ' de ' + M[P.m - 1].toLowerCase() + '</h3><p style="margin:0">Toca nos domicílios deste dia.</p><div class="esc">' + act.map(function (id) {
      var i = S.d.registo.map(function (r) { return r.id; }).indexOf(id), k = COR[(i < 0 ? 11 : i) % COR.length];
      return '<button data-a="marca" data-v="' + esc(id) + '" aria-pressed="' + !!P.sel[id] + '"' + (P.sel[id] ? ' style="background:' + k[0] + ';color:' + k[1] + '"' : '') + '>' + esc(id) + '</button>';
    }).join('') + '<button class="novo" data-a="novodom">+ Novo</button></div>' +
      (sobra ? '<label class="rep"><input type="checkbox" id="rep"' + (P.rep ? ' checked' : '') + (nov ? '' : ' disabled') + '>Repetir todas as semanas até ao fim do mês</label>' : '') +
      '<button class="guardar" data-a="planear"' + (mud || (P.rep && nov) ? '' : ' disabled') + '>Guardar</button><button class="sec" data-a="fecha">Cancelar</button>', true);
  }
  function ligar(erro) {
    $('nav').hidden = true; S.tela = 'ligar';
    $('ecra').innerHTML = '<section class="ligar"><h1>Ligar às contas</h1><p>Só é preciso uma vez em cada telemóvel. Se já tens a app noutro aparelho, abre lá Mais e lê o código QR com a câmara.</p><label>Endereço da aplicação Web<input id="lu" inputmode="url" autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec"></label><label>Chave da app<input id="lk" type="password" autocomplete="off"></label><button class="guardar" data-a="liga">Ligar</button></section>';
    if (erro) aviso(erro, true);
  }
  function endereco(u) { return /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/.test(u); }
  function comeca() {
    var h = hoje(); S.mes = h.a === S.d.ano ? h.m : h.a < S.d.ano ? 1 : 12; S.dia = diaBase();
    var q = guarda('contas-quem');
    if (S.d.nomes.indexOf(q) >= 0) { S.quem = q; ir('inicio'); } else { S.quem = S.d.nomes[0]; ir('inicio'); S.quem = null; escolhePessoa(); }
  }
  function tentaLigar(l) {
    var antes = S.lig; S.lig = l;
    $('ecra').innerHTML = '<div class="vazio">A ligar…</div>'; $('nav').hidden = true;
    servidor('dados', {}, function (d) { guarda('contas-lig', JSON.stringify(l)); recebe(d); comeca(); }, function (m) { S.lig = antes; if (antes) arranca(); else ligar(); aviso(m, true); }, true);
  }
  function arranca() {
    var g = null; try { g = JSON.parse(guarda('contas-dados') || 'null'); } catch (e) {}
    if (g && g.v === 3) { recebe(g); S.lido = 0; comeca(); }
    servidor('dados', {}, function (d) { var ja = !!S.d && S.tela !== 'ligar'; recebe(d); if (ja) { if (S.quem && S.tela !== 'nova' && S.tela !== 'fecho' && $('folha').hidden) desenha(); } else comeca(); }, function (m, c) {
      if (c === 'chave') { guarda('contas-dados', null); guarda('contas-lig', null); S.lig = null; fecha(); return ligar('A chave mudou. Volta a ligar este telemóvel.'); }
      if (!S.d) $('ecra').innerHTML = '<div class="vazio">Não consegui abrir as contas.<br>' + esc(m) + '<br><br><button class="guardar" data-a="recarrega">Tentar outra vez</button><button class="sec" data-a="desliga">Mudar a ligação</button></div>';
    });
  }
  var pend = null;
  var A = {
    ir: ir,
    mes: function (v) { vaiMes(S.mes + Number(v)); },
    filtro: function (v) { S.filtro = v; desenha(); },
    cat: function (v) { S.cat = v; desenha(); },
    tecla: function (t) {
      var v = S.v;
      if (t === '⌫') v = v.length > 1 ? v.slice(0, -1) : '0';
      else if (t === ',') v = v.indexOf(',') < 0 ? v + ',' : v;
      else { var p = v.split(','); if (p[1] !== undefined ? p[1].length < 2 : p[0].length < 5) v = v === '0' ? t : v + t; }
      S.v = v; desenha();
    },
    guardar: function () {
      if (!S.data) return aviso('Escolhe a data.', true);
      servidor('guardarDespesa', { data: S.data, categoria: S.cat, descricao: S.desc, valor: parseFloat(S.v.replace(',', '.')), quem: S.quem }, function (d) { recebe(d); S.mes = +S.data.slice(5, 7); S.dia = diaBase(); S.tela = 'inicio'; desenha(); $('ecra').scrollTop = 0; aviso('Despesa guardada'); });
    },
    desp: function (v) {
      pend = S.d.despesas.filter(function (x) { return x.linha === Number(v); })[0];
      folha('<h3>' + esc(pend.descricao || pend.categoria) + ', ' + eur(pend.valor, 1) + '</h3><p>' + esc(pend.categoria) + ', ' + pend.data.split('-').reverse().join('/') + (pend.quem ? ', ' + esc(pend.quem) : '') + '</p><button class="guardar perigo" data-a="apagadesp">Apagar despesa</button><button class="sec" data-a="fecha">Fechar</button>');
    },
    apagadesp: function () { servidor('apagarDespesa', { linha: pend.linha, data: pend.data, categoria: pend.categoria, valor: pend.valor }, function (d) { recebe(d); fecha(); desenha(); aviso('Despesa apagada'); }, fecha); },
    vista: function (v) { S.vista = v; desenha(); $('ecra').scrollTop = 0; },
    anda: function (v) {
      if (S.vista === 'mes') return vaiMes(S.mes + Number(v));
      var s = segunda(), d = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 7 * Number(v)), f = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 6);
      if (d.getFullYear() < S.d.ano) d = new Date(S.d.ano, 0, 1);
      if (d.getFullYear() > S.d.ano) return;
      S.mes = d.getMonth() + 1; S.dia = d.getDate(); desenha();
    },
    dia: function (v) {
      var p = v.split('-').map(Number), a = doDia(p[0], p[1]); S.plano = { m: p[0], d: p[1], antes: a, sel: {}, rep: false };
      a.forEach(function (id) { S.plano.sel[id] = true; });
      abreDia();
    },
    marca: function (v) { var P = S.plano, e = $('folha').querySelector('.esc').scrollTop; P.sel[v] = !P.sel[v]; abreDia(); $('folha').querySelector('.esc').scrollTop = e; },
    planear: function () {
      var P = S.plano, ids = Object.keys(P.sel).filter(function (k) { return P.sel[k] && k !== '?'; }), rep = [], i;
      if (P.rep) for (i = P.d + 7; i <= nDias(P.m); i += 7) rep.push(iso(i, P.m));
      servidor('planear', { data: iso(P.d, P.m), repetir: rep, adicionar: P.rep ? ids : ids.filter(function (k) { return P.antes.indexOf(k) < 0; }), remover: P.antes.filter(function (k) { return !P.sel[k]; }) }, function (d) {
        recebe(d); fecha(); desenha(); aviso('Planeamento guardado');
      });
    },
    novodom: function () { folha('<h3>Novo domicílio</h3><p>Usa a localidade ou um código, não o nome do utente.</p><label>Identificação<input id="nid" maxlength="20" autocomplete="off"></label><label>Valor cobrado (€)<input id="nval" inputmode="decimal" autocomplete="off"></label><button class="guardar" data-a="criadom">Criar</button><button class="sec" data-a="fecha">Cancelar</button>'); },
    criadom: function () { var id = $('nid').value.replace(/\s+/g, ' ').trim(); servidor('novoDomicilio', { id: id, valor: parseFloat($('nval').value.replace(',', '.')) }, function (d) { recebe(d); desenha(); S.plano.sel[id] = true; abreDia(); aviso('Domicílio criado'); }); },
    pessoa: escolhePessoa,
    sou: function (v) { S.quem = v; guarda('contas-quem', v); fecha(); ir('inicio'); $('nav').hidden = false; },
    atualiza: function () { servidor('dados', {}, function (d) { recebe(d); desenha(); aviso('Valores atualizados'); }); },
    recarrega: function () { arranca(); },
    liga: function () {
      var l = { u: $('lu').value.trim(), k: $('lk').value.trim() };
      if (!endereco(l.u)) return aviso('O endereço tem de começar por https://script.google.com e acabar em /exec.', true);
      if (l.k.length < 20) return aviso('Falta a chave da app.', true);
      tentaLigar(l);
    },
    outro: function () {
      var u = location.origin + location.pathname + '#l=' + btoa(JSON.stringify(S.lig)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), q = qrcode(0, 'L');
      q.addData(u); q.make();
      folha('<h3>Ligar outro telemóvel</h3><p>Lê este código com a câmara do outro telemóvel. Dá acesso às contas: não o envies nem o fotografes.</p><img class="qr" alt="Código QR de ligação" src="' + q.createDataURL(4, 8) + '"><button class="sec" data-a="fecha">Fechar</button>');
    },
    desliga: function () { folha('<h3>Desligar este telemóvel?</h3><p>Apaga daqui a chave e os valores guardados. A folha de cálculo não muda.</p><button class="guardar perigo" data-a="apagalig">Desligar</button><button class="sec" data-a="fecha">Cancelar</button>'); },
    apagalig: function () { ['contas-lig', 'contas-dados', 'contas-quem'].forEach(function (k) { guarda(k, null); }); S.lig = S.d = S.quem = null; fecha(); ligar(); },
    aceita: function () { fecha(); tentaLigar(S.nova); },
    instalar: function () { var p = S.instala; S.instala = null; p.prompt(); desenha(); },
    fecha: fecha
  };
  document.addEventListener('click', function (e) {
    if (e.target.id === 'folha' && S.quem) return S.ocupado ? null : fecha();
    var b = e.target.closest('[data-a]');
    if (b && !b.disabled && !S.ocupado) A[b.dataset.a](b.dataset.v);
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'desc') S.desc = e.target.value; if (e.target.id === 'data') S.data = e.target.value; if (e.target.id === 'rep') { S.plano.rep = e.target.checked; abreDia(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.quem) fecha(); });

  /* ---------- Restantes folhas ---------- */
  var SUB = ['resumo', 'fecho', 'pat', 'inv', 'fil', 'poup', 'rend', 'fix', 'plano'];
  var soma = function (l, f) { return l.reduce(function (a, x) { return a + (f ? f(x) : x); }, 0); };
  var r0 = function (v) { return eur(Math.round(v)); };
  var sinal = function (v) { v = Math.round(v); return (v > 0 ? '+' : '') + eur(v); };
  var mm = function (m) { return M[m - 1].toLowerCase(); };
  /** Aceita 1234,56, 1.234,56, 1 234 e 1234.56. Vazio dá null; texto inválido dá NaN. */
  function numPt(t) {
    t = String(t).replace(/[\s\u00a0€]/g, '').replace('−', '-');
    if (t === '') return null;
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }
  var paraCampo = function (v) { return v === null || v === undefined || v === 0 ? '' : String(v).replace('.', ','); };
  function gasto(m) { return soma(doMes(m), function (x) { return x.valor; }); }
  function limites() { return soma(S.d.categorias, function (c) { return c.limite; }); }
  function entrou(m) { var r = S.d.rend[m - 1]; return soma(r.p, function (p) { return p.base + p.sub + p.extra; }) + r.outras + S.d.totalDom[m - 1]; }
  function fixas(m) { return soma(S.d.fixas, function (f) { return f.meses[m - 1]; }); }
  function poupou(m) { var p = S.d.poup[m - 1]; return soma(p.fixo) + soma(p.ref); }
  function grupo(g, m) { return soma(S.d.pat.filter(function (x) { return x.grupo === g; }), function (x) { return x.saldos[m]; }); }
  function investe(m, ppr) { return soma(S.d.inv.filter(function (x) { return ppr === undefined || (x.tipo === 'PPR') === ppr; }), function (x) { return x.saldos[m]; }); }
  function dinheiro(m) { return grupo('Dia a dia', m) + grupo('Poupança', m) + grupo('Emergência', m) + investe(m); }

  function cabeca(t, dir, sub) {
    return '<section class="cab"><div class="volta"><button class="seta" data-a="ir" data-v="mais" aria-label="Voltar a Mais">←</button><h1>' + t + '</h1></div><div class="topo">' + navMes() + (dir === undefined ? '' : '<div style="text-align:right"><b style="font-size:23px">' + dir + '</b>' + (sub ? '<div style="font-size:13px">' + sub + '</div>' : '') + '</div>') + '</div></section>';
  }
  function reg(t, s, v, a, val) { return '<button class="reg" data-a="' + a + '" data-v="' + esc(val) + '"><span class="t">' + esc(t) + (s ? '<small>' + esc(s) + '</small>' : '') + '</span><span class="e">' + v + '</span></button>'; }
  function par(t, v, f) { return '<div class="lin' + (f ? ' f' : '') + '"><span>' + t + '</span><span>' + v + '</span></div>'; }
  function cartao(t, h) { return '<section class="cartao">' + (t ? '<h2>' + t + '</h2>' : '') + h + '</section>'; }
  var FIM = '<div style="height:26px"></div>', MAIS1 = function (t, v) { return '<button class="liga2" data-a="nova1" data-v="' + v + '">' + t + '</button>'; };

  /** Barras por mês. séries = [{ nome, cor, v: 12 valores, claro: a partir de que mês fica clara }] */
  function barrasAno(se) {
    var max = 1, n = se.length, h = '';
    se.forEach(function (x) { x.v.forEach(function (v) { max = Math.max(max, v); }); });
    for (var m = 0; m < 12; m++) {
      var x0 = 6 + m * 26;
      se.forEach(function (x, k) { var a = Math.max(0, x.v[m]) / max * 108, w = 20 / n; h += '<rect x="' + (x0 + 1.5 + k * w).toFixed(1) + '" y="' + (120 - a).toFixed(1) + '" width="' + (w - 1.5).toFixed(1) + '" height="' + a.toFixed(1) + '" rx="2.5" fill="' + x.cor + '"' + (m + 1 >= (x.claro || 99) ? ' opacity=".38"' : '') + '/>'; });
      h += '<text x="' + (x0 + 11) + '" y="136" text-anchor="middle"' + (m + 1 === S.mes ? ' style="font-weight:800;fill:#14205A"' : '') + '>' + M[m].charAt(0) + '</text>';
    }
    return '<svg class="graf" viewBox="0 0 320 140" role="img" aria-label="' + esc(se.map(function (x) { return x.nome; }).join(' e ')) + ' por mês">' + h + '</svg><div class="leg">' + se.map(function (x) { return '<span><i style="background:' + x.cor + ';height:10px"></i>' + x.nome + '</span>'; }).join('') + '</div>';
  }
  /** Real (barras) e previsto (linha), do início do ano a dezembro. */
  function grafRP(l) {
    var re = [], pv = [], i, max = 1, h = '', p = '';
    for (i = 0; i < 13; i++) { re.push(l.some(function (x) { return !x.reais[i] && x.previstos[i] > 0; }) ? 0 : soma(l, function (x) { return x.reais[i]; })); pv.push(soma(l, function (x) { return x.previstos[i]; })); max = Math.max(max, re[i], pv[i]); }
    for (i = 0; i < 13; i++) {
      var x = 16 + i * 24, a = re[i] / max * 108;
      if (a) h += '<rect x="' + (x - 8) + '" y="' + (120 - a).toFixed(1) + '" width="16" height="' + a.toFixed(1) + '" rx="3" fill="#0B7A5A"/>';
      p += (i ? 'L' : 'M') + x + ' ' + (120 - pv[i] / max * 108).toFixed(1);
      h += '<text x="' + x + '" y="136" text-anchor="middle">' + (i ? M[i - 1].charAt(0) : 'Iníc.') + '</text>';
    }
    return '<svg class="graf" viewBox="0 0 320 140" role="img" aria-label="Valor real e previsto dos investimentos por mês">' + h + '<path d="' + p + '" fill="none" stroke="#F06A3A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg><div class="leg"><span><i style="background:#0B7A5A;height:10px"></i>Real</span><span><i style="background:#F06A3A"></i>Previsto</span></div>';
  }
  function situacao(l) {
    var novo = l.map(function (x) { for (var i = S.mes; i > 0 && !x.reais[i]; i--); return { x: x, i: i }; }).filter(function (y) { return y.i && y.x.previstos[y.i] > 0; });
    if (!novo.length) return '<p>À espera do primeiro valor mensal. Depois mostro aqui se está melhor ou pior do que o previsto.</p>';
    return novo.map(function (y) {
      var x = y.x, q = x.previstos[y.i], d = x.reais[y.i] - q, p = d / q, k = p >= .01 ? 'melhor' : p <= -.01 ? 'pior' : 'em linha';
      return '<div class="lin"><span>' + esc(x.nome) + ', em ' + mm(y.i) + '</span><span class="et2 ' + (p >= .01 ? 'bom' : p <= -.01 ? 'mau' : '') + '">' + sinal(d) + ', ' + k + '</span></div>';
    }).join('');
  }
  function mesFecho() {
    var h = hoje(); if (h.a !== S.d.ano && !(h.a === S.d.ano + 1 && h.m === 1)) return 0;
    var m = h.a > S.d.ano ? 12 : h.d <= 10 ? h.m - 1 : h.d >= new Date(h.a, h.m, 0).getDate() - 2 ? h.m : 0;
    return m && S.d.contas.every(function (c) { return c.meses[m - 1] === null; }) ? m : 0;
  }
  function avisoFecho() { var m = mesFecho(); return m ? '<button class="banda" data-a="fechames" data-v="' + m + '"><span>Está na hora de fechar ' + mm(m) + '</span><b>Fechar</b></button>' : ''; }
  function proximas() {
    var l = [], ini = Math.max(S.mes, 1);
    S.d.fixas.forEach(function (f) { if (f.per !== 'Mensal') for (var m = ini; m <= Math.min(12, ini + 3); m++) if (f.meses[m - 1] > 0) l.push({ m: m, n: f.nome, v: f.meses[m - 1] }); });
    return l.sort(function (a, b) { return a.m - b.m; });
  }

  T.resumo = function () {
    var m = S.mes, e = entrou(m), f = fixas(m), g = gasto(m), p = poupou(m), s = e - f - g - p, lim = limites(), fim = e - f - Math.max(lim, g) - p, r = S.d.rend[m - 1], sal = soma(r.p, function (x) { return x.base; }), sub = soma(r.p, function (x) { return x.sub; }), ex = soma(r.p, function (x) { return x.extra; }) + r.outras;
    var h = hoje(), foi = function (n) { return h.a > S.d.ano || (h.a === S.d.ano && n < h.m); }, saiu = M.map(function (x, i) { return fixas(i + 1) + (foi(i + 1) ? gasto(i + 1) : Math.max(gasto(i + 1), lim)) + poupou(i + 1); }), cl = h.a < S.d.ano ? 1 : h.a > S.d.ano ? 99 : h.m;
    var px = proximas();
    return cabeca('O mês', r0(s), 'sobra até agora') + cartao('Entrou ' + r0(e), par('Ordenados', r0(sal)) + (sub ? par('Subsídios', r0(sub)) : '') + (ex ? par('Extras e outras entradas', r0(ex)) : '') + (veDom() || S.d.totalDom[m - 1] ? par('Domicílios', r0(S.d.totalDom[m - 1])) : '')) +
      cartao('Saiu ' + r0(f + g + p), par('Despesas fixas', r0(f)) + par('Despesas variáveis', r0(g)) + par('Poupado e investido', r0(p))) +
      cartao('Se gastarem os limites todos', '<div class="total" style="color:' + (fim < 0 ? 'var(--mag)' : 'var(--gre)') + '">' + r0(fim) + '</div><p style="margin:0">' + (fim < 0 ? 'Falta este valor no fim do mês.' : 'Sobra este valor no fim do mês.') + '</p>') +
      cartao('O ano', barrasAno([{ nome: 'Entra', cor: '#1E3AA8', v: M.map(function (x, i) { return entrou(i + 1); }), claro: cl }, { nome: 'Sai', cor: '#F06A3A', v: saiu, claro: cl }]) + '<p style="font-size:13px">Mais claro: previsão, com os limites das variáveis gastos por inteiro.</p>') +
      (px.length ? cartao('Pagamentos que aí vêm', px.map(function (x) { return par(esc(x.n) + ', ' + mm(x.m), r0(x.v)); }).join('')) : '') + FIM;
  };
  T.pat = function () {
    var m = S.mes, inv = investe(m), G = [['Dia a dia', 'Contas do dia a dia'], ['Poupança', 'Poupanças'], ['Emergência', 'Fundo de emergência'], ['Outros bens', 'Casa e outros bens'], ['Dívida', 'Dívidas']], liq = dinheiro(m) + grupo('Outros bens', m) - grupo('Dívida', m);
    var ate = Math.max(1, hoje().a > S.d.ano ? 12 : hoje().a < S.d.ano ? 1 : hoje().m), k = soma(S.d.fil, function (b) { return soma(b, function (x) { return x.saldos[m]; }); });
    return cabeca('Património', r0(liq), 'líquido, sem os filhos') + cartao('Dinheiro e investimentos', '<div class="total">' + r0(dinheiro(m)) + '</div>' + barrasAno([{ nome: 'Total no fim de cada mês', cor: '#0B7A5A', v: M.map(function (x, i) { return i < Math.max(ate, S.mes) ? dinheiro(i + 1) : 0; }) }])) +
      G.map(function (g) {
        var l = S.d.pat.filter(function (x) { return x.grupo === g[0]; });
        return l.length ? cartao('<span class="lin f" style="font-size:18px"><span>' + g[1] + '</span><span>' + (g[0] === 'Dívida' ? '−' : '') + r0(grupo(g[0], m)) + '</span></span>', l.map(function (x) { return reg(x.nome, x.meses[m - 1] === null ? 'por atualizar' : 'atualizado', r0(x.saldos[m]), 'edpat', x.linha); }).join('')) : '';
      }).join('') + cartao('', '<button class="reg" data-a="ir" data-v="inv"><span class="t">Investimentos</span><span class="e">' + r0(inv) + ' ›</span></button><button class="reg" data-a="ir" data-v="fil"><span class="t">Filhos<small>à parte</small></span><span class="e">' + r0(k) + ' ›</span></button>') + MAIS1('+ Nova conta, bem ou dívida', 'pat') + FIM;
  };
  function linhasInv(l, a) {
    return l.map(function (x) { var g = x.investido ? x.saldos[S.mes] - x.investido : null; return reg(x.nome, [x.tipo, x.onde, g === null ? '' : 'ganho ' + sinal(g)].filter(Boolean).join(', '), r0(x.saldos[S.mes]), a, x.linha); }).join('');
  }
  T.inv = function () {
    var m = S.mes, com = S.d.inv.filter(function (x) { return x.investido; }), inv = soma(com, function (x) { return x.investido; }), val = soma(com, function (x) { return x.saldos[m]; }), rp = S.d.rp.slice(0, 2);
    return cabeca('Investimentos', r0(investe(m)), inv ? 'ganho ' + sinal(val - inv) : '') + cartao('Real e previsto', situacao(rp) + grafRP(rp)) + cartao('ETF, ações e outros', linhasInv(S.d.inv.filter(function (x) { return x.tipo !== 'PPR'; }), 'edinv')) + cartao('PPR', linhasInv(S.d.inv.filter(function (x) { return x.tipo === 'PPR'; }), 'edinv') || '<p>Sem PPR.</p>') + MAIS1('+ Novo investimento', 'inv') + FIM;
  };
  T.fil = function () {
    var m = S.mes, tot = function (i) { return soma(S.d.fil[2 * i].concat(S.d.fil[2 * i + 1]), function (x) { return x.saldos[m]; }); };
    return cabeca('Filhos', r0(tot(0) + tot(1)), 'os dois') + [0, 1].map(function (i) {
      var p = S.d.poup.slice(0, m), e = soma(p, function (x) { return x.fixo[2 + i] + x.ref[2 + i]; });
      return '<h2 class="tit" style="display:flex;justify-content:space-between;font-size:24px"><span>' + esc(S.d.filhos[i]) + '</span><span>' + r0(tot(i)) + '</span></h2>' +
        cartao('Contas e depósitos', (S.d.fil[2 * i].map(function (x) { return reg(x.nome, x.onde, r0(x.saldos[m]), 'edfil', x.linha); }).join('') || '<p>Sem contas.</p>') + '<button class="liga2 d" data-a="nova1" data-v="fil-' + 2 * i + '">+ Nova conta</button>') +
        cartao('Investimentos', (linhasInv(S.d.fil[2 * i + 1], 'edfil') || '<p>Sem investimentos.</p>') + '<button class="liga2 d" data-a="nova1" data-v="fil-' + (2 * i + 1) + '">+ Novo investimento</button>') +
        cartao('Real e previsto', situacao([S.d.rp[2 + i]]) + grafRP([S.d.rp[2 + i]]) + '<p>Entregue este ano até ' + mm(m) + ': <b>' + r0(e) + '</b></p>');
    }).join('') + FIM;
  };
  T.poup = function () {
    var p = S.d.poup[S.mes - 1];
    return cabeca('Poupanças', r0(poupou(S.mes)), 'neste mês') + cartao('Para onde vai', S.d.destinos.map(function (n, k) { return reg(n, 'fixo ' + r0(p.fixo[k]) + (p.ref[k] ? ', reforço ' + sinal(p.ref[k]) : ''), r0(p.fixo[k] + p.ref[k]), 'edpoup', k); }).join('') + reg('Observações', p.obs || 'sem observações', '›', 'edpobs', '')) +
      cartao('O ano', barrasAno([{ nome: 'Fixo', cor: '#0B7A5A', v: S.d.poup.map(function (x) { return soma(x.fixo); }) }, { nome: 'Reforços', cor: '#FFC83D', v: S.d.poup.map(function (x) { return soma(x.ref); }) }])) +
      cartao('Metas', S.d.metas.map(function (x) { var q = x.alvo > 0 ? Math.min(100, x.tem / x.alvo * 100) : 0; return '<button class="bloco" data-a="edmeta" data-v="' + x.linha + '">' + par(esc(x.nome), x.alvo ? r0(x.tem) + ' de ' + r0(x.alvo) : r0(x.tem), 1) + '<div class="barra" style="background:#DDE6FB"><i style="width:' + q + '%;background:var(--gre)"></i></div><p style="font-size:13px">' + (x.alvo ? Math.round(q) + '%' + (x.falta ? ', faltam ' + esc(x.falta.replace(/^falta /, '')) : '') : 'Toca para definir o alvo.') + '</p></button>'; }).join('') + (S.d.metas.length < 5 ? '<button class="liga2 d" data-a="nova1" data-v="meta">+ Nova meta</button>' : '')) + FIM;
  };
  T.rend = function () {
    var r = S.d.rend[S.mes - 1];
    return cabeca('Rendimentos', r0(entrou(S.mes)), 'neste mês') + r.p.map(function (p, i) {
      return cartao(esc(S.d.nomes[i]), reg('Ordenado base', '', eur(p.base), 'edbase', i) + (S.mes === 6 || S.mes === 11 || p.sub ? reg('Subsídio de ' + (S.mes === 11 ? 'Natal' : 'férias'), '', eur(p.sub), 'edsub', i) : '') + reg('Extras', p.obs, eur(p.extra), 'edextra', i));
    }).join('') + cartao('Outros', (veDom() ? par('Domicílios (do calendário)', eur(S.d.totalDom[S.mes - 1])) : '') + reg('Outras entradas', r.obs, eur(r.outras), 'edoutras', '')) + FIM;
  };
  T.fix = function () {
    var m = S.mes, sim = S.d.fixas.filter(function (f) { return f.meses[m - 1] > 0; }), nao = S.d.fixas.filter(function (f) { return !(f.meses[m - 1] > 0); }), ano = soma(M, function () { return 0; });
    for (var i = 1; i <= 12; i++) ano += fixas(i);
    var L = function (f) { return reg(f.nome, f.per + (f.per !== 'Mensal' && f.mes1 ? ', ' + f.meses.map(function (v, i) { return v > 0 ? M[i].slice(0, 3).toLowerCase() : ''; }).filter(Boolean).join(' e ') : ''), eur(f.meses[m - 1] || f.valor), 'edfix', f.linha); };
    return cabeca('Despesas fixas', r0(fixas(m)), 'média ' + r0(ano / 12)) + cartao('A pagar em ' + mm(m), sim.map(L).join('') || '<p>Nada a pagar.</p>') + cartao('O ano', barrasAno([{ nome: 'Despesas fixas', cor: '#F06A3A', v: M.map(function (x, i) { return fixas(i + 1); }) }])) + (nao.length ? cartao('Noutros meses', nao.map(L).join('')) : '') + MAIS1('+ Nova despesa fixa', 'fixa') + FIM;
  };
  T.plano = function () {
    var P = S.d.plano, p = S.d.poup[S.mes - 1], v = function (k) { return p.fixo[k] + p.ref[k]; }, real = [fixas(S.mes), gasto(S.mes), v(0), v(1), v(2) + v(3), v(4) + v(5)], C = ['#F06A3A', '#FFC83D', '#1E3AA8', '#5FD3A6', '#D42A6B', '#0B7A5A'];
    return cabeca('Plano mensal', r0(P.previsto), 'a distribuir') + cartao('Plano e real', P.perc.map(function (x, i) {
      var pl = x.p * P.previsto, mx = Math.max(pl, real[i], 1), d = real[i] - pl;
      return '<div style="margin-top:16px">' + par(esc(x.nome) + ' <small>' + String(Math.round(x.p * 1000) / 10).replace('.', ',') + '%</small>', r0(real[i]), 1) + '<div class="barra" style="background:none"><i style="width:' + pl / mx * 100 + '%;background:#C3CCE8"></i></div><div class="barra" style="background:none;margin-top:3px"><i style="width:' + real[i] / mx * 100 + '%;background:' + C[i] + '"></i></div><p style="font-size:13px">Plano ' + r0(pl) + ', ' + (Math.round(d) === 0 ? 'em linha' : r0(Math.abs(d)) + (d > 0 ? ' acima' : ' abaixo')) + '</p></div>';
    }).join('') + '<div class="leg"><span><i style="background:#C3CCE8;height:10px"></i>Plano</span><span><i style="background:#F06A3A;height:10px"></i>Real em ' + mm(S.mes) + '</span></div>') + '<button class="liga2" data-a="edperc">Mudar percentagens</button>' + cartao('Limites das variáveis, ' + r0(limites()), S.d.categorias.map(function (c) { return reg(c.nome, '', c.semLimite ? 'sem limite' : r0(c.limite), 'edlim', c.linha); }).join('')) + FIM;
  };

  /** Campos do fecho do mês: só o que muda todos os meses. */
  function camposFecho() {
    var m = S.mes, b = [], c = function (x, f) { return { f: f, linha: x.linha, nome: x.nome, rot: x.nome, dica: x.saldos[m], tem: x.meses[m - 1] }; }, r = S.d.rend[m - 1], p = S.d.poup[m - 1];
    b.push(['Saldos das contas', S.d.contas.map(function (x) { return c(x, 'pat'); })]);
    b.push(['Investimentos', S.d.inv.map(function (x) { return c(x, 'inv'); })]);
    [0, 1].forEach(function (i) { b.push([S.d.filhos[i], S.d.fil[2 * i].concat(S.d.fil[2 * i + 1]).map(function (x) { return c(x, 'fil'); })]); });
    b.push(['Dívidas', S.d.pat.filter(function (x) { return x.grupo === 'Dívida' && x.saldos[m]; }).map(function (x) { return c(x, 'pat'); })]);
    b.push(['Entradas do mês', [].concat.apply([], r.p.map(function (x, i) { return (m === 6 || m === 11 ? [{ f: 'sub', p: i, rot: 'Subsídio, ' + S.d.nomes[i], tem: x.sub || null, mv: 1 }] : []).concat([{ f: 'extra', p: i, rot: 'Extras, ' + S.d.nomes[i], tem: x.extra || null, neg: 1, mv: 1 }]); })).concat([{ f: 'outras', rot: 'Outras entradas', tem: r.outras || null, neg: 1, mv: 1 }])]);
    b.push(['Reforços de poupança', S.d.destinos.map(function (n, k) { return { f: 'ref', k: k, rot: n, tem: p.ref[k] || null, neg: 1, mv: 1 }; })]);
    return b.filter(function (x) { return x[1].length; });
  }
  T.fecho = function () {
    var n = 0;
    return cabeca('Fechar o mês') + '<div class="vazio" style="padding:18px 24px 0;text-align:left">Escreve os valores no fim de ' + mm(S.mes) + '. O que ficar vazio mantém o último valor.</div>' + camposFecho().map(function (b) {
      return cartao(esc(b[0]), b[1].map(function (c) {
        var i = n++, v = S.fecho[i] !== undefined ? S.fecho[i] : paraCampo(c.tem);
        return '<label class="cf"><span>' + esc(c.rot) + (c.dica !== undefined ? '<small>último: ' + eur(c.dica) + '</small>' : '') + '</span><input data-fecho="' + i + '" inputmode="' + (c.neg ? 'text' : 'decimal') + '" autocomplete="off" placeholder="' + (c.dica !== undefined ? paraCampo(c.dica) || '0' : '0') + '" value="' + esc(v) + '"></label>';
      }).join('') + (b[1][0].dica !== undefined ? '<button class="liga2 d" data-a="iguais" data-v="' + (n - b[1].length) + '-' + n + '">Manter os vazios iguais</button>' : ''));
    }).join('') + '<div style="padding:20px 16px 26px"><button class="guardar" data-a="gravafecho">Guardar ' + mm(S.mes) + '</button></div>';
  };

  /** Janela de edição. campos = [{ r: rótulo, v, t: 'num' | 'neg' | 'txt' | 'sel', o: opções }] */
  function edita(t, nota, campos, fn, bt) {
    S.ed = { c: campos, fn: fn };
    folha('<h3>' + esc(t) + '</h3>' + (nota ? '<p>' + nota + '</p>' : '') + campos.map(function (c, i) {
      return '<label>' + c.r + (c.t === 'sel' ? '<select id="e' + i + '">' + c.o.map(function (o) { return '<option' + (o === c.v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>' : '<input id="e' + i + '" autocomplete="off" inputmode="' + (c.t === 'num' ? 'decimal' : 'text') + '" maxlength="60" value="' + esc(c.t === 'txt' ? c.v || '' : paraCampo(c.v)) + '">') + '</label>';
    }).join('') + (bt || '<button class="guardar" data-a="edok" data-v="">Guardar</button>') + '<button class="sec" data-a="fecha">Cancelar</button>');
  }
  A.edok = function (v) {
    var x = [], mau = false;
    S.ed.c.forEach(function (c, i) { var t = $('e' + i).value, n = c.t === 'num' || c.t === 'neg' ? numPt(t) : t.trim(); if (n !== n || (c.t === 'num' && n < 0)) mau = true; x.push(n); });
    if (mau) return aviso('Há um valor que não consigo ler. Escreve, por exemplo, 1234,56.', true);
    S.ed.fn(x, v);
  };
  function grava(campos, msg, depois) { servidor('gravar', { campos: campos }, function (d) { recebe(d); fecha(); if (depois) depois(); desenha(); aviso(msg || 'Guardado'); }); }
  function acha(l, n) { return l.filter(function (x) { return x.linha === Number(n); })[0]; }
  A.edpat = function (n) { var x = acha(S.d.pat, n); edita(x.nome, x.grupo === 'Dívida' ? 'Quanto falta pagar no fim de ' + mm(S.mes) + '.' : 'Saldo no fim de ' + mm(S.mes) + '. Os meses seguintes mantêm-no até escreveres outro.', [{ r: 'Valor (€)', v: x.saldos[S.mes], t: 'num' }], function (v) { grava([{ f: 'pat', linha: x.linha, nome: x.nome, mes: S.mes, valor: v[0] }]); }); };
  function edInv(x, f) { edita(x.nome, 'Valor no fim de ' + mm(S.mes) + '.', [{ r: 'Valor atual (€)', v: x.saldos[S.mes], t: 'num' }, { r: 'Total investido do vosso bolso (€)', v: x.investido, t: 'num' }], function (v) {
    var c = []; if (v[0] !== x.meses[S.mes - 1]) c.push({ f: f, linha: x.linha, nome: x.nome, mes: S.mes, valor: v[0] }); if (v[1] !== x.investido) c.push({ f: f + 'T', linha: x.linha, nome: x.nome, mes: S.mes, valor: v[1] });
    if (c.length) grava(c); else fecha();
  }); }
  A.edinv = function (n) { edInv(acha(S.d.inv, n), 'inv'); };
  A.edfil = function (n) { edInv(acha([].concat.apply([], S.d.fil), n), 'fil'); };
  A.edpoup = function (k) {
    k = Number(k); var p = S.d.poup[S.mes - 1];
    edita(S.d.destinos[k], 'O valor fixo muda de ' + mm(S.mes) + ' em diante. O reforço é só deste mês; negativo se levantaram dinheiro.', [{ r: 'Valor fixo (€)', v: p.fixo[k], t: 'num' }, { r: 'Reforço (€)', v: p.ref[k], t: 'neg' }], function (v) {
      var c = []; if ((v[0] || 0) !== p.fixo[k]) c.push({ f: 'fixo', k: k, mes: S.mes, valor: v[0] || 0 }); if ((v[1] || 0) !== p.ref[k]) c.push({ f: 'ref', k: k, mes: S.mes, valor: v[1] });
      if (c.length) grava(c); else fecha();
    });
  };
  A.edpobs = function () { edita('Observações de ' + mm(S.mes), '', [{ r: 'Texto', v: S.d.poup[S.mes - 1].obs, t: 'txt' }], function (v) { grava([{ f: 'poupObs', mes: S.mes, valor: v[0] }]); }); };
  A.edbase = function (i) { i = Number(i); edita('Ordenado de ' + S.d.nomes[i], 'Muda de ' + mm(S.mes) + ' em diante. Se for só um mês, usa Extras.', [{ r: 'Líquido por mês (€)', v: S.d.rend[S.mes - 1].p[i].base, t: 'num' }], function (v) { if (v[0] === null) return aviso('Escreve o valor.', true); grava([{ f: 'base', p: i, mes: S.mes, valor: v[0] }]); }); };
  A.edsub = function (i) { i = Number(i); edita('Subsídio de ' + S.d.nomes[i], 'Valor líquido.', [{ r: 'Valor (€)', v: S.d.rend[S.mes - 1].p[i].sub, t: 'num' }], function (v) { grava([{ f: 'sub', p: i, mes: S.mes, valor: v[0] }]); }); };
  A.edextra = function (i) { i = Number(i); var p = S.d.rend[S.mes - 1].p[i]; edita('Extras de ' + S.d.nomes[i], 'Só em ' + mm(S.mes) + '. Negativo se foi um desconto.', [{ r: 'Valor (€)', v: p.extra, t: 'neg' }, { r: 'Observações', v: p.obs, t: 'txt' }], function (v) { grava([{ f: 'extra', p: i, mes: S.mes, valor: v[0] }, { f: 'extraObs', p: i, mes: S.mes, valor: v[1] }]); }); };
  A.edoutras = function () { var r = S.d.rend[S.mes - 1]; edita('Outras entradas', 'Vendas, reembolso do IRS, prendas.', [{ r: 'Valor (€)', v: r.outras, t: 'neg' }, { r: 'Observações', v: r.obs, t: 'txt' }], function (v) { grava([{ f: 'outras', mes: S.mes, valor: v[0] }, { f: 'outrasObs', mes: S.mes, valor: v[1] }]); }); };
  A.edfix = function (n) {
    var x = acha(S.d.fixas, n), paga = x.meses[S.mes - 1] > 0;
    edita(x.nome, x.per + '. Escreve 0 para deixar de pagar.', [{ r: 'Valor (€)', v: x.meses[S.mes - 1] || x.valor, t: 'num' }], function (v, modo) {
      if (v[0] === null) return aviso('Escreve o valor.', true);
      var c = [], b = { linha: x.linha, nome: x.nome, valor: v[0] }, m;
      if (modo === 'mes') c.push({ f: 'fixaMes', mes: S.mes, linha: b.linha, nome: b.nome, valor: b.valor });
      else if (x.meses.every(function (y, i) { return !y || (i >= S.mes - 1 && y === x.valor); })) c.push({ f: 'fixaAno', mes: S.mes, linha: b.linha, nome: b.nome, valor: b.valor });
      else for (m = S.mes; m <= 12; m++) if (x.meses[m - 1] > 0) c.push({ f: 'fixaMes', mes: m, linha: b.linha, nome: b.nome, valor: b.valor });
      if (!c.length) return aviso('Não há mais pagamentos este ano.', true);
      grava(c);
    }, '<button class="guardar" data-a="edok" data-v="frente">Mudar ' + (paga ? 'deste mês em diante' : 'os próximos pagamentos') + '</button><button class="guardar" style="margin-top:8px;background:var(--soft)" data-a="edok" data-v="mes">Só em ' + mm(S.mes) + '</button>');
  };
  A.edmeta = function (n) {
    var x = acha(S.d.metas, n); if (x.linha === 30) return aviso('Esta meta é calculada com as despesas e os meses de emergência da folha Definições.');
    var livre = x.linha > 31, c = [{ r: 'Alvo (€)', v: x.alvo, t: 'num' }]; if (livre) c.push({ r: 'Já tem (€)', v: x.tem, t: 'num' });
    edita(x.nome, '', c, function (v) { var g = [{ f: 'metaAlvo', linha: x.linha, nome: x.nome, mes: S.mes, valor: v[0] }]; if (livre) g.push({ f: 'metaTem', linha: x.linha, nome: x.nome, mes: S.mes, valor: v[1] }); grava(g); });
  };
  A.edlim = function (n) { var x = acha(S.d.categorias, n); edita(x.nome, 'Limite por mês, igual em todos os meses. Vazio fica sem limite.', [{ r: 'Limite (€)', v: x.limite, t: 'num' }], function (v) { grava([{ f: 'limite', linha: x.linha, nome: x.nome, mes: S.mes, valor: v[0] }]); }); };
  A.edperc = function () {
    var P = S.d.plano.perc;
    edita('Percentagens do plano', 'Têm de somar 100.', P.map(function (x) { return { r: esc(x.nome) + ' (%)', v: Math.round(x.p * 1e4) / 100, t: 'num' }; }), function (v) {
      var t = Math.round(soma(v) * 100) / 100; if (t !== 100) return aviso('Somam ' + String(t).replace('.', ',') + '. Têm de somar 100.', true);
      grava(P.map(function (x, i) { return { f: 'perc', linha: 11 + i, nome: x.nome, mes: S.mes, valor: Math.round((v[i] || 0) * 100) / 1e4 }; }));
    });
  };
  A.nova1 = function (q) {
    if (q === 'meta') return edita('Nova meta', '', [{ r: 'Nome', t: 'txt' }, { r: 'Alvo (€)', t: 'num' }, { r: 'Já tem (€)', t: 'num' }], function (v) {
      if (!v[0] || v[1] === null) return aviso('Faltam o nome ou o alvo.', true);
      servidor('novaLinha', { onde: 'meta', mes: S.mes, nome: v[0], valor: v[1], tem: v[2] }, function (d) { recebe(d); fecha(); desenha(); aviso('Criado'); });
    });
    var o = q.split('-')[0], b = Number(q.split('-')[1] || 0), conta = o === 'fil' && b % 2 === 0, m = S.mes;
    var ops = o === 'pat' ? ['Dia a dia', 'Poupança', 'Emergência', 'Outros bens', 'Dívida'] : o === 'fixa' ? ['Mensal', 'Trimestral', 'Semestral', 'Anual'] : conta ? ['Conta à ordem', 'Conta poupança', 'Depósito a prazo', 'Certificados do Estado', 'Outra'] : S.d.tipos;
    var c = [{ r: 'Nome', t: 'txt' }, { r: o === 'pat' ? 'Grupo' : o === 'fixa' ? 'De quanto em quanto tempo' : 'Tipo', t: 'sel', o: ops, v: ops[0] }, { r: o === 'fixa' ? 'Valor de cada pagamento (€)' : 'Valor no fim de ' + mm(m) + ' (€)', t: 'num' }];
    if (o === 'inv' || o === 'fil') c.push({ r: 'Onde está', t: 'txt' });
    if (o === 'inv') c.push({ r: 'Titular', t: 'txt', v: S.quem });
    edita(o === 'fixa' ? 'Nova despesa fixa' : o === 'pat' ? 'Nova conta, bem ou dívida' : conta ? 'Nova conta' : 'Novo investimento', o === 'fixa' ? 'Começa a contar em ' + mm(m) + '.' : o === 'pat' || conta ? '' : 'Regista também a entrega em Poupanças. Sem isso, o valor aparece como ganho.', c, function (v) {
      if (!v[0] || v[2] === null) return aviso('Faltam o nome ou o valor.', true);
      servidor('novaLinha', { onde: o, bloco: b, mes: m, nome: v[0], tipo: v[1], valor: v[2], local: v[3] || '', titular: v[4] || '' }, function (d) { recebe(d); fecha(); desenha(); aviso('Criado'); });
    });
  };
  A.fechames = function (m) { S.mes = Number(m); S.dia = diaBase(); S.fecho = {}; ir('fecho'); };
  A.iguais = function (v) {
    var p = v.split('-').map(Number), n = 0;
    camposFecho().forEach(function (b) { b[1].forEach(function (c) { var i = n++; if (i >= p[0] && i < p[1]) { var e = $('ecra').querySelector('[data-fecho="' + i + '"]'); if (!e.value.trim()) S.fecho[i] = String(c.dica).replace('.', ','); } }); });
    desenha();
  };
  A.gravafecho = function () {
    var n = 0, c = [], mau = '';
    camposFecho().forEach(function (b) { b[1].forEach(function (x) {
      var i = n++; if (S.fecho[i] === undefined) return;
      var v = numPt(S.fecho[i]);
      if (v !== v || (v < 0 && !x.neg)) { mau = mau || x.rot; return; }
      if (v === x.tem) return;
      c.push({ f: x.f, linha: x.linha, nome: x.nome, p: x.p, k: x.k, mes: S.mes, valor: v });
    }); });
    if (mau) return aviso('Não consigo ler o valor de ' + mau + '.', true);
    if (!c.length) return aviso('Ainda não mudaste nenhum valor.', true);
    grava(c, M[S.mes - 1] + ' guardado', function () { S.fecho = {}; S.tela = 'pat'; $('ecra').scrollTop = 0; });
  };
  document.addEventListener('input', function (e) { var i = e.target.dataset && e.target.dataset.fecho; if (i !== undefined) S.fecho[i] = e.target.value; });

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.instala = e; if (S.tela === 'mais') desenha(); });
  window.addEventListener('appinstalled', function () { S.instala = null; if (S.tela === 'mais') desenha(); });
  // Ao voltar à app, lê os registos feitos noutro telemóvel.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !S.d || !S.quem || S.ocupado || S.tela === 'nova' || S.tela === 'fecho' || !$('folha').hidden || Date.now() - S.lido < 60000) return;
    servidor('dados', {}, function (d) { recebe(d); if (S.tela !== 'nova' && $('folha').hidden) desenha(); }, null, true);
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});

  function entra() {
    var h = /^#l=([\w-]+)$/.exec(location.hash), l = null;
    if (h) {
      history.replaceState(null, '', location.pathname);
      try { l = JSON.parse(atob(h[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) {}
      if (!l || !endereco(l.u) || typeof l.k !== 'string') { l = null; aviso('Código de ligação inválido.', true); }
    }
    try { S.lig = JSON.parse(guarda('contas-lig') || 'null'); } catch (e) {}
    if (l && !S.lig) return tentaLigar(l);
    if (!S.lig) return ligar();
    arranca();
    if (l && (l.u !== S.lig.u || l.k !== S.lig.k)) { S.nova = l; folha('<h3>Mudar a ligação?</h3><p>Este telemóvel já está ligado a umas contas. Só aceita se foste tu que abriste o código.</p><button class="guardar" data-a="aceita">Mudar</button><button class="sec" data-a="fecha">Cancelar</button>'); }
  }
  window.addEventListener('hashchange', entra);
  entra();
})();
