(function ($) {
const scrollAnimationHook = $elements => {
  const windowPosY = window.innerHeight + window.scrollY;
  const buffer = window.innerHeight / 5;
  document.querySelectorAll($elements).forEach($el => {
    const targetTop = Number($el.getBoundingClientRect().top + window.scrollY) + buffer;
    if(windowPosY > targetTop) {
      $el.classList.add('inview');
    }
  })
}
document.addEventListener('DOMContentLoaded', ()=>{
  scrollAnimationHook('.js-scroll');})
window.addEventListener('scroll', () => {
  scrollAnimationHook('.js-scroll');})

function SmoothScrollAnchor(targetEl = 'a[href^="#"]', options = {}) {
  const initialSetting = {
    behavior: 'smooth',
    buffer: 70,
    headerEl: '.header',
    isFixedHeader: true,
  };
  const setting = {...initialSetting, ...options};
  const anchors = document.querySelectorAll(targetEl);
  const settingHeaderHeight = (setting.isFixedHeader && document.querySelector(setting.headerEl)) ? document.querySelector(setting.headerEl).offsetHeight : 0;
  for (let i = 0; i < anchors.length; i++) {
    anchors[i].addEventListener('click', (e) => {
      e.preventDefault();
      const href = anchors[i].getAttribute('href');
      if (href !== '#') {
        const target = document.getElementById(href.replace('#', ''));
        if (!target) return false;
        const position = window.scrollY + target.getBoundingClientRect().top - settingHeaderHeight - setting.buffer;
        window.scroll({top: position, behavior: setting.behavior});
      } else {
        window.scroll({top: 0, behavior: setting.behavior});
      }
    });
  }
}
// 着地はヘッダーのすぐ下。既定の70pxを足すと、節の上の余白と重なって空きが広すぎる
const smoothScrollAnchor = SmoothScrollAnchor('a[href^="#"]', {
  buffer: 0,
  behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
});

// 下の帯はフォームと行き先が同じで、見えている間は入力欄と送信ボタンを隠すだけになる
const entryForm = document.getElementById('entry-form');
if (entryForm) {
  new IntersectionObserver(function(entries){
    document.body.classList.toggle('form-inview',entries[0].isIntersecting);
  }).observe(entryForm);
}

// 見本として公開している間は、Contact Form 7 より先に送信を受け取って止める。書き出した静的なページには送り先が無い
if (window.kuwazuruSite && kuwazuruSite.demo) {
  // Contact Form 7 の入力チェックを読まないので、必須の項目はブラウザに確かめさせてから完了の文を出す
  $('#apply-form').removeAttr('novalidate').find('[aria-required="true"]').prop('required', true);
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'apply-form') {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    e.target.innerHTML = '<p>（見本のため送信されていません）実際のページでは、お申し込みを受け付けた旨をここに表示します。</p>';
  }, true);
}

var slideshowDuration=3900;
var slideshowFade=1600;
function slideshowSwitch(slideshow,index,auto){
  if(slideshow.data('wait')) return;
  var slides=slideshow.find('.slide');
  var activeSlide=slides.filter('.is-active');
  var newSlide=slides.eq(index);
  var newSlideImage=newSlide.find('.image-container');
  if(newSlide.is(activeSlide))return;
  var timeout=slideshow.data('timeout');
  clearTimeout(timeout);
  slideshow.data('wait',true);
  newSlide.css({
    display:'block',
    zIndex:2
  });
  newSlideImage.css({
    opacity:0
  });
  // 配置を読み直さないと、0 と 1 が同じ描画にまとまり、切り替えが動かない
  newSlideImage[0].getBoundingClientRect();
  newSlideImage.css({
    transition:'opacity '+slideshowFade+'ms',
    opacity:1
  });
  setTimeout(function(){
    newSlide.addClass('is-active');
    activeSlide.removeClass('is-active');
    newSlide.css({display:'',zIndex:''});
    newSlideImage.css({transition:'',opacity:''});
    slideshow.find('.pagination').trigger('check');
    slideshow.data('wait',false);
    if(auto){
      timeout=setTimeout(function(){
        slideshowNext(slideshow,true);
      },slideshowDuration);
      slideshow.data('timeout',timeout);}
  },slideshowFade);
}
function slideshowNext(slideshow,auto){
  var slides=slideshow.find('.slide');
  var activeSlide=slides.filter('.is-active');
  var newSlide=activeSlide.next('.slide');
  if(newSlide.length==0)
    newSlide=slides.filter('.slide').first();
  slideshowSwitch(slideshow,newSlide.index(),auto);
}
if(window.jQuery){
  $(function(){
    var slideshow=$('.slideshow');
    $('.slideshow .pagination').on('check',function(){
      var slideshow=$(this).closest('.slideshow');
      var pages=$(this).find('.item');
      var index=slideshow.find('.slides .is-active').index();
      pages.removeClass('is-active');
      pages.eq(index).addClass('is-active');
    });
    if(slideshow.length && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      // 初回だけ切り替えの時間を足し、2回目以降と同じ5.5秒の間隔にそろえる
      var timeout=setTimeout(function(){
        slideshowNext(slideshow,true);
      },slideshowDuration+slideshowFade);
      slideshow.data('timeout',timeout);
    }
    // 下層ページは最初の画面の写真の代わりに、ページの一番上の写真を過ぎたらヘッダーを白地にする
    var head=$('.hero, .pagehero').first();
    $(window).on('scroll', function() {
      if ($(this).scrollTop() > head.outerHeight() - 90)
      {
        $('body').addClass('header-sm');
      } else {
        $('body').removeClass('header-sm');
      }
    });
    $('.gnav_btn').on('click',function(){
      $(this).closest('body').toggleClass('gnav-active');
      $(this).attr('aria-expanded',String($('body').hasClass('gnav-active')));
    });
    $('.gnav--link').on('click',function(){
      $('body').removeClass('gnav-active');
      $('.gnav_btn').attr('aria-expanded','false');
    });
  });
}else{
  // jQuery が届かない時は、写真の上の白いナビが白い節に重なって読めなくならないよう、最初から白地にする
  document.body.classList.add('header-sm');
}
})(jQuery);

window.addEventListener('load',function(){
  /* 印刷は、画面に出していない写真の読み込みを待たない。表示を終えたあとで残りも読み込んでおく */
  document.querySelectorAll('img[loading="lazy"]').forEach(function(img){img.loading='eager';});
});
