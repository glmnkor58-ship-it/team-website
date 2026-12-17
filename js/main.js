/* ㈜펜테크 리뉴얼 사이트 - 공통 스크립트
   0) 행사 띠 닫기, 첫 화면 전환 효과, 스크롤하면 나타나는 효과, 맨 위로 버튼
   1) 상단 메뉴·펼침 메뉴, 하단 메뉴 열고 닫기  2) 탭 전환(뒤로가기 포함)·협약사 지역 고르기·인증서 크게 보기  3) 자주 묻는 질문 검색·열고 닫기
   4) 옥상남TV 영상 문제별 분류  5) 문의 폼 입력 확인 (서버 전송 없음)
   영어판(en/*.html, <html lang="en">)에서는 같은 기능에 영어 안내 문구를 씀 */
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const EN = document.documentElement.lang === 'en';
  const L = (ko, en) => (EN ? en : ko);   // 한국어판 문구, 영어판 문구

  // 언어 바꾸기(KO / EN): 보고 있던 탭(#wall 등)을 그대로 열어 줌
  $$('.lang a:not([aria-current])').forEach((a) => a.addEventListener('click', () => {
    if (location.hash) a.href = a.getAttribute('href').split('#')[0] + location.hash;
  }));

  /* 0) 맨 위 행사 띠 닫기 */
  const strip = $('#event-strip');
  if (strip) $('.x', strip).addEventListener('click', () => { strip.hidden = true; });

  // 메인 첫 화면 행사 팝업: 닫기 전에는 뒤 화면을 누를 수 없음. '오늘 하루 보지 않기'는 오늘 날짜를 기억함
  const promo = $('#promo');
  if (promo && promo.showModal) {
    const KEY = 'pentech-promo-hide';
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    let hidden = false;
    try { hidden = localStorage.getItem(KEY) === today; } catch (err) {}
    if (!hidden) {
      promo.showModal();
      promo.focus();   // 처음엔 팝업 전체에 초점 (Tab을 누르면 신청하기 버튼부터)
      $('.promo-close', promo).addEventListener('click', () => promo.close());
      promo.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); promo.close(); } });   // Esc도 닫기 (바깥을 눌러서는 안 닫힘)
      $('.promo-today', promo).addEventListener('click', () => {
        try { localStorage.setItem(KEY, today); } catch (err) {}
        promo.close();
      });
    }
  }

  // 스크롤해서 화면에 들어오면 부드럽게 나타나기
  // 숫자로 보는 기술: 화면에 보이면 0에서 목표 숫자까지 올라감 (글자는 원래 HTML에 그대로 있음)
  const nums = $$('.stats .num');
  if (nums.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const run = (el) => {
      const m = el.textContent.match(/^(\D*)(\d+)(.*)$/); if (!m) return;
      const to = +m[2], t0 = performance.now();
      const tick = (t) => { const k = Math.min(1, (t - t0) / 1200); el.textContent = m[1] + Math.round(to * (1 - Math.pow(1 - k, 3))) + m[3]; if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    const nio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { nio.unobserve(e.target); run(e.target); } }), { threshold: .6 });
    nums.forEach((el) => nio.observe(el));
  }

  const reveals = $$('.reveal');
  if (reveals.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.15 });
    reveals.forEach((el) => io.observe(el));
  }

  // 첫 화면: 스크롤하면 슬로건 → "무엇을 찾으시나요?" 검색으로 바뀜
  const hero = $('#hero');
  if (hero && 'requestAnimationFrame' in window) {
    document.documentElement.classList.add('js-hero');
    const stage = $('.hero-stage', hero);
    const find = $('.hero-find', hero);
    const span = () => Math.max(1, hero.offsetHeight - stage.offsetHeight);
    let ticking = false;
    const update = () => {
      ticking = false;
      const p = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / span()));
      hero.style.setProperty('--p', p.toFixed(3));
      const on = p > 0.15;
      hero.classList.toggle('step2', on);
      // 보이지 않는 장면은 키보드·화면낭독기에서도 건너뜀
      $('.hero-intro', hero).setAttribute('aria-hidden', on);
      find.setAttribute('aria-hidden', !on);
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
    // "아래로 내려 보세요"를 누르거나 키보드로 검색칸에 오면 검색 장면으로 이동
    const goFind = () => window.scrollTo({ top: window.scrollY + hero.getBoundingClientRect().top + span() * 0.45, behavior: 'smooth' });
    const hint = $('.scroll-hint', hero);
    if (hint) hint.addEventListener('click', (e) => { e.preventDefault(); goFind(); });
    find.addEventListener('focusin', () => { if (!hero.classList.contains('step2')) goFind(); });
  }

  /* 0-1) 맨 위로 버튼 - 400px 이상 내리면 나타나고, 누르면 부드럽게(움직임 줄이기 설정이면 바로) 맨 위로 */
  const toTop = $('.to-top');
  if (toTop) {
    const showTop = () => toTop.classList.toggle('show', window.scrollY >= 400);
    window.addEventListener('scroll', showTop, { passive: true });
    showTop();
    toTop.addEventListener('click', () => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
      const logo = $('.top .logo');
      if (logo) logo.focus({ preventScroll: true });   // 버튼이 숨으므로 키보드 초점은 맨 위 로고로
    });
  }

  // 첫 화면 슬라이드: 화살표·점·옆으로 밀기로 넘기고, 6초마다 자동으로 넘어감 (멈춤 버튼, 검색 장면에서는 멈춤)
  const slider = $('.hero-slides');
  if (slider) {
    const slides = $$('.slide', slider);
    const dots = $$('.sl-dots button', slider);
    const pauseBtn = $('.sl-pause', slider);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = 0;
    let paused = reduce;   // 움직임 줄이기 설정이면 자동으로 넘기지 않음
    let hold = false;      // 마우스를 올리거나 키보드로 안에 있을 때는 잠시 멈춤
    document.documentElement.classList.add('js-slides');
    const go = (i) => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => {
        s.classList.toggle('is-on', k === cur);
        s.setAttribute('aria-hidden', k !== cur);
        $$('a,button', s).forEach((a) => { a.tabIndex = k === cur ? 0 : -1; });
      });
      dots.forEach((d, k) => d.setAttribute('aria-current', k === cur));
    };
    const setPaused = (p) => {
      paused = p;
      pauseBtn.classList.toggle('paused', p);
      pauseBtn.setAttribute('aria-label', p ? L('자동 넘김 다시 시작', 'Resume auto-play') : L('자동 넘김 멈추기', 'Pause auto-play'));
    };
    $('.sl-arrow.prev', slider).addEventListener('click', () => go(cur - 1));
    $('.sl-arrow.next', slider).addEventListener('click', () => go(cur + 1));
    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
    pauseBtn.addEventListener('click', () => setPaused(!paused));
    slider.addEventListener('mouseenter', () => { hold = true; });
    slider.addEventListener('mouseleave', () => { hold = false; });
    slider.addEventListener('focusin', () => { hold = true; });
    slider.addEventListener('focusout', () => { hold = false; });
    // 휴대폰: 옆으로 밀면 넘어감 (위아래로 내리는 건 그대로 검색 장면으로)
    let sx = null, sy = 0;
    slider.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    slider.addEventListener('touchend', (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
      sx = null;
    });
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') go(cur + 1);
      else if (e.key === 'ArrowLeft') go(cur - 1);
    });
    setPaused(paused);
    go(0);
    setInterval(() => {
      const heroEl = $('#hero');
      if (paused || hold || document.hidden || (heroEl && heroEl.classList.contains('step2'))) return;
      go(cur + 1);
    }, 6000);
  }

  // 메인 첫 화면 몰입 모드: 첫 화면(슬라이드)에서는 위 띠와 메뉴를 숨기고, 검색 장면부터 내려옴
  const topbar = $('#topbar');
  const heroBox = $('#hero');
  if (topbar && heroBox && document.documentElement.classList.contains('js-hero')) {
    const root = document.documentElement;
    root.classList.add('immersive');
    // 마우스로 메뉴를 눌렀거나 '맨 위로' 버튼이 로고에 초점을 줘도, 첫 화면으로 올라오면 메뉴는 숨김.
    // 키보드(Tab)로 메뉴 안에 있을 때만 첫 화면에서도 보이게 함
    let kbInBar = false;
    const updBar = () => {
      // 첫 화면에서 한 번 내려 "무엇을 찾으시나요?" 장면이 되면(첫 화면 효과와 같은 기준 15%) 메뉴가 내려옴
      const hr = heroBox.getBoundingClientRect();
      const stageH = $('.hero-stage', heroBox).offsetHeight;
      const p = -hr.top / Math.max(1, heroBox.offsetHeight - stageH);
      const below = p > 0.15 || hr.bottom <= window.innerHeight + 2;
      root.classList.toggle('bar-on', below || kbInBar);
      // 메뉴 아래에 아직 첫 화면 사진이 있으면 남색 메뉴, 더 내려가면 흰색 반투명 메뉴
      root.classList.toggle('bar-over-hero', heroBox.getBoundingClientRect().bottom > topbar.offsetHeight);
      // 펼침 판(최대 약 230px) 아래에 흰 검색창이나 첫 화면 아래 흰 바탕이 없을 때만 판도 메뉴처럼 더 투명하게
      const subEnd = topbar.offsetHeight + 230;
      // 검색창은 나타날 때 아래에서 올라오므로(transform) 움직임이 끝난 자리로 계산
      const stage = $('.hero-stage', heroBox);
      let findTop = 0;
      for (let el = $('.hero-find .search', heroBox); el && el !== stage; el = el.offsetParent) findTop += el.offsetTop;
      findTop += stage.getBoundingClientRect().top;
      root.classList.toggle('bar-sub-clear', p > 0.15 && hr.bottom > subEnd && findTop > subEnd);
    };
    window.addEventListener('scroll', updBar, { passive: true });
    window.addEventListener('resize', updBar);
    topbar.addEventListener('focusin', (e) => {
      let kb = false;
      try { kb = e.target.matches(':focus-visible'); } catch (err) {}
      kbInBar = kb;
      updBar();
    });
    topbar.addEventListener('focusout', () => setTimeout(() => {
      if (!topbar.contains(document.activeElement)) kbInBar = false;
      updBar();
    }, 0));
    // 메뉴를 마우스로 누르면 키보드 표시는 끔
    topbar.addEventListener('pointerdown', () => { kbInBar = false; });
    updBar();
  }

  /* 루프가드 7공정 3D 모형 (공법소개 › 지붕)
     - 넓은 화면: 이 칸을 지나며 아래로 내릴수록 층이 펼쳐짐 / 좁은 화면·직접 조작: '펼치기' 막대
     - 모형을 끌거나(마우스·터치 좌우) 화살표 키로 돌려 보기, 목록을 누르면 그 단계까지만 쌓아서 보여 줌 */
  const rg = $('#rg3d');
  if (rg) {
    const root = document.documentElement;
    root.classList.add('js-rg3d');
    const view = $('.rg3d-view', rg);
    const range = $('#rg3d-open', rg);
    const items = $$('.rg3d-list li', rg);
    const layers = $$('.rg-layer', rg);
    const START = { rx: 58, rz: -38 };
    let rx = START.rx, rz = START.rz, e = 0.35;
    const wide = () => window.matchMedia('(min-width: 901px)').matches;
    const setAngle = () => { rg.style.setProperty('--rx', rx + 'deg'); rg.style.setProperty('--rz', rz + 'deg'); };
    const setOpen = (v, from) => {
      e = Math.min(1, Math.max(0, v));
      rg.style.setProperty('--e', e.toFixed(3));
      if (from !== 'range') range.value = Math.round(e * 100);
      // 펼쳐진 만큼 아래층부터 차례로 표시, 가장 최근 층을 강조
      const n = Math.min(7, Math.floor(e * 8 + 0.0001));
      items.forEach((li) => {
        const i = +li.dataset.i;
        li.classList.toggle('done', i <= n);
        li.classList.toggle('now', i === n);
      });
      // 고른 단계까지만 그림에 쌓이고, 그 위 단계는 숨김 (시공 순서대로 한 층씩 올라감)
      layers.forEach((l, i) => { l.classList.toggle('now', i === n); l.classList.toggle('off', i > n); });
    };
    // 넓은 화면에서는 스크롤 위치로 펼침
    const onScroll = () => {
      if (!wide() || rg.closest('[hidden]')) return;
      const r = rg.getBoundingClientRect();
      const span = Math.max(1, rg.offsetHeight - window.innerHeight * 0.75);
      const p = Math.min(1, Math.max(0, (96 - r.top) / span));
      setOpen(p, 'scroll');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    range.addEventListener('input', () => setOpen(range.value / 100, 'range'));
    // 목록을 누르면 그 층까지 펼침
    items.forEach((li) => $('button', li).addEventListener('click', () => setOpen((+li.dataset.i + 0.5) / 8)));
    // 끌어서 돌리기
    let drag = null;
    view.addEventListener('pointerdown', (ev) => {
      drag = { x: ev.clientX, y: ev.clientY, rx, rz, mouse: ev.pointerType === 'mouse' };
      view.classList.add('dragging');
      try { view.setPointerCapture(ev.pointerId); } catch (err) {}
    });
    view.addEventListener('pointermove', (ev) => {
      if (!drag) return;
      rz = drag.rz + (ev.clientX - drag.x) * 0.4;
      if (drag.mouse) rx = Math.min(80, Math.max(20, drag.rx - (ev.clientY - drag.y) * 0.3));
      setAngle();
    });
    const endDrag = () => { drag = null; view.classList.remove('dragging'); };
    view.addEventListener('pointerup', endDrag);
    view.addEventListener('pointercancel', endDrag);
    view.addEventListener('keydown', (ev) => {
      const k = ev.key;
      if (k === 'ArrowLeft') rz -= 8;
      else if (k === 'ArrowRight') rz += 8;
      else if (k === 'ArrowUp') rx = Math.max(20, rx - 6);
      else if (k === 'ArrowDown') rx = Math.min(80, rx + 6);
      else return;
      ev.preventDefault();
      setAngle();
    });
    $('.rg3d-reset', rg).addEventListener('click', () => { rx = START.rx; rz = START.rz; setAngle(); });
    setAngle();
    setOpen(e);
    onScroll();
  }

  /* 1) 상단 메뉴 - ☰ 메뉴 열고 닫기 + 대분류별 펼침 메뉴 (마우스·터치·키보드) */
  const menuBtn = $('.menu-btn');
  const gnb = $('.gnb');
  const subItems = $$('.gnb .has-sub');
  const setSub = (li, open) => {
    li.classList.toggle('open', open);
    $('.sub-btn', li).setAttribute('aria-expanded', open);
  };
  const closeSubs = (except) => subItems.forEach((li) => { if (li !== except) setSub(li, false); });
  const setMenu = (open) => {
    if (!menuBtn || !gnb) return;
    gnb.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? L('메뉴 닫기', 'Close menu') : L('메뉴 열기', 'Open menu'));
    menuBtn.textContent = open ? '✕' : '☰';
    if (!open) closeSubs();
  };
  if (menuBtn && gnb) {
    menuBtn.addEventListener('click', () => setMenu(!gnb.classList.contains('open')));
  }
  subItems.forEach((li) => {
    const btn = $('.sub-btn', li);
    const links = $$('.sub a', li);
    // 화살표 버튼: 누르면 열고 닫기 (다른 대분류는 닫음)
    btn.addEventListener('click', () => {
      const open = !li.classList.contains('open');
      closeSubs(li);
      setSub(li, open);
    });
    li.addEventListener('keydown', (e) => {
      // Esc: 펼침 메뉴를 닫고 화살표 버튼으로 돌아감
      if (e.key === 'Escape' && li.classList.contains('open')) {
        e.preventDefault();
        e.stopPropagation();
        setSub(li, false);
        btn.focus();
        return;
      }
      // 화살표 버튼에서 ↓: 열고 첫 항목으로 / 하위 항목에서 ↑↓: 위아래 이동
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const i = links.indexOf(document.activeElement);
      if (document.activeElement === btn && e.key === 'ArrowDown') {
        e.preventDefault();
        closeSubs(li);
        setSub(li, true);
        links[0].focus();
      } else if (i >= 0) {
        e.preventDefault();
        links[(i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
      }
    });
    // 키보드로 이 대분류 밖으로 나가면 닫기
    li.addEventListener('focusout', (e) => { if (e.relatedTarget && !li.contains(e.relatedTarget)) setSub(li, false); });
    // 마우스를 다른 대분류에 올리면 버튼으로 열어 둔 메뉴는 닫기
    li.addEventListener('mouseenter', () => closeSubs(li));
  });
  // 메뉴 바깥을 누르면 펼침 메뉴 닫기
  document.addEventListener('click', (e) => { if (!e.target.closest('.gnb .has-sub')) closeSubs(); });
  if (gnb) {
    // 메뉴에서 항목을 고르면 닫기 (같은 쪽 안의 탭·구역으로 갈 때 메뉴가 화면을 가리지 않게)
    gnb.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    // ☰ 메뉴가 열려 있을 때 Esc: 메뉴를 닫고 ☰ 버튼으로 돌아감
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !gnb.classList.contains('open')) return;
      if (!gnb.contains(document.activeElement) && document.activeElement !== menuBtn) return;
      setMenu(false);
      menuBtn.focus();
    });
  }

  /* 1-2) 하단 메뉴 - 휴대폰에서는 대분류만 보이고, 누르면 그 아래 목록이 열리고 닫힘
     (.js가 붙어야 접히므로 스크립트가 꺼져 있으면 목록이 모두 보임) */
  const footMenu = $('.foot-menu');
  if (footMenu) {
    footMenu.classList.add('js');
    $$('.fm-btn', footMenu).forEach((b) => b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open);
      b.closest('.fm-col').classList.toggle('open', open);
    }));
  }

  /* 2) 탭 전환 (공법소개, 시공사례, 회사소개, 고객지원, 문의) - 주소의 #이름으로 바로 열 수 있음
     탭을 누르면 주소에 #이름이 새로 쌓여 뒤로가기로 앞의 탭으로 돌아감 (화살표 키로 옮길 때는 쌓지 않음) */
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list);
    const show = (tab, mode) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = true;
      });
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = false;
      const h = tab.dataset.hash;
      if (mode && h && location.hash !== '#' + h) {
        try { history[mode === 'push' ? 'pushState' : 'replaceState'](null, '', '#' + h); } catch (err) { /* 미리보기 화면에서는 주소를 못 바꿀 수 있음 */ }
      }
      list.dispatchEvent(new CustomEvent('tabchange', { detail: h }));
    };
    tabs.forEach((t) => {
      t.addEventListener('click', () => show(t, 'push'));
      t.addEventListener('keydown', (e) => {
        const vis = tabs.filter((x) => !x.hidden);   // 숨긴 탭(문의 쪽 화면에 따라)은 건너뜀
        const k = vis.indexOf(t);
        const n = e.key === 'ArrowRight' ? vis[(k + 1) % vis.length]
          : e.key === 'ArrowLeft' ? vis[(k - 1 + vis.length) % vis.length]
          : e.key === 'Home' ? vis[0]
          : e.key === 'End' ? vis[vis.length - 1] : null;
        if (!n) return;
        e.preventDefault();
        n.focus();
        show(n, 'replace');
      });
    });
    const fromHash = (e) => {
      const h = location.hash.slice(1);
      const t = tabs.find((x) => x.dataset.hash === h) || tabs[0];
      show(t, null);
      // 같은 쪽에서 메뉴·푸터 링크로 탭을 바꿨는데 탭 줄이 화면 위로 지나가 있으면 탭 줄로 올라감
      const bar = list.closest('.lnb') || list;
      if (e && e.type === 'hashchange' && t.dataset.hash === h && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: 'start' });
    };
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('popstate', fromHash);
    fromHash();
  });

  /* 2-1) 협약사 찾기 (한국어판) - js/partners.js 목록을 읽어 그림. PC는 표, 휴대폰은 카드(CSS)
     지역 칩과 협약사명 검색을 함께 적용하고, 지금 보이는 목록을 CSV(UTF-8 BOM)로 내려받음 */
  const ptTable = $('#pt-table');
  if (ptTable && Array.isArray(window.PENTECH_PARTNERS)) {
    const DATA = window.PENTECH_PARTNERS;
    const body = $('#pt-body');
    const q = $('#pt-q');
    const count = $('#pt-count');
    const empty = $('#pt-empty');
    const csvBtn = $('#pt-csv');
    const chips = $$('#pt-chips .chip');
    let region = 'all';
    let shown = [];
    // ㈜와 (주), 띄어쓰기 차이는 무시하고 찾음
    const norm = (t) => t.replace(/㈜/g, '(주)').replace(/\s+/g, '').toLowerCase();
    // '02-574-8127~8'처럼 번호가 여러 개면 첫 번호로 걺
    const telHref = (t) => 'tel:' + t.split('~')[0].replace(/\D/g, '');
    const draw = () => {
      const k = norm(q.value);
      shown = DATA.filter((p) => (region === 'all' || p.region === region) && (!k || norm(p.name).includes(k)));
      body.innerHTML = shown.map((p) => `<tr><td class="pt-region">${esc(p.region)}</td><th scope="row" class="pt-name">${esc(p.name)}</th>`
        + `<td class="pt-tel" data-label="전화"><a href="${telHref(p.tel)}">${esc(p.tel)}</a></td><td class="pt-addr" data-label="주소">${esc(p.addr)}</td></tr>`).join('');
      const where = region === 'all' ? '전체' : region;
      count.textContent = q.value.trim() ? `${where}에서 '${q.value.trim()}' 검색 결과 ${shown.length}곳` : `${where} 협약사 ${shown.length}곳`;
      empty.hidden = shown.length > 0;
      ptTable.hidden = !shown.length;
      csvBtn.disabled = !shown.length;
    };
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
      region = c.dataset.region;
      draw();
    }));
    q.addEventListener('input', draw);
    const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
    csvBtn.addEventListener('click', () => {
      const lines = [['지역', '협약사명', '전화번호', '주소'], ...shown.map((p) => [p.region, p.name, p.tel, p.addr])]
        .map((r) => r.map(cell).join(','));
      // 엑셀에서 한글이 깨지지 않게 맨 앞에 BOM을 붙인 UTF-8
      const blob = new Blob(['\uFEFF' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
      const kw = q.value.trim().replace(/[\\/:*?"<>|\s]+/g, '');
      const a = document.createElement('a');
      a.download = `펜테크_협약사_${region === 'all' ? '전체' : region}${kw ? '_' + kw : ''}.csv`;
      a.href = URL.createObjectURL(blob);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    draw();
  }

  /* 2-1') 영어판 협약사 찾기 - 표에 있는 줄을 지역으로 거름 */
  const ptList = $('#pt-list');
  if (ptList) {
    const rows = $$('tbody tr', ptList);
    const ptCount = $('#pt-count');
    const ptChips = $$('#pt-chips .chip');
    const pick = (r) => {
      let n = 0;
      rows.forEach((tr) => {
        const ok = r === 'all' || tr.dataset.region === r;
        tr.hidden = !ok;
        if (ok) n += 1;
      });
      if (ptCount) ptCount.textContent = EN ? `${r === 'all' ? 'All regions' : r}: ${n} partner companies` : `${r === 'all' ? '전체' : r} 협약사 ${n}곳`;
    };
    ptChips.forEach((c) => c.addEventListener('click', () => {
      ptChips.forEach((x) => x.setAttribute('aria-pressed', x === c));
      pick(c.dataset.region);
    }));
    pick('all');
  }

  /* 2-2) 특허·인증 사진 크게 보기 - 닫기 버튼, Esc, 바깥 누르기로 닫힘 */
  const view = $('#cert-view');
  if (view && view.showModal) {
    const big = $('img', view), cap = $('figcaption', view);
    let from = null;
    $$('.cert-open').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const img = $('img', a);
      big.src = a.getAttribute('href');
      big.alt = img.alt;
      cap.textContent = img.alt;
      from = a;
      a.focus({ preventScroll: true });   // 닫으면 브라우저가 이 사진으로 초점을 돌려줌
      view.showModal();
      $('.lightbox-close', view).focus();
    }));
    $('.lightbox-close', view).addEventListener('click', () => view.close());
    view.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); view.close(); } });
    view.addEventListener('click', (e) => { if (e.target === view) view.close(); });   // 사진 바깥(어두운 곳)을 누르면 닫힘
    view.addEventListener('close', () => { big.removeAttribute('src'); if (from) from.focus(); });   // Esc로 닫혀도 누른 사진으로 돌아감
  }

  /* 3) 자주 묻는 질문 - 분류 + 낱말 검색 (첫 화면 검색창에서 넘어온 말도 받음) */
  const faqList = $('#faq-list');
  if (faqList) {
    const items = $$('#faq-list > li');
    const setOpen = (b, open) => {
      b.setAttribute('aria-expanded', open);
      document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
    };
    faqList.addEventListener('click', (e) => {
      const b = e.target.closest('button[aria-controls]');
      if (b) setOpen(b, b.getAttribute('aria-expanded') !== 'true');
    });

    // 검색어와 관련된 페이지 안내
    const RELATED = EN ? [
      [/roof|leak|shingle|parapet|tile/i, 'tech.html#roof', 'Roof waterproofing'],
      [/wall|crack|ALC|dry-?vit|brick|paint/i, 'tech.html#wall', 'Exterior wall waterproofing'],
      [/parking|floor|slip|polyurea|penter|road ?guard|odou?r|epoxy/i, 'tech.html#floor', 'Floor methods'],
      [/drone|diagnos|aireka|airreka|\bAI\b/i, 'cases.html#airreka', 'AIREKA diagnosis'],
      [/video|youtube|oksangnam/i, 'cases.html#tv', 'Videos'],
      [/partner|dealer|contractor/i, 'contact.html#partner', 'Partnership inquiry'],
      [/patent|certif|history|company|test/i, 'about.html#cert', 'Patents & certifications'],
      [/quote|estimate|consult|inquir|cost|price|call|phone/i, 'contact.html#quote', 'Request a quote'],
    ] : [
      [/지붕|옥상|루프|기와|슁글|파라펫|누수/, 'tech.html#roof', '지붕 방수 공법'],
      [/외벽|균열|ALC|드라이비트|타일|벽돌|월터|도장|페인트/i, 'tech.html#wall', '외벽 방수 공법'],
      [/주차장|바닥|미끄럼|폴리우레아|펜터|로드|냄새|에폭시/, 'tech.html#floor', '바닥 공법'],
      [/드론|진단|에어레카|무료|AI/i, 'cases.html#airreka', '에어레카 외벽 진단'],
      [/영상|유튜브|옥상남/, 'cases.html#tv', '문제별 영상'],
      [/협약|파트너|대리점|시공사/, 'contact.html#partner', '협약 문의'],
      [/특허|인증|연혁|회사|시험/, 'about.html#cert', '특허·인증'],
      [/견적|상담|문의|비용|가격|전화/, 'contact.html', '상담·견적 문의'],
    ];
    const qInput = $('#faq-q');
    const count = $('#faq-count');
    const empty = $('#faq-empty');
    const related = $('#faq-related');
    let cat = 'all';
    const apply = () => {
      const q = (qInput ? qInput.value : '').trim();
      const words = q.toLowerCase().split(' ').filter(Boolean);
      let shown = 0;
      items.forEach((li) => {
        const text = li.textContent.toLowerCase();
        const ok = (cat === 'all' || li.dataset.cat === cat) && words.every((w) => text.includes(w));
        li.hidden = !ok;
        if (ok) shown += 1;
        // 검색했을 때는 찾은 답을 바로 펼쳐 보여줌
        setOpen($('button', li), !!(q && ok));
      });
      if (count) count.textContent = q ? L(`'${q}' 검색 결과 ${shown}개`, `${shown} result${shown === 1 ? '' : 's'} for '${q}'`) : '';
      if (empty) empty.hidden = shown > 0;
      if (related) {
        const hits = q ? RELATED.filter(([re]) => re.test(q)) : [];
        related.hidden = !hits.length;
        related.innerHTML = hits.length ? L('관련 페이지 ', 'See also ') + hits.map(([, href, t]) => `<a href="${href}">${esc(t)}</a>`).join('') : '';
      }
    };
    const chips = $$('#faq-chips .chip');
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
      cat = c.dataset.cat;
      apply();
    }));
    const form = $('#faq-search');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      apply();
      const q = qInput.value.trim();
      try { history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname); } catch (err) { /* 미리보기 화면에서는 주소를 못 바꿀 수 있음 */ }
    });
    if (qInput) qInput.addEventListener('search', apply); // 입력칸의 X를 누르면 다시 전체
    const allBtn = $('#faq-all');
    if (allBtn) allBtn.addEventListener('click', () => {
      const btns = $$('#faq-list > li:not([hidden]) button');
      const open = btns.some((b) => b.getAttribute('aria-expanded') !== 'true');
      btns.forEach((b) => setOpen(b, open));
      allBtn.textContent = open ? L('모두 닫기', 'Collapse all') : L('모두 펼치기', 'Expand all');
    });
    // 첫 화면 검색창에서 넘어온 검색어 (faq.html?q=누수)
    const fromUrl = new URLSearchParams(location.search).get('q');
    if (fromUrl && qInput) { qInput.value = fromUrl; apply(); }
  }

  /* 4) 옥상남TV 영상 (pentech.kr 메인에 올라와 있는 영상 목록) */
  const VIDEOS = [
    ['A-2iZnkZ9Fo', '지붕', '고질적인 누수에 반드시 루프가드를 해야 하는 이유'],
    ['wSZ9GYbHfoA', '지붕', '준공검사, 슬라브 지붕 방수공법을 비교해 보세요'],
    ['lQAzrXGMaAk', '지붕', '139편 태백 일반주택 옥상, 루프가드 옥상방수 셀프시공 사례'],
    ['frrHIi2P1YI', '외벽', '131편 아파트 ALC블록 방수 (만수동 금호APT)'],
    ['VmghBW3ZedI', '외벽', '아파트 ALC블록 외벽 보수방법'],
    ['RK4e4IPsM9w', '외벽', '22편 ALC 벽체 누수, 해결 방법이 있습니다'],
    ['Vy4Rze32DPk', '바닥', '바닥공사를 함부로 해서 생긴 일 (펜터가드)'],
    ['lHHShmBjngA', '바닥', '도대체 무엇에 쓰는 물건인고? 지하주차장 공사'],
    ['4mUDoZ0Jqx4', '바닥', '3무 1통 모르면 손님 다 떨어집니다 (주차장 바닥공사)'],
    ['36cPU5Ue2kc', '지붕', '탑층 세대 누수 원인, 여기를 제대로 잡아야 합니다'],
    ['ISUK2pOaM4U', '지붕', '㈜펜테크 파라펫 시공방법 영상'],
    ['MaaetyKECRM', '지붕', '㈜펜테크 파라펫 시공영상'],
    ['5wDimuh709A', '바닥', '미끄럼방지포장재(MMA)'],
    ['Q53Yk9m1zrI', '외벽', '미국이라고 다 좋은가요? 미국 드라이비트의 문제점'],
    ['p4hQ7C6Scuk', '외벽', '골치 아픈 드라이비트 외벽, 완벽 방수공사'],
    ['Pkct9eI18U4', '지붕', '지은 지 60년이 넘은 주택, 루프가드로 보수가 될까?'],
    ['yrR0ezoFB0Q', '외벽', '작업공간이 안 나온다고요? 타일 외벽 방수'],
    ['rB2B1vz7nBY', '외벽', '타일 방수 깔끔하게 처리하는 방법 (부천대우테크노파크)'],
    ['QBQfyFJxImQ', '외벽', '현명한 목사님의 선택 (적벽돌 방수)'],
    ['9_TeIpvfIEc', '외벽', '적벽돌에 제발 발수제 좀 뿌리지 마세요'],
    ['oAe9cH9k5Vg', '외벽', '적벽돌 방수 도장, 누수와 도장 동시에 해결하세요'],
    ['FCAdFuHo1nE', '바닥', '나라장터종합쇼핑몰 도막형바닥재 스텐실 시공영상'],
    ['dzRLmCX-Hfs', '지붕', '아파트 관리비 쓸 데가 없네요 (슁글 방수)'],
    ['IXmismGm7_Q', '지붕', '부산 가야반도 보라빌아파트 슁글 준공영상'],
    ['7xTBTR9cNz8', '지붕', '부산 용호동 LG 메트로시티 아파트 Before VS After'],
    ['L6ZxXGyxnkU', '지붕', '잠실 리OO아파트 시공 전후 점검영상 (금속기와 누수)'],
    ['D3QtLHcFpRU', '지붕', '누수 해결의 핵심 단계는 함침, 금속기와 박공지붕 시공과정'],
    ['MAEPgp0Gw-Y', '지붕', '옥상남 루프가드 김진수 79편'],
    ['byK9A3CIBiQ', '지붕', '샌드위치 패널 지붕 누수, 루프가드 공법으로 방수'],
    ['B-rcjBJYnp0', '지붕', '루프가드 방수공법, 칼라 강판 지붕에도 딱'],
    ['ntsHWE8hDDk', '외벽', '일반 수성페인트 vs 루프가드 방수페인트 내오염도 비교'],
    ['V4QDc69Y6RM', '외벽', '프리미엄 방수페인트 월터가드'],
    ['TZEl1Kzfe8k', '회사', '돈보다 약속이 중요했습니다, 방수페인트 수출 이야기'],
    ['ACqCK0UZCUY', '외벽', '재도장, 1급 수성페인트를 포기한 이유 (용인 금호어울림)'],
    ['sOnqqD5pO6A', '바닥', '에폭시 추방! 폴리우레아는 다릅니다 (지하주차장 보수)'],
    ['wRLu0gqleZE', '지붕', '폴리우레아 옥상방수 시리즈 1/3탄 (인천환경공단)'],
    ['m5jXJ_SRzWg', '지붕', '아스팔트시트를 방수라고 하지 마세요 (남동부수도사업소)'],
  ];
  // 시공 전후를 비교해 볼 수 있는 영상
  const BEFORE_AFTER = ['7xTBTR9cNz8', 'IXmismGm7_Q', 'L6ZxXGyxnkU', 'byK9A3CIBiQ', 'wSZ9GYbHfoA', 'ntsHWE8hDDk'];
  // 관리소장님·건물주가 자주 묻는 문제를 다룬 영상 (조회수가 아니라 자주 묻는 질문 기준으로 고름)
  const FIRST = ['36cPU5Ue2kc', 'A-2iZnkZ9Fo', 'VmghBW3ZedI', '9_TeIpvfIEc', 'sOnqqD5pO6A', '7xTBTR9cNz8'];
  const LABEL = EN ? { 지붕: 'Roof leaks', 외벽: 'Exterior wall cracks', 바닥: 'Parking & floors', 회사: 'Company story' }
    : { 지붕: '옥상·지붕 누수', 외벽: '외벽 균열·누수', 바닥: '주차장·바닥', 회사: '회사 이야기' };
  // 영어판: pentech.kr/eng 시공사례에 영어 제목이 있는 영상만 영어 제목 (해시태그는 뺌). 나머지는 한국어 제목 그대로
  const EN_TITLE = {
    'L6ZxXGyxnkU': 'Before and after inspection video of Jamsil RiOO Apartment: “Perfectly waterproofing severe leaks on the metal roof.”',
    'D3QtLHcFpRU': 'Key step of leak solution: Impregnation process on metal and gabled roof construction',
    'frrHIi2P1YI': 'ALC block! It’s a falling hazard! (feat. Mansu-dong Kumho APT) – Roof Guard Episode 131',
    'VmghBW3ZedI': 'Exterior wall repair method for apartment ALC blocks',
    'RK4e4IPsM9w': 'Roof Guard Episode 22 – “ALC wall leakage! Here’s the solution!”',
    'Vy4Rze32DPk': 'What happens when PenterGuard flooring is installed carelessly',
    'lHHShmBjngA': 'What exactly is this material used for?',
    '4mUDoZ0Jqx4': 'Know the 3 No’s + 1 Communication rule or you’ll lose all your customers',
    'A-2iZnkZ9Fo': 'Why Roof Guard is essential for chronic leaks',
  };
  const byId = (id) => VIDEOS.find((v) => v[0] === id);
  const card = ([id, cat, title]) => `
    <a class="vid" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">
      <span class="thumb"><img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"></span>
      <span class="cat">${esc(LABEL[cat] || cat)}</span>
      ${EN && EN_TITLE[id] ? `<span class="ttl">${esc(EN_TITLE[id])}</span>` : `<span class="ttl"${EN ? ' lang="ko"' : ''}>${esc(title)}</span>`}
    </a>`;

  // 메인: 지붕·외벽·바닥 문제별로 한 편씩
  const picks = $('#video-picks');
  if (picks) picks.innerHTML = (EN ? ['A-2iZnkZ9Fo', 'VmghBW3ZedI', 'Vy4Rze32DPk'] : ['36cPU5Ue2kc', 'VmghBW3ZedI', 'sOnqqD5pO6A']).map((id) => card(byId(id))).join('');

  // 시공사례 지붕·외벽·바닥 탭: 같은 영상 목록에서 그 부위 영상만
  $$('[data-videos]').forEach((box) => {
    box.innerHTML = VIDEOS.filter((v) => v[1] === box.dataset.videos).map(card).join('');
  });

  // 시공 사례: 문제별 영상
  const all = $('#video-all');
  if (all) {
    const count = $('#video-count');
    const draw = (k) => {
      let list;
      if (k === '먼저') list = FIRST.map(byId);
      else if (k === '전후') list = BEFORE_AFTER.map(byId);
      else if (k === '전체') list = VIDEOS;
      else list = VIDEOS.filter((v) => v[1] === k);
      all.innerHTML = list.map(card).join('');
      if (count) count.textContent = k === '전체' ? L(`영상 ${list.length}편 모두`, `All ${list.length} videos`) : L(`영상 ${list.length}편`, `${list.length} videos`);
    };
    const chips = $$('#video-chips .chip');
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
      draw(c.dataset.cat);
    }));
    draw('먼저');
  }

  /* 5) 문의 폼 입력 확인 */
  const form = $('#ask-form');
  if (form) {
    const typeSel = $('#f-type');
    const done = $('#done');
    // 주소에 따라 두 화면으로 나눔
    //  견적 문의 (#quote, #airreka, # 없음): 탭 줄 없이 견적 양식만
    //  협약 안내 (#partners, #partner): '협약사 찾기'·'협약 문의' 탭만, 견적 전용 항목은 숨김
    const tl = $('#ask-tabs');
    const h1 = $('.ask-h');
    const PH = EN ? {
      '견적 문의': { org: 'e.g. OO Apartment management office', msg: 'e.g. Water leaks through the top-floor ceiling of our 15-story apartment when it rains. Urethane waterproofing was done 5 years ago.' },
      '협약 문의': { org: 'e.g. OO Construction', msg: 'e.g. Your service area, main types of work, and the methods you would like to partner on.' },
    } : {
      '견적 문의': { org: '예: OO아파트 관리사무소', msg: '예: 15층 아파트 옥상에서 비가 오면 꼭대기 층 천장에 물이 샙니다. 우레탄 방수는 5년 전에 했습니다.' },
      '협약 문의': { org: '예: OO건설', msg: '예: 시공 지역, 주로 하는 공사, 협약을 원하는 공법 등을 입력해 주십시오.' },
    };
    let screen = null;
    const setType = (hash) => {
      const partnerScreen = hash === 'partners' || hash === 'partner';
      const next = partnerScreen ? 'partner' : 'quote';
      if (tl) tl.hidden = !partnerScreen;
      if ($('#t-quote')) $('#t-quote').hidden = true;
      if (h1) h1.textContent = partnerScreen ? L('협약 안내', 'Partners') : L('견적 문의', 'Request a Quote');
      document.title = h1.textContent + L(' · ㈜펜테크', ' · PENTECH');
      typeSel.value = partnerScreen ? '협약 문의' : '견적 문의';
      form.dataset.type = typeSel.value;
      $$('.only-quote').forEach((el) => { el.hidden = typeSel.value !== '견적 문의'; });
      $$('.only-partner').forEach((el) => { el.hidden = typeSel.value !== '협약 문의'; });
      $('#f-org').placeholder = PH[typeSel.value].org;
      $('#f-msg').placeholder = PH[typeSel.value].msg;
      const btn = $('button[type=submit]', form);
      if (btn) btn.textContent = EN ? 'Submit' : typeSel.value === '협약 문의' ? '협약 문의 남기기' : '견적 문의 남기기';
      // 다른 화면으로 옮기면, 앞 화면에서 접수 확인까지 끝낸 양식은 새 양식으로 돌려놓음
      if (screen && screen !== next && !done.hidden) {
        form.reset();
        $$('.bad', form).forEach((el) => { el.classList.remove('bad'); el.removeAttribute('aria-invalid'); });
        $$('.err', form).forEach((el) => { el.textContent = ''; });
        form.hidden = false;
        done.hidden = true;
      }
      screen = next;
    };
    if (tl) {
      tl.addEventListener('tabchange', (e) => setType(e.detail));
      const sel = $('[aria-selected=true]', tl);
      setType(sel ? sel.dataset.hash : 'quote');
    }

    // 무료 진단 배너에서 넘어오면 '외벽 무료 진단'을 미리 체크
    if (location.hash === '#airreka' && $('#f-part-airreka')) $('#f-part-airreka').checked = true;
    // 메인의 공법 칸 "이 공법으로 견적 문의"에서 넘어오면 그 공사 부위를 미리 체크 (?part=roof|wall|floor)
    const partIdx = { roof: 0, wall: 1, floor: 2 }[new URLSearchParams(location.search).get('part')];
    if (partIdx !== undefined) { const box = $$('input[name=part]')[partIdx]; if (box) box.checked = true; }

    const rules = {
      'f-name': (v) => (v.trim().length >= 2 ? '' : L('담당자 이름을 2자 이상 입력해 주십시오.', 'Enter a contact name of at least 2 characters.')),
      'f-org': (v) => (v.trim() ? '' : L('단지명 또는 회사명을 입력해 주십시오.', 'Enter your company or complex name.')),
      'f-tel': (v) => (/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(v.replace(/\s/g, '')) ? '' : L('연락처를 010-1234-5678 형식으로 입력해 주십시오.', 'Enter a Korean phone number such as 010-1234-5678.')),
      'f-mail': (v) => (!v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : L('이메일 주소 형식을 확인해 주십시오.', 'Check the email address format.')),
      'f-msg': (v) => (v.trim().length >= 10 ? '' : L('문의 내용을 10자 이상 입력해 주십시오.', 'Enter at least 10 characters of inquiry details.')),
    };
    const check = (id) => {
      const el = document.getElementById(id);
      const msg = rules[id](el.value);
      el.classList.toggle('bad', !!msg);
      el.setAttribute('aria-invalid', !!msg);
      document.getElementById(id + '-err').textContent = msg;
      return !msg;
    };
    Object.keys(rules).forEach((id) => {
      const el = document.getElementById(id);
      el.addEventListener('blur', () => { if (el.value) check(id); });
      el.addEventListener('input', () => { if (el.classList.contains('bad')) check(id); });
    });
    // 연락처 자동 하이픈
    $('#f-tel').addEventListener('input', (e) => {
      const d = e.target.value.replace(/\D/g, '').slice(0, 11);
      e.target.value = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = Object.keys(rules).map(check).every(Boolean);
      const agree = $('#f-agree');
      $('#f-agree-err').textContent = agree.checked ? '' : L('개인정보 수집에 동의하셔야 문의를 접수할 수 있습니다.', 'You need to agree to the collection of personal information to send an inquiry.');
      ok = ok && agree.checked;
      if (!ok) {
        const first = $('.bad', form) || agree;
        first.focus();
        return;
      }
      const parts = $$('input[name=part]:checked', form).map((c) => c.value);
      const rows = [
        [L('문의 유형', 'Inquiry type'), EN ? (typeSel.value === '협약 문의' ? 'Partnership Inquiry' : 'Request a Quote') : typeSel.value],
        [L('담당자', 'Contact person'), $('#f-name').value],
        [L('단지·회사명', 'Company name'), $('#f-org').value],
        [L('연락처', 'Contact number'), $('#f-tel').value],
      ];
      if (typeSel.value === '견적 문의') rows.push([L('공사 부위', 'Work area'), parts.join(', ') || L('선택 안 함', 'None selected')]);
      $('#done-list').innerHTML = rows.map(([k, v]) => `<li><b>${esc(k)}</b> ${esc(v)}</li>`).join('');
      done.hidden = false;
      form.hidden = true;
      done.scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('#done h3').focus();
    });
    $('#again').addEventListener('click', () => {
      form.reset();
      form.hidden = false;
      done.hidden = true;
      typeSel.value = form.dataset.type || '견적 문의';
      $('#f-name').focus();
    });
  }
}
