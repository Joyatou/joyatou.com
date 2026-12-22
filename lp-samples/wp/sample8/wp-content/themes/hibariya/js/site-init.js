(function ($) {
(function(){
  // 見本として公開している間は、Contact Form 7 より先に送信を受け取って止める
  if (window.hibariyaSite && hibariyaSite.demo) {
    // Contact Form 7 の入力チェックを読まないので、必須の項目はブラウザに確かめさせる
    $('#form-mv, #form-contact').removeAttr('novalidate').find('[aria-required="true"]').prop('required', true);
    document.addEventListener('submit', function (e) {
      if (e.target.id !== 'form-mv' && e.target.id !== 'form-contact') {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      e.target.querySelector('.mv-form-contents').innerHTML='<p class="mv-form-policy">見本のため送信されていません。実際のページでは、検針票の送り方をご案内する旨をここに表示します。</p>';
    }, true);
  }
  var data=document.getElementById('sim-chart-data');
  if(data)addEventListener('beforeprint',function(){data.parentNode.open=true});
  if(window.WOW&&!matchMedia('(prefers-reduced-motion: reduce)').matches)new WOW().init();
})();
window.jQuery&&$(function(){
  $('a[href^="#"]').click(function(){
    var speed=matchMedia('(prefers-reduced-motion: reduce)').matches?0:500;
    var href=$(this).attr('href');
    var target=$(href=='#'||href==''?'html':href);
    /* 主景のフォームを過ぎる前に押された時まで末尾のフォームへ送ると、1万px以上先へ飛んでしまう */
    if(href=='#contact'&&$('#form-mv').length&&$('#form-mv').offset().top+$('#form-mv').outerHeight()>$(window).scrollTop())target=$('#form-mv');
    var position=target.offset().top-$('.header').outerHeight();
    $('body,html').animate({scrollTop:position},speed,'swing');
    return false;
  });
  $('#switchBtn').on('click',function(){
    $(this).attr('aria-expanded',String(!$('.header-nav').is(':visible')));
    $('.header-nav').slideToggle();
  });
  $('.header-nav a').on('click',function(){
    if($('#switchBtn').is(':visible')&&$('.header-nav').is(':visible'))$('#switchBtn').click();
  });
  /* slideToggle が残す display を消さないと、開いて閉じたあと広げた幅でメニューが消えたままになる */
  matchMedia('(min-width:1280px)').addEventListener('change',function(){
    $('.header-nav').removeAttr('style');
    $('#switchBtn').attr('aria-expanded','false');
  });
});
window.addEventListener('load',function(){
  /* 印刷は、画面に出していない写真の読み込みを待たない。表示を終えたあとで残りも読み込んでおく */
  document.querySelectorAll('img[loading="lazy"]').forEach(function(img){img.loading='eager';});
});
})(jQuery);
