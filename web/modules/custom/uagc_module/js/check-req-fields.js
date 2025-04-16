(function ($, Drupal, once) {
  'use strict';

  Drupal.behaviors.nonFacultyMember = {
    attach: function (context, settings) {
      var removeExtraAsterisk = function() {
        $('[data-drupal-selector="edit-field-featured-image"] legend').first().removeClass('form-required');
        $('[data-drupal-selector="edit-field-sidebar-background"] h4.label').first().removeClass('form-required');
      };
      var addExtraAsterisk = function() {
        $('[data-drupal-selector="edit-field-featured-image"] legend').first().addClass('form-required');
        $('[data-drupal-selector="edit-field-sidebar-background"] h4.label').first().addClass('form-required');
      };
      $(once('check-req', '[data-drupal-selector="edit-field-non-faculty-member-value"]', context)).each(function(){
        let checkbox = this;
        if(checkbox.checked) {
          removeExtraAsterisk();
        }
        else {
          addExtraAsterisk();
        }
        $(checkbox).on('change', function(){
          if(this.checked) {
            removeExtraAsterisk();
          }
          else {
            addExtraAsterisk();
          }
          setTimeout(function(){
            $('.horizontal-tabs-list .horizontal-tab-button').each(function(){
              let id = $(this).attr('data-horizontaltabbutton');
              let tab = $(this).closest('.horizontal-tabs').find('[data-horizontal-tabs-panes] details')[id];
              if ($(tab).find('[required]').length) {
                $(this).find('a strong').addClass('form-required');
              }
              else {
                $(this).find('a strong').removeClass('form-required');
              }
            });
          }, 200);
        })
      });
    }
  }
})(jQuery, Drupal, once);


