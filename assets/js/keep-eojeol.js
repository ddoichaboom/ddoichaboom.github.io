// 어절이 괄호 자리에서 꺾이지 않게 묶는다.
// CSS의 word-break: keep-all 은 한글 글자 사이의 줄바꿈만 막는다.
// "루프)를" 처럼 닫는 괄호와 조사 사이, "구조체(ENGINE_DESC" 처럼 낱말과 여는 괄호 사이에서는 줄이 바뀔 수 있다.
// 그 두 글자를 줄바꿈 금지 span( .nb )으로 감싼다. 글자는 바꾸지 않는다. 코드와 코드 블록은 건드리지 않는다.
(function () {
  var CLOSE = ')\\]」』”’';
  var OPEN = '(\\[「『“‘';
  // 1) 닫는 괄호 + 바로 뒤의 한글   2) 한글 · 영문 · 숫자 + 바로 뒤의 여는 괄호
  var PATTERN = '[' + CLOSE + '][가-힣]|[가-힣A-Za-z0-9][' + OPEN + ']';

  function glue(root) {
    var test = new RegExp(PATTERN);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent || parent.closest('pre, code, script, style, .nb')) { return NodeFilter.FILTER_REJECT; }
        return test.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });

    var nodes = [];
    var node;
    while ((node = walker.nextNode())) { nodes.push(node); }

    nodes.forEach(function (textNode) {
      var text = textNode.nodeValue;
      var re = new RegExp(PATTERN, 'g');
      var frag = document.createDocumentFragment();
      var last = 0;
      var m;
      while ((m = re.exec(text))) {
        if (m.index > last) { frag.appendChild(document.createTextNode(text.slice(last, m.index))); }
        var span = document.createElement('span');
        span.className = 'nb';
        span.textContent = m[0];
        frag.appendChild(span);
        last = m.index + m[0].length;
      }
      if (last < text.length) { frag.appendChild(document.createTextNode(text.slice(last))); }
      textNode.parentNode.replaceChild(frag, textNode);
    });
  }

  // 코드 조각 바로 뒤에 조사가 붙은 자리 ( `int**`로, `BeginPlay()`에 ).
  // 코드가 기호로 끝나면 그 뒤에서 줄이 바뀔 수 있다. 조사 앞에 보이지 않는 이음 문자( U+2060 )를 넣어 막는다.
  // 코드 안의 줄바꿈은 그대로 둔다.
  function glueCode(root) {
    var codes = root.querySelectorAll('code');
    Array.prototype.forEach.call(codes, function (code) {
      if (code.closest('pre')) { return; }
      // 짧은 코드 조각은 안에서도 꺾이지 않게 한다. 긴 경로는 그대로 두어 칸을 넘치지 않게 한다.
      if ((code.textContent || '').length <= 32) { code.classList.add('nb'); }
      var next = code.nextSibling;
      if (next && next.nodeType === Node.TEXT_NODE && /^[가-힣(\[「『]/.test(next.nodeValue)) {
        next.nodeValue = '⁠' + next.nodeValue;
      }
    });
  }

  function run() {
    var content = document.querySelector('.main-content');
    if (content) {
      glueCode(content);
      glue(content);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
