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
})({"js/zes-nav-controller.js":[function(require,module,exports) {
(function () {
  //Nav should only be on zes pages on the brand pages.
  if (document.querySelector('body')) {
    if (document.querySelector('body').classList.contains('--brand-page') === false) {
      return;
    }
  }
  document.addEventListener("DOMContentLoaded", function (event) {
    var toggleButton = document.querySelector(".js-nav-toggle");
    var toggleTarget = document.querySelector(".js-nav-target");
    var bodyElement = document.querySelector("body");
    var itemToggles = document.querySelectorAll(".js-item-toggle");
    var studentLogin = document.querySelector('.main-nav__aux');
    var searchContainer = document.querySelector('.--search-container');
    if (toggleButton && toggleTarget) {
      toggleButton.addEventListener("click", function (event) {
        if (toggleTarget.classList.contains("--active")) {
          toggleTarget.classList.remove("--active");
          toggleTarget.classList.remove("--sub-open");
          bodyElement.classList.remove("--nav-open");
          var subs = toggleTarget.querySelectorAll(".--open");
          for (var _i = 0; _i < subs.length; _i++) {
            subs[_i].classList.remove("--open");
          }
          var subsToggle = toggleTarget.querySelectorAll(".--sub-active");
          for (var _i2 = 0; _i2 < subsToggle.length; _i2++) {
            subsToggle[_i2].classList.remove("--sub-active");
          }
        } else {
          toggleTarget.classList.add("--active");
          bodyElement.classList.add("--nav-open");
        }
      });
      if (itemToggles) {
        for (var i = 0; i < itemToggles.length; i++) {
          itemToggles[i].addEventListener("click", function (event) {
            var parentElement = event.target.parentElement;
            var link = parentElement.querySelector('.main-nav__link');
            itemToggles.forEach(function (e, i, arr) {
              if (e != event.target) {
                e.parentElement.classList.remove('--open');
                e.parentElement.classList.remove('--show-button');
                e.parentElement.querySelector('.main-nav__link').setAttribute('aria-expanded', "false");
              }
            });
            var menuContent = parentElement.querySelector('.main-nav__item-content');
            if (parentElement.classList.contains("--open")) {
              parentElement.classList.remove("--open");
              event.currentTarget.parentElement.classList.remove('--show-button');
              link.setAttribute('aria-expanded', "false");
              toggleTarget.classList.remove("--sub-open");
              menuContent.style.top = null;
              event.currentTarget.classList.remove("--sub-active");
            } else {
              parentElement.classList.add("--open");
              toggleTarget.classList.add("--sub-open");
              link.setAttribute('aria-expanded', "true");
              var rect = menuContent.getBoundingClientRect();

              //Account for the header and subtract the client rect y to make sure it's flush with
              //the bottom of the header on mobile.
              if (rect.y < 50) {
                menuContent.style.top = 50 - rect.y + 'px';
              }
              event.currentTarget.classList.add("--sub-active");
            }
          });
        }
      }
    }
    var searchOpenElement = document.querySelector(".js-search-open");
    var searchFormElement = document.querySelector(".js-site-search");
    var searchCloseElement = document.querySelector(".js-search-close");
    var searchformInput = document.querySelector(".js-search-form-input");
    if (searchOpenElement && searchFormElement && searchCloseElement && searchformInput) {
      searchOpenElement.addEventListener("click", function (event) {
        searchFormElement.classList.add("--open");
        searchformInput.focus();
      });
      searchCloseElement.addEventListener("click", function (event) {
        searchFormElement.classList.remove("--open");
      });
    }
    var parentSubItems = document.querySelectorAll('.main-nav__sub-items');
    parentSubItems.forEach(function (e, i, arr) {
      var childItems = e.querySelectorAll('.main-nav__sub-item-link-item');
      if (childItems.length <= 0) {
        e.classList.add('--no-sub-children');
      }
    });
    var mainItems = document.querySelectorAll('.main-nav__item');
    mainItems.forEach(function (e, i, arr) {
      var link = e.querySelector('.main-nav__link');
      link.addEventListener('focus', function () {
        mainItems.forEach(function (e1, i1, arr1) {
          e1.classList.remove('--show-button');
        });
        this.parentNode.classList.add('--show-button');
      });
    });
  });
})();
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/zes-nav-controller.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/zes-nav-controller.js.map