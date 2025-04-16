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
})({"js/zes_two_step_midform.js":[function(require,module,exports) {
(function ($) {
  function isMobile() {
    //don't use $(window).width() because that does not account for scroll bar which varies by client/OS
    if (window.innerWidth > 1024) {
      return false;
    } else {
      return true;
    }
  }
  window.twoStepCollegeFirstMidForm = function () {
    if (window.location.pathname.indexOf('/request-information') === 0) {
      $('body').addClass('--request-information-page');
    }
    if (typeof Drupal.ashfordCRO === 'undefined') {
      Drupal.ashfordCRO = {};
    }
    Drupal.ashfordCRO.showingTwoStepRFI = true;
    Drupal.ashfordCRO.showingStepTwo = false;
    Drupal.ashfordCRO.showingCollegeFirst = true;
    var baseForm = $('.section--advisor-form-two-step .webform-submission-lead-flow-system-form');
    var container = baseForm.parent();
    baseForm.find('input, select').show();
    baseForm.find('input[name="firstname"]').parent().parent().hide();
    baseForm.find('select[name="clientdegreeid"]').show().parent().show();
    baseForm.find('select[name="college_of_interest"]').show().parent().show();
    baseForm.find('select[name="state"] option').eq(0).html('Select State<span>*</span>');
    baseForm.find('select[name="clientdegreeid"] option').eq(0).html('Select Your Degree<span>*</span>');
    baseForm.find('select[name="college_of_interest"] option').eq(0).html('Select Area of Interest<span>*</span>');
    baseForm.find('.form-disclaimer').hide();
    baseForm.find('input.webform-button--submit').addClass("--request-btn-disabled");
    $.each(baseForm.find('input[type="text"], input[type="tel"], input[type="email"]'), function (i, e) {
      $(e).attr('placeholder', $(e).attr('placeholder') + '*');
    });
    var stateElement = document.querySelector('#edit-state');
    var collegeInterestElement = document.querySelector('#edit-college-of-interest');
    var clientDegreeElement = document.querySelector('#edit-clientdegreeid');

    //var stateValue = stateElement.value;
    if (collegeInterestElement) {
      var collegeValue = collegeInterestElement.value;
    } else {
      var collegeValue = null;
    }
    if (clientDegreeElement) {
      var clientDegreeValue = clientDegreeElement.value;
    } else {
      var clientDegreeValue = null;
    }

    //Update the degree list by triggering a state event.
    $('.webform-submission-lead-flow-system-form select[name="state"]').each(function () {
      if ($(this).val()) {
        $(this).blur().change().trigger('blur change');
        if (collegeValue) {
          collegeInterestElement.value = collegeValue;
          $(collegeInterestElement).blur().change().trigger('blur change');
        }
        if (clientDegreeValue) {
          clientDegreeElement.value = clientDegreeValue;
          window.requestAnimationFrame(function () {
            $(clientDegreeElement).show();
          });
        }
      }
    });
    var buttonHtml = '<button class="webform-button--submit button button--primary form-submit --next-button">Next<span>Step 1 of 2</span></button>';

    //Get handles for relevant objects.
    //var container = $('.two-step-webform, .section--featured-space-basic-form.two-step-webform');
    var forms = container.find('form');
    forms.each(function (i, form) {
      form = $(form);
      var selects = form.find('select');
      var inputs = form.find('input[type="text"], input[type="tel"], input[type="email"]');
      var submitButton = form.find('.js-form-submit');
      var buttonContainer = form.find('.js-form-submit').parent();
      //Create new elements
      var newButton = $($.parseHTML(buttonHtml));
      if (form.find('input[type="radio"][name="registerednurse"][value="No"]:checked').length > 0) {
        if (form.find('select[name="clientdegreeid"]').val() == '1818') {
          form.find('input[type="submit"]').click();
          return;
        }
      }
      Drupal.ashfordCRO.showingStepTwo = true;
      var terms = $('.block--rfi-terms');
      inputs.closest('div[data-drupal-selector="edit-contact-information"]').hide();
      submitButton.hide();
      buttonContainer.append(newButton);
      buttonContainer.find('button').on('click', function (e) {
        //Stop the next button from forcing form validation via sumbit.
        e.preventDefault();
        e.stopPropagation();

        //Validate each input and call the submit click on the form to display error messages
        if (form.find('select[name="state"]').val().trim() == '') {
          form.find('input[type="submit"]').click();
          return false;
        }
        if (form.find('select[name="college_of_interest"]').val().trim() == '') {
          form.find('input[type="submit"]').click();
          return false;
        }
        if (form.find('select[name="clientdegreeid"]').val().trim() == '') {
          form.find('input[type="submit"]').click();
          return false;
        }
        if (form.find('select[name="clientdegreeid"]').val() == '1818' && form.find('input[name="registerednurse"]').length && form.find('input[name="registerednurse"]:checked').val() !== 'Yes') {
          return false;
        }
        Drupal.ashfordCRO.showingStepTwo = true;

        //Fields are all valid, so let's display the dropdowns and move to step two.
        $(this).hide();
        inputs.closest('div[data-drupal-selector="edit-contact-information"]').css('display', '').addClass('--show-me');
        selects.closest('div[data-drupal-selector="edit-interest-information"]').hide();
        form.find('.form-disclaimer').show();
        submitButton.show();
        form.find('input[name="firstname"], input[name="lastname"], input[name="phone1"], input[name="emailaddress"]').on("blur, keyup", function (event) {
          if (form.find('input[name="firstname"]').val() !== '' && form.find('input[name="lastname"]').val() !== '' && form.find('input[name="phone1"]').val() !== '' && form.find('input[name="phone1"]')[0].checkValidity() && form.find('input[name="emailaddress"]').val() !== '' && form.find('input[name="emailaddress"]')[0].checkValidity() && form.find('.form-item-tcpa-checkbox input[type="checkbox"]').prop('checked')) {
            form.find('input.webform-button--submit').removeClass("--request-btn-disabled");
          } else {
            form.find('input.webform-button--submit').addClass("--request-btn-disabled");
          }
        });
        form.find('.form-item-tcpa-checkbox input[type="checkbox"]').click(function () {
          if (form.find(this).prop("checked") == true && form.find('input[name="firstname"]').val() !== '' && form.find('input[name="lastname"]').val() !== '' && form.find('input[name="phone1"]').val() !== '' && form.find('input[name="phone1"]')[0].checkValidity() && form.find('input[name="emailaddress"]').val() !== '' && form.find('input[name="emailaddress"]')[0].checkValidity()) {
            form.find('input.webform-button--submit').removeClass("--request-btn-disabled");
          } else {
            form.find('input.webform-button--submit').addClass("--request-btn-disabled");
          }
        });
        form.find('select[name="state"]').on('blur change', function () {
          form.find('select[name="clientdegreeid"]').show().parent().show();
        });
        form.find('.form-item-tcpa-checkbox').show();
        return false;
      });
      form.css('visibility', 'visible');
    });
  };
  $(document).ready(function () {
    window.twoStepCollegeFirstMidForm();
  });
})(jQuery);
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/zes_two_step_midform.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/zes_two_step_midform.js.map