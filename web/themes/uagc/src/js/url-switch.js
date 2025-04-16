(function ($, Drupal, once) {
  'use strict';

  /**
   * Request info url switch.
   */
  Drupal.behaviors.url_switch = {
    attach: function (context) {
      $(once('url_switch', '.switch-confirm_url', context)).each(function () {
        var $input = $(this);
        var $form = $input.closest('form');
        $form.on('submit', function(){
          var url = $(this).attr('data-url');
          if(url) {
            $input.val(url);
          }
        })
      });
    }
  }
})(jQuery, Drupal, once);
