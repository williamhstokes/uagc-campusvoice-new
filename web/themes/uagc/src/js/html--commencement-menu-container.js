var btnMenu = document.querySelectorAll('.js-menu-hamburger, .js-menu-close');

btnMenu.forEach(function (e, i, arr) {
    e.addEventListener('click', function () {
        var menu = document.querySelector('.commencement-header__menu-container');
        var body = document.querySelector('body');
        var alert = document.querySelector('.commencement-header__alert-bar');

        var height = alert.offsetHeight;

        menu.classList.toggle('--open');
        body.classList.toggle('--menu-open');

        menu.style.height = 'calc(100vh - ' + height + 'px)';
    });
});