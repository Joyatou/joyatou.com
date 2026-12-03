(function ($) {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var speed = still ? 0 : 800;

  $(function () {
    $(window).scroll(function () {
      $('.scroll').each(function () {
        var POS = $(this).offset().top;
        var scroll = $(window).scrollTop();
        var wHeight = $(window).height();
        if (scroll > POS - wHeight + wHeight / 5) {
          $(this).addClass('is-show');
        }
      });
    });
    $(window).scroll();
  });

  if ($.fn.slick) {
    // slick は init の合図のあとで点の読み上げを英語（1 of 3）に付けるので、ひと呼吸おいて日本語へ戻す
    $('#hero-slider, #intro-slider').on('init reInit afterChange', function () {
      var el = this;
      setTimeout(function () { $(el).find('.slick-dots button').each(function (i) { this.setAttribute('aria-label', (i + 1) + '枚目の写真'); }); }, 0);
    });
    if ($('#hero-slider').children().length > 1) {
      $('#hero-slider').slick({
        arrows: true,
        dots: true,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: !still,
        autoplaySpeed: 5000,
        speed: 1600,
        fade: true,
        pauseOnHover: false,
        prevArrow: '<button type="button" class="slick-prev" aria-label="前の写真"></button>',
        nextArrow: '<button type="button" class="slick-next" aria-label="次の写真"></button>'
      });
    }
    if ($('#intro-slider').children().length > 1) {
      $('#intro-slider').slick({
        arrows: false,
        dots: true,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: !still,
        autoplaySpeed: 4500,
        speed: 900
      });
    }
  }

  // 62px は上端に貼り付くナビの高さ。CSS の scroll-padding-top と同じ位置に着く。
  // 別のページへのリンクは、そのまま移動させる
  $('a').on('click', function (event) {
    var hash = this.hash;
    if (hash === '' || this.pathname !== location.pathname || !$(hash).length) {
      return;
    }
    event.preventDefault();
    $('html, body').animate({
      scrollTop: $(hash).offset().top - 62
    }, speed, function () {
      window.location.hash = hash;
    });
  });

  $(document).on('click', '.menu-btn', function () {
    let expanded = $(this).attr('aria-expanded') === 'true';
    $(this).attr('aria-expanded', !expanded).toggleClass('is-open');
    if ($(this).hasClass('is-open')) {
      $(this).attr({
        'aria-label': 'メニューを閉じる',
        'aria-expanded': 'true'
      });
    } else {
      menuClose();
    }
  });
  $('.desktop-header a[href*="#"]').click(function () {
    menuClose();
  });
  function menuClose() {
    $('.menu-btn').removeClass('is-open').attr({
      'aria-label': 'メニューを開く',
      'aria-expanded': 'false'
    });
  }

  // 上の帯で選んだ日と人数を、フォームへ写してから移る。フォームが別のページにあるときは、日と人数をアドレスに付けて移る
  $('#booking').on('submit', function (e) {
    e.preventDefault();
    var date = $('#b-date').val();
    var num = $('#b-num').val();
    if (!$('#reserve-form').length) {
      window.location.href = this.action.split('#')[0] + '?' + $.param({ date: date, num: num }) + '#reserve';
      return;
    }
    $('#r-date').val(date);
    $('#r-num').val(num);
    $('html, body').animate({
      scrollTop: $('#reserve').offset().top - 62
    }, speed, function () {
      window.location.hash = 'reserve';
      $('#r-name').trigger('focus');
    });
  });
  $(function () {
    var params = new URLSearchParams(window.location.search);
    if (params.has('date')) {
      $('#r-date').val(params.get('date'));
    }
    if (params.has('num')) {
      $('#r-num').val(params.get('num'));
    }
    // 書き出した静的なページでは、アドレスの日本語が崩れるので英字で受け取る
    var plans = { 'room-only': '素泊まり', 'half-board': '1泊2食付' };
    if (plans[params.get('plan')]) {
      $('#r-plan').val(plans[params.get('plan')]);
    }
  });

  // 見本として公開している間は、Contact Form 7 より先に送信を受け取って止める。書き出した静的なページには送り先が無い
  if (window.honoyaSite && honoyaSite.demo) {
    document.addEventListener('submit', function (e) {
      if (e.target.id !== 'reserve-form') {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      $(e.target).html('<p>お問い合わせありがとうございます。翌日中にご返信いたします。</p><p class="attention">このお問い合わせフォームは見本のため、ご入力の内容は送信されていません。</p>');
    }, true);
  }

  var hero = $('.hero');
  var bar = $('.pm-searchbar');
  $(window).scroll(function () {
    var y = $(this).scrollTop();
    $('.reserve').toggleClass('is-show', y > (hero.length ? hero.outerHeight() : 0));
    $('.sp-fixed').toggleClass('is-show', y > (bar.length ? bar.offset().top + bar.outerHeight() : 0));
  });
})(jQuery);
