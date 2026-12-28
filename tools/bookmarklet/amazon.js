/*
 * Amazon商品ページから ASIN・画像URL・商品名 を読み取り、クリップボードにコピーするブックマークレットの本体。
 * 自分のブラウザで開いているページを読むだけで、プログラムがAmazonへ取りに行くものではない。
 *
 * build.mjs が、末尾の呼び出しの mode を 'sheet' / 'article' に差し替えて、
 * javascript: のブックマークレット（install.html）を作る。
 *
 * 書き方の決まり（build.mjs が改行を空白に潰すため）:
 *  - コメントは block コメント以外を使わない（行コメントを書くと、その後ろが全部コメントになる）
 *  - 文の終わりには必ずセミコロンを付ける
 *
 * Amazonのページの作りが変わって動かなくなったら、下の SELECTORS を直す。
 * 動かなくなっても、サイトやビルドには影響しない（手でコピーすれば済む）。
 */
(function (mode) {
  var SELECTORS = {
    title: ['#productTitle', '#ebooksProductTitle', '#title'],
    image: ['#landingImage', '#imgBlkFront', '#ebooksImgBlkFront', '#main-image', '#imgTagWrapperId img']
  };
  var ASIN_PATH = /\/(?:dp|gp\/product)\/([A-Z0-9]{10})/;

  function firstEl(selectors) {
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el) return el;
    }
    return null;
  }

  function oneLine(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function findAsin() {
    var m = location.pathname.match(ASIN_PATH);
    if (m) return m[1];
    var canonical = document.querySelector('link[rel="canonical"]');
    m = canonical && canonical.href.match(ASIN_PATH);
    if (m) return m[1];
    var input = document.querySelector('input#ASIN, input[name="ASIN"]');
    return input && /^[A-Z0-9]{10}$/.test(input.value) ? input.value : '';
  }

  function findTitle() {
    var el = firstEl(SELECTORS.title);
    return el ? oneLine(el.textContent) : '';
  }

  /* 画像は、大きい元画像ではなく幅500px程度に揃える（カードの表示に対して重すぎないように） */
  function findImage() {
    var el = firstEl(SELECTORS.image);
    if (!el) return '';
    var candidates = [el.getAttribute('data-old-hires'), el.currentSrc, el.getAttribute('src')];
    for (var i = 0; i < candidates.length; i++) {
      var src = candidates[i];
      if (src && /^https?:\/\//.test(src)) {
        /* 検索結果経由だと /images/W/XXXX/images/I/... のように計測用パスが付くので /images/I/... に戻す */
        return src
          .replace(/\/images\/W\/[^\/]+\/images\/I\//, '/images/I/')
          .replace(/\._[A-Za-z0-9,_-]+_(\.[A-Za-z]+)$/, '._SL500_$1');
      }
    }
    return '';
  }

  var asin = findAsin();
  var image = findImage();
  var title = findTitle();

  var missing = [];
  if (!asin) missing.push('ASIN');
  if (!image) missing.push('画像URL');
  if (!title) missing.push('商品名');

  function forSheet() {
    return [asin, image, title].map(oneLine).join('\t');
  }

  function forArticle() {
    var attrs = ['asin="' + asin + '"', 'title="' + oneLine(title).replace(/"/g, '&quot;') + '"'];
    if (image) attrs.push('image="' + image + '"');
    return '<AmazonProductCard ' + attrs.join(' ') + ' />';
  }

  function showToast(lines, isError) {
    var old = document.getElementById('rock54-bookmarklet-toast');
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'rock54-bookmarklet-toast';
    box.style.cssText =
      'position:fixed;top:16px;right:16px;z-index:2147483647;max-width:360px;padding:12px 14px;' +
      'border-radius:8px;font:13px/1.5 sans-serif;color:#fff;cursor:pointer;word-break:break-all;' +
      'box-shadow:0 4px 16px rgba(0,0,0,.3);background:' + (isError ? '#b91c1c' : '#0e7490');
    for (var i = 0; i < lines.length; i++) {
      var line = document.createElement('div');
      line.textContent = lines[i];
      box.appendChild(line);
    }
    box.addEventListener('click', function () { box.remove(); });
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 8000);
  }

  function copy(text, done) {
    function fallback() {
      var area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      area.remove();
      done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  }

  if (missing.length === 3) {
    showToast(['商品ページではないようです（何も読み取れませんでした）'], true);
    return;
  }

  var text = mode === 'article' ? forArticle() : forSheet();
  var label = mode === 'article' ? '記事用' : 'シート用';

  copy(text, function (ok) {
    var lines = [ok ? 'コピーしました（' + label + '）' : 'コピーに失敗しました（' + label + '）'];
    lines.push('ASIN: ' + (asin || '-'));
    lines.push('商品名: ' + (title || '-'));
    lines.push('画像: ' + (image || '-'));
    if (missing.length) lines.push('取れなかった項目: ' + missing.join('、') + '（手で補ってください）');
    showToast(lines, !ok || missing.length > 0);
  });
})('sheet');
