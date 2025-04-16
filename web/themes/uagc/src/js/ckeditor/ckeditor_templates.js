// Override the default template set
CKEDITOR.addTemplates( 'default', {
	// The name of sub folder which hold the shortcut preview images of the
	// templates.  Determine base path of drupal installation if any
	// (ckeditor could possibly be loaded w/o drupalSettings).
	imagesPath: ((drupalSettings && drupalSettings.path) ? drupalSettings.path.baseUrl : '/') + 'themes/uagc/src/images/ckeditor/',

	// The templates definitions.
	templates: [{
		title: 'Title and Featured Text with CTA',
		image: 'template2.gif',
		description: 'A title and a featured text with CTA button side by side.',
    html: '<div class="flex-banner">' +
        '<div class="flex-item-a"><p class="mp-header">Description text</p></div>' +
        '<div class="flex-item-b"><p class="mp-amount">$20.000</p></div>' +
        '<div class="flex-item-c custom-button"><a href="">Apply Now</a></div>' +
      '</div>'
  }]
});
