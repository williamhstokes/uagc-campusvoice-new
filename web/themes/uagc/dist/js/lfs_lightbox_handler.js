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
})({"js/lfs_lightbox_handler.js":[function(require,module,exports) {
(function ($, Drupal) {
  'use strict';

  var getCookie = function getCookie(cname) {
    var name = cname + "=";
    var decodedCookie = decodeURIComponent(document.cookie);
    var ca = decodedCookie.split(';');
    for (var i = 0; i < ca.length; i++) {
      var c = ca[i];
      while (c.charAt(0) == ' ') {
        c = c.substring(1);
      }
      if (c.indexOf(name) == 0) {
        return c.substring(name.length, c.length);
      }
    }
    return "";
  };
  var setCookie = function setCookie(cname, cvalue) {
    document.cookie = cname + "=" + cvalue + ";path=/";
  };
  var getData = function getData(key) {
    var cookieData = getCookie("uagc_modal");
    if (cookieData) {
      cookieData = JSON.parse(decodeURIComponent(cookieData));
      return cookieData[key];
    }
    return null;
  };
  var setData = function setData(key, value) {
    var cookieData = getCookie("uagc_modal");
    if (cookieData) {
      cookieData = JSON.parse(decodeURIComponent(cookieData));
    } else {
      cookieData = new Object();
    }
    cookieData[key] = value;
    cookieData = encodeURIComponent(JSON.stringify(cookieData));
    setCookie("uagc_modal", cookieData);
  };
  var setGA = function setGA() {
    if (window.dataLayer) {
      window.dataLayer.push({
        'event': 'lightbox submit'
      });
    }
  };
  var openModal = function openModal() {
    var bypassCookie = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : false;
    var onRFIPage = window.location.pathname.includes("request-information") ? true : false;
    if (window.uagc_hide_modal && window.uagc_hide_modal == true && bypassCookie == false) {
      return;
    }
    if (document.querySelector('.modalrfi') && !onRFIPage) {
      document.querySelector('.modalrfi').style.display = 'block';
      document.querySelector("body").classList.add("modal-open");
    }
  };
  var closeModal = function closeModal() {
    if (document.querySelector(".modalrfi")) {
      document.querySelector(".modalrfi").style.display = 'none';
      document.querySelector("body").classList.remove("modal-open");
      var trigger = $(".modalrfi").data("trigger");
      // skip if modal was forced.
      if (trigger && $(trigger).data("is-modal") == 1) {
        return;
      }
      // update the cookie to show modal was closed
      setData("modalClosed", true);
    }
  };
  var hasClosed = function hasClosed() {
    return getData("modalClosed");
  };
  var initModalCookies = function initModalCookies() {
    // creates the modal cookie only if it needs to
    if (!getCookie("uagc_modal") || !getData("visitCnt")) {
      setData("visitCnt", 0);
      setData("modalClosed", false);
    }
  };
  var increaseVisitCnt = function increaseVisitCnt() {
    setData("visitCnt", getData("visitCnt") + 1);
  };
  var checkVisitCnt = function checkVisitCnt() {
    var visitCntThreshold = drupalSettings.uagc_module.modal_rfi.visit_cnt_threshold;
    var enabledForDesk = drupalSettings.uagc_module.modal_rfi.enable_for_desk;
    var enabledForMob = drupalSettings.uagc_module.modal_rfi.enable_for_mob;
    if (getData("visitCnt") >= visitCntThreshold && !hasClosed()) {
      if (window.innerWidth < 1024 && enabledForMob || window.innerWidth >= 1024 && enabledForDesk) {
        openModal();
      }
    }
  };
  var checkPageTime = function checkPageTime(event, startTime, currentTime) {
    var pageTimeThreshold = 78000;
    if (currentTime - startTime >= pageTimeThreshold && !hasClosed()) {
      openModal();
    }
  };
  var exitIntent = function exitIntent() {
    if (!hasClosed()) {
      openModal();
    }
  };
  document.addEventListener('DOMContentLoaded', function () {
    if (document.querySelectorAll('main.js-disable-lightbox-rfi').length === 0 && document.querySelector('.modalrfi')) {
      //Disable the lightbox rfi for the lightweight testing pages.
      if (window.location.pathname == '/tuition-financial-aid-2' || window.location.pathname == '/online-degrees/business/bachelor-of-arts-operations-management-analysis-2' || window.location.pathname.indexOf('/request-information') === 0) {
        return;
      }
      if (window.uagc_module && window.uagc_module.thankyoupage && window.uagc_module.thankyoupage === true) {
        setData("modalClosed", true);
      }

      // make sure the cookies we need for the modal are created
      initModalCookies();

      // check if user has satisfied modal condition: 3-5 pages loaded
      increaseVisitCnt();
      checkVisitCnt();

      // watch for modal close
      document.querySelector('.modalrfi svg.js-modal-close').addEventListener('click', function () {
        closeModal();
      });
      window.openModal = openModal;

      // on submit, set the GA datalayer
      document.querySelector('.modalrfi input[type="submit"]').addEventListener('click', function (e) {
        e.preventDefault();
        var validateFormSubmit = function () {
          var form = document.querySelector('.modalrfi form');
          this.state = form.querySelector('select[name="state"]');
          this.militaryRadiosContainer = form.querySelector('div[data-drupal-selector="edit-military-validation-message-container"]');
          this.militaryRadios = form.querySelectorAll('input[type="radio"][name="are_you_a_member_of_the_military_"]');
          this.militaryMessage = form.querySelector('[id*="edit-military-validation-message"].js-form-type-processed-text');
          if (this.militaryRadios) {
            var militaryValue = '';
            var req = false;
            if (this.state.value == 'NC') {
              req = true;
            }
            this.militaryRadios.forEach(function (e, i, arr) {
              if (e.checked == true) {
                militaryValue = e.value;
              }
              if (req) {
                e.setAttribute('required', 'required');
              } else {
                e.removeAttribute('required');
              }
            });
            if (this.state.value == 'NC' && militaryValue == '' && !form.querySelector(':invalid')) {
              var btn = form.querySelector('input[type="submit"]');
              btn && btn.removeAttribute('disabled');
              return false;
            }
          }
          return true;
        }.bind({});
        if (document.querySelector('.modalrfi form').checkValidity() && validateFormSubmit()) {
          setGA();
          setCookie("storyRFI_name", document.querySelector(".modalrfi [name='firstname']").value);
          var disableBtn = function disableBtn(form) {
            var btn = form.querySelector('input[type="submit"]');
            btn && btn.setAttribute('disabled', 'disabled');
          };
          disableBtn(document.querySelector('.modalrfi form'));
          document.querySelector('.modalrfi form').submit();
          setData("modalClosed", true);
        } else {
          document.querySelector('.modalrfi form').reportValidity();
        }
      });
    }
  });
})(jQuery, Drupal);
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/lfs_lightbox_handler.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/lfs_lightbox_handler.js.map