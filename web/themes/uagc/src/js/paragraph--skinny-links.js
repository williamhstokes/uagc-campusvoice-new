//Move the links to header on mobile.
//This is here because it needs to be fast, as the page loads.
if (window.innerWidth <= 1024) {
    var skinnyLinks = document.querySelector('.skinny-links');
    var header = document.querySelector('.mediumformheader__form, .stickyformheader__form');
    if (header) {
        header.parentNode.insertBefore(skinnyLinks, header);
    }
}