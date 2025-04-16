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
})({"js/sticky-header-rfi-forms.js":[function(require,module,exports) {
var stickyformDesktop = {
  stickyForm: null,
  formOnPageSelectors: null,
  showInstantly: false,
  hideStickyForm: function hideStickyForm() {
    this.stickyForm.classList.remove('visible');
  },
  showStickyForm: function showStickyForm() {
    this.stickyForm.classList.add('visible');
  },
  init: function init() {
    var _this = this;
    if (window.location.pathname.indexOf('/request-information') === 0 || window.location.pathname.indexOf('/do-not-sell') === 0) {
      return;
    }
    if (window.location.pathname.indexOf('/online-degrees/comparison') === 0) {
      this.showInstantly = true;
    }
    this.stickyForm = document.querySelector('.header-sticky-rfi-forms');
    this.stickyForm.stickyFormSetPosition = function (position) {
      if (window.innerWidth < 1023) {
        return;
      }
      if (position == 'top') {
        document.querySelector('header').append(this.stickyForm);
        this.stickyForm.classList.remove('--position-bottom');
      } else {
        document.querySelector('body').append(this.stickyForm);
        this.stickyForm.classList.add('--position-bottom');
      }
    }.bind(this);
    if (window.innerWidth > 1023) {
      // don't fire on mobile, only on desktop
      var formSelectors = ['.form-onestep',
      //hiding the sticky rfi from appearing for certain
      // screen sizes until after the mid page rfi
      '.form-one-step-module.--init-as-two-step', '.blog-sidebar-form', '.section--advisor-form', '.webform-submission-zes-drupal-rfi-form', '.form-twostep:not(.form-twostep-mobile)', '.paid-twostep:not(.form-twostep-mobile)', '.--request-information-inline:not(.hidden)'];
      this.formOnPageSelectors = [];
      var numberOfSelectors = formSelectors.length;
      for (var i = 0; i < numberOfSelectors; i++) {
        if (document.querySelectorAll(formSelectors[i]).length !== 0) {
          this.formOnPageSelectors.push(formSelectors[i]);
        }
      }
      if (this.formOnPageSelectors.length > 0) {
        // hide initially on page load until scroll event occurs
        this.hideStickyForm();
      }
      if (this.showInstantly) {
        this.showStickyForm();
      }
      window.addEventListener('scroll', function () {
        window.requestAnimationFrame(function () {
          var hideIt = false;
          for (var i = 0; i < _this.formOnPageSelectors.length; i++) {
            hideIt = _this.setProperStickyHeaderState(_this.formOnPageSelectors[i]);
            if (hideIt === true) {
              break;
            }
          }
          if (window.pageYOffset === 0) {
            hideIt = true;
          }
          if (hideIt === true) {
            _this.hideStickyForm();
          } else {
            _this.showStickyForm();
          }
        });
      });
    }
    document.dispatchEvent(new Event('sticky-form-inited'));
  },
  // this will hide the sticky rfi if any of the elements in formSelector are
  // visible on page. if this isn't working with one of the RFI forms, just add
  //  a selector for the forms wrapper to the formSelectors array above this
  // will return true if it hid a form, which means all other checking must
  // stop
  setProperStickyHeaderState: function setProperStickyHeaderState(formSelector) {
    var thisForm = document.querySelector(formSelector);
    window.thisForm = thisForm;

    //if no forms detected on page, just show the sticky rfi
    if (document.querySelectorAll(formSelector).length <= 0) {
      return false;
    }
    if (window.scrollY === 0) {
      return true;
    }
    var forms = document.querySelectorAll(formSelector);
    var hideForm = false;
    forms.forEach(function (e, i, arr) {
      //We've already detected a form.
      if (hideForm === true) {
        return;
      }
      if (e.classList.contains('form-twostep-mobile') || e.classList.contains('hidden') || e.offsetParent === null) {
        return;
      }
      var isAboveForm = e.getBoundingClientRect().top - window.innerHeight > 0;
      var isBelowForm = e.getBoundingClientRect().top + e.offsetHeight + window.scrollY < window.scrollY;

      // Don't show form if we're at the top of the page
      if (window.scrollY === 0) {
        hideForm = true;
        return;
      }
      if (!isAboveForm && !isBelowForm) {
        hideForm = true;
        return;
      } else {
        hideForm = false;
      }
    });
    return hideForm;
  }
};
document.addEventListener('DOMContentLoaded', function () {
  var form = document.querySelector('.header-sticky-rfi-forms');
  if (form) {
    stickyformDesktop.init();
  }
});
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/sticky-header-rfi-forms.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/sticky-header-rfi-forms.js.map