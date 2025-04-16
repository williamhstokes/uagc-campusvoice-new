/**
 * @file
 * Scroll helper.
 *
 */
(function ($, once) {
  "use strict";
  window.smoothScrollTo = function(el, offset) {
    if (!offset) {
      offset = 0;
    }
    if (typeof(el) == 'string') {
      if (el == '#' || el == '') {
        return;
      }
      el = $(el);
    }
    if (el && el instanceof Node) {
      el = $(el);
    }
    if (!el.length) {
      return;
    }
    var getFixedHeaderHeight = function(offset) {
      var $stickyDesctop = $('.stickyrfi-desktop');
      var $header = $('.site-header');
      var isDesc = $(window).width() > 1024;
      var isWithAdminBar = $('#toolbar-administration').length !== 0;
      if ($header.length === 0) {
        return 0
      }
      return $header.outerHeight() +
        (isDesc && $stickyDesctop.length ? $stickyDesctop.outerHeight() : 0) +
        (isWithAdminBar ? 100 : 0) + offset;
    }

    $([document.documentElement, document.body]).animate({
      scrollTop: el.offset().top - getFixedHeaderHeight(offset),
    }, 500, function() {

      setTimeout(function() {
        var $isStickyDesktopVisible = $('.header-sticky-rfi-forms').hasClass('visible');
        if (!$isStickyDesktopVisible) {
          $([document.documentElement, document.body]).animate({
            scrollTop: el.offset().top - 100
          }, 100);
        }
      }, 600);

    });
  }
  if (location.hash != '') {
    window.scrollTo(0, 0);
    window.smoothScrollTo(location.hash);
  }

  $(once('scroll', 'a[href^="#"]')).on('click.scroll', function() {
    if ($(this).hasClass('js-scrolly')) {
      return;
    }
    event.preventDefault();
    var hash = $(this).attr('href');
    window.smoothScrollTo(hash, 32);
  });

})(jQuery, once);
