(function ($, Drupal, once) {
  'use strict';

  Drupal.behaviors.videoJS = {
    attach: function (context, settings) {
      $(once('video-js-player', '.video-component__video', context)).each(function(){
        var $video = $(this).find('video');
        if ($video.length) {
          $video.addClass('video-js vjs-default-skin');
          videojs($video.get(0), {
            controls: true,
            autoplay: false,
            preload: 'auto'
          });
        }
      });
    }
  }
})(jQuery, Drupal, once);
