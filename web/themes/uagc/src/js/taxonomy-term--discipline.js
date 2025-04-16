document.addEventListener('DOMContentLoaded', function () {
    let dMenu = document.querySelector('.discipline__menu');
    if (dMenu) {
        if (window.innerWidth <= 768) {
            dMenu.classList.add('--minimized');
            let links = dMenu.querySelectorAll('.nav__link');
            if (links.length > 0) {
                let maxHeight = links.length * 48;
                dMenu.style.maxHeight = maxHeight + 'px';
            }

            let menuTitle = document.querySelector('.discipline__menu-title');
            if (menuTitle) {
                menuTitle.addEventListener('click', function () {
                    dMenu.classList.toggle('--minimized');
                    menuTitle.classList.toggle('--open');
                });
            }

        }
    }
});