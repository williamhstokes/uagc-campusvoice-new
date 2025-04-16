(function ($, Drupal, once) {
  'use strict';

  Drupal.behaviors.aceEditor = {
    attach: function (context, settings) {
      $(once('ace-editor', '.--init-ace-editor', context)).each(function(){
        var isJS = $(this).hasClass('--lang-js');
        var isCSS = $(this).hasClass('--lang-css');
        if (isJS || isCSS) {
          var $textarea = $(this).find('textarea');
          $textarea.hide();
          var $editor = $('<div class="--ace-editor"></div>');
          $editor.insertAfter($textarea);
          ace.config.set('basePath', '/libraries/ace/src-min-noconflict');
          var editor = ace.edit($editor.get(0), {
              selectionStyle: 'text'
          });
          editor.getSession().setMode(isJS ? 'ace/mode/javascript' : 'ace/mode/css');
          editor.getSession().setValue($textarea.val());
          editor.getSession().on('change', function(){
            $textarea.val(editor.getSession().getValue());
          });
        }
      })
    }
  }
})(jQuery, Drupal, once);


