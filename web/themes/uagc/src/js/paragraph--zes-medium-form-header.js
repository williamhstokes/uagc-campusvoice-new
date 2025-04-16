//Move the form over if it's on desktop.
//This is here because it needs to be fast, as the page loads.
if (window.innerWidth > 1024) {
    var form = document.querySelector('.two-step-webform');
    var wrapper = form.querySelector('.mediumformheader__form-wrapper');
    var header = form.querySelector('.mediumformheader__form-header')
    wrapper.classList.remove('mediumformheader__form-wrapper');
    wrapper.classList.add('stickyformheader__form-wrapper');
    header.classList.remove('mediumformheader__form-header');
    header.classList.add('stickyformheader__form-header');
    form.classList.remove('mediumformheader__form');
    form.classList.add('stickyformheader__form');

    var col = document.querySelector('.twocolumn__small');
    col.appendChild(form);
}