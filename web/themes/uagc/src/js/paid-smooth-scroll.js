(function ($) {

  document.addEventListener("DOMContentLoaded", function(){
    $("[data-is-modal], .paid-text-banner__learn-more-cta, .paid-two-column-plain__learn-more-cta, .paid-floating-image-text__advisor-cta, .center-text-block__cta").click(function (){
      var isModal = $(this).data('is-modal');
      if (isModal) {
        return;
      }
      if ($(this).attr('href') == '#' || !$(this).attr('href')) {
        event.preventDefault();
        var el = $(".paid-twostep, .form-twostep");
        if (!el.length) {
          el = $(".form-onestep");
        }
        if (!el.length) {
          return;
        }
        $('html, body').animate({
            scrollTop: $(el).offset().top - $(".site-header").outerHeight()
        }, 1000);
      }
    });
  });

})(jQuery);
