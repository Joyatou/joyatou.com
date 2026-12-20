(function(){
  // 閉じた欄へのリンクは、飛んだ先で開いておく。閉じたままだと見出しの1行しか見えない
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    var t=document.querySelector(a.getAttribute('href'));
    if(t&&t.tagName==='DETAILS')a.addEventListener('click',function(){t.open=true;});
  });
  // 送信のボタンは選んでいる希望と同じ語にする。JavaScriptが無い時はどちらを選んでも食い違わない「送信する」のまま
  var submit=document.querySelector('#entry-form button');
  function syncSubmit(){
    var doc=document.getElementById('kind-doc');
    if(!submit||!doc)return;
    submit.textContent=doc.checked?'資料請求':'30日間無料で試す';
  }
  syncSubmit();
  document.querySelectorAll('input[name="your-kind"]').forEach(function(r){r.addEventListener('change',syncSubmit);});
  // 押したボタンに合わせて希望を選び直す。資料だけ欲しい人が、トライアルの申し込みを送ってしまうのを防ぐ
  document.querySelectorAll('a[data-kind]').forEach(function(a){
    a.addEventListener('click',function(){
      var r=document.getElementById('kind-'+a.getAttribute('data-kind'));
      if(r){r.checked=true;syncSubmit();}
    });
  });
  // 携帯の下の帯は、主景のボタンが画面から出てから出す。同じボタンが1画面に並ぶと、どれを押すか迷う
  var band=document.querySelector('.banner-modal-btn');
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){band.classList.toggle('active',!es[0].isIntersecting);}).observe(document.querySelector('.cv-btn-band__ctn'));
  }else{band.classList.add('active');}
  // ラベルの中のリンクは、押すと同意の印まで切り替わる。リンクだけを働かせる
  document.querySelectorAll('label.agreement a').forEach(function(a){
    a.addEventListener('click',function(e){e.stopPropagation();});
  });
  // 見本として公開している間は、Contact Form 7 より先に送信を受け取って止める
  if(window.hakaruSite&&hakaruSite.demo){
    // Contact Form 7 の入力チェックを読まないので、必須の項目はブラウザに確かめさせる
    var form=document.getElementById('entry-form');
    if(form){
      form.removeAttribute('novalidate');
      form.querySelectorAll('[aria-required="true"],.wpcf7-acceptance input[type="checkbox"]').forEach(function(input){input.required=true;});
    }
    document.addEventListener('submit',function(e){
      if(e.target.id!=='entry-form')return;
      e.preventDefault();
      e.stopPropagation();
      e.target.innerHTML='<p>（見本のため送信されていません）実際のページでは、ログイン情報か資料をお送りする旨をここに表示します。</p>';
    },true);
  }
  // 読み込み先から jQuery が届かない時に、現れる部品が透明のまま残らないようにする
  if(!window.jQuery)document.querySelectorAll('.scrollanime').forEach(function(e){e.classList.add('fadeInDown');});
})();
window.jQuery&&(function($){
  "use strict";
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('.header__hamburger').on('click',function(){
    $('.header__lists').toggleClass('active');
    $(this).attr('aria-expanded',$('.header__lists').hasClass('active'));
  });
  $('.header__lists a').on('click',function(){
    $('.header__lists').removeClass('active');
    $('.header__hamburger').attr('aria-expanded','false');
  });

  // 着地は scroll-padding-top と同じ84px上。ハッシュ付きで開いた時と同じ位置に止める
  $('a[href^="#"]').click(function(){
    var speed=reduce?0:500;
    var href=$(this).attr('href');
    var target=$(href=='#'||href==''?'html':href);
    var position=target.offset().top-84;
    $('body,html').animate({scrollTop:position},speed,'swing');
    return false;
  });

  $(function(){
    function fadeInOnScroll(isInitialLoad){
      var wHeight=$(window).height();
      var scrollAmount=$(window).scrollTop();
      $('.scrollanime').each(function(){
        var targetPosition=$(this).offset().top;
        if((isInitialLoad&&targetPosition<wHeight)||(!isInitialLoad&&scrollAmount>targetPosition-wHeight)){
          $(this).addClass('fadeInDown');
        }
      });
    }
    $(window).scroll(function(){fadeInOnScroll(false);});
    fadeInOnScroll(true);
  });

  $(function(){
    if(reduce)return;
    $('.resultslogosautoplay').slick({
      autoplay:true,
      autoplaySpeed:0,
      speed:6800,
      cssEase:'linear',
      arrows:false,
      swipe:false,
      pauseOnFocus:false,
      pauseOnHover:false,
      centerMode:false,
      initialSlide:1,
      variableWidth:true
    });
  });
})(jQuery);

window.addEventListener('load',function(){
  /* 印刷は、画面に出していない写真の読み込みを待たない。表示を終えたあとで残りも読み込んでおく */
  document.querySelectorAll('img[loading="lazy"]').forEach(function(img){img.loading='eager';});
});
