(function ($) {
  var head = $('.sp-head');
  var cover = $('.hero, .sec_mv').first();
  $(window).on('scroll', function () {
    head.toggleClass('is-show', $(this).scrollTop() > cover.outerHeight() - head.outerHeight());
  }).trigger('scroll');
})(jQuery);
