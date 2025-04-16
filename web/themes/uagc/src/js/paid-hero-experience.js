(function ($) {
  'use strict';
  window.paidHeroExperience = function(expOption) {
    if (!expOption) {
      return;
    }
    if (expOption === 'B') {
      let heroSpaceForm = $('.paid-hero-space-form').next();
      if ($('.paid-hero-space-form').next().hasClass('paid-twostep')) {
        heroSpaceForm.addClass('hidden');
      }
      $('[data-paid-landing-page="hero-form"]').removeClass('hidden');
    }
    if (expOption === 'C') {
      $('[data-paid-landing-page="hero-cta"]').removeClass('hidden');
    }
  }
})(jQuery);

