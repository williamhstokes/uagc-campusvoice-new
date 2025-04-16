(function ($, drupalSettings) {
  'use strict';

  Drupal.behaviors.jumpLink = {
    attach: function (context, settings) {
      var jumpLabelDropdownOptions = drupalSettings.jump_links;
      var jumpLabelDropdownPlaceholders = $('.jump-links', context);
        jumpLabelDropdownPlaceholders.each(function (key, jumpLabelDropdownPlaceholder) {
          if (!($(jumpLabelDropdownPlaceholder).closest('.field-jumplink-wrapper').find('select').length > 0)) {
            $(jumpLabelDropdownPlaceholder).before('<label class="jump-link-dropdown">Jump Link Label</label>');
            var jumpLabelDropdownPlaceholderSl = $(jumpLabelDropdownPlaceholder).after('<select>');
            var jumpLabelDropdown = jumpLabelDropdownPlaceholderSl.next();
            $(jumpLabelDropdown).append($("<option>").attr('value', '').text('- None -'));
            $.each(jumpLabelDropdownOptions, function (key, option) {
              if (option != null) {
                $(jumpLabelDropdown).append($("<option>").attr('value', key).text(option));
              }
            });

            var selectedLabelValue = $(jumpLabelDropdown).closest('.paragraphs-subform')
              .find('.field--name-field-jumplink-label-selected input').val();
            $(jumpLabelDropdown).val(selectedLabelValue);
            $(jumpLabelDropdown).on('change', function () {
              $(jumpLabelDropdown).closest('.paragraphs-subform')
                .find('.field--name-field-jumplink-label-selected input').val(this.value);
              $(jumpLabelDropdown).closest('.paragraphs-subform')
                .find('.field--name-field-link-text input.form-text').val($(this).find(":selected").text());
            });
          }
      })
    }
  }
})(jQuery, drupalSettings);
