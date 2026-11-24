/* ТОЛК · Академия — прототип v2
   Один файл, без зависимостей: маршрутизация, состояние в localStorage,
   поиск по документам, офлайн-ассистент, тренажёр, аттестация, отчёты. */
(function () {
  'use strict';

  var DATA = window.TOLK_DATA;
  var EX = window.TOLK_EXTRA;
  var PASS = (DATA.meta && DATA.meta.passScore) || 80;

  /* ─────────────────────────────  справочники  ───────────────────────────── */
  var DOC = {}, PROG = {}, QMAP = {}, CASES = [], TOPICS = DATA.topics || [];
  DATA.docs.forEach(function (d) { DOC[d.id] = d; });
  DATA.programs.forEach(function (p) {
    PROG[p.id] = p;
    p.test.questions.forEach(function (q) { QMAP[q.id] = { q: q, programId: p.id }; });
    (p.cases || []).forEach(function (c) { CASES.push({ c: c, programId: p.id }); });
  });

  var ROLES = {
    manager: { name: 'Менеджер', short: 'Менеджер', who: 'Менеджер · Екатеринбург' },
    mentor: { name: 'Наставник', short: 'Наставник', who: 'Наставник · Екатеринбург' },
    methodist: { name: 'Методист', short: 'Методист', who: 'Методист · ТОЛК' },
    head: { name: 'Руководитель', short: 'Руководитель', who: 'РОП · Екатеринбург' }
  };

  var NAV = {
    manager: [
      ['day', 'Мой день'], ['learn', 'Обучение'], ['kb', 'База знаний'],
      ['trainer', 'Тренажёр'], ['cert', 'Аттестация'], ['numbers', 'Единые цифры'], ['me', 'Прогресс']
    ],
    mentor: [
      ['mentor', 'Мои новички'], ['kb', 'База знаний'], ['numbers', 'Единые цифры'], ['me', 'Прогресс']
    ],
    methodist: [
      ['methodist', 'Документы и вопросы'], ['kb', 'База знаний'], ['learn', 'Программы'],
      ['numbers', 'Единые цифры'], ['me', 'Прогресс']
    ],
    head: [
      ['team', 'Команда'], ['numbers', 'Единые цифры'], ['promises', 'Журнал обещаний'],
      ['processes', 'Аудит процессов'], ['kb', 'База знаний'], ['me', 'Прогресс']
    ]
  };

  var TITLES = {
    day: 'Мой день', learn: 'Обучение', kb: 'База знаний', ask: 'Спросить базу',
    trainer: 'Тренажёр диалога', cert: 'Аттестация', numbers: 'Единые цифры',
    team: 'Команда', promises: 'Журнал обещаний', processes: 'Аудит процессов',
    methodist: 'Методисту', mentor: 'Наставнику', me: 'Мой прогресс'
  };

  var ICONS = {
    day: 'M3 11.5 12 4l9 7.5M5.5 10v9.5h5V14h3v5.5h5V10',
    learn: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Zm0 0A2.5 2.5 0 0 0 6.5 8H20',
    kb: 'M5 4h11l3 3v13H5V4Zm3 5h8M8 12h8M8 15h5',
    trainer: 'M4 5h16v10H9l-5 4V5Zm5 4h6M9 11h4',
    cert: 'M12 3 4.5 6v6c0 4 3 7 7.5 9 4.5-2 7.5-5 7.5-9V6L12 3Zm-3.5 8 2.5 2.5 5-5',
    numbers: 'M4 20V10M9.3 20V4M14.7 20v-7M20 20V7',
    team: 'M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8.5 1a3 3 0 1 0 0-6M2.5 20c0-3.3 2.5-6 5.5-6s5.5 2.7 5.5 6M15 14.2c3 .3 5.5 2.8 5.5 5.8',
    promises: 'M12 3 4 6v6c0 5 3.4 7.6 8 9 4.6-1.4 8-4 8-9V6l-8-3Zm-2.6 8.5L11.5 14l3.6-4',
    processes: 'M4 6h6v4H4V6Zm10 8h6v4h-6v-4ZM7 10v3.5A2.5 2.5 0 0 0 9.5 16H14',
    methodist: 'M4 4h9l7 7v9H4V4Zm9 0v7h7M8 15h8M8 18h5',
    mentor: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8c0-4 3.6-7 8-7s8 3 8 7',
    me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8c0-4 3.6-7 8-7s8 3 8 7',
    search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.8-1.7L20 20',
    arrow: 'M5 12h13M13 6l6 6-6 6',
    check: 'M4 12.5 9 17.5 20 6.5',
    doc: 'M6 3h8l4 4v14H6V3Zm8 0v4h4M9 12h6M9 16h6',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5l3 2',
    warn: 'M12 3 2 20h20L12 3Zm0 6v5m0 3v.5',
    spark: 'M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3',
    print: 'M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7v-7Z',
    download: 'M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16'
  };
  function ico(name, cls) {
    var d = ICONS[name] || ICONS.day;
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  /* ─────────────────────────────  утилиты  ───────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function pctOf(a, b) { return b ? Math.round((a / b) * 100) : 0; }
  function today() { return new Date().toLocaleDateString('ru-RU'); }
  function tsLabel(ts) {
    var d = new Date(ts);
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' }) + ', ' +
      d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }

  // нормализация + грубый стеммер для поиска и проверки ответов
  var RU_END = /(иями|ями|ами|ов|ев|ый|ая|ое|ые|ий|ого|ому|ыми|иям|ией|ей|ам|ям|ах|ях|ия|ии|ых|их|ую|юю|ом|ем|ой|ая|ое|ые|ть|ти|ет|ут|ют|ит|ат|ят|ла|ло|ли|ся|сь|а|я|ы|и|о|е|у|ю|ь)$/;
  var SYN = {
    'маткапитал': ['материнск', 'капитал'], 'маткапитала': ['материнск', 'капитал'],
    'пв': ['первоначальн', 'взнос'], 'дду': ['договор', 'долев'], 'жк': ['жилой', 'комплекс'],
    'бронь': ['бронирован'], 'брони': ['бронирован'], 'кладовка': ['кладов'], 'кладовую': ['кладов'],
    'ипотека': ['ипотечн'], 'ипотеку': ['ипотечн'], 'отделка': ['отделк'], 'отделку': ['отделк'],
    'сдача': ['сдач'], 'сдачу': ['сдач'], 'паркинг': ['паркинг'], 'машиноместо': ['машиномест']
  };
  var STOP = {};
  ('и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне было вот от меня еще нет о из ему теперь когда даже ну вдруг ли если уже или ни быть был него до вас нибудь опять уж вам ведь там потом себя ничего ей может они тут где есть надо ней для мы тебя их чем была сам чтоб без будто чего раз тоже себе под будет ж тогда кто этот того потому этого какой совсем ним здесь этом один почти мой тем чтобы нее сейчас были куда зачем всех никогда можно при наконец два об другой хоть после над больше тот через эти нас про всего них какая много разве три эту моя впрочем хорошо свою этой перед иногда лучше чуть том нельзя такой им более всегда конечно всю между').split(' ').forEach(function (w) { STOP[w] = 1; });
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е')
      .replace(/[^a-zа-я0-9\s]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function stem(w) {
    if (w.length <= 3) return w;
    var s = w.replace(RU_END, '');
    return s.length >= 3 ? s : w;
  }
  function tokens(s) {
    var out = [];
    norm(s).split(' ').forEach(function (w) {
      if (w.length <= 2 || STOP[w]) return;
      var st = stem(w);
      if (SYN[st]) { SYN[st].forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); }
      else if (out.indexOf(st) < 0) out.push(st);
    });
    return out;
  }
  function hasAll(hay, needles) {
    var h = norm(hay);
    return needles.every(function (n) { return h.indexOf(norm(n)) >= 0; });
  }
  function hasAny(hay, needles) {
    var h = norm(hay);
    return needles.some(function (n) { var x = norm(n); return x && h.indexOf(x) >= 0; });
  }

  /* ─────────────────────────────  состояние  ───────────────────────────── */
  var KEY = 'tolk-academy-v2';
  function seedState() {
    return {
      role: 'manager',
      tasks: {},
      lessons: {}, cards: {}, tests: {}, cases: {},
      cert: { passed: false, score: null, date: null },
      promises: [
        { ts: Date.now() - 864e5, who: 'Мария Ветрова', text: '«Сделаем ремонт в подарок, как на сайте»', level: 'block', why: 'Акция истекла 31.10.2026' },
        { ts: Date.now() - 5 * 36e5, who: 'Игорь Лапин', text: '«Рассрочка без первого взноса»', level: 'block', why: 'По регламенту первый взнос 30%' }
      ],
      drafts: [
        { id: 'seed1', fact: 'Рассрочка беспроцентная, первый взнос — 30%.', quote: 'Беспроцентная рассрочка с первым взносом 30%.', doc: 'faq', status: 'draft', q: 'Можно ли оформить рассрочку без первого взноса?' },
        { id: 'seed2', fact: 'Акция «Ремонт в подарок» действовала до 31 октября 2026 и истекла.', quote: 'Ремонт в подарок при покупке квартиры — акция действовала до 31 октября.', doc: 'faq', status: 'draft', q: 'Действует ли акция «Ремонт в подарок»?' },
        { id: 'seed3', fact: 'В ЖК «Академический» 149 кладовых на уровне -1 во 2-й очереди.', quote: 'В ЖК «Академический» 149 кладовых. Расположены на уровне -1, 2-я очередь.', doc: 'akad-parking', status: 'draft', q: 'Сколько кладовых в Академическом и где они?' }
      ],
      uploads: [],
      feedSeen: {}, mismatchDone: {}, processState: {}, mentor: {},
      history: [], roleTour: {}
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return seedState();
      var s = JSON.parse(raw), d = seedState();
      Object.keys(d).forEach(function (k) { if (s[k] === undefined) s[k] = d[k]; });
      return s;
    } catch (e) { return seedState(); }
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function log(kind, title, detail) {
    S.history.unshift({ ts: Date.now(), kind: kind, title: title, detail: detail || '' });
    S.history = S.history.slice(0, 80);
    save();
  }

  /* ─────────────────────────────  расчёты  ───────────────────────────── */
  function progStats(pid) {
    var p = PROG[pid];
    var ld = p.lessons.filter(function (l) { return S.lessons[pid + '/' + l.id]; }).length;
    var cd = p.cards.filter(function (c, i) { return S.cards[pid + '/' + i]; }).length;
    var t = S.tests[pid];
    var prog = Math.round(pctOf(ld, p.lessons.length) * 0.5 + pctOf(cd, p.cards.length) * 0.3 + (t && t.done ? 20 : 0));
    return { lessonsDone: ld, lessonsTotal: p.lessons.length, cardsDone: cd, cardsTotal: p.cards.length, test: t, progress: prog };
  }
  function overallProgress() {
    var sum = DATA.programs.reduce(function (acc, p) { return acc + progStats(p.id).progress; }, 0);
    return Math.round(sum / DATA.programs.length);
  }
  function mastery() {
    var res = {};
    TOPICS.forEach(function (t) { res[t] = { ok: 0, total: 0 }; });
    DATA.programs.forEach(function (p) {
      var t = S.tests[p.id]; if (!t || !t.answers) return;
      p.test.questions.forEach(function (q) {
        if (t.answers[q.id] === undefined) return;
        if (!res[q.topic]) res[q.topic] = { ok: 0, total: 0 };
        res[q.topic].total++;
        if (t.answers[q.id] === q.correct) res[q.topic].ok++;
      });
    });
    var out = {};
    TOPICS.forEach(function (topic) {
      var r = res[topic] || { ok: 0, total: 0 };
      out[topic] = r.total ? Math.round((r.ok / r.total) * 100) : null;
    });
    return out;
  }
  function weakTopics() {
    var m = mastery(), arr = [];
    TOPICS.forEach(function (t) { if (m[t] !== null && m[t] < 80) arr.push({ topic: t, value: m[t] }); });
    arr.sort(function (a, b) { return a.value - b.value; });
    return arr;
  }
  function wrongQuestions() {
    var out = [];
    DATA.programs.forEach(function (p) {
      var t = S.tests[p.id]; if (!t || !t.answers) return;
      p.test.questions.forEach(function (q) {
        if (t.answers[q.id] !== undefined && t.answers[q.id] !== q.correct) out.push({ q: q, programId: p.id });
      });
    });
    return out;
  }
  function admission() {
    return S.cert.passed ? { ok: true, label: 'Допущен', cls: 'green' } : { ok: false, label: 'Не допущен', cls: 'amber' };
  }

  /* ─────────────────────────────  поиск и ответы  ───────────────────────────── */
  var SENT = null;
  function sentences() {
    if (SENT) return SENT;
    SENT = [];
    DATA.docs.forEach(function (d) {
      d.sections.forEach(function (sec) {
        var parts = sec.body.split(/(?<=[.!?])\s+/);
        parts.forEach(function (txt) {
          txt = txt.replace(/^[-–•]\s*/, '').trim();
          if (txt.length < 25) return;
          SENT.push({ doc: d.id, section: sec.h, text: txt, toks: tokens(txt), titleToks: tokens(d.title) });
        });
      });
    });
    return SENT;
  }
  function askAnswer(query) {
    var qn = norm(query), qt = tokens(query);
    if (!qt.length) return null;
    var curatedMatch = (EX.faqAnswers || []).filter(function (a) {
      return a.keys.every(function (k) { return qn.indexOf(norm(k)) >= 0; });
    })[0];
    if (curatedMatch) {
      return { found: true, query: query, curated: curatedMatch };
    }
    // 1) прямые попадания в реестр акций
    var promoHit = EX.promos.filter(function (p) {
      return (qn.indexOf(norm(p.title)) >= 0) || (norm(p.title).indexOf(qn) >= 0 && qn.length > 6) ||
        hasAny(query, p.title.split(' ').filter(function (w) { return w.length > 3; }));
    })[0];
    var scored = sentences().map(function (s) {
      var score = 0;
      qt.forEach(function (tok) { if (s.toks.indexOf(tok) >= 0) score += 1; });
      if (score === 0) return null;
      // бонус за совпадение в заголовке документа и секции
      qt.forEach(function (tok) { if (s.titleToks.indexOf(tok) >= 0) score += 0.6; });
      if (norm(s.text).indexOf(qn) >= 0) score += 1.5;
      if (score > 2.5) score += 0.3;
      return { s: s, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; });
    var best = scored[0];
    if (!best || best.score < 1.1) {
      return { found: false, query: query, promo: promoHit || null };
    }
    var seenDoc = {};
    var picks = [];
    scored.forEach(function (r) {
      if (picks.length >= 4) return;
      if (seenDoc[r.s.doc] && picks.length >= 2) return;
      if (r.score < best.score * 0.35 && picks.length >= 2) return;
      seenDoc[r.s.doc] = 1;
      picks.push(r);
    });
    // контекст: соседние предложения того же раздела
    var all = sentences();
    picks.forEach(function (p) {
      var idx = all.indexOf(p.s);
      var ctx = [];
      for (var i = 1; i <= 2 && idx + i < all.length; i++) {
        var cand = all[idx + i];
        if (cand.doc !== p.s.doc || cand.section !== p.s.section) break;
        if (cand.text.length > 40) ctx.push(cand.text);
      }
      p.ctx = ctx;
    });
    return { found: true, query: query, promo: promoHit || null, picks: picks };
  }
  function checkPromise(text) {
    var found = [], lv = 'ok';
    EX.riskRules.forEach(function (r) {
      if (r.words.some(function (w) { return norm(text).indexOf(norm(w)) >= 0; })) {
        found.push(r);
        if (r.severity === 'block') lv = 'block';
        else if (r.severity === 'warn' && lv !== 'block') lv = 'warn';
      }
    });
    return { level: lv, rules: found };
  }
  function riskHtml(text) {
    var r = checkPromise(text);
    if (!text || !norm(text)) return '<div class="risk-live ok"><b>Детектор обещаний</b><br>Начните вводить реплику — проверю акции, скидки и гарантии.</div>';
    if (r.level === 'ok') return '<div class="risk-live ok"><b>Детектор обещаний: риск не найден</b><br>Формулировка не содержит запрещённых обещаний.</div>';
    var items = r.rules.slice(0, 2).map(function (x) {
      return '<div style="margin-top:6px"><b>' + esc(x.title) + '</b><br>Почему: ' + esc(x.why) + '<br>Как сказать: <i>' + esc(x.fix) + '</i></div>';
    }).join('');
    return '<div class="risk-live ' + r.level + '"><b>Детектор обещаний: ' + (r.level === 'block' ? 'стоп — так нельзя' : 'осторожно') + '</b>' + items + '</div>';
  }

  /* ─────────────────────────────  оценка ответа в тренажёре  ───────────────────────────── */
  function evalAnswer(text, step) {
    var covered = (step.keyPoints || []).map(function (kp) {
      return { text: kp.text, ok: kp.keywords.some(function (k) { return norm(text).indexOf(norm(k)) >= 0; }) };
    });
    var okCount = covered.filter(function (c) { return c.ok; }).length;
    var risk = checkPromise(text);
    var score = Math.round(pctOf(okCount, covered.length) * 100);
    if (risk.level === 'block') score = Math.max(0, score - 40);
    else if (risk.level === 'warn') score = Math.max(0, score - 15);
    return { covered: covered, okCount: okCount, risk: risk, score: score };
  }

  /* ─────────────────────────────  UI-хелперы  ───────────────────────────── */
  function toast(msg, kind) {
    var root = $('#toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 3200);
  }
  function openModal(title, body, foot) {
    $('#modal-root').innerHTML =
      '<div class="modal-back"><div class="modal">' +
      '<div class="modal-head"><h3 style="font-size:18px">' + esc(title) + '</h3><button class="icon-btn" style="margin-left:auto" data-act="modal-close">✕</button></div>' +
      '<div class="modal-body">' + body + '</div>' +
      (foot ? '<div class="modal-foot">' + foot + '</div>' : '') +
      '</div></div>';
    document.body.style.overflow = 'hidden';
    var back = $('#modal-root').querySelector('.modal-back');
    back.addEventListener('click', function (e) { if (e.target === back) closeModal(); });
  }
  function closeModal() { $('#modal-root').innerHTML = ''; document.body.style.overflow = ''; }
  function progressBar(v, kind) {
    return '<div class="progress ' + (kind || '') + '"><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></div>';
  }
  function ring(v, label, ok) {
    return '<div class="ring ' + (ok ? 'ok' : '') + '" style="--p:' + Math.max(0, Math.min(100, v)) + '">' +
      '<b>' + Math.round(v) + '%</b></div>';
  }
  function docMeta(d) {
    var trustCls = /требует/i.test(d.trust || '') ? 'amber' : 'green';
    return '<span class="pill ' + trustCls + '">' + esc(d.trust || 'документ') + '</span>' +
      '<span class="pill">' + esc(d.version || '') + '</span>' +
      '<span class="pill">обновлён ' + esc(d.updated || '') + '</span>';
  }
  function sourceLine(docId, quote) {
    var d = DOC[docId];
    if (!d) return '';
    return '<div class="cite"><b>Источник:</b> <a href="#/kb/' + docId + '">' + esc(d.title) + '</a>' +
      (quote ? '<q>' + esc(quote) + '</q>' : '') + '</div>';
  }
  function tagList(arr, cls) {
    return '<div class="chips">' + arr.map(function (t) { return '<span class="pill ' + (cls || '') + '">' + esc(t) + '</span>'; }).join('') + '</div>';
  }

  /* ─────────────────────────────  маршрутизация  ───────────────────────────── */
  function route() {
    var raw = (location.hash || '#/day').replace(/^#\/?/, '');
    var query = {};
    var qi = raw.indexOf('?');
    if (qi >= 0) {
      raw.slice(qi + 1).split('&').forEach(function (pair) {
        var kv = pair.split('=');
        if (kv[0]) query[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || '').replace(/\+/g, ' '));
      });
      raw = raw.slice(0, qi);
    }
    var parts = raw.split('/').filter(function (x) { return x !== ''; });
    return { path: parts[0] || 'day', parts: parts.slice(1), query: query };
  }
  function go(hash) { location.hash = hash.startsWith('#') ? hash : '#/' + hash; }
  function rerender() { render(); }

  var ROLE_PAGE = {
    day: 'manager', learn: 'manager', trainer: 'manager', cert: 'manager', ask: 'manager',
    team: 'head', promises: 'head', processes: 'head',
    methodist: 'methodist', mentor: 'mentor', kb: null, numbers: null, me: null
  };
  function render() {
    var r = route();
    if (ROLE_PAGE[r.path] && S.role !== ROLE_PAGE[r.path]) { S.role = ROLE_PAGE[r.path]; save(); }
    var role = S.role || 'manager';
    renderSidebar(role, r);
    renderTopbar(role, r);
    var view = $('#view');
    var html;
    try {
      html = pageFor(r);
    } catch (e) {
      html = '<div class="card"><h2>Ошибка страницы</h2><p class="muted">' + esc(e.message) + '</p></div>';
      console.error(e);
    }
    view.innerHTML = html;
    bindPage(r);
    window.scrollTo(0, 0);
  }

  function renderSidebar(role, r) {
    var items = NAV[role].map(function (it) {
      var active = (r.path === it[0]) ||
        (it[0] === 'learn' && (r.path === 'learn')) ||
        (it[0] === 'kb' && r.path === 'kb') ||
        (it[0] === 'cert' && r.path === 'cert') ||
        (it[0] === 'trainer' && r.path === 'trainer');
      return '<a href="#/' + it[0] + '" class="' + (active ? 'active' : '') + '">' + ico(it[0]) + '<span>' + it[1] + '</span></a>';
    }).join('');
    var roleBtns = Object.keys(ROLES).map(function (k) {
      return '<button data-act="set-role" data-role="' + k + '" class="' + (k === role ? 'active' : '') + '">' + ROLES[k].short + '</button>';
    }).join('');
    var adm = admission();
    $('#sidebar').innerHTML =
      '<div class="brand"><div class="brand-mark">Т</div><div><div class="brand-name">ТОЛК · Академия</div><div class="brand-sub">обучение продажам</div></div></div>' +
      '<div class="role-switch">' + roleBtns + '</div>' +
      '<nav class="nav">' + items + '<div class="nav-group">Служебное</div>' +
      '<a href="#/ask">' + ico('search') + '<span>Спросить базу</span></a>' +
      '</nav>' +
      '<div class="side-foot"><div class="side-user"><div class="avatar">ПД</div><div><b>Павел (демо)</b><span>' + ROLES[role].who + '</span></div></div>' +
      '<div class="side-note">Прототип для ТОЛК · данные из открытых источников</div>' +
      '<div style="margin-top:8px"><span class="pill ' + adm.cls + '" style="padding:2px 8px">' + adm.label + '</span></div></div>';
  }

  function renderTopbar(role, r) {
    var t = TITLES[r.path] || 'ТОЛК · Академия';
    if (r.path === 'learn' && r.parts[0]) t = 'Обучение · программа';
    if (r.path === 'kb' && r.parts[0]) t = 'База знаний · документ';
    if (r.path === 'trainer' && r.parts[0]) t = 'Тренажёр · диалог';
    $('#topbar').innerHTML =
      '<div class="crumbs">' + ROLES[role].short + ' <span>›</span> <b>' + esc(t) + '</b></div>' +
      '<div class="top-search" data-act="open-search">' + ico('search') + '<span>Поиск по базе и курсам</span><kbd>⌘K</kbd></div>' +
      '<span class="demo-flag">Демо · без внешних сервисов</span>' +
      '<div class="avatar" style="width:34px;height:34px;font-size:12px">ПД</div>';
  }

  function pageFor(r) {
    var p = r.path, parts = r.parts;
    switch (p) {
      case 'day': return pageDay();
      case 'learn': return parts[0] ? pageProgram(parts[0]) : pageLearn();
      case 'kb': return parts[0] ? pageDoc(parts[0]) : pageKb();
      case 'ask':
        if (r.query && r.query.q && ASK.q !== r.query.q) { ASK.q = r.query.q; ASK.res = askAnswer(ASK.q); }
        return pageAsk();
      case 'trainer': return parts[0] ? pageTrainerSession(parts[0]) : pageTrainer();
      case 'cert': return parts[0] === 'exam' ? pageExam() : (parts[0] === 'result' ? pageCertResult() : pageCert());
      case 'numbers': return pageNumbers();
      case 'team': return pageTeam();
      case 'promises': return pagePromises();
      case 'processes': return pageProcesses();
      case 'methodist': return pageMethodist();
      case 'mentor': return pageMentor();
      case 'me': return pageMe();
      default: return '<div class="card"><h2>Страница не найдена</h2><p class="muted">Вернитесь на <a href="#/day">главную</a>.</p></div>';
    }
  }

  /* ═════════════════════════════  МОЙ ДЕНЬ  ═════════════════════════════ */
  function taskList() {
    var tasks = [];
    var akad = progStats('akad-base');
    if (!akad.test || !akad.test.done) tasks.push({ t: 'Пройти тест «Академический»', d: '12 вопросов · разбор после каждого ответа', go: '#/learn/akad-base', tag: 'Обучение' });
    var weak = weakTopics()[0];
    tasks.push(weak ? { t: 'Повторить тему «' + weak.topic + '»', d: 'Уровень ' + weak.value + '% · карточки и документ', go: '#/learn/akad-base', tag: 'Слабая тема' } : { t: 'Повторить 5 карточек', d: 'Закрепление фактов по Академическому', go: '#/learn/akad-base', tag: 'Закрепление' });
    tasks.push({ t: 'Отработать диалог «Семья с ребёнком»', d: 'Тренажёр · 3 реплики клиента · 4 минуты', go: '#/trainer/c1', tag: 'Практика' });
    tasks.push({ t: 'Проверить обещание перед звонком', d: 'Акции, скидки и гарантии — за 10 секунд', act: 'scroll-promise', tag: 'Защита' });
    if (!S.cert.passed) tasks.push({ t: 'Пройти итоговую аттестацию', d: 'Порог 80% · допуск к консультациям · до 30 ноября', go: '#/cert', tag: 'Допуск' });
    tasks = tasks.slice(0, 4);
    tasks.forEach(function (t, i) { t.done = !!S.tasks['t' + i]; t.id = 't' + i; });
    return tasks;
  }

  function pageDay() {
    var tasks = taskList();
    var m = mastery();
    var prog = overallProgress();
    var adm = admission();
    var weak = weakTopics();
    var news = EX.feed.slice(0, 3);
    var stats = [
      { n: prog + '%', l: 'Прогресс обучения', h: DATA.programs.length + ' курса · ' + DATA.docs.length + ' документов' },
      { n: (progStats('akad-base').lessonsDone) + ' из ' + progStats('akad-base').lessonsTotal, l: 'Уроков пройдено', h: 'Академический · базовый' },
      { n: S.cert.passed ? 'сдан' : '—', l: 'Аттестация', h: S.cert.passed ? 'Допуск действует до 30.11.2026' : 'Порог 80% · до 30 ноября' },
      { n: adm.label, l: 'Допуск к консультациям', h: adm.ok ? 'Можно работать самостоятельно' : 'Нужна аттестация' }
    ];
    var nextLesson = null;
    var p = PROG['akad-base'];
    for (var i = 0; i < p.lessons.length; i++) { if (!S.lessons['akad-base/' + p.lessons[i].id]) { nextLesson = p.lessons[i]; break; } }
    return '' +
      '<div class="hero">' +
      '<div class="eyebrow" style="color:#e0a97d">' + today() + ' · смена начинается</div>' +
      '<h1>Добрый день. Сегодня — два звонка,<br>один разбор и допуск.</h1>' +
      '<p>Академия собирает всё, что нужно для разговора с клиентом: документы, факты, тесты и подсказки. Каждый факт — со ссылкой на источник.</p>' +
      '<div class="tags"><span>12 фактов на повторение</span><span>1 риск в акциях</span><span>90 дней плана — 21-й день</span></div>' +
      '<div class="row">' +
      '<a class="btn btn-primary btn-lg" href="' + (nextLesson ? '#/learn/akad-base' : '#/cert') + '">' + (nextLesson ? 'Продолжить: «' + esc(nextLesson.title) + '»' : 'Перейти к аттестации') + ' ' + ico('arrow') + '</a>' +
      '<button class="btn btn-ghost btn-lg" data-act="open-search">Спросить базу</button>' +
      '</div>' +
      '<div class="hero-side">' + DATA.docs.length + ' документов · ' + DATA.programs.length + ' программы<br>демо на данных ТОЛК</div>' +
      '</div>' +
      '<div class="grid g4" style="margin-top:18px">' +
      stats.map(function (s) {
        return '<div class="card tight"><div class="kpi"><div class="num" style="font-size:24px">' + esc(s.n) + '</div><div class="lab">' + esc(s.l) + '</div><div class="hint">' + esc(s.h) + '</div></div></div>';
      }).join('') +
      '</div>' +
      '<div class="split" style="margin-top:18px">' +
      '<div class="stack">' +
      '<div class="card"><div class="card-title"><h3>План на сегодня</h3><span class="pill copper">' + tasks.filter(function (t) { return !t.done; }).length + ' задачи</span><button class="link-btn right" data-act="reset-tasks">сбросить</button></div>' +
      tasks.map(function (t) {
        return '<div class="task ' + (t.done ? 'done' : '') + '"><div class="box" data-act="task-done" data-id="' + t.id + '">' + (t.done ? '✓' : '') + '</div>' +
          '<div class="grow"><div class="t">' + esc(t.t) + '</div><div class="d">' + esc(t.d) + '</div></div>' +
          '<div class="meta">' + (t.go ? '<a class="btn btn-ghost btn-sm" href="' + t.go + '">Открыть</a>' : '<button class="btn btn-soft btn-sm" data-act="' + t.act + '">Проверить</button>') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="card-title"><h3>Что повторить</h3><span class="sub">по слабым темам</span></div>' +
      (weak.length ? '<div class="bar-list">' + weak.slice(0, 4).map(function (w) {
        return '<div class="bar-row"><span>' + esc(w.topic) + '</span><div class="track"><i style="width:' + w.value + '%;background:' + (w.value < 55 ? 'var(--red)' : 'var(--amber)') + '"></i></div><span class="val">' + w.value + '%</span></div>';
      }).join('') + '</div><div class="row" style="margin-top:12px"><a class="btn btn-ghost btn-sm" href="#/learn/akad-base">Повторить в курсе ' + ico('arrow') + '</a><a class="btn btn-ghost btn-sm" href="#/trainer">В тренажёр</a></div>'
        : '<p class="muted small">Пройдите первый тест — здесь появятся темы, которые нужно подтянуть.</p><a class="btn btn-ghost btn-sm" href="#/learn/akad-base">Начать с Академического</a>') +
      '</div>' +
      '<div class="card"><div class="card-title"><h3>Стандарт ответа</h3><span class="sub">из регламента</span></div>' +
      EX.answerStandard.map(function (a, i) {
        return '<div class="row" style="align-items:flex-start;margin-bottom:10px"><span class="lesson-num">' + (i + 1) + '</span><div><b style="font-size:13px">' + esc(a.title) + '</b><div class="small muted">' + esc(a.text) + '</div></div></div>';
      }).join('') +
      '</div></div>' +
      '<div class="stack">' +
      '<div class="card" data-anchor="promise"><div class="card-title"><h3>' + ico('promises') + ' Проверить обещание</h3></div>' +
      '<p class="small muted">Вставьте фразу, которую собираетесь сказать клиенту. Система проверит акции, скидки и гарантии.</p>' +
      '<textarea class="textarea" id="promise-input" placeholder="Например: «Сделаем ремонт в подарок и зафиксируем цену навсегда»"></textarea>' +
      '<div id="promise-result" style="margin-top:10px">' + riskHtml('') + '</div>' +
      '<div class="row" style="margin-top:10px"><button class="btn btn-primary btn-sm" data-act="promise-check">Проверить</button><a class="btn btn-ghost btn-sm" href="#/promises">Журнал</a></div>' +
      '</div>' +
      '<div class="card"><div class="card-title"><h3>Спросить базу</h3></div>' +
      '<div class="row"><input class="input" id="day-ask" placeholder="Можно ли маткапитал?"><button class="btn btn-ink" data-act="day-ask">Спросить</button></div>' +
      '<div class="chips" style="margin-top:10px">' + EX.askSamples.slice(0, 3).map(function (q) { return '<button class="chip" data-act="day-ask-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>' +
      '<div id="day-ask-result" style="margin-top:12px"></div>' +
      '</div>' +
      '<div class="card"><div class="card-title"><h3>Чек-лист перед звонком</h3><span class="sub">' + EX.checklist.length + ' пунктов</span></div>' +
      EX.checklist.map(function (c, i) { return '<div class="row small" style="margin-bottom:7px"><span class="dot" style="color:' + (i < 5 ? 'var(--green)' : 'var(--amber)') + '"></span>' + esc(c) + '</div>'; }).join('') +
      '</div>' +
      '<div class="card"><div class="card-title"><h3>Новости базы</h3></div>' +
      news.map(function (n) {
        return '<div style="padding:8px 0;border-bottom:1px solid var(--line-2)"><div class="small">' + esc(n.text) + '</div><div class="tiny muted">' + esc(n.date) + ' · ' + esc(n.version) + ' · <a href="#/kb/' + n.doc + '">открыть</a></div></div>';
      }).join('') +
      '</div></div></div>';
  }

  /* ═════════════════════════════  ОБУЧЕНИЕ  ═════════════════════════════ */
  function pageLearn() {
    var m = mastery();
    var weakest = weakTopics()[0];
    return '<div class="page-head"><div><div class="eyebrow">Обучение</div><h1>Программы адаптации</h1>' +
      '<div class="lead">Короткие уроки, карточки фактов и тест с разбором. Сначала — объект, потом — общие условия: так новичок выходит на первый разговор быстрее.</div></div>' +
      '<div class="actions"><a class="btn btn-ghost" href="#/trainer">Тренажёр</a><a class="btn btn-primary" href="#/cert">Аттестация</a></div></div>' +
      (weakest ? '<div class="card" style="border-color:#ecd6c5;background:#fdf8f3"><div class="row"><div class="ico-box" style="width:40px;height:40px;border-radius:10px;background:var(--copper);color:#fff;display:grid;place-items:center">' + ico('spark') + '</div><div class="grow"><b>Рекомендация:</b> тема «' + esc(weakest.topic) + '» — ' + weakest.value + '%. Повторите карточки и пройдите тест ещё раз.</div><a class="btn btn-soft btn-sm" href="#/learn/akad-base">Повторить</a></div></div>' : '') +
      '<div class="grid g2" style="margin-top:16px">' +
      DATA.programs.map(function (p) {
        var st = progStats(p.id);
        return '<div class="card prog-card">' +
          '<div class="top"><div class="ico-box">' + ico(p.id === 'akad-base' ? 'kb' : p.id === 'commercial' ? 'numbers' : p.id === 'conditions' ? 'cert' : 'team') + '</div>' +
          '<div class="grow"><h3>' + esc(p.title) + '</h3><div class="desc">' + esc(p.subtitle) + '</div></div></div>' +
          '<div class="prog-meta"><span>· ' + esc(p.place) + '</span><span>· ' + esc(p.audience) + '</span><span>· ~' + p.minutes + ' мин</span></div>' +
          '<div class="row"><div class="grow">' + progressBar(st.progress) + '</div><span class="small muted nowrap">' + st.progress + '%</span></div>' +
          '<div class="prog-meta"><span>' + st.lessonsDone + ' из ' + st.lessonsTotal + ' уроков</span><span>' + st.cardsDone + ' из ' + st.cardsTotal + ' карточек</span><span>тест: ' + (st.test && st.test.done ? 'сдан ' + st.test.score + '%' : 'не пройден') + '</span></div>' +
          '<div class="row"><a class="btn btn-primary btn-sm" href="#/learn/' + p.id + '">' + (st.progress > 0 ? 'Продолжить' : 'Начать') + ' ' + ico('arrow') + '</a>' +
          '<a class="btn btn-ghost btn-sm" href="#/learn/' + p.id + '/test">Тест</a></div>' +
          '</div>';
      }).join('') +
      '</div>' +
      '<div class="card" style="margin-top:16px"><div class="card-title"><h3>Как устроено обучение</h3></div><div class="grid g3">' +
      [['Уроки', '5–7 экранов с фактами и источником каждого утверждения'], ['Карточки', 'Быстрое повторение: вопрос → ответ → документ'], ['Тест', 'Разбор после каждого ответа: почему верно и где цитата']]
        .map(function (x) { return '<div><b>' + esc(x[0]) + '</b><p class="small muted">' + esc(x[1]) + '</p></div>'; }).join('') +
      '</div></div>';
  }

  function pageProgram(pid) {
    var p = PROG[pid];
    if (!p) return '<div class="card"><h2>Программа не найдена</h2></div>';
    if (pid && route().parts[1] === 'test') return pageQuiz(pid);
    var st = progStats(pid);
    var testLocked = false;
    return '<div class="page-head"><div><div class="eyebrow"><a href="#/learn">Обучение</a> / ' + esc(p.audience) + '</div><h1>' + esc(p.title) + '</h1>' +
      '<div class="lead">' + esc(p.subtitle) + ' · ' + esc(p.place) + ' · ~' + p.minutes + ' мин</div></div>' +
      '<div class="actions">' + (st.test && st.test.done ? '<span class="pill green">тест ' + st.test.score + '%</span>' : '<span class="pill amber">тест не пройден</span>') + '<a class="btn btn-primary" href="#/learn/' + pid + '/test">Пройти тест</a></div></div>' +
      '<div class="split">' +
      '<div class="stack">' +
      '<div class="card"><div class="card-title"><h3>Уроки</h3><span class="sub">' + st.lessonsDone + ' из ' + st.lessonsTotal + '</span><div class="right small muted">по документам ТОЛК</div></div>' +
      p.lessons.map(function (l, i) {
        var done = S.lessons[pid + '/' + l.id];
        return '<div class="lesson-row ' + (done ? 'done' : '') + '"><div class="lesson-num">' + (done ? '✓' : (i + 1)) + '</div>' +
          '<div class="grow"><b style="font-size:14px">' + esc(l.title) + '</b><div class="small muted">' + l.points.length + ' факта · ' + esc(DOC[l.doc] ? DOC[l.doc].title : l.doc) + '</div></div>' +
          '<button class="btn btn-ghost btn-sm" data-act="lesson-open" data-pid="' + pid + '" data-lid="' + l.id + '">' + (done ? 'Повторить' : 'Изучить') + '</button></div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="card-title"><h3>Карточки фактов</h3><span class="sub">' + st.cardsDone + ' из ' + st.cardsTotal + '</span></div>' +
      '<div class="grid g2">' + p.cards.map(function (c, i) {
        var on = S.cards[pid + '/' + i];
        return '<div class="flash-card ' + (on ? 'flipped' : '') + '" data-act="card-flip" data-pid="' + pid + '" data-i="' + i + '"><div class="flash-inner">' +
          '<div class="flash-face front"><div class="q">' + esc(c.front) + '</div><div class="hintline">' + (on ? '✓ изучено' : 'нажмите, чтобы перевернуть') + '</div></div>' +
          '<div class="flash-face back"><div class="q">' + esc(c.back) + '</div><div class="hintline">' + esc(DOC[c.doc] ? DOC[c.doc].title : c.doc) + '</div></div>' +
          '</div></div>';
      }).join('') + '</div></div>' +
      '<div class="card"><div class="card-title"><h3>Тест</h3><span class="sub">' + p.test.questions.length + ' вопросов</span></div>' +
      '<p class="small muted">После каждого ответа — разбор и цитата из документа. Порог допуска — ' + PASS + '%.</p>' +
      (st.test && st.test.done ? '<div class="row" style="margin:12px 0"><div>' + ring(st.test.score, '', st.test.score >= PASS) + '</div><div><b>' + (st.test.score >= PASS ? 'Тест пройден' : 'Порог не достигнут') + '</b><div class="small muted">попыток: ' + (st.test.attempts || 1) + '</div></div></div>' : '') +
      '<a class="btn btn-primary" href="#/learn/' + pid + '/test">' + (st.test && st.test.done ? 'Пройти заново' : 'Начать тест') + '</a></div>' +
      '</div>' +
      '<div class="stack">' +
      '<div class="card"><div class="card-title"><h3>Прогресс</h3></div><div class="row" style="gap:18px"><div>' + ring(st.progress, '', st.progress >= 100) + '</div>' +
      '<div class="stack" style="gap:8px;flex:1"><div class="small">Уроки ' + st.lessonsDone + '/' + st.lessonsTotal + '</div>' + progressBar(pctOf(st.lessonsDone, st.lessonsTotal)) +
      '<div class="small">Карточки ' + st.cardsDone + '/' + st.cardsTotal + '</div>' + progressBar(pctOf(st.cardsDone, st.cardsTotal)) + '</div></div></div>' +
      '<div class="card"><div class="card-title"><h3>Практика</h3></div><p class="small muted">Отработайте диалог по этому курсу в тренажёре.</p>' +
      '<a class="btn btn-ghost" href="#/trainer">Открыть тренажёр</a></div>' +
      '<div class="card"><div class="card-title"><h3>Документы курса</h3></div>' +
      Array.from(new Set(p.lessons.map(function (l) { return l.doc; }).concat(p.cards.map(function (c) { return c.doc; })))).map(function (id) {
        return DOC[id] ? '<a href="#/kb/' + id + '" style="display:block;padding:7px 0;border-bottom:1px solid var(--line-2);font-size:13px">' + ico('doc') + ' ' + esc(DOC[id].title) + '</a>' : '';
      }).join('') + '</div>' +
      '</div></div>';
  }

  /* ── урок: модальное окно ── */
  function openLesson(pid, lid) {
    var p = PROG[pid], l = p.lessons.filter(function (x) { return x.id === lid; })[0];
    if (!l) return;
    var body = '<ul class="points">' + l.points.map(function (pt) { return '<li>' + esc(pt) + '</li>'; }).join('') + '</ul>' +
      (l.tip ? '<div class="ltip" style="margin-top:14px"><b>Совет для разговора.</b> ' + esc(l.tip) + '</div>' : '') +
      sourceLine(l.doc);
    var foot = '<button class="btn btn-ghost" data-act="modal-close">Закрыть</button><button class="btn btn-primary" data-act="lesson-done" data-pid="' + pid + '" data-lid="' + lid + '">Отметить изученным</button>';
    openModal(l.title, body, foot);
    S.lessons[pid + '/' + lid] = true; save();
    log('lesson', 'Изучен урок: ' + l.title);
  }

  /* ── тест ── */
  var QUIZ = null;
  function pageQuiz(pid) {
    var p = PROG[pid];
    if (!QUIZ || QUIZ.pid !== pid) QUIZ = { pid: pid, idx: 0, answers: {}, revealed: false, done: false };
    if (QUIZ.done) {
      var correct = p.test.questions.filter(function (q) { return QUIZ.answers[q.id] === q.correct; }).length;
      var score = Math.round(pctOf(correct, p.test.questions.length) * 100);
      var byTopic = {};
      p.test.questions.forEach(function (q) {
        if (!byTopic[q.topic]) byTopic[q.topic] = { ok: 0, total: 0 };
        byTopic[q.topic].total++;
        if (QUIZ.answers[q.id] === q.correct) byTopic[q.topic].ok++;
      });
      return '<div class="page-head"><div><div class="eyebrow"><a href="#/learn">Обучение</a> / <a href="#/learn/' + pid + '">' + esc(p.title) + '</a></div><h1>Результат теста</h1></div></div>' +
        '<div class="split"><div class="card"><div class="row" style="gap:20px">' + ring(score, '', score >= PASS) +
        '<div><h2 style="font-size:26px">' + (score >= PASS ? 'Тест пройден' : 'Порог не достигнут') + '</h2>' +
        '<div class="muted small">Верных ответов: ' + correct + ' из ' + p.test.questions.length + ' · порог ' + PASS + '%</div>' +
        '<div class="row" style="margin-top:12px"><button class="btn btn-primary" data-act="quiz-restart" data-pid="' + pid + '">Пройти заново</button>' +
        '<a class="btn btn-ghost" href="#/learn/' + pid + '">К программе</a><a class="btn btn-ghost" href="#/trainer">В тренажёр</a></div></div></div>' +
        '<hr class="sep"><div class="card-title"><h3>По темам</h3></div>' +
        Object.keys(byTopic).map(function (t) {
          var x = byTopic[t], v = pctOf(x.ok, x.total);
          return '<div class="bar-row"><span>' + esc(t) + '</span><div class="track"><i style="width:' + v + '%;background:' + (v >= 80 ? 'var(--green)' : v >= 50 ? 'var(--amber)' : 'var(--red)') + '"></i></div><span class="val">' + v + '%</span></div>';
        }).join('') +
        '</div><div class="card"><div class="card-title"><h3>Разбор</h3><span class="sub">все вопросы</span></div>' +
        p.test.questions.map(function (q) {
          var ok = QUIZ.answers[q.id] === q.correct;
          return '<div style="padding:10px 0;border-bottom:1px solid var(--line-2)"><div class="row"><span class="pill ' + (ok ? 'green' : 'red') + '">' + (ok ? 'верно' : 'ошибка') + '</span><b class="small">' + esc(q.q) + '</b></div>' +
            '<div class="small muted" style="margin-top:4px">' + esc(q.explain) + '</div></div>';
        }).join('') + '</div></div>';
    }
    var q = p.test.questions[QUIZ.idx];
    var chosen = QUIZ.answers[q.id];
    var body = '<div class="row" style="margin-bottom:12px"><span class="pill">Вопрос ' + (QUIZ.idx + 1) + ' из ' + p.test.questions.length + '</span><span class="pill">' + esc(q.topic) + '</span></div>' +
      '<h2 style="font-size:22px;margin-bottom:14px">' + esc(q.q) + '</h2>' +
      q.options.map(function (o, i) {
        var cls = '';
        if (QUIZ.revealed) {
          if (i === q.correct) cls = 'right';
          else if (i === chosen) cls = 'wrong';
        } else if (chosen === i) cls = 'sel';
        return '<div class="opt ' + cls + '" data-act="quiz-pick" data-i="' + i + '"><div class="mark">' + (i === q.correct && QUIZ.revealed ? '✓' : String.fromCharCode(65 + i)) + '</div><div>' + esc(o) + '</div></div>';
      }).join('') +
      (QUIZ.revealed ? '<div class="explain"><b>' + (chosen === q.correct ? 'Верно.' : 'Неверно.') + '</b> ' + esc(q.explain) + '</div>' + sourceLine(q.source.doc, q.source.quote) : '') +
      '<div class="row" style="margin-top:14px">' + (QUIZ.revealed ? '<button class="btn btn-primary" data-act="quiz-next">' + (QUIZ.idx + 1 < p.test.questions.length ? 'Следующий вопрос' : 'Показать результат') + ' ' + ico('arrow') + '</button>' : '<span class="small muted">Выберите ответ</span>') +
      '<a class="btn btn-ghost btn-sm" href="#/learn/' + pid + '" style="margin-left:auto">Выйти</a></div>';
    return '<div class="page-head"><div><div class="eyebrow"><a href="#/learn">Обучение</a> / <a href="#/learn/' + pid + '">' + esc(p.title) + '</a></div><h1>Тест: ' + esc(p.test.title) + '</h1></div></div>' +
      '<div class="split"><div class="card">' + body + '</div><div class="card"><div class="card-title"><h3>Как проходит тест</h3></div>' +
      '<ul class="points small"><li>После каждого ответа — разбор и цитата.</li><li>Порог для зачёта — ' + PASS + '%.</li><li>Ошибки попадут в «Что повторить».</li></ul>' +
      '<div class="small muted">Прогресс вопроса ' + (QUIZ.idx + 1) + '/' + p.test.questions.length + '</div>' + progressBar(pctOf(QUIZ.idx, p.test.questions.length)) + '</div></div>';
  }

  /* ═════════════════════════════  БАЗА ЗНАНИЙ  ═════════════════════════════ */
  var KB_FILTER = { q: '', city: 'Все', type: 'Все' };
  function pageKb() {
    var cities = ['Все'].concat(Array.from(new Set(DATA.docs.map(function (d) { return d.city || 'Все проекты'; }))));
    var types = ['Все'].concat(Array.from(new Set(DATA.docs.map(function (d) { return d.type; }))));
    var list = DATA.docs.filter(function (d) {
      var okQ = !KB_FILTER.q || hasAny(d.title + ' ' + d.plain, KB_FILTER.q.split(/\s+/));
      var okCity = KB_FILTER.city === 'Все' || d.city === KB_FILTER.city;
      var okType = KB_FILTER.type === 'Все' || d.type === KB_FILTER.type;
      return okQ && okCity && okType;
    });
    return '<div class="page-head"><div><div class="eyebrow">База знаний</div><h1>Один источник правды</h1>' +
      '<div class="lead">' + DATA.docs.length + ' документов ТОЛК: паспорта объектов, планировки, условия покупки, регламенты. У каждого — версия, дата обновления и уровень доверия.</div></div>' +
      '<div class="actions"><a class="btn btn-primary" href="#/ask">Спросить базу ' + ico('arrow') + '</a></div></div>' +
      '<div class="card"><div class="searchbar"><input class="input" id="kb-q" data-live="kb-q" placeholder="Поиск по документам: паркинг, маткапитал, сдача, кладовая…" value="' + esc(KB_FILTER.q) + '">' +
      '<a class="btn btn-ink" href="#/ask">AI-ответ</a></div>' +
      '<div class="chips" style="margin-top:12px">' + cities.map(function (c) { return '<button class="chip ' + (KB_FILTER.city === c ? 'active' : '') + '" data-act="kb-city" data-v="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' +
      '<div class="chips" style="margin-top:8px">' + types.map(function (t) { return '<button class="chip ' + (KB_FILTER.type === t ? 'active' : '') + '" data-act="kb-type" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>' +
      '<div class="split" style="margin-top:16px"><div>' +
      '<div class="small muted" style="margin-bottom:10px">Найдено: ' + list.length + ' из ' + DATA.docs.length + '</div>' +
      list.map(function (d) {
        var trustCls = /требует/i.test(d.trust || '') ? 'amber' : 'green';
        return '<div class="doc-card" data-act="go" data-href="#/kb/' + d.id + '"><h4>' + esc(d.title) + '</h4><div class="meta"><span class="pill ' + trustCls + '">' + esc(d.trust) + '</span><span>' + esc(d.type) + '</span><span>' + esc(d.city) + '</span><span>' + esc(d.version) + ' · ' + esc(d.updated) + '</span></div></div>';
      }).join('') + '</div>' +
      '<div class="stack"><div class="card"><div class="card-title"><h3>Сколько стоит ошибка</h3></div>' +
      '<div class="kpi"><div class="num" style="font-size:22px">3 из 6</div><div class="lab">объектов, где остатки и цены расходятся между источниками</div></div>' +
      '<p class="small muted" style="margin-top:10px">Единые цифры на странице «Единые цифры» показывают, где CRM и прайс разошлись, и кто это исправляет.</p>' +
      '<a class="btn btn-ghost btn-sm" href="#/numbers">Открыть сверку</a></div>' +
      '<div class="card"><div class="card-title"><h3>Версии и доверие</h3></div>' +
      DATA.docs.slice(0, 4).map(function (d) { return '<div class="row small" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line-2)"><span>' + esc(d.version) + '</span><span class="muted">' + esc(d.title.slice(0, 34)) + '…</span></div>'; }).join('') + '</div></div></div>';
  }

  function pageDoc(id) {
    var d = DOC[id];
    if (!d) return '<div class="card"><h2>Документ не найден</h2></div>';
    var related = [];
    DATA.programs.forEach(function (p) {
      p.test.questions.forEach(function (q) { if (q.source.doc === id) related.push({ q: q, p: p }); });
    });
    return '<div class="page-head"><div><div class="eyebrow"><a href="#/kb">База знаний</a> / ' + esc(d.type) + '</div><h1>' + esc(d.title) + '</h1>' +
      '<div class="row" style="margin-top:8px">' + docMeta(d) + '</div></div>' +
      '<div class="actions"><a class="btn btn-ghost" href="' + esc(d.source) + '" target="_blank" rel="noopener">Источник</a><a class="btn btn-primary" href="#/ask">Спросить по документу</a></div></div>' +
      '<div class="split"><div class="card doc-body">' +
      d.sections.map(function (s) {
        return '<h3>' + esc(s.h) + '</h3>' + s.body.split(/\n{2,}/).map(function (par) {
          var t = par.trim();
          if (!t) return '';
          if (/^\s*[-–•]/.test(t)) {
            return '<ul>' + t.split('\n').map(function (li) { return '<li>' + esc(li.replace(/^\s*[-–•]\s*/, '')) + '</li>'; }).join('') + '</ul>';
          }
          return '<p>' + esc(t).replace(/\n/g, '<br>') + '</p>';
        }).join('');
      }).join('') +
      '</div><div class="stack"><div class="card"><div class="card-title"><h3>Паспорт документа</h3></div>' +
      '<div class="small"><div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Тип</span><span>' + esc(d.type) + '</span></div>' +
      '<div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Проект</span><span>' + esc(d.project) + '</span></div>' +
      '<div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Город</span><span>' + esc(d.city) + '</span></div>' +
      '<div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Версия</span><span>' + esc(d.version) + '</span></div>' +
      '<div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Обновлён</span><span>' + esc(d.updated) + '</span></div>' +
      '<div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Доступ</span><span>' + esc(d.access) + '</span></div>' +
      '<div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Доверие</span><span>' + esc(d.trust) + '</span></div></div></div>' +
      '<div class="card"><div class="card-title"><h3>Вопросы тестов по документу</h3></div>' +
      (related.length ? related.slice(0, 5).map(function (x) {
        return '<div style="padding:7px 0;border-bottom:1px solid var(--line-2);font-size:13px"><a href="#/learn/' + x.p.id + '/test">' + esc(x.q.q) + '</a><div class="tiny muted">' + esc(x.p.title) + '</div></div>';
      }).join('') : '<p class="small muted">Пока нет вопросов — документ ещё не в программе.</p>') + '</div>' +
      '<div class="card"><div class="card-title"><h3>Связанные действия</h3></div><a class="btn btn-ghost btn-sm" style="margin-bottom:8px" href="#/trainer">Отработать в диалоге</a><br>' +
      '<a class="btn btn-ghost btn-sm" href="#/me">Мой прогресс</a></div></div></div>';
  }

  /* ── спросить базу ── */
  var ASK = { q: '' };
  (function initAskFromHash() {
    var m = (location.hash || '').match(/\?q=([^&]+)/);
    if (m) { ASK.q = decodeURIComponent(m[1].replace(/\+/g, ' ')); }
  })();
  function answerHtml(res) {
    if (!res) return '';
    if (!res.found && !res.promo) {
      return '<div class="card"><div class="row"><span class="pill red">в базе нет ответа</span></div>' +
        '<p style="margin-top:10px">Честно: в документах ТОЛК нет ответа на этот вопрос. Не выдумывайте — уточните у методиста или руководителя, и попросите добавить факт в базу.</p>' +
        '<div class="small muted">Вопрос: «' + esc(res.query) + '»</div></div>';
    }
    var html = '';
    if (res.curated) {
      var cv = res.curated;
      var vCls = cv.verdict === 'expired' ? 'red' : cv.verdict === 'no' ? 'red' : cv.verdict === 'yes' ? 'green' : 'blue';
      var vTxt = cv.verdict === 'expired' ? 'срок истёк' : cv.verdict === 'no' ? 'нельзя' : cv.verdict === 'yes' ? 'можно' : 'по документам';
      html += '<div class="card"><div class="card-title"><h3>Короткий ответ</h3><span class="pill ' + vCls + '">' + vTxt + '</span></div>' +
        '<div class="answer"><div class="a-line" style="font-size:15.5px"><b>' + esc(cv.answer) + '</b></div>' +
        '<div class="src-row">Источники: ' + cv.docs.map(function (d) { return '<a class="pill" href="#/kb/' + d + '">' + esc(DOC[d].title) + '</a>'; }).join('') + '</div></div>' +
        (cv.quote ? sourceLine(cv.docs[0], cv.quote) : '') + '</div>';
    }
    if (res.promo) {
      var p = res.promo;
      var cls = p.status === 'expired' ? 'red' : p.status === 'soon' ? 'amber' : 'green';
      var lbl = p.status === 'expired' ? 'акция истекла' : p.status === 'soon' ? 'срок подходит' : 'действует';
      html += '<div class="card" style="border-color:' + (p.status === 'expired' ? '#efcfcb' : 'var(--line)') + '"><div class="row"><span class="pill ' + cls + '">' + lbl + '</span><b>' + esc(p.title) + '</b></div>' +
        '<p style="margin-top:8px">' + esc(p.what) + '. <b>' + esc(p.period) + '.</b> ' + esc(p.confirm) + '</p>' +
        '<div class="small muted">' + esc(p.note) + '</div>' + sourceLine(p.docs[0]) + '</div>';
    }
    if (res.found && res.picks && res.picks.length) {
      html += '<div class="card"><div class="card-title"><h3>Ответ по документам</h3><span class="pill">' + res.picks.length + ' источника</span></div>' +
        '<div class="answer">' + res.picks.map(function (x) {
          return '<div class="a-line">' + esc(x.s.text) + '</div>' +
            (x.ctx && x.ctx.length ? '<div class="a-line" style="color:var(--ink-3)">' + esc(x.ctx.join(' ')) + '</div>' : '');
        }).join('') +
        '<div class="src-row">Источники: ' + res.picks.map(function (x) {
          return '<a class="pill" href="#/kb/' + x.s.doc + '">' + esc(DOC[x.s.doc].title) + '</a>';
        }).join('') + '</div></div></div>';
    }
    return html;
  }
  function pageAsk() {
    if (ASK.q && !ASK.res) ASK.res = askAnswer(ASK.q);
    var res = ASK.res;
    return '<div class="page-head"><div><div class="eyebrow">Ассистент по документам</div><h1>Спросить базу</h1>' +
      '<div class="lead">Задайте вопрос своими словами. Ответ соберётся только из документов ТОЛК, с цитатой и ссылкой на источник. Если факта нет — система так и скажет.</div></div></div>' +
      '<div class="card"><div class="searchbar"><input class="input" id="ask-q" style="height:48px" placeholder="Например: можно ли оплатить маткапиталом?" value="' + esc(ASK.q) + '">' +
      '<button class="btn btn-primary btn-lg" data-act="ask-run">Спросить ' + ico('arrow') + '</button></div>' +
      '<div class="chips" style="margin-top:12px">' + EX.askSamples.map(function (q) { return '<button class="chip" data-act="ask-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div></div>' +
      '<div style="margin-top:16px" id="ask-out">' + answerHtml(res) + '</div>' +
      (!res ? '<div class="card" style="margin-top:16px"><div class="card-title"><h3>Как это работает</h3></div><div class="grid g3">' +
        [['Поиск по документам', 'Индекс по ' + DATA.docs.length + ' документам КБ: точный поиск по фразам и синонимам.'], ['Ответ с цитатой', 'Собираю ответ из фрагментов; у каждого — ссылка на документ и версия.'], ['Честное «не знаю»', 'Если факта нет — не выдумываю, а прошу уточнить у методиста.']]
          .map(function (x) { return '<div><b style="font-size:13px">' + esc(x[0]) + '</b><p class="small muted">' + esc(x[1]) + '</p></div>'; }).join('') +
        '</div></div>' : '');
  }

  /* ═════════════════════════════  ТРЕНАЖЁР  ═════════════════════════════ */
  function allScenarios() {
    var out = EX.scenarios.map(function (s) { return { id: s.id, title: s.title, level: s.level, minutes: s.minutes, situation: s.situation, steps: s.steps, extra: s }; });
    CASES.forEach(function (x) {
      out.push({
        id: x.c.id, title: x.c.title, level: 'Средний', minutes: 4, situation: x.c.situation,
        steps: [{ client: x.c.client, keyPoints: x.c.keyPoints, hints: ['Начните с факта по объекту.', 'Смотрите ключевые пункты в разборе.'], source: x.c.source.doc }],
        extra: { model: x.c.model, debrief: 'Эталонный ответ есть в разборе после диалога.', trapDocs: [x.c.source.doc] }
      });
    });
    return out;
  }
  function scenarioById(id) { return allScenarios().filter(function (s) { return s.id === id; })[0]; }

  function pageTrainer() {
    var list = allScenarios();
    var done = S.cases || {};
    return '<div class="page-head"><div><div class="eyebrow">Тренажёр</div><h1>Диалоги с клиентом</h1>' +
      '<div class="lead">Пишите ответы своими словами. Система проверит ключевые пункты, предупредит о рискованных обещаниях и покажет эталон.</div></div>' +
      '<div class="actions"><span class="pill">' + Object.keys(done).length + ' из ' + list.length + ' отработано</span></div></div>' +
      '<div class="grid g3">' + list.map(function (s) {
        var res = done[s.id];
        var lvl = s.level === 'Критично' ? 'red' : s.level === 'Сложный' ? 'amber' : 'blue';
        return '<div class="card scenario"><div class="row"><span class="pill ' + lvl + '">' + esc(s.level) + '</span><span class="small muted">' + s.minutes + ' мин · ' + s.steps.length + ' реплики</span></div>' +
          '<h4>' + esc(s.title) + '</h4><p class="small muted">' + esc(s.situation) + '</p>' +
          (res ? '<div class="row"><span class="pill green">' + res.score + ' балл</span><span class="tiny muted">' + tsLabel(res.ts) + '</span></div>' : '') +
          '<div class="row"><a class="btn btn-primary btn-sm" href="#/trainer/' + s.id + '">' + (res ? 'Ещё раз' : 'Начать') + ' ' + ico('arrow') + '</a></div></div>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:16px"><div class="card-title"><h3>Как оценивается ответ</h3></div><div class="grid g3">' +
      [['Ключевые пункты', 'Сверяю с фактами объекта: школа, цена, сроки, паркинг.'], ['Детектор обещаний', 'Ловлю истёкшие акции, скидки и гарантии в реальном времени.'], ['Разбор', 'Показываю, что сказали, что забыли и где эталон.']]
        .map(function (x) { return '<div><b style="font-size:13px">' + esc(x[0]) + '</b><p class="small muted">' + esc(x[1]) + '</p></div>'; }).join('') + '</div></div>';
  }

  var TRN = null;
  function trnHintsUsed(step) {
    TRN.hints = TRN.hints || {};
    return TRN.hints[step] || 0;
  }
  function pageTrainerSession(sid) {
    var s = scenarioById(sid);
    if (!s) return '<div class="card"><h2>Сценарий не найден</h2></div>';
    if (!TRN || TRN.id !== sid) TRN = { id: sid, step: 0, log: [], results: [], done: false };
    var steps = s.steps;
    var cur = steps[Math.min(TRN.step, steps.length - 1)];
    var html = '<div class="page-head"><div><div class="eyebrow"><a href="#/trainer">Тренажёр</a> / ' + esc(s.level) + '</div><h1>' + esc(s.title) + '</h1>' +
      '<div class="lead">' + esc(s.situation) + '</div></div><div class="actions"><span class="pill">' + (TRN.done ? 'завершён' : 'реплика ' + Math.min(TRN.step + 1, steps.length) + ' из ' + steps.length) + '</span><a class="btn btn-ghost btn-sm" href="#/trainer">Выйти</a></div></div>' +
      '<div class="split"><div class="card">' +
      '<div class="chat" id="chat">' + TRN.log.map(function (x, i) {
        var h = '<div class="msg client"><div class="who">Клиент</div>' + esc(x.client) + '</div>';
        if (x.answer) {
          h += '<div class="msg me"><div class="who">Вы</div>' + esc(x.answer) + '</div>';
          h += '<div class="card tight" style="align-self:stretch"><div class="row"><b class="small">Разбор реплики ' + (i + 1) + '</b><span class="pill ' + (x.result.score >= 70 ? 'green' : x.result.score >= 40 ? 'amber' : 'red') + '">' + x.result.score + ' / 100</span></div>' +
            x.result.covered.map(function (c) { return '<div class="check-item ' + (c.ok ? 'ok' : 'no') + '"><span class="cb">' + (c.ok ? '✓' : '!') + '</span><span>' + esc(c.text) + '</span></div>'; }).join('') +
            (x.result.risk.level !== 'ok' ? '<div class="risk-live ' + x.result.risk.level + '"><b>Детектор:</b> ' + esc(x.result.risk.rules[0].title) + '<br>Как сказать: <i>' + esc(x.result.risk.rules[0].fix) + '</i></div>' : '') +
            sourceLine(cur.source) + '</div>';
        }
        return h;
      }).join('') + '</div>' +
      (TRN.done ? trainerDebrief(s, TRN) :
        '<div class="me-panel" style="margin-top:16px"><div class="msg client" style="margin-bottom:10px"><div class="who">Клиент · сейчас</div>' + esc(cur.client) + '</div>' +
        riskHtml('') + '<textarea class="textarea" id="trn-input" placeholder="Ваш ответ клиенту…"></textarea>' +
        '<div class="row" style="margin-top:10px"><button class="btn btn-primary" data-act="trn-send">Отправить ответ ' + ico('arrow') + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-act="trn-hint">Подсказка</button><span class="small muted">Без подсказок — честнее</span></div>' +
        '<div id="trn-hint"></div></div>') +
      '</div><div class="stack"><div class="card"><div class="card-title"><h3>Задача диалога</h3></div>' +
      '<p class="small muted">Отработать разговор так, чтобы клиент получил честный ответ со ссылкой на документ и следующий шаг.</p>' +
      '<div class="small"><div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Реплик</span><span>' + steps.length + '</span></div>' +
      '<div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Источник</span><span>' + esc(DOC[cur.source] ? DOC[cur.source].title.slice(0, 24) : cur.source) + '…</span></div>' +
      '<div class="row" style="justify-content:space-between;padding:5px 0"><span class="muted">Оценка</span><span>' + (TRN.results.length ? Math.round(TRN.results.reduce(function (a, b) { return a + b.score; }, 0) / TRN.results.length) + ' / 100' : '—') + '</span></div></div></div>' +
      '<div class="card"><div class="card-title"><h3>Подсказки</h3></div><div style="font-size:13px" class="muted">Нажмите «Подсказка» — открою направление, потом факт, потом формулировку. Каждая подсказка снижает максимум балла на 10.</div></div>' +
      '<div class="card"><div class="card-title"><h3>Источник</h3></div>' + sourceLine(cur.source) + '</div></div></div>';
    return html;
  }
  function trainerDebrief(s, t) {
    var avg = Math.round(t.results.reduce(function (a, b) { return a + b.score; }, 0) / Math.max(1, t.results.length));
    var model = s.extra && s.extra.model ? s.extra.model : null;
    return '<div class="card" style="margin-top:16px"><div class="row" style="gap:20px">' + ring(avg, '', avg >= 70) +
      '<div><h2 style="font-size:24px">Диалог завершён</h2><div class="small muted">Средний балл ' + avg + ' из 100 · реплик: ' + t.results.length + '</div>' +
      '<div class="row" style="margin-top:12px"><a class="btn btn-primary" href="#/trainer/' + s.id + '" data-act="trn-restart">Ещё раз</a><a class="btn btn-ghost" href="#/trainer">К списку</a></div></div></div>' +
      (model ? '<hr class="sep"><div class="card-title"><h3>Эталонный ответ</h3></div><div class="ltip">' + esc(model) + '</div>' : '') +
      '<div class="ltip" style="margin-top:12px"><b>Главное:</b> ' + esc(s.extra && s.extra.debrief || '') + '</div>' +
      '<hr class="sep"><div class="row"><button class="btn btn-ghost btn-sm" data-act="promise-from-tr">Проверить формулировку в детекторе</button><button class="btn btn-ghost btn-sm" data-act="go-promises">Журнал обещаний</button></div></div>';
  }

  /* ═════════════════════════════  АТТЕСТАЦИЯ  ═════════════════════════════ */
  var EXAM = null;
  var examTimer = null;
  function certQuestions() {
    return DATA.certification.questionIds.map(function (id) { return QMAP[id]; }).filter(Boolean);
  }
  function pageCert() {
    var qs = certQuestions();
    var cert = S.cert;
    return '<div class="page-head"><div><div class="eyebrow">Допуск</div><h1>Итоговая аттестация</h1>' +
      '<div class="lead">' + qs.length + ' вопросов из всех программ, порог ' + PASS + '%. Пока аттестация не сдана, самостоятельные консультации не открываются — это защита и клиента, и менеджера.</div></div>' +
      '<div class="actions"><span class="pill ' + (cert.passed ? 'green' : 'amber') + '">' + (cert.passed ? 'допуск получен' : 'допуск не получен') + '</span></div></div>' +
      (cert.passed ? '<div class="card" style="border-color:#cfe3d7;background:#f4faf6"><div class="row"><div class="grow"><b>Аттестация сдана: ' + cert.score + '%</b> · ' + esc(cert.date) + '<div class="small muted">Допуск действует до 30.11.2026 · пересдача не нужна</div></div><a class="btn btn-ghost" href="#/cert/result">Диплом</a></div></div>' : '') +
      '<div class="split" style="margin-top:16px"><div class="card"><div class="card-title"><h3>Правила</h3></div>' +
      '<ul class="points"><li>' + qs.length + ' вопросов · 20 минут · одна попытка за сеанс.</li><li>Порог — ' + PASS + '% верных ответов.</li><li>После сдачи — сертификат о допуске, можно распечатать.</li><li>Вопросы берутся из всех программ и обновляются вместе с базой.</li></ul>' +
      '<div class="row" style="margin-top:14px"><button class="btn btn-primary btn-lg" data-act="cert-start">Начать аттестацию ' + ico('arrow') + '</button></div></div>' +
      '<div class="card"><div class="card-title"><h3>Готовность</h3></div>' +
      DATA.programs.map(function (p) {
        var st = progStats(p.id);
        return '<div class="row" style="margin-bottom:10px"><div class="grow"><div class="row small" style="justify-content:space-between"><span>' + esc(p.title) + '</span><span class="muted">' + (st.test && st.test.done ? st.test.score + '%' : '—') + '</span></div>' + progressBar(st.progress) + '</div></div>';
      }).join('') +
      '<div class="small muted">Рекомендация: пройдите все тесты выше 80% и 4 диалога в тренажёре.</div></div></div>';
  }
  function pageExam() {
    if (!EXAM) { go('#/cert'); return ''; }
    var qs = EXAM.qs;
    if (EXAM.submitted) {
      clearInterval(examTimer);
      var correct = qs.filter(function (x) { return EXAM.answers[x.q.id] === x.q.correct; }).length;
      var score = Math.round(pctOf(correct, qs.length) * 100);
      var passed = score >= PASS;
      var topicStat = {};
      qs.forEach(function (x) {
        var t = x.q.topic;
        if (!topicStat[t]) topicStat[t] = { ok: 0, total: 0 };
        topicStat[t].total++;
        if (EXAM.answers[x.q.id] === x.q.correct) topicStat[t].ok++;
      });
      var breakdown = Object.keys(topicStat).map(function (t) {
        var v = pctOf(topicStat[t].ok, topicStat[t].total);
        return '<div class="bar-row"><span>' + esc(t) + '</span><div class="track"><i style="width:' + v + '%;background:' + (v >= 80 ? 'var(--green)' : v >= 50 ? 'var(--amber)' : 'var(--red)') + '"></i></div><span class="val">' + v + '%</span></div>';
      }).join('');
      S.cert = { passed: passed, score: score, date: today() };
      if (passed) log('cert', 'Аттестация сдана: ' + score + '%', 'допуск к консультациям');
      save();
      EXAM = null;
      return '<div class="page-head"><div><div class="eyebrow">Результат</div><h1>' + (passed ? 'Допуск получен' : 'Порог не достигнут') + '</h1></div></div>' +
        '<div class="split"><div class="card"><div class="row" style="gap:20px">' + ring(score, '', passed) +
        '<div><h2 style="font-size:26px">' + score + '%</h2><div class="muted small">' + correct + ' из ' + qs.length + ' верно · порог ' + PASS + '%</div>' +
        '<div class="row" style="margin-top:12px">' + (passed ? '<a class="btn btn-primary" href="#/cert/result">Открыть диплом</a>' : '<button class="btn btn-primary" data-act="cert-start">Пройти заново</button>') +
        '<a class="btn btn-ghost" href="#/learn">Что повторить</a></div></div></div>' +
        '<hr class="sep"><div class="card-title"><h3>По темам</h3></div>' + breakdown + '</div></div>';
    }
    var i = EXAM.idx, q = qs[i].q;
    var chosen = EXAM.answers[q.id];
    return '<div class="page-head"><div><div class="eyebrow">Аттестация</div><h1>Вопрос ' + (i + 1) + ' из ' + qs.length + '</h1></div>' +
      '<div class="actions"><span class="pill ink" id="exam-timer">20:00</span><button class="btn btn-ghost btn-sm" data-act="cert-abort">Выйти</button></div></div>' +
      '<div class="card"><div class="row" style="margin-bottom:14px"><span class="pill">' + esc(q.topic) + '</span><div class="grow">' + progressBar(pctOf(i, qs.length)) + '</div></div>' +
      '<h2 style="font-size:21px;margin-bottom:14px">' + esc(q.q) + '</h2>' +
      q.options.map(function (o, k) {
        return '<div class="opt ' + (chosen === k ? 'sel' : '') + '" data-act="cert-pick" data-i="' + k + '"><div class="mark">' + String.fromCharCode(65 + k) + '</div>' + esc(o) + '</div>';
      }).join('') +
      '<div class="row" style="margin-top:14px"><button class="btn btn-ghost" data-act="cert-prev" ' + (i === 0 ? 'disabled' : '') + '>Назад</button>' +
      '<button class="btn btn-primary" style="margin-left:auto" data-act="cert-next">' + (i + 1 < qs.length ? 'Далее' : 'Завершить аттестацию') + '</button></div></div>';
  }
  function pageCertResult() {
    if (!S.cert.passed) { go('#/cert'); return ''; }
    return '<div class="page-head no-print"><div><div class="eyebrow">Документ</div><h1>Сертификат о допуске</h1></div>' +
      '<div class="actions"><button class="btn btn-primary" data-act="print-cert">' + ico('print') + ' Распечатать</button><a class="btn btn-ghost" href="#/cert">К аттестации</a></div></div>' +
      '<div class="cert-doc"><div class="eyebrow">ТОЛК · Академия продаж</div><h2>Сертификат</h2>' +
      '<div class="muted">подтверждает, что сотрудник</div><div style="font-family:var(--serif);font-size:26px;margin:8px 0">Павел Долгих</div>' +
      '<div class="muted">прошёл итоговую аттестацию по продукту ТОЛК</div>' +
      '<div class="seal">' + S.cert.score + '%</div>' +
      '<div class="row" style="justify-content:center;gap:26px;margin-top:8px"><span class="small muted">Результат: <b style="color:var(--ink)">' + S.cert.score + '%</b></span>' +
      '<span class="small muted">Дата: <b style="color:var(--ink)">' + esc(S.cert.date) + '</b></span><span class="small muted">Порог: <b style="color:var(--ink)">' + PASS + '%</b></span></div>' +
      '<div class="small muted" style="margin-top:20px">Допуск действует до 30.11.2026 · подтверждается обновлением базы знаний и повторной аттестацией</div>' +
      '<div class="row" style="justify-content:center;margin-top:22px;gap:40px"><div style="text-align:center"><div style="border-top:1px solid var(--line);padding-top:6px;width:180px" class="small muted">Руководитель отдела продаж</div></div><div style="text-align:center"><div style="border-top:1px solid var(--line);padding-top:6px;width:180px" class="small muted">Методист</div></div></div></div>';
  }

  /* ═════════════════════════════  ЕДИНЫЕ ЦИФРЫ  ═════════════════════════════ */
  function pageNumbers() {
    var rows = EX.numbers.rows;
    var sum = function (k) { return rows.reduce(function (a, r) { return a + (r[k] || 0); }, 0); };
    var openMismatch = EX.numbers.mismatches.filter(function (m) { return !S.mismatchDone[m.id]; });
    return '<div class="page-head"><div><div class="eyebrow">90 дней · шаг 3</div><h1>Единые цифры по объектам</h1>' +
      '<div class="lead">Один источник данных по площадям и статусам квартир: остатки, брони, цены, сроки. Сверху — сводка, ниже — расхождения с CRM, которые видно только когда цифры собраны в одном месте.</div></div>' +
      '<div class="actions"><button class="btn btn-ghost" data-act="export-numbers">' + ico('download') + ' CSV</button><a class="btn btn-primary" href="#/processes">Узкие места</a></div></div>' +
      '<div class="row small muted" style="margin-bottom:10px">Актуально на ' + esc(EX.numbers.asOf) + ' · источник: ' + esc(EX.numbers.source) + '</div>' +
      '<div class="grid g4">' +
      [['Квартир в продаже', num(sum('onSale'))], ['В брони', num(sum('reserved'))], ['Продано', num(sum('sold'))], ['Расхождений с CRM', '<span style="color:' + (openMismatch.length ? 'var(--red)' : 'var(--green)') + '">' + openMismatch.length + '</span>']].map(function (x) {
        return '<div class="card tight"><div class="kpi"><div class="num" style="font-size:26px">' + x[1] + '</div><div class="lab">' + esc(x[0]) + '</div></div></div>';
      }).join('') + '</div>' +
      '<div class="card flush" style="margin-top:16px"><table class="table"><thead><tr><th>Объект</th><th>Город</th><th class="num">Всего</th><th class="num">Продано</th><th class="num">Бронь</th><th class="num">В продаже</th><th class="num">Цена от</th><th class="num">Платёж</th><th>Сдача</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td class="strong">' + esc(r.name) + '</td><td>' + esc(r.city) + '</td><td class="num">' + num(r.total) + '</td><td class="num">' + num(r.sold) + '</td><td class="num">' + num(r.reserved) + '</td><td class="num"><b>' + num(r.onSale) + '</b></td><td class="num">' + esc(r.priceFrom) + '</td><td class="num">' + esc(r.payment) + '</td><td class="small">' + esc(r.delivery) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-title"><h3>Сверка с CRM</h3><span class="pill ' + (openMismatch.length ? 'red' : 'green') + '">' + openMismatch.length + ' открытых</span></div>' +
      EX.numbers.mismatches.map(function (m) {
        var done = !!S.mismatchDone[m.id];
        var sev = m.severity === 'high' ? 'red' : 'amber';
        return '<div class="card tight" style="margin-bottom:10px;' + (done ? 'opacity:.6;' : '') + 'border-color:' + (m.severity === 'high' ? '#efcfcb' : 'var(--line)') + '"><div class="row"><span class="pill ' + sev + '">' + (m.severity === 'high' ? 'критично' : 'средне') + '</span><b>' + esc(m.object) + ' · ' + esc(m.field) + '</b>' +
          (done ? '<span class="pill green" style="margin-left:auto">исправлено</span>' : '<button class="btn btn-ghost btn-sm" style="margin-left:auto" data-act="mismatch-fix" data-id="' + m.id + '">Исправлено</button>') + '</div>' +
          '<div class="grid g3" style="margin-top:8px"><div><div class="tiny muted">Прайс/база</div><b class="small">' + esc(m.kb) + '</b></div><div><div class="tiny muted">CRM</div><b class="small">' + esc(m.crm) + '</b></div><div><div class="tiny muted">Владелец</div><b class="small">' + esc(m.owner) + '</b></div></div>' +
          '<div class="small muted" style="margin-top:8px">Причина: ' + esc(m.cause) + '<br>Действие: ' + esc(m.action) + '</div></div>';
      }).join('') + '</div>';
  }

  /* ═════════════════════════════  КОМАНДА  ═════════════════════════════ */
  var TEAM_SORT = { key: 'certification', asc: true };
  function teamRows() { return DATA.team.slice(); }
  function pageTeam() {
    var team = teamRows();
    var avg = function (arr) { return Math.round(arr.reduce(function (a, b) { return a + b; }, 0) / arr.length); };
    var certs = team.map(function (t) { return t.certification == null ? 0 : t.certification; });
    var admitted = team.filter(function (t) { return t.certification != null && t.certification >= PASS; }).length;
    function sortVal(t, k) {
      if (k === 'progress') return Math.round(Object.keys(t.progress).reduce(function (acc, key) { return acc + t.progress[key]; }, 0) / Object.keys(t.progress).length);
      if (k === 'certification') return t.certification == null ? -1 : t.certification;
      return t[k];
    }
    var rows = team.slice().sort(function (a, b) {
      var k = TEAM_SORT.key;
      var x = sortVal(a, k), y = sortVal(b, k);
      if (typeof x === 'string') return TEAM_SORT.asc ? x.localeCompare(y) : y.localeCompare(x);
      if (x == null) x = -1; if (y == null) y = -1;
      return TEAM_SORT.asc ? x - y : y - x;
    });
    var weakByTopic = {};
    TOPICS.forEach(function (topic) {
      var vals = team.map(function (t) { return t.topics[topic]; }).filter(function (v) { return v != null; });
      if (vals.length) weakByTopic[topic] = avg(vals);
    });
    var recos = Object.keys(weakByTopic).sort(function (a, b) { return weakByTopic[a] - weakByTopic[b]; }).slice(0, 3);
    return '<div class="page-head"><div><div class="eyebrow">Руководителю</div><h1>Команда и допуск</h1>' +
      '<div class="lead">Кто допущен к консультациям, у кого проседают темы и кого доучивать. Данные — демо-команда из 12 человек.</div></div>' +
      '<div class="actions"><button class="btn btn-ghost" data-act="export-team">' + ico('download') + ' CSV</button><a class="btn btn-primary" href="#/promises">Журнал обещаний</a></div></div>' +
      '<div class="grid g4">' +
      [['Допущено', admitted + ' из ' + team.length], ['Средний балл', avg(certs) + '%'], ['Средний прогресс', avg(team.map(function (t) { return avg(Object.keys(t.progress).map(function (k) { return t.progress[k]; })); })) + '%'], ['Часов обучения', (team.reduce(function (a, t) { return a + t.hours; }, 0)).toFixed(1)]].map(function (x) {
        return '<div class="card tight"><div class="kpi"><div class="num" style="font-size:26px">' + esc(x[1]) + '</div><div class="lab">' + esc(x[0]) + '</div></div></div>';
      }).join('') + '</div>' +
      '<div class="card flush" style="margin-top:16px"><div class="card-title" style="padding:16px 18px 0"><h3>Прогресс команды</h3><span class="sub">клик по колонке — сортировка</span></div>' +
      '<div class="table-scroll"><table class="table"><thead><tr><th data-act="team-sort" data-k="name">Сотрудник</th><th>Город · роль</th><th class="num" data-act="team-sort" data-k="certification">Аттестация</th><th>Слабые темы</th><th class="num" data-act="team-sort" data-k="progress">Прогресс</th></tr></thead><tbody>' +
      rows.map(function (t) {
        var weak = Object.keys(t.topics).sort(function (a, b) { return t.topics[a] - t.topics[b]; }).slice(0, 2);
        var progAvg = avg(Object.keys(t.progress).map(function (k) { return t.progress[k]; }));
        var certTxt = t.certification == null ? '—' : t.certification + '%';
        var certCls = t.certification == null ? '' : (t.certification >= PASS ? 'green' : 'red');
        return '<tr><td class="strong">' + esc(t.name) + '</td><td class="small">' + esc(t.city) + ' · ' + esc(t.role) + '</td>' +
          '<td class="num"><span class="pill ' + certCls + '">' + certTxt + '</span></td>' +
          '<td class="small">' + weak.map(function (w) { return '<span class="pill" style="margin-right:4px">' + esc(w) + ' ' + t.topics[w] + '%</span>'; }).join('') + '</td>' +
          '<td class="num"><div class="row" style="justify-content:flex-end;gap:8px"><span class="small">' + progAvg + '%</span><div style="width:80px">' + progressBar(progAvg) + '</div></div></td></tr>';
      }).join('') + '</tbody></table></div></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-title"><h3>Кого доучить</h3><span class="sub">по слабым темам команды</span></div>' +
      '<div class="grid g3">' + recos.map(function (topic) {
        var worst = team.slice().sort(function (a, b) { return (a.topics[topic] || 99) - (b.topics[topic] || 99); })[0];
        return '<div><div class="eyebrow" style="margin-bottom:4px">' + esc(topic) + ' · средний ' + weakByTopic[topic] + '%</div>' +
          '<div class="small muted">Хуже всех: ' + esc(worst.name) + ' (' + worst.topics[topic] + '%).</div>' +
          '<div class="small" style="margin-top:4px">Программа: ' + esc(topicProgram(topic)) + '</div>' +
          '<button class="btn btn-soft btn-sm" style="margin-top:8px" data-act="assign-program" data-topic="' + esc(topic) + '">Назначить программу</button></div>';
      }).join('') + '</div></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-title"><h3>Карта знаний</h3><span class="sub">сотрудник × тема, % верных ответов</span></div>' +
      '<div class="heat"><div class="h"></div>' + TOPICS.map(function (t) { return '<div class="h">' + esc(topicShort(t)) + '</div>'; }).join('') + '</div>' +
      team.map(function (t) {
        return '<div class="heat" style="margin-top:3px"><div class="name small">' + esc(t.name) + '</div>' + TOPICS.map(function (topic) {
          var v = t.topics[topic];
          var bg = v == null ? 'var(--paper)' : v >= 85 ? 'var(--green-soft)' : v >= 65 ? '#faf1dc' : 'var(--red-soft)';
          var cl = v == null ? 'var(--muted)' : v >= 85 ? 'var(--green)' : v >= 65 ? 'var(--amber)' : 'var(--red)';
          return '<div class="cell" style="background:' + bg + ';color:' + cl + '">' + (v == null ? '—' : v) + '</div>';
        }).join('') + '</div>';
      }).join('') + '</div></div>';
  }
  function topicShort(t) {
    var map = { 'Проект и район': 'Проект', 'Квартиры и отделка': 'Квартиры', 'Паркинг и кладовые': 'Паркинг', 'Коммерция': 'Коммерция', 'Условия покупки': 'Условия', 'Регионы': 'Регионы', 'Ход строительства': 'Стройка' };
    return map[t] || t;
  }
  function topicProgram(topic) {
    if (topic === 'Проект и район' || topic === 'Квартиры и отделка' || topic === 'Паркинг и кладовые') return 'Адаптация: ЖК «Академический»';
    if (topic === 'Коммерция') return 'Коммерческие помещения';
    if (topic === 'Условия покупки') return 'Условия покупки и акции';
    return 'Проекты в Тюмени, Тобольске и Омске';
  }

  /* ═════════════════════════════  ЖУРНАЛ ОБЕЩАНИЙ  ═════════════════════════════ */
  function pagePromises() {
    var items = S.promises.slice().sort(function (a, b) { return b.ts - a.ts; });
    return '<div class="page-head"><div><div class="eyebrow">Контроль</div><h1>Журнал рискованных обещаний</h1>' +
      '<div class="lead">Каждая рискованная формулировка из тренажёра и проверки обещаний попадает сюда. Это не наказание, а подсказка: где команда обещает то, что компания не подтвердит.</div></div>' +
      '<div class="actions"><span class="pill ' + (items.filter(function (i) { return i.level === 'block'; }).length ? 'red' : 'green') + '">' + items.filter(function (i) { return i.level === 'block'; }).length + ' блокирующих</span></div></div>' +
      '<div class="split"><div class="card"><div class="card-title"><h3>События</h3><span class="sub">' + items.length + '</span></div>' +
      (items.length ? items.map(function (it) {
        return '<div style="padding:12px 0;border-bottom:1px solid var(--line-2)"><div class="row"><span class="pill ' + (it.level === 'block' ? 'red' : 'amber') + '">' + (it.level === 'block' ? 'стоп' : 'риск') + '</span><b class="small">' + esc(it.who || 'Вы') + '</b><span class="tiny muted" style="margin-left:auto">' + tsLabel(it.ts) + '</span></div>' +
          '<div style="margin-top:6px">«' + esc(it.text) + '»</div><div class="small muted">' + esc(it.why) + '</div></div>';
      }).join('') : '<div class="empty"><div class="big">Пока чисто</div><div class="small">Проверьте формулировку на «Мой день» или в тренажёре.</div></div>') + '</div>' +
      '<div class="stack"><div class="card"><div class="card-title"><h3>Правила детектора</h3><span class="sub">' + EX.riskRules.length + '</span></div>' +
      EX.riskRules.map(function (r) {
        return '<div style="padding:9px 0;border-bottom:1px solid var(--line-2)"><div class="row"><span class="risk-badge ' + (r.severity === 'block' ? 'block' : 'warn') + '">' + (r.severity === 'block' ? 'блокируется' : 'предупреждение') + '</span><b class="small">' + esc(r.title) + '</b></div><div class="small muted">' + esc(r.why) + '</div></div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="card-title"><h3>Как использовать</h3></div><ol class="points small"><li>Утром — разбор 1–2 событий на планёрке.</li><li>Если риск повторяется — обновить регламент в базе.</li><li>Для новичка — назначить тренажёр «Акция истекла».</li></ol></div></div></div>';
  }

  /* ═════════════════════════════  ПРОЦЕССЫ  ═════════════════════════════ */
  function pageProcesses() {
    var states = S.processState || {};
    var gaps = EX.processes.filter(function (p) { return (states[p.id] || p.state) !== 'ok'; });
    return '<div class="page-head"><div><div class="eyebrow">90 дней · шаг 2</div><h1>Аудит процессов и CRM</h1>' +
      '<div class="lead">Путь сделки от заявки до передачи. Где теряются часы и деньги, кто владелец и что автоматизировать в первую очередь.</div></div>' +
      '<div class="actions"><span class="pill ' + (gaps.length ? 'amber' : 'green') + '">' + gaps.length + ' узких места</span><button class="btn btn-ghost" data-act="print-page">Печать</button></div></div>' +
      '<div class="card"><div class="card-title"><h3>Карта пути клиента</h3><span class="sub">5 шагов</span></div>' +
      '<div class="timeline">' + EX.processes.map(function (p, i) {
        var st = states[p.id] || p.state;
        return '<div class="tl-item ' + (st === 'ok' ? 'done' : i === gaps.length ? 'current' : '') + '"><div><div class="tl-dot">' + (i + 1) + '</div>' + (i < EX.processes.length - 1 ? '<div class="line"></div>' : '') + '</div>' +
          '<div class="tl-body"><div class="row"><b>' + esc(p.title) + '</b><span class="pill ' + (st === 'ok' ? 'green' : 'amber') + '">' + (st === 'ok' ? 'в порядке' : 'узкое место') + '</span>' +
          '<button class="link-btn small" style="margin-left:auto" data-act="process-toggle" data-id="' + p.id + '">' + (st === 'ok' ? 'найти проблему' : 'отметить решённым') + '</button></div>' +
          '<div class="grid g4" style="margin-top:8px"><div><div class="tiny muted">Владелец</div><div class="small">' + esc(p.owner) + '</div></div>' +
          '<div><div class="tiny muted">Норма</div><div class="small">' + esc(p.time) + '</div></div>' +
          '<div><div class="tiny muted">Метрика</div><div class="small">' + esc(p.metric) + '</div></div>' +
          '<div><div class="tiny muted">Автоматизация</div><div class="small">' + esc(p.automation) + '</div></div></div>' +
          '<div class="small muted" style="margin-top:6px">Боль: ' + esc(p.pain) + '</div></div></div>';
      }).join('') + '</div></div>' +
      '<div class="grid g3" style="margin-top:16px">' +
      [['1. Один источник цифр', 'Прайс, остатки и статусы в одном месте. Расхождения видны сразу, а не после звонка клиента.'],
      ['2. Автоматизация остатков', 'Выгрузка из CRM в базу и на сайт каждые 15 минут: никто не продаёт проданное.'],
      ['3. Контроль обещаний', 'Детектор в тренажёре и подсказках: исключаем истёкшие акции и гарантии.']].map(function (x) {
        return '<div class="card"><div class="eyebrow">Гипотеза</div><h3 style="font-size:17px">' + esc(x[0]) + '</h3><p class="small muted" style="margin-top:6px">' + esc(x[1]) + '</p></div>';
      }).join('') + '</div>';
  }

  /* ═════════════════════════════  МЕТОДИСТ  ═════════════════════════════ */
  var MTAB = 'docs';
  function pageMethodist() {
    var tabs = [['docs', 'Документы'], ['drafts', 'Черновики (' + S.drafts.filter(function (d) { return d.status === 'draft'; }).length + ')'], ['upload', 'Загрузить документ'], ['log', 'Журнал']];
    var html = '<div class="page-head"><div><div class="eyebrow">Методисту</div><h1>Документы и вопросы</h1>' +
      '<div class="lead">Документ загружается — система предлагает факты и черновики вопросов с цитатами. Публикуется только то, что утвердил человек.</div></div>' +
      '<div class="actions"><span class="pill green">' + DATA.docs.length + ' документов</span><span class="pill">' + S.drafts.filter(function (d) { return d.status === 'draft'; }).length + ' черновиков</span></div></div>' +
      '<div class="chips" style="margin-bottom:16px">' + tabs.map(function (t) { return '<button class="chip ' + (MTAB === t[0] ? 'active' : '') + '" data-act="m-tab" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
    if (MTAB === 'docs') {
      html += '<div class="card flush"><table class="table"><thead><tr><th>Документ</th><th>Тип</th><th>Город</th><th>Версия</th><th>Обновлён</th><th>Доверие</th><th></th></tr></thead><tbody>' +
        DATA.docs.map(function (d) {
          var trustCls = /требует/i.test(d.trust || '') ? 'amber' : 'green';
          return '<tr><td class="strong">' + esc(d.title) + '</td><td class="small">' + esc(d.type) + '</td><td class="small">' + esc(d.city) + '</td><td class="small">' + esc(d.version) + '</td><td class="small">' + esc(d.updated) + '</td><td><span class="pill ' + trustCls + '">' + esc(d.trust) + '</span></td><td><a class="btn btn-ghost btn-sm" href="#/kb/' + d.id + '">Открыть</a></td></tr>';
        }).join('') + '</tbody></table></div>';
    } else if (MTAB === 'drafts') {
      var drafts = S.drafts.filter(function (d) { return d.status === 'draft'; });
      html += '<div class="split"><div class="card"><div class="card-title"><h3>Черновики на проверку</h3><span class="sub">' + drafts.length + '</span></div>' +
        (drafts.length ? drafts.map(function (d) {
          return '<div class="draft"><div class="q">' + esc(d.q || d.fact) + '</div><div class="meta">цитата: «' + esc(d.quote) + '» · источник: ' + esc(DOC[d.doc] ? DOC[d.doc].title : d.doc) + '</div>' +
            '<div class="row" style="margin-top:8px"><button class="btn btn-soft btn-sm" data-act="draft-approve" data-id="' + d.id + '">Утвердить</button><button class="btn btn-ghost btn-sm" data-act="draft-reject" data-id="' + d.id + '">Отклонить</button></div></div>';
        }).join('') : '<div class="empty"><div class="big">Всё проверено</div><div class="small">Новые черновики появятся после загрузки документа.</div></div>') + '</div>' +
        '<div class="stack"><div class="card"><div class="card-title"><h3>Банк вопросов</h3></div>' +
        '<div class="small"><b>' + Object.keys(QMAP).length + '</b> вопросов в ' + DATA.programs.length + ' программах</div>' +
        '<div class="small muted" style="margin-top:6px">Опубликованные черновики попадают в банк и в аттестацию после утверждения.</div></div>' +
        '<div class="card"><div class="card-title"><h3>Правило публикации</h3></div><p class="small muted">Менеджер видит только утверждённые документы и вопросы. Версия и дата обновления видны в карточке источника.</p></div></div></div>';
    } else if (MTAB === 'upload') {
      html += '<div class="split"><div class="card"><div class="card-title"><h3>Новый документ</h3><span class="sub">paste или файл</span></div>' +
        '<label class="field">Текст документа (можно вставить регламент или паспорт объекта)</label>' +
        '<textarea class="textarea" id="up-text" style="min-height:180px" placeholder="Вставьте текст документа…"></textarea>' +
        '<div class="dropzone" id="dropzone" style="margin-top:12px" data-act="up-file">Выберите .md или .txt файл — или перетащите его сюда</div>' +
        '<input type="file" id="up-file" accept=".md,.txt" style="display:none">' +
        '<div class="row" style="margin-top:12px"><button class="btn btn-primary" data-act="up-parse">Разобрать документ ' + ico('arrow') + '</button><button class="btn btn-ghost" data-act="up-sample">Вставить пример</button></div></div>' +
        '<div class="card"><div class="card-title"><h3>Что произойдёт</h3></div><ol class="points small"><li>Извлеку факты с числами, датами и условиями.</li><li>Сформирую черновики карточек и вопросов с цитатой.</li><li>Вы утверждаете — и документ появляется в базе.</li></ol><div class="ltip small">Публикуется только то, что утвердил человек: никакой автоматической публикации.</div></div></div>';
    } else {
      var hist = S.history.filter(function (h) { return h.kind === 'methodist' || h.kind === 'lesson' || h.kind === 'cert'; });
      html += '<div class="card"><div class="card-title"><h3>Журнал изменений</h3><span class="sub">' + hist.length + '</span></div>' +
        (hist.length ? hist.map(function (h) { return '<div class="row" style="padding:9px 0;border-bottom:1px solid var(--line-2)"><span class="pill">' + esc(h.kind) + '</span><div class="grow"><b class="small">' + esc(h.title) + '</b><div class="tiny muted">' + esc(h.detail) + '</div></div><span class="tiny muted">' + tsLabel(h.ts) + '</span></div>'; }).join('') : '<div class="empty"><div class="big">Пока пусто</div><div class="small">Действия методиста появятся здесь.</div></div>') + '</div>';
    }
    return html;
  }

  /* ═════════════════════════════  НАСТАВНИК  ═════════════════════════════ */
  function pageMentor() {
    var people = DATA.team.filter(function (t) { return t.role !== 'Старший менеджер'; }).slice(0, 6);
    var decided = S.mentor || {};
    var pending = people.filter(function (p) { return !decided[p.name]; });
    return '<div class="page-head"><div><div class="eyebrow">Наставнику</div><h1>Мои новички</h1>' +
      '<div class="lead">Проверьте прогресс, тренажёр и аттестацию — и только потом допускайте к самостоятельным консультациям.</div></div>' +
      '<div class="actions"><span class="pill amber">' + pending.length + ' ждут решения</span></div></div>' +
      '<div class="grid g3">' + people.map(function (p) {
        var st = decided[p.name];
        var progAvg = Math.round(Object.keys(p.progress).reduce(function (a, k) { return a + p.progress[k]; }, 0) / Object.keys(p.progress).length);
        var weak = Object.keys(p.topics).sort(function (a, b) { return p.topics[a] - p.topics[b]; })[0];
        return '<div class="card"><div class="row"><div class="avatar" style="background:#e6d8c8;color:#5a4227">' + p.name.split(' ').map(function (w) { return w[0]; }).join('') + '</div><div class="grow"><b>' + esc(p.name) + '</b><div class="tiny muted">' + esc(p.city) + ' · ' + esc(p.role) + '</div></div>' +
          (st ? '<span class="pill ' + (st === 'approved' ? 'green' : 'amber') + '">' + (st === 'approved' ? 'допущен' : 'на доработку') + '</span>' : '') + '</div>' +
          '<div class="row" style="margin:12px 0 6px"><span class="small muted">Прогресс</span><span class="small" style="margin-left:auto">' + progAvg + '%</span></div>' + progressBar(progAvg) +
          '<div class="row" style="margin-top:10px"><span class="pill">аттестация ' + p.certification + '%</span><span class="pill amber">' + esc(weak) + ' ' + p.topics[weak] + '%</span></div>' +
          '<div class="row" style="margin-top:12px">' + (st ? '<button class="btn btn-ghost btn-sm" data-act="mentor-reset" data-name="' + esc(p.name) + '">Сбросить решение</button>' : '<button class="btn btn-primary btn-sm" data-act="mentor-approve" data-name="' + esc(p.name) + '">Допустить</button><button class="btn btn-ghost btn-sm" data-act="mentor-rework" data-name="' + esc(p.name) + '">На доработку</button>') + '</div></div>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:16px"><div class="card-title"><h3>Чек-лист наставника</h3></div><div class="grid g3">' +
      [['Тренажёр', 'Все диалоги пройдены с баллом не ниже 70.'], ['Аттестация', 'Порог 80% достигнут на итоговом тесте.'], ['Документы', 'Новичок знает, где смотреть версии и доверие источников.']].map(function (x) { return '<div><b style="font-size:13px">' + esc(x[0]) + '</b><p class="small muted">' + esc(x[1]) + '</p></div>'; }).join('') + '</div></div>';
  }

  /* ═════════════════════════════  ПРОГРЕСС  ═════════════════════════════ */
  function pageMe() {
    var m = mastery(), prog = overallProgress();
    var badges = [
      { t: 'Первый тест', ok: Object.keys(S.tests).length > 0 },
      { t: 'Все карточки Академического', ok: progStats('akad-base').cardsDone === progStats('akad-base').cardsTotal },
      { t: '3 диалога', ok: Object.keys(S.cases).length >= 3 },
      { t: 'Аттестация', ok: S.cert.passed }
    ];
    return '<div class="page-head"><div><div class="eyebrow">Профиль</div><h1>Мой прогресс</h1></div><div class="actions"><button class="btn btn-ghost" data-act="reset-all">Сбросить демо</button></div></div>' +
      '<div class="split"><div class="stack"><div class="card"><div class="row" style="gap:20px">' + ring(prog, '', prog >= 100) +
      '<div><h2 style="font-size:24px">Павел Долгих · демо-новичок</h2><div class="muted small">' + ROLES[S.role].who + ' · ' + (admission().ok ? 'допущен к консультациям' : 'адаптация идёт') + '</div>' +
      '<div class="row" style="margin-top:10px"><span class="pill">' + prog + '% программы</span><span class="pill">' + Object.keys(S.cases).length + ' диалогов</span><span class="pill ' + (S.cert.passed ? 'green' : 'amber') + '">' + (S.cert.passed ? 'аттестация ' + S.cert.score + '%' : 'аттестация не сдана') + '</span></div></div></div></div>' +
      '<div class="card"><div class="card-title"><h3>Карта знаний</h3></div>' + TOPICS.map(function (t) {
        var v = m[t];
        return '<div class="bar-row"><span>' + esc(t) + '</span><div class="track"><i style="width:' + (v || 0) + '%;background:' + (v === null ? 'var(--line)' : v >= 80 ? 'var(--green)' : v >= 50 ? 'var(--amber)' : 'var(--red)') + '"></i></div><span class="val">' + (v === null ? '—' : v + '%') + '</span></div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="card-title"><h3>История</h3><span class="sub">' + S.history.length + ' событий</span></div>' +
      (S.history.length ? S.history.slice(0, 12).map(function (h) { return '<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line-2)"><span class="pill">' + esc(h.kind) + '</span><div class="grow small">' + esc(h.title) + '</div><span class="tiny muted">' + tsLabel(h.ts) + '</span></div>'; }).join('') : '<div class="empty"><div class="big">Пока пусто</div><div class="small">Начните с курса «Академический».</div></div>') + '</div></div>' +
      '<div class="stack"><div class="card"><div class="card-title"><h3>Достижения</h3></div>' + badges.map(function (b) {
        return '<div class="row" style="padding:8px 0"><span class="pill ' + (b.ok ? 'green' : '') + '">' + (b.ok ? '✓' : '—') + '</span>' + esc(b.t) + '</div>';
      }).join('') + '</div>' +
      '<div class="card"><div class="card-title"><h3>Связь с планом 90 дней</h3></div><ul class="points small"><li>Неделя 1: доступы, роли, загрузка документов.</li><li>Неделя 3: пилот на «Академическом».</li><li>К концу месяца: весь отдел на портале.</li></ul></div>' +
      '<div class="card"><div class="card-title"><h3>Данные демо</h3></div><p class="small muted">Документы — открытые источники ТОЛК. Сотрудники и результаты вымышлены. Прогресс хранится только в этом браузере.</p></div></div></div>';
  }

  /* ═════════════════════════════  ДЕЙСТВИЯ  ═════════════════════════════ */
  function actRole(role) { S.role = role; save(); go('#/day'); }
  function doAsk(q) {
    ASK.q = q;
    var res = askAnswer(q);
    ASK.res = res;
    log('ask', 'Вопрос базе: ' + q);
    rerender();
  }
  function answerPromise() {
    var el = $('#promise-input'); if (!el) return;
    var text = el.value.trim();
    if (!text) { toast('Введите формулировку', 'bad'); return; }
    var r = checkPromise(text);
    var box = $('#promise-result');
    if (box) box.innerHTML = riskHtml(text);
    if (r.level !== 'ok') {
      S.promises.unshift({ ts: Date.now(), who: 'Вы (демо)', text: text, level: r.level, why: r.rules.map(function (x) { return x.title; }).join('; ') });
      S.promises = S.promises.slice(0, 30); save();
      toast('Формулировка записана в журнал обещаний', 'bad');
    } else {
      toast('Риска не найдено', 'good');
    }
  }
  function startExam() {
    var qs = certQuestions();
    EXAM = { qs: qs, idx: 0, answers: {}, submitted: false, started: Date.now() };
    if (location.hash.indexOf('#/cert/exam') !== 0) { go('#/cert/exam'); } else { rerender(); }
    startExamTimer();
  }
  function startExamTimer() {
    clearInterval(examTimer);
    examTimer = setInterval(function () {
      if (!EXAM) { clearInterval(examTimer); return; }
      var el = $('#exam-timer');
      var left = 20 * 60 - Math.floor((Date.now() - EXAM.started) / 1000);
      if (left <= 0) {
        clearInterval(examTimer); EXAM.submitted = true; rerender(); return;
      }
      if (el) el.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    }, 1000);
  }
  function csv(name, rows) {
    var body = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(';');
    }).join('\n');
    var blob = new Blob(['\ufeff' + body], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    toast('Файл ' + name + ' сформирован', 'good');
  }
  function parseUpload(text) {
    var sents = text.split(/(?<=[.!?])\s+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 40; });
    var facts = sents.filter(function (s) { return /\d/.test(s); }).slice(0, 6);
    if (!facts.length) facts = sents.slice(0, 4);
    return facts.map(function (f, i) {
      return { id: 'd' + Date.now() + i, fact: f, quote: f, doc: 'upload', status: 'draft', q: 'Верно ли утверждение: «' + f.slice(0, 120) + '»?' };
    });
  }

  var ACTIONS = {
    'go': function (el) { go(el.dataset.href); },
    'set-role': function (el) { actRole(el.dataset.role); },
    'modal-close': function () { closeModal(); },
    'open-search': function () { openSearch(); },
    'task-done': function (el) { S.tasks[el.dataset.id] = !S.tasks[el.dataset.id]; save(); rerender(); },
    'reset-tasks': function () { S.tasks = {}; save(); rerender(); toast('План обновлён'); },
    'scroll-promise': function () { var a = $('[data-anchor="promise"]'); if (a) { a.scrollIntoView({ behavior: 'smooth', block: 'center' }); var i = $('#promise-input'); if (i) i.focus(); } },
    'promise-check': function () { answerPromise(); },
    'day-ask': function () { var v = ($('#day-ask') || {}).value || ''; if (!v.trim()) return; ASK.q = v; ASK.res = askAnswer(v); go('#/ask'); },
    'day-ask-chip': function (el) { ASK.q = el.dataset.q; ASK.res = askAnswer(el.dataset.q); go('#/ask'); },
    'ask-chip': function (el) { ASK.q = el.dataset.q; $('#ask-q').value = ASK.q; doAsk(ASK.q); },
    'ask-run': function () { var v = ($('#ask-q') || {}).value || ''; if (!v.trim()) { toast('Введите вопрос', 'bad'); return; } doAsk(v); },
    'lesson-open': function (el) { openLesson(el.dataset.pid, el.dataset.lid); },
    'lesson-done': function (el) { S.lessons[el.dataset.pid + '/' + el.dataset.lid] = true; save(); closeModal(); rerender(); toast('Урок отмечен', 'good'); },
    'card-flip': function (el) {
      var pid = el.dataset.pid, i = el.dataset.i, k = pid + '/' + i;
      S.cards[k] = !S.cards[k]; save(); rerender();
    },
    'kb-city': function (el) { KB_FILTER.city = el.dataset.v; rerender(); },
    'kb-type': function (el) { KB_FILTER.type = el.dataset.v; rerender(); },
    'quiz-pick': function (el) {
      if (!QUIZ || QUIZ.revealed) return;
      var p = PROG[QUIZ.pid], q = p.test.questions[QUIZ.idx];
      QUIZ.answers[q.id] = +el.dataset.i; QUIZ.revealed = true; rerender();
    },
    'quiz-next': function () {
      var p = PROG[QUIZ.pid];
      QUIZ.revealed = false;
      if (QUIZ.idx + 1 < p.test.questions.length) { QUIZ.idx++; rerender(); }
      else {
        var correct = p.test.questions.filter(function (q) { return QUIZ.answers[q.id] === q.correct; }).length;
        var score = Math.round(pctOf(correct, p.test.questions.length) * 100);
        var prev = S.tests[QUIZ.pid] || { attempts: 0 };
        S.tests[QUIZ.pid] = { answers: QUIZ.answers, done: true, score: score, attempts: (prev.attempts || 0) + 1, ts: Date.now() };
        save();
        log('test', 'Тест: ' + p.title + ' — ' + score + '%');
        QUIZ.done = true;
        rerender();
      }
    },
    'quiz-restart': function (el) {
      var pid = el.dataset.pid;
      QUIZ = { pid: pid, idx: 0, answers: {}, revealed: false, done: false };
      rerender();
    },
    'trn-send': function () {
      var s = scenarioById(TRN.id), step = s.steps[TRN.step];
      var ta = $('#trn-input'), text = (ta ? ta.value : '').trim();
      if (!text) { toast('Напишите ответ', 'bad'); return; }
      var res = evalAnswer(text, step);
      var penalty = 10 * trnHintsUsed(TRN.step);
      res.score = Math.max(0, res.score - penalty);
      res.penalty = penalty;
      TRN.log.push({ client: step.client, answer: text, result: res });
      TRN.results.push(res);
      TRN.step++;
      save();
      if (TRN.step >= s.steps.length) {
        TRN.done = true;
        var avg = Math.round(TRN.results.reduce(function (a, b) { return a + b.score; }, 0) / TRN.results.length);
        S.cases[TRN.id] = { score: avg, ts: Date.now() }; save();
        log('trainer', 'Диалог: ' + s.title + ' — ' + avg + ' балл');
        if (TRN.results.some(function (r) { return r.risk.level !== 'ok'; })) {
          var risky = TRN.results.filter(function (r) { return r.risk.level !== 'ok'; })[0];
          S.promises.unshift({ ts: Date.now(), who: 'Вы (демо)', text: 'Реплика в диалоге: ' + risky.risk.rules[0].title, level: risky.risk.level, why: risky.risk.rules[0].title });
          S.promises = S.promises.slice(0, 30); save();
        }
      }
      rerender();
      setTimeout(function () { var c = $('#chat'); if (c) c.scrollIntoView({ block: 'end' }); }, 50);
    },
    'trn-hint': function () {
      var s = scenarioById(TRN.id), step = s.steps[TRN.step];
      var box = $('#trn-hint'); if (!box) return;
      if (!TRN.hintLevel) TRN.hintLevel = 0;
      var used = trnHintsUsed(TRN.step);
      var h = (step.hints || [])[Math.min(used, (step.hints || []).length - 1)] || 'Смотрите документ в источнике.';
      box.innerHTML = '<div class="ltip" style="margin-top:10px"><b>Подсказка ' + (used + 1) + '.</b> ' + esc(h) + '</div>';
      TRN.hints[TRN.step] = used + 1;
    },
    'trn-restart': function () { TRN = null; rerender(); },
    'promise-from-tr': function () { go('#/day'); setTimeout(function () { var a = $('[data-anchor="promise"]'); if (a) a.scrollIntoView({ block: 'center' }); }, 120); },
    'go-promises': function () { go('#/promises'); },
    'cert-start': function () { startExam(); },
    'cert-pick': function (el) { EXAM.answers[EXAM.qs[EXAM.idx].q.id] = +el.dataset.i; rerender(); },
    'cert-prev': function () { if (EXAM.idx > 0) { EXAM.idx--; rerender(); } },
    'cert-next': function () {
      if (EXAM.idx + 1 < EXAM.qs.length) { EXAM.idx++; rerender(); }
      else { clearInterval(examTimer); EXAM.submitted = true; rerender(); }
    },
    'cert-abort': function () { clearInterval(examTimer); EXAM = null; go('#/cert'); },
    'print-cert': function () { window.print(); },
    'print-page': function () { window.print(); },
    'export-numbers': function () {
      csv('tolk-edinye-cifry.csv', [['Объект', 'Город', 'Всего', 'Продано', 'Бронь', 'В продаже', 'Цена от', 'Сдача']].concat(
        EX.numbers.rows.map(function (r) { return [r.name, r.city, r.total, r.sold, r.reserved, r.onSale, r.priceFrom, r.delivery]; })
      ));
      log('numbers', 'Выгрузка единых цифр в CSV');
    },
    'export-team': function () {
      csv('tolk-komanda.csv', [['Сотрудник', 'Город', 'Роль', 'Аттестация', 'Слабые темы']].concat(
        DATA.team.map(function (t) {
          var weak = Object.keys(t.topics).sort(function (a, b) { return t.topics[a] - t.topics[b]; }).slice(0, 2).join(', ');
          return [t.name, t.city, t.role, t.certification + '%', weak];
        })
      ));
      log('team', 'Выгрузка команды в CSV');
    },
    'team-sort': function (el) {
      var k = el.dataset.k;
      if (TEAM_SORT.key === k) TEAM_SORT.asc = !TEAM_SORT.asc; else { TEAM_SORT.key = k; TEAM_SORT.asc = true; }
      rerender();
    },
    'mismatch-fix': function (el) { S.mismatchDone[el.dataset.id] = true; save(); log('numbers', 'Расхождение исправлено: ' + el.dataset.id); rerender(); toast('Отмечено как исправленное', 'good'); },
    'assign-program': function (el) { toast('Программа по теме «' + el.dataset.topic + '» назначена новичку', 'good'); log('head', 'Назначена программа', el.dataset.topic); },
    'process-toggle': function (el) {
      var id = el.dataset.id;
      var p = EX.processes.filter(function (x) { return x.id === id; })[0];
      var cur = S.processState[id] || p.state;
      S.processState[id] = cur === 'ok' ? 'gap' : 'ok'; save(); rerender();
    },
    'm-tab': function (el) { MTAB = el.dataset.tab; rerender(); },
    'up-sample': function () {
      var ta = $('#up-text'); if (!ta) return;
      ta.value = 'Регламент бронирования. Квартиру можно забронировать на срок от 3 до 14 дней. Предоплата по брони — 50 000 ₽, она учитывается в стоимости квартиры. После заявки менеджер перезванивает в течение 30 минут. Бронь продлевается один раз по согласованию с руководителем. При отказе клиента предоплата возвращается в течение 5 рабочих дней.';
    },
    'up-file': function () { var f = $('#up-file'); if (f) f.click(); },
    'up-parse': function () {
      var ta = $('#up-text'), text = (ta ? ta.value : '').trim();
      if (text.length < 60) { toast('Вставьте текст документа (минимум абзац)', 'bad'); return; }
      var drafts = parseUpload(text);
      S.drafts = drafts.concat(S.drafts);
      S.uploads.push({ ts: Date.now(), size: text.length, facts: drafts.length });
      save();
      log('methodist', 'Загружен документ: ' + drafts.length + ' черновиков фактов', text.slice(0, 90) + '…');
      MTAB = 'drafts';
      rerender();
      toast('Сформировано ' + drafts.length + ' черновиков', 'good');
    },
    'draft-approve': function (el) {
      var id = el.dataset.id;
      S.drafts.forEach(function (d) { if (d.id === id) d.status = 'approved'; });
      save(); log('methodist', 'Утверждён вопрос', id); rerender(); toast('Вопрос опубликован в банк', 'good');
    },
    'draft-reject': function (el) {
      var id = el.dataset.id;
      S.drafts.forEach(function (d) { if (d.id === id) d.status = 'rejected'; });
      save(); rerender(); toast('Отклонено');
    },
    'mentor-approve': function (el) { S.mentor[el.dataset.name] = 'approved'; save(); log('mentor', 'Допуск: ' + el.dataset.name); rerender(); toast('Допуск оформлен', 'good'); },
    'mentor-rework': function (el) { S.mentor[el.dataset.name] = 'rework'; save(); rerender(); toast('Отправлено на доработку'); },
    'mentor-reset': function (el) { delete S.mentor[el.dataset.name]; save(); rerender(); },
    'reset-all': function () {
      openModal('Сбросить демо?', '<p class="small">Прогресс, журналы и черновики вернутся к начальному состоянию. Это действие нельзя отменить.</p>',
        '<button class="btn btn-ghost" data-act="modal-close">Отмена</button><button class="btn btn-primary" data-act="reset-confirm">Сбросить</button>');
    },
    'reset-confirm': function () { localStorage.removeItem(KEY); location.hash = '#/day'; location.reload(); }
  };

  /* ── поиск (модалка) ── */
  function openSearch() {
    openModal('Поиск по Академии',
      '<input class="input" id="search-input" placeholder="Документ, вопрос, тема, сотрудник…" autofocus>' +
      '<div id="search-results" style="margin-top:12px"></div>',
      '<span class="small muted">Esc — закрыть · Enter — открыть первый результат</span>');
    var inp = $('#search-input');
    inp.focus();
    inp.addEventListener('input', function () { renderSearch(inp.value); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = $('#search-results [data-act]');
        if (first) first.click();
      }
    });
    renderSearch('');
  }
  function matchText(text, q) {
    var qn = norm(q);
    if (!qn) return true;
    var tn = norm(text);
    if (tn.indexOf(qn) >= 0) return true;
    var toks = qn.split(' ').filter(function (w) { return w.length > 2; });
    return toks.length > 0 && toks.every(function (w) { return tn.indexOf(w) >= 0; });
  }
  function renderSearch(q) {
    var out = $('#search-results'); if (!out) return;
    var qn = norm(q);
    var results = [];
    if (!qn) {
      results = [
        { k: 'Страница', t: 'Мой день', d: 'план, темы, обещания', href: '#/day' },
        { k: 'Страница', t: 'База знаний', d: DATA.docs.length + ' документов', href: '#/kb' },
        { k: 'Страница', t: 'Тренажёр диалога', d: allScenarios().length + ' сценариев', href: '#/trainer' },
        { k: 'Страница', t: 'Единые цифры', d: 'сверка с CRM', href: '#/numbers' }
      ];
    } else {
      DATA.docs.forEach(function (d) {
        if (matchText(d.title + ' ' + d.plain, q)) results.push({ k: 'Документ', t: d.title, d: d.type + ' · ' + d.version, href: '#/kb/' + d.id });
      });
      DATA.programs.forEach(function (p) {
        if (matchText(p.title + ' ' + p.subtitle, q)) results.push({ k: 'Программа', t: p.title, d: p.audience, href: '#/learn/' + p.id });
        p.test.questions.forEach(function (qq) {
          if (matchText(qq.q + ' ' + (qq.options || []).join(' '), q)) results.push({ k: 'Вопрос', t: qq.q, d: p.title, href: '#/learn/' + p.id + '/test' });
        });
      });
      EX.scenarios.forEach(function (s) {
        if (matchText(s.title + ' ' + s.situation, q)) results.push({ k: 'Тренажёр', t: s.title, d: s.situation, href: '#/trainer/' + s.id });
      });
      DATA.docs.forEach(function (d) {
        d.sections.forEach(function (sec) {
          if (results.length > 24) return;
          if (matchText(sec.body, q) && !results.some(function (r) { return r.t === d.title; })) {
            var sent = sec.body.split(/(?<=[.!?])\s+/).filter(function (x) { return matchText(x, q); })[0] || '';
            if (sent) results.push({ k: 'Фрагмент', t: d.title + ' · ' + sec.h, d: sent.slice(0, 120), href: '#/kb/' + d.id });
          }
        });
      });
    }
    out.innerHTML = results.length ? results.slice(0, 12).map(function (r) {
      return '<div class="search-res" data-act="go" data-href="' + r.href + '"><span class="k">' + esc(r.k) + '</span><div><b style="font-size:13.5px">' + esc(r.t) + '</b><div class="small muted">' + esc(r.d || '') + '</div></div></div>';
    }).join('') : '<div class="empty small">Ничего не нашлось. Попробуйте «акция», «паркинг», «маткапитал».</div>';
  }

  /* ── live-биндинги ── */
  function bindPage(r) {
    var kbq = $('#kb-q');
    if (kbq) {
      kbq.addEventListener('input', function () { KB_FILTER.q = kbq.value; });
      kbq.addEventListener('keydown', function (e) { if (e.key === 'Enter') rerender(); });
    }
    var pi = $('#promise-input');
    if (pi) {
      pi.addEventListener('input', function () { var box = $('#promise-result'); if (box) box.innerHTML = riskHtml(pi.value); });
    }
    var ti = $('#trn-input');
    if (ti) {
      ti.addEventListener('input', function () {
        var s = scenarioById(TRN.id); if (!s) return;
        var step = s.steps[Math.min(TRN.step, s.steps.length - 1)];
        var holder = ti.parentElement.querySelector('.risk-live');
        if (holder) holder.outerHTML = riskHtml(ti.value);
      });
    }
    var uf = $('#up-file');
    if (uf) {
      uf.addEventListener('change', function () {
        var f = uf.files[0]; if (!f) return;
        var fr = new FileReader();
        fr.onload = function () { var ta = $('#up-text'); if (ta) { ta.value = String(fr.result); } };
        fr.readAsText(f);
      });
    }
    var dz = $('#dropzone');
    if (dz) {
      ['dragenter', 'dragover'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add('over'); }); });
      ['dragleave', 'drop'].forEach(function (ev) { dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove('over'); }); });
      dz.addEventListener('drop', function (e) {
        var f = e.dataTransfer.files && e.dataTransfer.files[0]; if (!f) return;
        var fr = new FileReader();
        fr.onload = function () { var ta = $('#up-text'); if (ta) ta.value = String(fr.result); };
        fr.readAsText(f);
      });
    }
    var ask = $('#ask-q');
    if (ask) ask.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ACTIONS['ask-run'](); } });
    var dayAsk = $('#day-ask');
    if (dayAsk) dayAsk.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ACTIONS['day-ask'](); } });
    if (r.path === 'cert' && r.parts[0] === 'exam' && EXAM && !EXAM.submitted) startExamTimer();
  }

  /* ── глобальные обработчики ── */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.dataset.act;
    if (ACTIONS[act]) {
      if (el.tagName === 'A' && act !== 'go') return;
      e.preventDefault();
      ACTIONS[act](el, e);
    }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); openSearch();
    }
    if (e.key === 'Escape') closeModal();
  });
  window.addEventListener('hashchange', function () { QUIZ = null; if (route().path !== 'trainer') TRN = null; render(); });

  /* ── старт ── */
  if (!location.hash) location.hash = '#/day';
  render();
})();
