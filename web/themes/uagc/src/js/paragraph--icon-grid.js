
var grids = document.querySelectorAll('.icongrid');

grids.forEach(function (e, i, arr) {
    var items = e.querySelectorAll('.icongrid__item');
    var leftover = items.length % 3;
    if (leftover == 0) {
        leftover = 3;
    }

    for (var i = items.length - 1; i > (items.length - 1 - leftover); i--) {
        items[i].classList.add('--no-bottom-border');
    }
});