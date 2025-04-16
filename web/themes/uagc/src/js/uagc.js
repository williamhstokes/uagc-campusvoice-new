/**
 * @file
 * Global utilities.
 *
 */
(function ($, Drupal, once) {
  "use strict";

  $(document).ready(function () {
    const iconTextBlock = document.querySelector('.paragraph--icon_text_block');
    const iconTextBlockColor = window.getComputedStyle(iconTextBlock).backgroundColor;
    const carouselContainer = document.querySelector('.carousel-container');
    const thirdBlock = carouselContainer.nextElementSibling;
    const thirdBlocks = carouselContainer.previousElementSibling;

    function changeCarouselBackground() {
      thirdBlock.style.backgroundColor = '#ffffff';
      thirdBlocks.style.backgroundColor = '#ffffff';
    }

    changeCarouselBackground();

    let currentSlideIndex = 0;

    function changeSlide(direction) {
      const slides = document.querySelectorAll('.carousel-slide');
      const totalSlides = slides.length;

      slides[currentSlideIndex].classList.remove('active');

      currentSlideIndex += direction;

      if (currentSlideIndex >= totalSlides) {
        currentSlideIndex = 0;
      } else if (currentSlideIndex < 0) {
        currentSlideIndex = totalSlides - 1;
      }

      slides[currentSlideIndex].classList.add('active');
      updateDots();
    }

    function currentSlide(index) {
      const slides = document.querySelectorAll('.carousel-slide');

      slides[currentSlideIndex].classList.remove('active');
      currentSlideIndex = index;
      slides[currentSlideIndex].classList.add('active');
      updateDots();
    }

    function updateDots() {
      const slides = document.querySelectorAll('.carousel-slide');

      if (window.innerWidth <= 768) {
        // Loop through each slide
        slides.forEach((slide, index) => {
          const mobileDots = slide.querySelectorAll('.pagination.mobile .dot');

          // Remove 'active' class from all dots within this slide
          mobileDots.forEach(dot => dot.classList.remove('active'));

          // If this slide is the current slide, add 'active' class to the corresponding dot
          if (index === currentSlideIndex) {
            mobileDots[currentSlideIndex].classList.add('active');
          }
        });
      } else {

        const desktopDots = document.querySelectorAll('.pagination.desktop .dot');

        // Remove 'active' class from all desktop dots
        desktopDots.forEach(dot => dot.classList.remove('active'));

        // Add 'active' class to the current desktop dot
        if (desktopDots[currentSlideIndex]) {
          desktopDots[currentSlideIndex].classList.add('active');
        }
      }
    }


    // Initialize the first dot as active based on the current view
    function initializeActiveDot() {
      if (window.innerWidth <= 1023) {
        const mobileDots = document.querySelectorAll('.pagination.mobile > span.dot');
        mobileDots[currentSlideIndex].classList.add('active');
      } else {
        const desktopDots = document.querySelectorAll('.pagination.desktop > span.dot');
        desktopDots[currentSlideIndex].classList.add('active');
      }
    }

    // Run the initialization on load
    initializeActiveDot();

    // Event listeners for buttons
    document.querySelector('.prev').addEventListener('click', () => changeSlide(-1));
    document.querySelector('.next').addEventListener('click', () => changeSlide(1));

    // Event listeners for dots
    const dots = document.querySelectorAll('.dot');
    dots.forEach(dot => {
      dot.addEventListener('click', (event) => {
        const index = parseInt(event.target.getAttribute('data-slide'));
        currentSlide(index);
      });
    });

    // Variables to store the initial touch positions
    let xDown = null;
    let yDown = null;

    // Function to handle the start of a touch event
    function handleTouchStart(evt) {
      const firstTouch = evt.touches[0];
      xDown = firstTouch.clientX;
      yDown = firstTouch.clientY;
    }

    // Function to handle the movement during a touch event
    function handleTouchMove(evt) {
      if (!xDown || !yDown) {
        return;
      }

      const xUp = evt.touches[0].clientX;
      const yUp = evt.touches[0].clientY;

      const xDiff = xDown - xUp;
      const yDiff = yDown - yUp;

      if (Math.abs(xDiff) > Math.abs(yDiff)) {
        // Check whether the swipe is more horizontal than vertical
        if (xDiff > 0) {
          // Left swipe detected
          changeSlide(1);
        } else {
          // Right swipe detected
          changeSlide(-1);
        }
      }

      // Reset the touch coordinates after handling the swipe
      xDown = null;
      yDown = null;
    }

    // Adding event listeners for touch start and move events
    const carouselWrapper = document.querySelector('.carousel-wrapper');
    carouselWrapper.addEventListener('touchstart', handleTouchStart, false);
    carouselWrapper.addEventListener('touchmove', handleTouchMove, false);
  });
  function getQueryParameters() {
    var queryParams = {};
    var queryString = window.location.search.substring(1);
    var pairs = queryString.split('&');
    pairs.forEach(function (pair) {
      var keyValue = pair.split('=');
      if (keyValue[0] == 'utm_source' || keyValue[0] == 'utm_medium' || keyValue[0] == 'utm_campaign' || keyValue[0] == 'utm_content' || keyValue[0] == 'utm_term'
        || keyValue[0] == 'sourceid' || keyValue[0] == 'affiliateID' || keyValue[0] == 'clickid' || keyValue[0] == 'utm_vendor'
        || keyValue[0] == 'alr' || keyValue[0] == 'adgroup' || keyValue[0] == 'ad' || keyValue[0] == 'match'
        || keyValue[0] == 'device' || keyValue[0] == 'c3api' || keyValue[0] == 'sourceid' || keyValue[0] == 'dsaccountid'
        || keyValue[0] == 'dsaccounttype' || keyValue[0] == 'gad_source' || keyValue[0] == 'gclid' || keyValue[0] == 'gclsrc') {
        var key = decodeURIComponent(keyValue[0]);
        var value = decodeURIComponent(keyValue[1]);
        queryParams[key] = value;
      }
    });
    return queryParams;
  }

  // Get all query parameters
  var params = getQueryParameters();

  $(document).ready(function () {
    // Iterate over all anchor tags in the document
    $('a').each(function () {
      var href = $(this).attr('href');
      if (href && href.indexOf('?') === -1 && href.indexOf('tel:') === -1 && href.indexOf('mailto:') === -1 && href.indexOf('#') === -1) {
        var urlWithoutParams = href.split('?')[0];
        var queryParamsString = $.param(params);
        if (href.indexOf(queryParamsString) === -1) {
          // Append query parameters only if they are not already present in the href
          $(this).attr('href', urlWithoutParams + '?' + queryParamsString);
        }
      }
    });
  });

  Drupal.behaviors.blogLinks = {
    attach: function (context, settings) {
      $(once('blog_links', '.blog-listing__link', context)).on('click', function (e) {
        if (e.target && e.target.classList.contains('blog-listing__category')) {
          let term_id = $(e.target).data('term-id');
          if (term_id) {
            e.preventDefault();
            let url = window.location.pathname + '?scroll=1&field_article_category_target_id[' + term_id + ']=' + term_id;
            window.location.href = url;
          }
        }
      });
      $(once('blog_links', '.blog-listing__main-wrapper', context)).each(function () {
        let scroll = window.location.search.match(/scroll=1/);
        if (scroll) {

          let blogContainer = this;

          var top = 0;
          if (blogContainer) {
            top = window.pageYOffset + blogContainer.getBoundingClientRect().top - 55;
          }

          window.scrollTo({
            top: top,
            left: 0,
            behavior: 'smooth'
          });
        }
      });
    },
  };

  // $(document).ready(function () {
  //   $('#edit-contact-information').css("flex-flow", "column");
  //   $('.form-item-phone1').css("order", "4");
  //   $('.form-item-emailaddress').css("order", "5");
  //   $(".form-item-state").css({
  //     "order": "3",
  //   });
  //   var smallScreen = window.matchMedia("(min-width: 1280px)");
  //   if (smallScreen.matches) {
  //     // Screen width is less than 480px
  //     $(".form-item-state").css({
  //       "margin-bottom": "8px"
  //     });
  //   }
  // });

  Drupal.behaviors.jumpLinks = {
    attach: function (context, settings) {
      $(once('jump_links', '.site-header__subnav', context)).find('li.site-header__subnav-item').on('click', 'a', function (e) {
        e.preventDefault();
        let target = document.querySelector($(this).data('selector'));

        window.smoothScrollTo($(target), 100);
      });
    },
  };
  Drupal.behaviors.headerPositionFix = {
    attach: function (context, settings) {
      $(once('header-position-fix', '.page--node-type-story-rfi-page, .request-information-page-html', context)).each(function () {
        $(this).find('header.site-header').each(function () {
          var resetHeaderPosition = function () {
            var top = $('body').css('padding-top');
            $(this).css('top', top);
          }.bind(this);
          var elementToObserve = document.querySelector('body');
          var observer = new MutationObserver(function (mutationList) {
            mutationList.forEach((mutation) => {
              switch (mutation.type) {
                case "attributes":
                  switch (mutation.attributeName) {
                    case "style":
                      resetHeaderPosition();
                      break;
                  }
                  break;
              }
            });
          });
          observer.observe(elementToObserve, { attributes: true, subtree: false, childList: false });
        })
      });
    }
  };

  var bindAlertHeight = function () {
    let $alert_wrapper = $(this);
    $alert_wrapper.css('max-height', '');
    let wrapper_height = $(this).outerHeight();
    $alert_wrapper.css('max-height', wrapper_height + 'px');
    $alert_wrapper.on('sitewide-alert-rendered sitewide-alert-removed', function () {
      $alert_wrapper.css('max-height', '');
      wrapper_height = $alert_wrapper.outerHeight();
      $alert_wrapper.css('max-height', wrapper_height + 'px');
    });
  }

  Drupal.behaviors.sidewideAlertsExtra = {
    attach: function (context, settings) {
      $(once('sidewide-extra', '[data-sitewide-alert]', context)).each(function () {
        bindAlertHeight.call(this);
        window.addEventListener('resize', function () {
          bindAlertHeight.call(this);
        }.bind(this));
      });
    },
  };

  Drupal.behaviors.blogFilterMobile = {
    attach: function (context, settings) {
      $(once('blog-filter', '.blog-listing__details-wrapper', context)).each(function () {
        var filter = this;
        var isMobileView = false;
        if ($(window).width() >= 1024) {
          isMobileView = true;
        }
        $(filter).attr('data-filter-init', '1');
        var positionateFilter = function () {
          var headerPosition = $('header').position().top + 51;
          $(filter).css('top', (headerPosition + 8) + 'px');
          if ($(window).width() >= 1024 && isMobileView == true) {
            $(filter).attr('open', 'open');
            isMobileView = false;
          }
          if ($(window).width() < 1024 && isMobileView == false) {
            $(filter).removeAttr('open');
            isMobileView = true;
          }
        }
        setTimeout(function () {
          positionateFilter();
        }, 200);
        $(window).resize(function () {
          setTimeout(function () {
            positionateFilter();
          }, 1000);
        })
      });
    },
  };

  window.switchRFIForm = function (type, variant) {
    $('.rfi-form-search').removeClass('--variant-a');
    $('.rfi-form-search').removeClass('--variant-b');
    $('.rfi-form-search').removeClass('--variant-c');
    if (!variant) {
      variant = 'a';
    }
    if (type == 'search') {
      $('.rfi-form-search').each(function () {
        if ($(this).next().hasClass('paid-twostep') || $(this).next().hasClass('form-twostep')) {
          $(this).next().addClass('hidden');
          $(this).removeClass('hidden');
        }
      })
    }
    else {
      if ($(this).next().hasClass('paid-twostep') || $(this).next().hasClass('form-twostep')) {
        $(this).next().removeClass('hidden');
        $(this).addClass('hidden');
      }
    }
    $('.rfi-form-search').addClass('--variant-' + variant);
  }

  Drupal.behaviors.phoneMask = {
    attach: function (context, settings) {
      const $inputs = $('.webform-submission-lead-flow-system-form [type="tel"], .webform-submission-modal-request-information-form [type="tel"]');
      $inputs.each(function () {
        $(this).removeAttr('pattern');

        // Add an event listener for keypress
        this.addEventListener("input", function (event) {
          // Check if the key is not one of the allowed characters
          if (event.key && !/[0-9\(\)\.\-\s\+]/.test(event.key)) {
            // Prevent the default action of adding the key to the input
            event.preventDefault();
          }
          let phone = this.value.replace(/\D/g, '');
          let minLength = window.drupalSettings.uagc_module_phone_length || 10;

          if (phone.length < minLength) {
            this.setCustomValidity('Invalid phone number.');
          }
          else {
            this.setCustomValidity('');
          }
        });

        // $(this).attr('pattern', '^\\d{3}\\s\\d{3}\\s\\d{4}$');
        // this.addEventListener('input', handleInput, false)

        // function handleInput (e) {
        //   e.target.value = phoneMask(e.target.value)
        // }

        // function phoneMask (phone) {
        //   return phone.replace(/\D/g, '')
        //     .replace(/^(\d{1,3})/, '$1')
        //     .replace(/^(\d{3})(\d{1,3})/, '$1 $2')
        //     .replace(/^(\d{3})\s(\d{3})(\d{1,4})/, '$1 $2 $3')
        //     .replace(/(\d{3}\s\d{3}\s\d{4})\d+$/, '$1');
        // }
      });
    }
  }
  Drupal.behaviors.viewMoreLinkAjax = {
    attach: function (context, settings) {
      $('#js-show-more-ajax').each(function () {
        var link = this.closest('.events-two-column').querySelector('[data-drupal-views-infinite-scroll-pager] a');
        if (link) {
          this.addEventListener('click', function () {
            var link = this.closest('.events-two-column').querySelector('[data-drupal-views-infinite-scroll-pager] a');
            link && link.dispatchEvent(new Event('click'));
          });
        }
        else {
          document.querySelector('.events-two-column__view-more').classList.add('hidden');
        }
      });
    }
  }

  Drupal.behaviors.mobileMenuInit = {
    attach: function (context, settings) {
      once('mobile-menu-init', '.mobile-menu-init', context).forEach(function (el) {
        let $menu = $(el);
        $menu.find('.site-header__secondary-menu-group-item.has-child > a').click(function () {
          event.preventDefault();
          event.stopPropagation();
          $(this).parent().click();
        })
        $menu.find('.btn-all button').on('click', function () {
          event.stopPropagation();
          event.preventDefault();
          $(this).closest('.has-child').removeClass('open');
        });
        $menu.find('.site-header__secondary-menu-group-item.has-child').click(function () {
          event.stopPropagation();

          $(this).addClass('open');
        });
        $menu.find('.submenu-link.has-child > a').click(function () {
          event.preventDefault();
          event.stopPropagation();
          $(this).parent().click();
        });
        $menu.find('.submenu-link.has-child').click(function () {
          event.stopPropagation();
          if ($(this).hasClass('open')) {
            $(this).removeClass('open');
            return;
          }
          $(this).addClass('open');
        })
      });
    }
  }

  Drupal.behaviors.journeyTabs = {
    attach: function (context, settings) {
      once('completion-journey__steps', '.completion-journey__steps', context).forEach(function (el) {
        let $tabs = $(el);
        if ($tabs.closest('.--with-sidebar').length == 0) {
          return;
        }
        //init as tabs
        // $tabs.find('.completion-journey__step').hide();
        $tabs.find('.completion-journey-tabs__tab a').on('click', function () {
          let link = this;
          let index = $(link).data('tab-index');
          $tabs.find('.completion-journey__step').hide();
          $tabs.find('.completion-journey__step[data-tab-index="' + index + '"]').show();
          // let stepHeight = $tabs.find('.completion-journey__step[data-tab-index="' + index + '"] .completion-journey__step-item').height();
          // $tabs.find('.completion-journey__steps-slider-wrapper').css({height: stepHeight+80});
          // $tabs.find('.completion-journey__steps-wrapper').css({transform: 'translateX(-' + 100 * (index - 1) + '%)'})
          $tabs.find('.completion-journey-tabs__tab a').removeClass('active');
          $(link).addClass('active');
        });
        $tabs.find('.completion-journey-tabs__tab a').first().click();
        $tabs.addClass('--inited-as-tabs');
      });
    }
  }
  Drupal.behaviors.zesRFIForm = {
    attach: function (context, settings) {
      once('webform-submission-zes-drupal-rfi-form', '.webform-submission-zes-drupal-rfi-form', context).forEach(function (el) {
        $(el).find('select').on('change', function () {
          if ($(this).val() == '') {
            $(this).addClass('--gray-text');
          }
          else {
            $(this).removeClass('--gray-text');
          }
        });
      });
    }

  }

})(jQuery, Drupal, once);
