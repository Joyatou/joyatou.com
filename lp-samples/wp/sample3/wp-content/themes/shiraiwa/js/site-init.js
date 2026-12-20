const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
},{ threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

(function(){
  /* 着地は scroll-padding-top と同じ20px上。ハッシュ付きで開いた時と同じ位置に止める */
  const offsetY = 20;
  const clickEvents = {
    toggleMenu(){
      if('opened' === document.documentElement.getAttribute('data-spmenu')){
        document.documentElement.setAttribute('data-spmenu', 'closed');
      }else{
        document.documentElement.setAttribute('data-spmenu', 'opened');
      }
    },
  };
  document.querySelectorAll('[data-onclick]').forEach(el=>{
    const fn = clickEvents[el.getAttribute('data-onclick')];
    el.addEventListener('click', function(e){ e.preventDefault(); fn(e); });
  });
  /* 開閉の印は html に付くので、読み上げ向けの aria-expanded は印の変化を見て揃える */
  const menuBtn = document.querySelector('[data-onclick="toggleMenu"]');
  new MutationObserver(()=>{
    menuBtn.setAttribute('aria-expanded', 'opened' === document.documentElement.getAttribute('data-spmenu'));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-spmenu'] });

  function smoothScroll(target, offset){
    const startY = window.scrollY;
    let toY = 0;
    if(Number.isInteger(target)){
      toY = target;
    }else{
      toY = target.getBoundingClientRect().top + startY - offset;
      if(toY < 0) toY = 0;
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      window.scrollTo(0, toY);
      return;
    }
    const distance = Math.abs(toY - startY);
    let duration = 500;
    if(10000 < distance) duration = 1500;
    else if(5000 < distance) duration = 1000;
    else if(1000 < distance) duration = 750;
    let startTime = null;
    const step = (now)=>{
      const progress = Math.min(1, (now - startTime) / duration);
      window.scrollTo(0, startY + (toY - startY) * (1 - Math.pow(1 - progress, 3)));
      if(progress < 1) requestAnimationFrame(step);
    };
    startTime = performance.now();
    step(startTime);
  }
  document.querySelectorAll('a[href*="#"]').forEach(a=>{
    if('_blank' === a.getAttribute('target')) return;
    const href = a.getAttribute('href');
    const parts = href.split('#');
    if(parts.length > 2) return;
    const path = parts[0], id = parts[1];
    if('' !== path && window.location.origin + window.location.pathname !== path) return;
    a.addEventListener('click', function(e){
      const target = document.getElementById(id);
      if(!target) return true;
      e.preventDefault();
      window.history.pushState({}, '', href);
      smoothScroll(target, offsetY);
      document.documentElement.setAttribute('data-spmenu', 'closed');
    });
  });

  // 見本として公開している間は、Contact Form 7 より先に送信を受け取って止める。書き出した静的なページには送り先が無い
  if(window.shiraiwaSite && shiraiwaSite.demo){
    const form = document.getElementById('reserve-form');
    if(form){
      // Contact Form 7 の入力チェックを読まないので、必須の項目はブラウザに確かめさせてから完了の文を出す
      form.removeAttribute('novalidate');
      form.querySelectorAll('[aria-required="true"]').forEach(el=>{ el.required = true; });
    }
    document.addEventListener('submit', function(e){
      if(e.target.id !== 'reserve-form') return;
      e.preventDefault();
      e.stopPropagation();
      e.target.innerHTML = '<p>見本のページのため、入力内容は送信しておりません。公開するページでは、ここにご予約の受付をお知らせする文を表示いたします。</p>';
    }, true);
  }
})();

window.addEventListener('load',function(){
  /* 印刷は、画面に出していない写真の読み込みを待たない。表示を終えたあとで残りも読み込んでおく */
  document.querySelectorAll('img[loading="lazy"]').forEach(function(img){img.loading='eager';});
});
