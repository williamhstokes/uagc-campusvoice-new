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
})({"js/infographic-share.js":[function(require,module,exports) {
document.addEventListener("DOMContentLoaded", function () {
  var infographicImages = document.querySelectorAll('.infographic-share');
  infographicImages.forEach(function (image) {
    if (image) {
      // Get the src of each image
      imageUrl = image.src;
      if (imageUrl) {
        var heading = document.createElement('h4');
        heading.textContent = 'Share this image';
        var shareContainer = document.createElement('div');
        shareContainer.classList.add('dfc-100');
        var imagecontainer = document.createElement('div');
        imagecontainer.classList.add('image-container');
        var facebookButton = document.createElement('a');
        facebookButton.href = "https://www.facebook.com/sharer/sharer.php?u=".concat(encodeURIComponent(image.src));
        facebookButton.target = '_blank';
        facebookButton.innerHTML = "<svg width=\"32\" height=\"33\" viewBox=\"0 0 32 33\"\n                        fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n                        <rect y=\"0.599609\" width=\"32\" height=\"32\" rx=\"16\" fill=\"#0C234B\" />\n                        <g clip-path=\"url(#clip{{ uniqueId }})\">\n                            <path\n                                d=\"M24 16.5996C24 12.1813 20.4183 8.59961 16 8.59961C11.5817 8.59961 8 12.1813 8 16.5996C8 20.5926 10.9255 23.9023 14.75 24.5024V18.9121H12.7188V16.5996H14.75V14.8371C14.75 12.8321 15.9444 11.7246 17.7717 11.7246C18.6467 11.7246 19.5625 11.8809 19.5625 11.8809V13.8496H18.5538C17.56 13.8496 17.25 14.4663 17.25 15.0996V16.5996H19.4688L19.1141 18.9121H17.25V24.5024C21.0745 23.9023 24 20.5926 24 16.5996Z\"\n                                fill=\"#F1F1F0\" />\n                        </g>\n                        <defs>\n                            <clipPath id=\"clip{{ uniqueId }}\">\n                                <rect width=\"16\" height=\"16\" fill=\"white\" transform=\"translate(8 8.59961)\" />\n                            </clipPath>\n                        </defs>\n                    </svg>";
        var twitterButton = document.createElement('a');
        twitterButton.href = "https://twitter.com/intent/tweet?url=".concat(encodeURIComponent(image.src));
        twitterButton.target = '_blank';
        twitterButton.innerHTML = "<svg width=\"32\" height=\"33\" viewBox=\"0 0 32 33\"\n                        fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n                        <rect y=\"0.599609\" width=\"32\" height=\"32\" rx=\"16\" fill=\"#0C234B\" />\n                        <g clip-path=\"url(#clip{{ uniqueId }})\">\n                            <path\n                                d=\"M13.0334 23.1001C19.0697 23.1001 22.3722 18.0979 22.3722 13.7613C22.3722 13.6207 22.3691 13.477 22.3628 13.3363C23.0052 12.8717 23.5597 12.2963 24 11.637C23.4017 11.9032 22.7664 12.077 22.1159 12.1526C22.8009 11.742 23.3137 11.0971 23.5594 10.3373C22.915 10.7191 22.2104 10.9885 21.4756 11.1338C20.9806 10.6078 20.326 10.2595 19.6131 10.1428C18.9003 10.0261 18.1688 10.1475 17.5318 10.4882C16.8949 10.8289 16.3879 11.3699 16.0892 12.0276C15.7906 12.6854 15.717 13.4232 15.8797 14.127C14.575 14.0615 13.2986 13.7226 12.1333 13.1322C10.968 12.5418 9.9398 11.7131 9.11531 10.6998C8.69627 11.4223 8.56804 12.2772 8.75669 13.0908C8.94534 13.9045 9.43671 14.6157 10.1309 15.0801C9.60975 15.0635 9.09998 14.9232 8.64375 14.6707V14.7113C8.64328 15.4695 8.9054 16.2045 9.38554 16.7913C9.86568 17.3781 10.5342 17.7805 11.2775 17.9301C10.7947 18.0622 10.288 18.0814 9.79656 17.9863C10.0063 18.6384 10.4144 19.2087 10.9638 19.6177C11.5133 20.0266 12.1767 20.2538 12.8616 20.2676C11.6989 21.1808 10.2628 21.6762 8.78438 21.6738C8.52219 21.6734 8.26027 21.6574 8 21.6257C9.5019 22.5893 11.249 23.101 13.0334 23.1001Z\"\n                                fill=\"#F1F1F0\" />\n                        </g>\n                        <defs>\n                            <clipPath id=\"clip{{ uniqueId }}\">\n                                <rect width=\"16\" height=\"16\" fill=\"white\" transform=\"translate(8 8.59961)\" />\n                            </clipPath>\n                        </defs>\n                    </svg>";
        var linkedinButton = document.createElement('a');
        linkedinButton.href = "https://www.linkedin.com/sharing/share-offsite/?url=".concat(encodeURIComponent(image.src));
        linkedinButton.target = '_blank';
        linkedinButton.innerHTML = "<svg width=\"32\" height=\"33\" viewBox=\"0 0 32 33\"\n                        fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">\n                        <rect y=\"0.599609\" width=\"32\" height=\"32\" rx=\"16\" fill=\"#0C234B\" />\n                        <g clip-path=\"url(#clip{{ uniqueId }})\">\n                            <path\n                                d=\"M22.8156 8.59961H9.18125C8.52812 8.59961 8 9.11523 8 9.75273V23.4434C8 24.0809 8.52812 24.5996 9.18125 24.5996H22.8156C23.4688 24.5996 24 24.0809 24 23.4465V9.75273C24 9.11523 23.4688 8.59961 22.8156 8.59961ZM12.7469 22.234H10.3719V14.5965H12.7469V22.234ZM11.5594 13.5559C10.7969 13.5559 10.1813 12.9402 10.1813 12.1809C10.1813 11.4215 10.7969 10.8059 11.5594 10.8059C12.3188 10.8059 12.9344 11.4215 12.9344 12.1809C12.9344 12.9371 12.3188 13.5559 11.5594 13.5559ZM21.6344 22.234H19.2625V18.5215C19.2625 17.6371 19.2469 16.4965 18.0281 16.4965C16.7937 16.4965 16.6062 17.4621 16.6062 18.459V22.234H14.2375V14.5965H16.5125V15.6402H16.5437C16.8594 15.0402 17.6344 14.4059 18.7875 14.4059C21.1906 14.4059 21.6344 15.9871 21.6344 18.0434V22.234Z\"\n                                fill=\"#F1F1F0\" />\n                        </g>\n                        <defs>\n                            <clipPath id=\"clip{{ uniqueId }}\">\n                                <rect width=\"16\" height=\"16\" fill=\"white\" transform=\"translate(8 8.59961)\" />\n                            </clipPath>\n                        </defs>\n                    </svg>";
        shareContainer.appendChild(heading);
        shareContainer.appendChild(imagecontainer);
        imagecontainer.appendChild(facebookButton);
        imagecontainer.appendChild(twitterButton);
        imagecontainer.appendChild(linkedinButton);
        image.after(shareContainer);
      }
    }
  });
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/infographic-share.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/infographic-share.js.map