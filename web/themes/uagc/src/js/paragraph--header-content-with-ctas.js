
if (typeof ctaHeroSpaces === 'undefined') {
    let ctaHeroSpaces;
}
ctaHeroSpaces = document.querySelectorAll('.paid-hero-space__content.--cta-content');

ctaHeroSpaces.forEach(function (e, i, arr) {
    let container = e.closest('.paid-hero-space');
    if (container.classList.contains('--cta-header') === false) {
        container.classList.add('--cta-header')
    }
});

document.addEventListener('DOMContentLoaded', function () {
    let jsAnchors = document.querySelectorAll('.js-in-page-anchor');

    let scrollTo = function (target, isScrolling) {
        let targetPos = target.offsetTop - window.scrollY;
        let start, previousTimeStamp;
        let passScroll = function (timestamp) {
            if (start === undefined) {
                start = timestamp;
            }

            if (previousTimeStamp === undefined) {
                previousTimeStamp = timestamp;
            }

            var scrollJump = 200;

            if (Math.abs(targetPos) > 1000) {
                scrollJump = 400;
            }

            if (Math.abs(targetPos) < 400) {
                scrollJump = 50;
            }

            if (timestamp - previousTimeStamp > 3) {
                let scrolling = false;

                if (targetPos < -100) {
                    window.scrollTo(0, window.scrollY - scrollJump);
                    scrolling = true;
                }

                if (targetPos > 100) {
                    window.scrollTo(0, window.scrollY + scrollJump);
                    scrolling = true;
                }

                previousTimeStamp = timestamp;

                if (scrolling == false) {
                    return;
                }

            }
            targetPos = target.offsetTop - window.scrollY;

            window.requestAnimationFrame(passScroll);
        }

        window.requestAnimationFrame(passScroll);

    }

    jsAnchors.forEach(function (e, i, arr) {
        e.addEventListener('click', function (event) {
            event.stopPropagation();
            event.preventDefault();

            var target = document.querySelector(e.getAttribute('href'));

            if (target === null) {
                return;
            }

            scrollTo(target);
        });
    });
});