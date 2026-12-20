(function ($) {
(function(){
  // 折りたたみは閉じたまま着地するので、案内から来た時だけ開く。節を別のページに分けると案内の行き先はアドレス付きになるので、末尾で見る
  var law=document.getElementById('law');
  if(law){
    document.querySelectorAll('a[href$="#law"]').forEach(function(a){a.addEventListener('click',function(){law.open=true;});});
    if(location.hash==='#law')law.open=true;
  }
})();

// 見本として公開している間は、Contact Form 7 より先に送信を受け取って止める。書き出した静的なページには送り先が無い
if (window.yoruzemiSite && yoruzemiSite.demo) {
  // Contact Form 7 の入力チェックを読まないので、必須の項目はブラウザに確かめさせてから完了の文を出す
  $('#seminar-form').removeAttr('novalidate').find('[aria-required="true"]').prop('required', true);
  $('#seminar-form input[type="radio"]').first().prop('required', true);
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'seminar-form') {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    e.target.innerHTML = '<p>（見本のため送信されていません）実際のページでは、2営業日以内にご予約の確認メールをお送りする旨をここに表示します。</p>';
  }, true);
}

/* 背の高い部品（携帯で1000px前後）は、しきい値が大きいと画面に入っても透明のままで、節の題の下に白紙が出る */
function setObserveItems(className = 'fade-in', activeClassName = '--active', initClassName = '--init', threshold = 0.1) {
  let targets = document.getElementsByClassName(className);
  // 開いた時点で画面より上にある部品まで隠すと、戻って読む時に白紙になる
  for (let i = targets.length; i--;) {
    if (targets[i]) {
      const rect = targets[i].getBoundingClientRect();
      if (rect.top < 0) {
        targets[i].classList.remove(className);
      } else {
        targets[i].classList.add(initClassName);
      }
    }
  }
  targets = document.getElementsByClassName(className);
  for (let i = targets.length; i--;) {
    let observer = new IntersectionObserver((entries, observer) => {
      for (let j = entries.length; j--;) {
        if (entries[j].isIntersecting) {
          if (false === entries[j].target.classList.contains(activeClassName)) {
            entries[j].target.classList.add(activeClassName);
          }
          observer.unobserve(entries[j].target);
        }
      }
    }, {
      threshold: threshold
    });
    observer.observe(targets[i]);
  }
}
function modalLock(lock = true) {
  lock ? $('body').addClass('--unscrollable') : $('body').removeClass('--unscrollable');
}
function resizedProps() {
  let currentWidth = window.innerWidth;
  return {
    isWidthResize: function () {
      if (currentWidth === window.innerWidth) {
        return false;
      }
      currentWidth = window.innerWidth;
      return true;
    }
  };
}
function onLoaded(fn) {
  if (document.readyState === 'complete') {
    fn();
  } else {
    window.addEventListener('load', fn);
  }
}
window.jQuery && (function ($) {
  $(function () {
    // CSS がメニューのボタンを出す幅（max-width:1160px）とそろえる
    const bp = 1160;
    const rp = resizedProps();
    const isPC = () => {
      return bp < window.innerWidth;
    };
    const spHamburger = '.thm-header-hamburger';
    const spDrawerMenu = '#gnav';
    const changeHamburgerMenuState = function (open = true) {
      $(spHamburger).toggleClass('is-open', open).attr('aria-expanded', String(open));
      if (open) {
        modalLock(true);
        $(spDrawerMenu).addClass('is-open');
      } else {
        modalLock(false);
        $(spDrawerMenu).removeClass('is-open');
      }
    };
    $(window).on('resize', function () {
      if (rp.isWidthResize() && isPC()) {
        changeHamburgerMenuState(false);
      }
    });
    onLoaded(() => {
      setObserveItems('fade-in', '--active');
    });
    $(spHamburger).on('click', function () {
      const nextState = !$(this).hasClass('is-open');
      changeHamburgerMenuState(nextState);
    });
    $(`${spDrawerMenu} a`).on('click', function () {
      changeHamburgerMenuState(false);
    });
  });
})(jQuery);
})(jQuery);

window.addEventListener('load',function(){
  /* 印刷は、画面に出していない写真の読み込みを待たない。表示を終えたあとで残りも読み込んでおく */
  document.querySelectorAll('img[loading="lazy"]').forEach(function(img){img.loading='eager';});
});
