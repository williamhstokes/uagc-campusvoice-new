(function ($) {
    let formSelectors = [
      '.form-onestep',
      '.form-twostep',
      '.paid-twostep',
      '.blog-sidebar-form',
      '.section--advisor-form',
      '.webform-submission-zes-drupal-rfi-form',
      '.mediumformheader__form',
      '.section--advisor-form-wrapper'
    ];
    let isHidden = function(el) {
      return (el.offsetParent === null);
    };
    let findClosestForm = function() {
      //Get closest form to current position.
      let closest_form = null;
      let min_pos = null;
      $(formSelectors.join(',')).each(function() {
        var form = this;
        var rect = form.getBoundingClientRect();
        if (form && !isHidden(form) && !form.closest('.stickyrfi-mobile')) {
          let pos = Math.abs(Math.abs(rect.top + document.documentElement.scrollTop) - window.scrollY);
          if (!min_pos || pos < min_pos) {
            closest_form = form;
            min_pos = pos;
          }
        }
      });
      return closest_form;
    }
    let closeModal = function() {
      if(document.querySelector(".modalrfi")) {
        document.querySelector(".modalrfi").style.display = 'none';
        document.querySelector("body").classList.remove("modal-open");
        var trigger = $(".modalrfi").data("trigger");
        // skip if modal was forced.
        if (trigger && $(trigger).data("is-modal") == 1) {
          return;
        }
        // update the cookie to show modal was closed
        setData("modalClosed", true);
      }
    };
    let scrollToRFI = function scrollToRFI() {
      let el = findClosestForm();
      if (!el) {
        return;
      }
      if (window.smoothScrollTo) {
        window.smoothScrollTo($(el), 0);
      }
      else {
        $('html, body').animate({
          scrollTop: $(el).offset().top - $(".site-header").outerHeight()
        }, 1000);
      }
    }
    let openModal = function(trigger) {
      // if ($('body.page--node-type-paid-landing-page').length) {
      //   return scrollToRFI();
      // }
      if ($('.modalrfi').length) {
        $('.modalrfi').show();
        $('body').addClass('modal-open');
        $('.modalrfi').data('trigger', trigger)
      }
    };
    document.addEventListener("DOMContentLoaded", function(){
        // Force react app (compare tool) to open modal.
        $('body').on('click', function() {
          var el = event.target;
          if ($(el).is('a') && $(el).closest('#degree-comparison').length && $(el).attr('href') == '/request-information') {
            event.preventDefault();
            event.stopPropagation();
            openModal(this);
          }
        });
        document.querySelector('.modalrfi svg.js-modal-close').addEventListener('click', function() {
          closeModal();
        });
        $('a[href^="/request-information"]').click(function () {
          if ($(this).attr('data-is-modal') !== undefined) {
            return;
          }
          var modalExist = $('.modalrfi').length;
          if (!modalExist) {
            return;
          }
          if ($(this).attr('href') == '/request-information') {
            event.preventDefault();
            openModal(this);
          }
        });
        $("[data-is-modal], .paid-text-banner__learn-more-cta, .paid-two-column-plain__learn-more-cta, .paid-floating-image-text__advisor-cta, .center-text-block__cta").click(function (){
          var isModal = $(this).data('is-modal');
          var modalExist = $('.modalrfi').length;
          if ($(this).attr('href') == '' || typeof $(this).attr('href') == 'undefined') {
            $(this).attr('href', '#');
          }
          if (
            $(this).attr('href') == '#' ||
            $(this).attr('href') == '#request_information_modal' ||
            $(this).attr('href') == '/request-information'
          ) {
            event.preventDefault();
            if (
              isModal && modalExist
              ||
              modalExist &&
              (
                $(this).attr('href') == '#request_information_modal' ||
                $(this).attr('href') == '/request-information'
              )
            ) {
              openModal(this);
            }
            else {
              scrollToRFI();
            }
          }
        });
    });

})(jQuery);
