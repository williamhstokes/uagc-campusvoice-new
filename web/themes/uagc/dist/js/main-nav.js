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
})({"js/main-nav.js":[function(require,module,exports) {
window.MainNav = false;
document.addEventListener("DOMContentLoaded", function () {
  window.MainNav = {
    _open: false,
    mainToggleElement: undefined,
    mainCloseElement: undefined,
    dropDownToggleElements: undefined,
    dropDownElements: undefined,
    subDropToggleElements: undefined,
    subDropDownElements: undefined,
    backElements: undefined,
    backButtonContainerElement: undefined,
    backButtonElement: undefined,
    siteHeaderElement: undefined,
    _currentOpenDropDown: null,
    _currentOpenSubDropDown: null,
    menuDisplayOrder: [],
    _sticky: false,
    get open() {
      return this._open;
    },
    set open(newVal) {
      this._open = newVal;
      this.menuDisplayOrder = [];
      this._currentOpenDropDown = null;
      this._currentOpenSubDropDown = null;
      this.updateBodyClass();
      this.addClickListeners();
    },
    get currentOpenDropDown() {
      return this._currentOpenDropDown;
    },
    set currentOpenDropDown(newId) {
      if (newId !== this._currentOpenDropDown) {
        this._currentOpenDropDown = newId;
        this._currentOpenSubDropDown = null;
      } else {
        this._currentOpenDropDown = null;
      }
      this.updateDropdownClasses();
    },
    get currentOpenSubDropDown() {
      return this._currentOpenSubDropDown;
    },
    set currentOpenSubDropDown(newId) {
      if (newId !== this._currentOpenSubDropDown) {
        this._currentOpenSubDropDown = newId;
      }
      this.updateDropdownClasses();
    },
    get sticky() {
      return this._sticky;
    },
    set sticky(newVal) {
      if (this._sticky != newVal) {
        if (this.siteHeaderElement) {
          this.siteHeaderElement.classList.toggle('--sticky');
        }
        this._sticky = newVal;
      }
    },
    init: function init() {
      this.setElements();
      this.addScrollListeners();
      this.fixSpacingForBreadCrumbs();
    },
    setElements: function setElements() {
      var _this = this;
      this.mainToggleElement = document.querySelector('.js-menu-toggle');
      this.mainCloseElement = document.querySelector('.js-menu-close');
      this.dropDownToggleElements = document.querySelectorAll('.js-dropdown-toggle');
      this.dropDownElements = document.querySelectorAll('.js-dropdown');
      this.subDropToggleElements = document.querySelectorAll('.js-dd-head-button');
      this.subDropDownElements = document.querySelectorAll('.js-sub-dropdown');
      this.backElements = document.querySelectorAll('.js-back');
      this.backButtonContainerElement = document.querySelector('.js-back-button-container');
      this.backButtonElement = document.querySelector('.js-back-button');
      this.siteHeaderElement = document.querySelector('.site-layout__header');
      if (this.mainToggleElement) {
        this.mainToggleElement.addEventListener('click', function () {
          _this.toggleMainNav();
        });
        this.mainCloseElement.addEventListener('click', function () {
          _this.toggleMainNav();
        });
        var _loop = function _loop(i) {
          var parent = _this.dropDownToggleElements[i].parentElement;
          var subs = parent.querySelectorAll('.js-dd-head-button');
          var dropDown = parent.querySelector('.js-dropdown');
          _this.dropDownToggleElements[i].dataset.menuPos = i;
          if (dropDown) {
            dropDown.dataset.dParent = i;
          }
          for (var x = 0; x < subs.length; x++) {
            subs[x].dataset.parent = i;
          }
          _this.dropDownToggleElements[i].addEventListener('click', function () {
            var menu = event.currentTarget.parentElement.querySelector('.main-nav__dropdown');
            if (!menu) {
              event.currentTarget.parentElement.querySelector('a') && event.currentTarget.parentElement.querySelector('a').click();
              return;
            }
            _this.toggleDropDown(i);
          });
        };
        for (var i = 0; i < this.dropDownToggleElements.length; i++) {
          _loop(i);
        }
        var count = 0;
        var currentParent = null;
        var parentCounter = 0;
        for (var _i = 0; _i < this.subDropToggleElements.length; _i++) {
          //Have to check if we're stuck on the same parent.
          //There are some with multiple menus inside them.
          var parent = this.subDropToggleElements[_i].parentElement;
          if (currentParent == null) {
            currentParent = parent;
          }

          //Reset the relative parent count and move on.
          if (currentParent !== parent) {
            currentParent = parent;
            parentCounter = 0;
          }
          var dropDowns = parent.querySelectorAll('.js-sub-dropdown');
          if (dropDowns[parentCounter]) {
            dropDowns[parentCounter].dataset.sParent = count;
          }
          this.subDropToggleElements[_i].dataset.subDropdown = count;
          this.subDropToggleElements[_i].addEventListener('click', function (event) {
            _this.toggleSubDrop(event.target.dataset.subDropdown, event.target.innerText);
          });
          count++;
          parentCounter++;
        }
        for (var _i2 = 0; _i2 < this.backElements.length; _i2++) {
          this.backElements[_i2].addEventListener('click', function () {
            _this.backButton();
          });
        }
      }
    },
    toggleMainNav: function toggleMainNav() {
      if (this.open == true) {
        this.open = false;
      } else {
        this.open = true;
      }
    },
    toggleDropDown: function toggleDropDown(parentId) {
      this.menuDisplayOrder.push(parentId);
      this.currentOpenDropDown = parentId;
    },
    toggleSubDrop: function toggleSubDrop(parentId, title) {
      this.backButtonElement.innerText = title;
      this.menuDisplayOrder.push(parentId);
      this.currentOpenSubDropDown = parentId;
    },
    backButton: function backButton() {
      var size = this.menuDisplayOrder.length;
      var menuItem = this.menuDisplayOrder.pop();
      if (size > 1) {
        if (this.currentOpenSubDropDown == menuItem) {
          this.currentOpenSubDropDown = null;
        }
      }
      if (this.currentOpenDropDown == menuItem) {
        this.currentOpenDropDown = null;
      }
    },
    updateBodyClass: function updateBodyClass() {
      if (this.open) {
        document.body.classList.add('--open-nav');
      } else {
        document.body.classList.remove('--open-nav');
      }
    },
    updateDropdownClasses: function updateDropdownClasses() {
      if (this.open) {
        var dropDown = document.querySelector('[data-d-parent="' + this.currentOpenDropDown + '"]');
        var subDropDown = document.querySelector('[data-s-parent="' + this.currentOpenSubDropDown + '"]');
        var toggleSubDropDown = document.querySelector('[data-sub-dropdown="' + this.currentOpenSubDropDown + '"]');
        if (dropDown) {
          dropDown.classList.add('--open');
          document.body.classList.add('--open-sub');
        }
        if (subDropDown) {
          subDropDown.classList.toggle('--open');
        }
        if (toggleSubDropDown) {
          toggleSubDropDown.classList.toggle('--flip-arrow');
        }
        if (!dropDown.querySelector('.js-dd-head-button') && dropDown.querySelector('.js-sub-dropdown')) {
          dropDown.querySelector('.js-sub-dropdown').classList.add('--open');
          dropDown.querySelector('.js-sub-dropdown').classList.add('--no-btn');
        }
      }
    },
    addClickListeners: function addClickListeners() {
      var _this2 = this;
      var backToMainNav = document.querySelectorAll('.js-back');
      var _loop2 = function _loop2(i) {
        backToMainNav[i].addEventListener("click", function () {
          _this2.dropDownElements[i].classList.remove('--open');
          document.body.classList.remove('--open-sub');
        });
      };
      for (var i = 0; i < backToMainNav.length; i++) {
        _loop2(i);
      }
    },
    addScrollListeners: function addScrollListeners() {
      var _this3 = this;
      window.addEventListener('scroll', function () {
        window.requestAnimationFrame(function () {
          _this3.checkScroll();
        });
      }, true);
    },
    checkScroll: function checkScroll() {
      var windowPosY = window.scrollY;
      if (windowPosY < 200) {
        this.sticky = false;
      } else {
        this.sticky = true;
      }
    },
    fixSpacingForBreadCrumbs: function fixSpacingForBreadCrumbs() {
      var header = document.querySelector('.site-header');
      var subHeader = document.querySelector('.site-header__subnav');
      var siteContainer = document.querySelector('.site-container');
      var offsetPadding = (header ? header.offsetHeight : 0) + (subHeader ? subHeader.offsetHeight : 0);
      siteContainer.style.paddingTop = offsetPadding + 'px';
    }
  };
  window.MainNav.init();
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/main-nav.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/main-nav.js.map