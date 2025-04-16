if (typeof quoteHeroSpaces === 'undefined') {
    let quoteHeroSpaces;
}
quoteHeroSpaces = document.querySelectorAll('.paid-hero-space__content.--quote-content');

quoteHeroSpaces.forEach(function (e, i, arr) {
    let container = e.closest('.paid-hero-space');
    if (container.classList.contains('--quote-header') === false) {
        container.classList.add('--quote-header')
    }
});