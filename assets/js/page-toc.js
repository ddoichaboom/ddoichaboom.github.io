// 오른쪽에 따라다니는 페이지 목차
// 본문의 h2 · h3으로 목차를 만들고, 스크롤 위치에 맞춰 지금 보고 있는 제목을 표시한다.
// 화면이 좁으면 CSS가 숨기고, 대신 본문 맨 위의 목차 상자가 보인다.
(function () {
  function build() {
    var content = document.querySelector('.main-content');
    if (!content) { return; }

    var heads = Array.prototype.filter.call(content.querySelectorAll('h2, h3'), function (h) {
      return !h.classList.contains('no_toc') && !h.closest('.toc-box') && h.textContent.trim() !== '';
    });
    if (heads.length < 3) { return; }

    var nav = document.createElement('nav');
    nav.className = 'page-toc';
    nav.setAttribute('aria-label', '이 페이지의 목차');

    var title = document.createElement('p');
    title.className = 'page-toc-title';
    title.textContent = '이 페이지';
    nav.appendChild(title);

    var list = document.createElement('ul');
    var links = [];
    heads.forEach(function (h, i) {
      if (!h.id) { h.id = 'sec-' + i; }
      var li = document.createElement('li');
      li.className = 'page-toc-' + h.tagName.toLowerCase();
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.trim();
      li.appendChild(a);
      list.appendChild(li);
      links.push(a);
    });
    nav.appendChild(list);
    document.body.appendChild(nav);
    document.body.classList.add('has-page-toc');

    var current = -1;
    var ticking = false;

    function update() {
      ticking = false;
      var index = 0;
      for (var i = 0; i < heads.length; i++) {
        if (heads[i].getBoundingClientRect().top <= 110) { index = i; } else { break; }
      }
      // 맨 아래까지 내렸으면 마지막 제목을 표시한다
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        index = heads.length - 1;
      }
      if (index === current) { return; }
      if (current >= 0) { links[current].classList.remove('is-active'); }
      links[index].classList.add('is-active');
      current = index;

      // 목차가 길면 지금 항목이 보이게 목차 안에서만 스크롤한다
      var top = links[index].offsetTop;
      if (top < nav.scrollTop + 40 || top > nav.scrollTop + nav.clientHeight - 60) {
        nav.scrollTop = Math.max(0, top - nav.clientHeight / 2);
      }
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
