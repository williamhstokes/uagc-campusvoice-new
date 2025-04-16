if (window.innerWidth > 1024) {
    window.onload = function () {
        if (jQuery('a[href="#stickyform"]').length > 0) {
            jQuery('a[href="#stickyform"]').hide();
        }
    }
}
//Move the form over if it's on desktop.
//This is here because it needs to be fast, as the page loads.
if (window.innerWidth >= 1025) {
    var form = document.querySelector('.two-step-webform');
    var col = document.querySelector('.twocolumn__small');
    col.appendChild(form);
}