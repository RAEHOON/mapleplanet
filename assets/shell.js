/* 플래닛 도우미 — 사이드바
   <body> 첫 자식으로 <script src="assets/shell.js"></script> 를 두면
   사이드바를 꽂고, 지금 페이지 메뉴를 칠하고, 오늘·누적 방문자 수를 채웁니다. */
(function () {
  'use strict';

  var ICON = {
    home: '<path d="M4 11 L12 4 l8 7"/><path d="M6 10 v10 h12 V10"/><path d="M10 20 v-6 h4 v6"/>',
    calc: '<path d="M12 4 v16"/><path d="M8 20 h8"/><path d="M4.5 7 h15"/><circle cx="12" cy="6" r="1.2"/><path d="M4.5 7 L2 13 h5 Z"/><path d="M19.5 7 L17 13 h5 Z"/>',
    timer: '<path d="M6 3 h12"/><path d="M6 21 h12"/><path d="M7.5 3 v3.5 a4.5 4.5 0 0 0 2.2 3.9 L12 12 l2.3 -1.6 A4.5 4.5 0 0 0 16.5 6.5 V3"/><path d="M7.5 21 v-3.5 a4.5 4.5 0 0 1 2.2 -3.9 L12 12 l2.3 1.6 A4.5 4.5 0 0 1 16.5 17.5 V21"/>',
    settle: '<circle cx="12" cy="6.5" r="3.8"/><path d="M12 10.3 v3.2"/><path d="M12 13.5 L5 17"/><path d="M12 13.5 v3.5"/><path d="M12 13.5 L19 17"/><circle cx="5" cy="19.3" r="2"/><circle cx="12" cy="19.3" r="2"/><circle cx="19" cy="19.3" r="2"/>',
    game: '<path d="M6 3 v18"/><path d="M13 3 v18"/><path d="M6 7 h7"/><path d="M6 12 h7"/><path d="M6 17 h7"/><circle cx="19" cy="6.5" r="2.2"/><circle cx="19" cy="17.5" r="2.2"/>'
  };
  var MENU = [
    ['index.html', '홈', 'home'],
    ['calculator.html', '메소 환율 계산기', 'calc'],
    ['timer.html', '유혹 타이머', 'timer'],
    ['settle.html', '정산하기', 'settle'],
    ['game.html', '사다리 · 핀볼 · 경주', 'game']
  ];

  var file = location.pathname.split('/').pop() || 'index.html';
  if (file.indexOf('.') < 0) file += '.html';           // Vercel 의 깔끔한 주소(/calculator)

  function svg(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
           'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';
  }

  var links = MENU.map(function (m) {
    var on = m[0] === file;
    return '<a class="side-link' + (on ? ' on' : '') + '" href="' + m[0] + '"' +
           (on ? ' aria-current="page"' : '') + '>' + svg(m[2]) + '<span>' + m[1] + '</span></a>';
  }).join('');

  var side = document.createElement('aside');
  side.className = 'side';
  side.innerHTML =
    '<a class="side-brand" href="index.html"><b>플래닛 도우미</b><span>넥슨.kr</span></a>' +
    '<nav class="side-nav" aria-label="도구">' + links + '</nav>' +
    '<div class="side-visits" data-visits hidden>' +
      '<div><span>오늘</span><b data-visit="today">0</b></div>' +
      '<div><span>누적</span><b data-visit="total">0</b></div>' +
    '</div>';

  document.body.classList.add('app');
  document.body.insertBefore(side, document.body.firstChild);

  // 모바일 가로 메뉴에서 지금 페이지가 보이게
  var cur = side.querySelector('.side-link.on');
  if (cur && side.scrollWidth > side.clientWidth) side.scrollLeft = cur.offsetLeft - 12;

  // 방문 기록 — 서버가 같은 사람은 하루 한 번만 셉니다. 응답이 없으면 칸을 숨겨 둡니다.
  if (window.fetch) {
    fetch('/api/visit', { method: 'POST' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || typeof d.today !== 'number') return;
        // 사이드바와 홈 머리 등 [data-visits] 상자를 모두 채웁니다
        document.querySelectorAll('[data-visit="today"]').forEach(function (b) { b.textContent = d.today.toLocaleString('ko-KR'); });
        document.querySelectorAll('[data-visit="total"]').forEach(function (b) { b.textContent = d.total.toLocaleString('ko-KR'); });
        document.querySelectorAll('[data-visits]').forEach(function (b) { b.hidden = false; });
      })
      .catch(function () {});
  }
})();
