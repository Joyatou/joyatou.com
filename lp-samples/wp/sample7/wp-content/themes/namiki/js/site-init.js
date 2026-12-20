(function ($) {
(function(){
  var nav=document.querySelector('.omt-header-nav'),btn=document.querySelector('.omt-hamburger');
  function closeMenu(){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');document.body.style.overflow='';}
  function openMenu(){nav.classList.add('open');btn.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';}
  btn.addEventListener('click',function(e){e.preventDefault();nav.classList.contains('open')?closeMenu():openMenu();});
  nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',closeMenu);});
  /* 開いたまま幅を広げると、本文の送りが止まったままになる */
  matchMedia('(min-width:1200px)').addEventListener('change',closeMenu);
  function openFaq(id){var d=document.getElementById(id);if(d&&d.tagName==='DETAILS')d.open=true;}
  document.querySelectorAll('a[href^="#faq-"]').forEach(function(a){a.addEventListener('click',function(){openFaq(a.getAttribute('href').slice(1));});});
  if(location.hash)openFaq(location.hash.slice(1));
  // 見本として公開している間は、Contact Form 7 より先に送信を受け取って止める
  if (window.namikiSite && namikiSite.demo) {
    // Contact Form 7 の入力チェックを読まないので、必須の項目はブラウザに確かめさせる
    $('#reserve-form').removeAttr('novalidate').find('[aria-required="true"]').prop('required', true);
    document.addEventListener('submit', function (e) {
      if (e.target.id !== 'reserve-form') {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      e.target.innerHTML = '<p>ご予約のお申し込みを受け付けました。空き状況を確認のうえ、当院からご連絡します。（見本のため送信されていません）</p>';
      /* フォームが縮むと画面が下端へ押され、受付の文が固定ヘッダーの裏に隠れる */
      e.target.scrollIntoView();
    }, true);
  }
  /* 読み込み先から jQuery が届かない時に、現れる部品が透明のまま残らないようにする */
  if(!window.jQuery)document.querySelectorAll('.fadeInUp').forEach(function(e){e.classList.add('on');});
})();
window.jQuery&&$(function(){
  $(window).scroll(function(){
    $('.fadeInUp').each(function(){
      if($(window).scrollTop()>$(this).offset().top-$(window).height()+200){$(this).addClass('on');}
    });
  }).trigger('scroll');
  /* 着地は scroll-padding-top と同じ100px上。ハッシュ付きで開いた時と同じ位置に止める */
  var headerHight=100;
  $('a[href^="#"]').click(function(){
    var speed=matchMedia('(prefers-reduced-motion: reduce)').matches?0:700;
    var href=$(this).attr('href');
    var target=$(href=='#'||href==''?'html':href);
    $('html, body').animate({scrollTop:target.offset().top-headerHight},speed,'swing');
    return false;
  });
});
})(jQuery);

window.addEventListener('load',function(){
  /* 印刷は、画面に出していない写真の読み込みを待たない。表示を終えたあとで残りも読み込んでおく */
  document.querySelectorAll('img[loading="lazy"]').forEach(function(img){img.loading='eager';});
});
