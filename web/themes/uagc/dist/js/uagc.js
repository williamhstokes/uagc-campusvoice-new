// modules are defined as an array
// [ module function, map of requires ]
//
// map of requires is short require name -> numeric require
//
// anything defined in a previous bundle is accessed via the
// orig method which is the require for previous bundles
parcelRequire = (function (modules, cache, entry, globalName) {
  // Save the require from previous bundle to this closure if any
  var previousRequire = typeof parcelRequire === 'function' && parcelRequire;
  var nodeRequire = typeof require === 'function' && require;

  function newRequire(name, jumped) {
    if (!cache[name]) {
      if (!modules[name]) {
        // if we cannot find the module within our internal map or
        // cache jump to the current global require ie. the last bundle
        // that was added to the page.
        var currentRequire = typeof parcelRequire === 'function' && parcelRequire;
        if (!jumped && currentRequire) {
          return currentRequire(name, true);
        }

        // If there are other bundles on this page the require from the
        // previous one is saved to 'previousRequire'. Repeat this as
        // many times as there are bundles until the module is found or
        // we exhaust the require chain.
        if (previousRequire) {
          return previousRequire(name, true);
        }

        // Try the node require function if it exists.
        if (nodeRequire && typeof name === 'string') {
          return nodeRequire(name);
        }

        var err = new Error('Cannot find module \'' + name + '\'');
        err.code = 'MODULE_NOT_FOUND';
        throw err;
      }

      localRequire.resolve = resolve;
      localRequire.cache = {};

      var module = cache[name] = new newRequire.Module(name);

      modules[name][0].call(module.exports, localRequire, module, module.exports, this);
    }

    return cache[name].exports;

    function localRequire(x){
      return newRequire(localRequire.resolve(x));
    }

    function resolve(x){
      return modules[name][1][x] || x;
    }
  }

  function Module(moduleName) {
    this.id = moduleName;
    this.bundle = newRequire;
    this.exports = {};
  }

  newRequire.isParcelRequire = true;
  newRequire.Module = Module;
  newRequire.modules = modules;
  newRequire.cache = cache;
  newRequire.parent = previousRequire;
  newRequire.register = function (id, exports) {
    modules[id] = [function (require, module) {
      module.exports = exports;
    }, {}];
  };

  var error;
  for (var i = 0; i < entry.length; i++) {
    try {
      newRequire(entry[i]);
    } catch (e) {
      // Save first error but execute all entries
      if (!error) {
        error = e;
      }
    }
  }

  if (entry.length) {
    // Expose entry point to Node, AMD or browser globals
    // Based on https://github.com/ForbesLindesay/umd/blob/master/template.js
    var mainExports = newRequire(entry[entry.length - 1]);

    // CommonJS
    if (typeof exports === "object" && typeof module !== "undefined") {
      module.exports = mainExports;

    // RequireJS
    } else if (typeof define === "function" && define.amd) {
     define(function () {
       return mainExports;
     });

    // <script>
    } else if (globalName) {
      this[globalName] = mainExports;
    }
  }

  // Override the current require with this new one
  parcelRequire = newRequire;

  if (error) {
    // throw error from earlier, _after updating parcelRequire_
    throw error;
  }

  return newRequire;
})({"js/uagc.js":[function(require,module,exports) {
/**
 * @file
 * Global utilities.
 *
 */
(function ($, Drupal, once) {
  "use strict";

  $(document).ready(function () {
    var iconTextBlock = document.querySelector('.paragraph--icon_text_block');
    var iconTextBlockColor = window.getComputedStyle(iconTextBlock).backgroundColor;
    var carouselContainer = document.querySelector('.carousel-container');
    var thirdBlock = carouselContainer.nextElementSibling;
    var thirdBlocks = carouselContainer.previousElementSibling;
    function changeCarouselBackground() {
      thirdBlock.style.backgroundColor = '#ffffff';
      thirdBlocks.style.backgroundColor = '#ffffff';
    }
    changeCarouselBackground();
    var currentSlideIndex = 0;
    function changeSlide(direction) {
      var slides = document.querySelectorAll('.carousel-slide');
      var totalSlides = slides.length;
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
      var slides = document.querySelectorAll('.carousel-slide');
      slides[currentSlideIndex].classList.remove('active');
      currentSlideIndex = index;
      slides[currentSlideIndex].classList.add('active');
      updateDots();
    }
    function updateDots() {
      var slides = document.querySelectorAll('.carousel-slide');
      if (window.innerWidth <= 768) {
        // Loop through each slide
        slides.forEach(function (slide, index) {
          var mobileDots = slide.querySelectorAll('.pagination.mobile .dot');

          // Remove 'active' class from all dots within this slide
          mobileDots.forEach(function (dot) {
            return dot.classList.remove('active');
          });

          // If this slide is the current slide, add 'active' class to the corresponding dot
          if (index === currentSlideIndex) {
            mobileDots[currentSlideIndex].classList.add('active');
          }
        });
      } else {
        var desktopDots = document.querySelectorAll('.pagination.desktop .dot');

        // Remove 'active' class from all desktop dots
        desktopDots.forEach(function (dot) {
          return dot.classList.remove('active');
        });

        // Add 'active' class to the current desktop dot
        if (desktopDots[currentSlideIndex]) {
          desktopDots[currentSlideIndex].classList.add('active');
        }
      }
    }

    // Initialize the first dot as active based on the current view
    function initializeActiveDot() {
      if (window.innerWidth <= 1023) {
        var mobileDots = document.querySelectorAll('.pagination.mobile > span.dot');
        mobileDots[currentSlideIndex].classList.add('active');
      } else {
        var desktopDots = document.querySelectorAll('.pagination.desktop > span.dot');
        desktopDots[currentSlideIndex].classList.add('active');
      }
    }

    // Run the initialization on load
    initializeActiveDot();

    // Event listeners for buttons
    document.querySelector('.prev').addEventListener('click', function () {
      return changeSlide(-1);
    });
    document.querySelector('.next').addEventListener('click', function () {
      return changeSlide(1);
    });

    // Event listeners for dots
    var dots = document.querySelectorAll('.dot');
    dots.forEach(function (dot) {
      dot.addEventListener('click', function (event) {
        var index = parseInt(event.target.getAttribute('data-slide'));
        currentSlide(index);
      });
    });

    // Variables to store the initial touch positions
    var xDown = null;
    var yDown = null;

    // Function to handle the start of a touch event
    function handleTouchStart(evt) {
      var firstTouch = evt.touches[0];
      xDown = firstTouch.clientX;
      yDown = firstTouch.clientY;
    }

    // Function to handle the movement during a touch event
    function handleTouchMove(evt) {
      if (!xDown || !yDown) {
        return;
      }
      var xUp = evt.touches[0].clientX;
      var yUp = evt.touches[0].clientY;
      var xDiff = xDown - xUp;
      var yDiff = yDown - yUp;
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
    var carouselWrapper = document.querySelector('.carousel-wrapper');
    carouselWrapper.addEventListener('touchstart', handleTouchStart, false);
    carouselWrapper.addEventListener('touchmove', handleTouchMove, false);
  });
  function getQueryParameters() {
    var queryParams = {};
    var queryString = window.location.search.substring(1);
    var pairs = queryString.split('&');
    pairs.forEach(function (pair) {
      var keyValue = pair.split('=');
      if (keyValue[0] == 'utm_source' || keyValue[0] == 'utm_medium' || keyValue[0] == 'utm_campaign' || keyValue[0] == 'utm_content' || keyValue[0] == 'utm_term' || keyValue[0] == 'sourceid' || keyValue[0] == 'affiliateID' || keyValue[0] == 'clickid' || keyValue[0] == 'utm_vendor' || keyValue[0] == 'alr' || keyValue[0] == 'adgroup' || keyValue[0] == 'ad' || keyValue[0] == 'match' || keyValue[0] == 'device' || keyValue[0] == 'c3api' || keyValue[0] == 'sourceid' || keyValue[0] == 'dsaccountid' || keyValue[0] == 'dsaccounttype' || keyValue[0] == 'gad_source' || keyValue[0] == 'gclid' || keyValue[0] == 'gclsrc') {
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
    attach: function attach(context, settings) {
      $(once('blog_links', '.blog-listing__link', context)).on('click', function (e) {
        if (e.target && e.target.classList.contains('blog-listing__category')) {
          var term_id = $(e.target).data('term-id');
          if (term_id) {
            e.preventDefault();
            var url = window.location.pathname + '?scroll=1&field_article_category_target_id[' + term_id + ']=' + term_id;
            window.location.href = url;
          }
        }
      });
      $(once('blog_links', '.blog-listing__main-wrapper', context)).each(function () {
        var scroll = window.location.search.match(/scroll=1/);
        if (scroll) {
          var blogContainer = this;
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
    }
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
    attach: function attach(context, settings) {
      $(once('jump_links', '.site-header__subnav', context)).find('li.site-header__subnav-item').on('click', 'a', function (e) {
        e.preventDefault();
        var target = document.querySelector($(this).data('selector'));
        window.smoothScrollTo($(target), 100);
      });
    }
  };
  Drupal.behaviors.headerPositionFix = {
    attach: function attach(context, settings) {
      $(once('header-position-fix', '.page--node-type-story-rfi-page, .request-information-page-html', context)).each(function () {
        $(this).find('header.site-header').each(function () {
          var resetHeaderPosition = function () {
            var top = $('body').css('padding-top');
            $(this).css('top', top);
          }.bind(this);
          var elementToObserve = document.querySelector('body');
          var observer = new MutationObserver(function (mutationList) {
            mutationList.forEach(function (mutation) {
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
          observer.observe(elementToObserve, {
            attributes: true,
            subtree: false,
            childList: false
          });
        });
      });
    }
  };
  var bindAlertHeight = function bindAlertHeight() {
    var $alert_wrapper = $(this);
    $alert_wrapper.css('max-height', '');
    var wrapper_height = $(this).outerHeight();
    $alert_wrapper.css('max-height', wrapper_height + 'px');
    $alert_wrapper.on('sitewide-alert-rendered sitewide-alert-removed', function () {
      $alert_wrapper.css('max-height', '');
      wrapper_height = $alert_wrapper.outerHeight();
      $alert_wrapper.css('max-height', wrapper_height + 'px');
    });
  };
  Drupal.behaviors.sidewideAlertsExtra = {
    attach: function attach(context, settings) {
      $(once('sidewide-extra', '[data-sitewide-alert]', context)).each(function () {
        bindAlertHeight.call(this);
        window.addEventListener('resize', function () {
          bindAlertHeight.call(this);
        }.bind(this));
      });
    }
  };
  Drupal.behaviors.blogFilterMobile = {
    attach: function attach(context, settings) {
      $(once('blog-filter', '.blog-listing__details-wrapper', context)).each(function () {
        var filter = this;
        var isMobileView = false;
        if ($(window).width() >= 1024) {
          isMobileView = true;
        }
        $(filter).attr('data-filter-init', '1');
        var positionateFilter = function positionateFilter() {
          var headerPosition = $('header').position().top + 51;
          $(filter).css('top', headerPosition + 8 + 'px');
          if ($(window).width() >= 1024 && isMobileView == true) {
            $(filter).attr('open', 'open');
            isMobileView = false;
          }
          if ($(window).width() < 1024 && isMobileView == false) {
            $(filter).removeAttr('open');
            isMobileView = true;
          }
        };
        setTimeout(function () {
          positionateFilter();
        }, 200);
        $(window).resize(function () {
          setTimeout(function () {
            positionateFilter();
          }, 1000);
        });
      });
    }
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
      });
    } else {
      if ($(this).next().hasClass('paid-twostep') || $(this).next().hasClass('form-twostep')) {
        $(this).next().removeClass('hidden');
        $(this).addClass('hidden');
      }
    }
    $('.rfi-form-search').addClass('--variant-' + variant);
  };
  Drupal.behaviors.phoneMask = {
    attach: function attach(context, settings) {
      var $inputs = $('.webform-submission-lead-flow-system-form [type="tel"], .webform-submission-modal-request-information-form [type="tel"]');
      $inputs.each(function () {
        $(this).removeAttr('pattern');

        // Add an event listener for keypress
        this.addEventListener("input", function (event) {
          // Check if the key is not one of the allowed characters
          if (event.key && !/[0-9\(\)\.\-\s\+]/.test(event.key)) {
            // Prevent the default action of adding the key to the input
            event.preventDefault();
          }
          var phone = this.value.replace(/\D/g, '');
          var minLength = window.drupalSettings.uagc_module_phone_length || 10;
          if (phone.length < minLength) {
            this.setCustomValidity('Invalid phone number.');
          } else {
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
  };

  Drupal.behaviors.viewMoreLinkAjax = {
    attach: function attach(context, settings) {
      $('#js-show-more-ajax').each(function () {
        var link = this.closest('.events-two-column').querySelector('[data-drupal-views-infinite-scroll-pager] a');
        if (link) {
          this.addEventListener('click', function () {
            var link = this.closest('.events-two-column').querySelector('[data-drupal-views-infinite-scroll-pager] a');
            link && link.dispatchEvent(new Event('click'));
          });
        } else {
          document.querySelector('.events-two-column__view-more').classList.add('hidden');
        }
      });
    }
  };
  Drupal.behaviors.mobileMenuInit = {
    attach: function attach(context, settings) {
      once('mobile-menu-init', '.mobile-menu-init', context).forEach(function (el) {
        var $menu = $(el);
        $menu.find('.site-header__secondary-menu-group-item.has-child > a').click(function () {
          event.preventDefault();
          event.stopPropagation();
          $(this).parent().click();
        });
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
        });
      });
    }
  };
  Drupal.behaviors.journeyTabs = {
    attach: function attach(context, settings) {
      once('completion-journey__steps', '.completion-journey__steps', context).forEach(function (el) {
        var $tabs = $(el);
        if ($tabs.closest('.--with-sidebar').length == 0) {
          return;
        }
        //init as tabs
        // $tabs.find('.completion-journey__step').hide();
        $tabs.find('.completion-journey-tabs__tab a').on('click', function () {
          var link = this;
          var index = $(link).data('tab-index');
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
  };
  Drupal.behaviors.zesRFIForm = {
    attach: function attach(context, settings) {
      once('webform-submission-zes-drupal-rfi-form', '.webform-submission-zes-drupal-rfi-form', context).forEach(function (el) {
        $(el).find('select').on('change', function () {
          if ($(this).val() == '') {
            $(this).addClass('--gray-text');
          } else {
            $(this).removeClass('--gray-text');
          }
        });
      });
    }
  };
})(jQuery, Drupal, once);
},{}],"../node_modules/parcel-bundler/src/builtins/hmr-runtime.js":[function(require,module,exports) {
var global = arguments[3];
var OVERLAY_ID = '__parcel__error__overlay__';
var OldModule = module.bundle.Module;
function Module(moduleName) {
  OldModule.call(this, moduleName);
  this.hot = {
    data: module.bundle.hotData,
    _acceptCallbacks: [],
    _disposeCallbacks: [],
    accept: function (fn) {
      this._acceptCallbacks.push(fn || function () {});
    },
    dispose: function (fn) {
      this._disposeCallbacks.push(fn);
    }
  };
  module.bundle.hotData = null;
}
module.bundle.Module = Module;
var checkedAssets, assetsToAccept;
var parent = module.bundle.parent;
if ((!parent || !parent.isParcelRequire) && typeof WebSocket !== 'undefined') {
  var hostname = "" || location.hostname;
  var protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  var ws = new WebSocket(protocol + '://' + hostname + ':' + "37399" + '/');
  ws.onmessage = function (event) {
    checkedAssets = {};
    assetsToAccept = [];
    var data = JSON.parse(event.data);
    if (data.type === 'update') {
      var handled = false;
      data.assets.forEach(function (asset) {
        if (!asset.isNew) {
          var didAccept = hmrAcceptCheck(global.parcelRequire, asset.id);
          if (didAccept) {
            handled = true;
          }
        }
      });

      // Enable HMR for CSS by default.
      handled = handled || data.assets.every(function (asset) {
        return asset.type === 'css' && asset.generated.js;
      });
      if (handled) {
        console.clear();
        data.assets.forEach(function (asset) {
          hmrApply(global.parcelRequire, asset);
        });
        assetsToAccept.forEach(function (v) {
          hmrAcceptRun(v[0], v[1]);
        });
      } else if (location.reload) {
        // `location` global exists in a web worker context but lacks `.reload()` function.
        location.reload();
      }
    }
    if (data.type === 'reload') {
      ws.close();
      ws.onclose = function () {
        location.reload();
      };
    }
    if (data.type === 'error-resolved') {
      console.log('[parcel] ✨ Error resolved');
      removeErrorOverlay();
    }
    if (data.type === 'error') {
      console.error('[parcel] 🚨  ' + data.error.message + '\n' + data.error.stack);
      removeErrorOverlay();
      var overlay = createErrorOverlay(data);
      document.body.appendChild(overlay);
    }
  };
}
function removeErrorOverlay() {
  var overlay = document.getElementById(OVERLAY_ID);
  if (overlay) {
    overlay.remove();
  }
}
function createErrorOverlay(data) {
  var overlay = document.createElement('div');
  overlay.id = OVERLAY_ID;

  // html encode message and stack trace
  var message = document.createElement('div');
  var stackTrace = document.createElement('pre');
  message.innerText = data.error.message;
  stackTrace.innerText = data.error.stack;
  overlay.innerHTML = '<div style="background: black; font-size: 16px; color: white; position: fixed; height: 100%; width: 100%; top: 0px; left: 0px; padding: 30px; opacity: 0.85; font-family: Menlo, Consolas, monospace; z-index: 9999;">' + '<span style="background: red; padding: 2px 4px; border-radius: 2px;">ERROR</span>' + '<span style="top: 2px; margin-left: 5px; position: relative;">🚨</span>' + '<div style="font-size: 18px; font-weight: bold; margin-top: 20px;">' + message.innerHTML + '</div>' + '<pre>' + stackTrace.innerHTML + '</pre>' + '</div>';
  return overlay;
}
function getParents(bundle, id) {
  var modules = bundle.modules;
  if (!modules) {
    return [];
  }
  var parents = [];
  var k, d, dep;
  for (k in modules) {
    for (d in modules[k][1]) {
      dep = modules[k][1][d];
      if (dep === id || Array.isArray(dep) && dep[dep.length - 1] === id) {
        parents.push(k);
      }
    }
  }
  if (bundle.parent) {
    parents = parents.concat(getParents(bundle.parent, id));
  }
  return parents;
}
function hmrApply(bundle, asset) {
  var modules = bundle.modules;
  if (!modules) {
    return;
  }
  if (modules[asset.id] || !bundle.parent) {
    var fn = new Function('require', 'module', 'exports', asset.generated.js);
    asset.isNew = !modules[asset.id];
    modules[asset.id] = [fn, asset.deps];
  } else if (bundle.parent) {
    hmrApply(bundle.parent, asset);
  }
}
function hmrAcceptCheck(bundle, id) {
  var modules = bundle.modules;
  if (!modules) {
    return;
  }
  if (!modules[id] && bundle.parent) {
    return hmrAcceptCheck(bundle.parent, id);
  }
  if (checkedAssets[id]) {
    return;
  }
  checkedAssets[id] = true;
  var cached = bundle.cache[id];
  assetsToAccept.push([bundle, id]);
  if (cached && cached.hot && cached.hot._acceptCallbacks.length) {
    return true;
  }
  return getParents(global.parcelRequire, id).some(function (id) {
    return hmrAcceptCheck(global.parcelRequire, id);
  });
}
function hmrAcceptRun(bundle, id) {
  var cached = bundle.cache[id];
  bundle.hotData = {};
  if (cached) {
    cached.hot.data = bundle.hotData;
  }
  if (cached && cached.hot && cached.hot._disposeCallbacks.length) {
    cached.hot._disposeCallbacks.forEach(function (cb) {
      cb(bundle.hotData);
    });
  }
  delete bundle.cache[id];
  bundle(id);
  cached = bundle.cache[id];
  if (cached && cached.hot && cached.hot._acceptCallbacks.length) {
    cached.hot._acceptCallbacks.forEach(function (cb) {
      cb();
    });
    return true;
  }
}
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/uagc.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/uagc.js.map