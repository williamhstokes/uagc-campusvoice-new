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
})({"js/lead-form-event.js":[function(require,module,exports) {
/**
* @file lead_modal_flow_system.js
*
* Makes magic happen.
*
* https://www.youtube.com/watch?v=SVi3-PrQ0pY
*/

function getDegree(id, degrees) {
  for (var i = 0; i < degrees.length; i++) {
    if (degrees[i]['ci'] == id) {
      return degrees[i];
    }
  }
  return null;
}
function getInterest(id, interests) {
  for (var i = 0; i < interests.length; i++) {
    if (parseInt(interests[i]['i']) === parseInt(id)) {
      return interests[i];
    }
  }
  return null;
}
function getState(abr, states) {
  for (var i = 0; i < states.length; i++) {
    if (states[i]['a'] == abr) {
      return states[i];
    }
  }
  return null;
}
function doesStateHaveInterest(state, interest) {
  for (var i = 0; i < state.in.length; i++) {
    if (state.in[i] == interest) {
      return true;
    }
  }
  return false;
}
if (!degreesWithInterest) {
  function degreesWithInterest(degrees, interest, degreeObjs) {
    var qDegrees = [];
    for (var i = 0; i < degrees.length; i++) {
      var degreeObj = getDegree(degrees[i], degreeObjs);
      if (degreeObj !== null && degreeObj.in == interest) {
        qDegrees.push(degreeObj);
      }
    }
    return qDegrees;
  }
}
(function ($, Drupal, drupalSettings, document, cookies) {
  jQuery(document).ready(function () {
    function setConversionData() {
      var data;
      var queryParams;
      var tempA;
      var isExternal = false;

      // If the referrer is external, reset the cookie.
      tempA = document.createElement('a');
      tempA.href = document.referrer;
      if (location.hostname !== tempA.hostname || document.referrer === '') {
        isExternal = true;
      }

      // Check for existing session cookie. If there is one, exit early.
      // Do not exit early if the cookie needs to be reset.
      data = JSON.parse(cookies.get('ashford_lfs'));
      if (data && !isExternal) {
        return data;
      }

      // Strip off the beginning `?` from the query parameters.
      queryParams = location.search.substring(1);
      data = $.extend({}, {
        referrer: document.referrer,
        originpage: location.href
      },
      // Convert query parameters to an object.
      $.deparam(queryParams));
      cookies.set('ashford_lfs', JSON.stringify(data), {
        path: '/'
      });
      return JSON.parse(cookies.get('ashford_lfs'));
    }
    ;
    function getConversionData() {
      var data;

      // Turn on automatic storage of JSON objects passed as the cookie value.
      $.cookie.json = true;
      data = $.cookie('ashford_lfs');
      if (data) {
        // Allow users to overwrite originpage
        var queryParams = $.deparam(location.search.substring(1));
        if (queryParams.originpage != undefined) {
          data.originpage = queryParams.originpage;
        }
        return data;
      } else {
        return {};
      }
    }
    ;
    setConversionData();
    'use strict';

    // something isn't right. abort.
    if ($('.webform-submission-academic-partner-rfi-form').length <= 0) {
      return;
    }
    $('.webform-submission-academic-partner-rfi-form').each(function () {
      var form = $(this);

      // setup data from backend
      var states = drupalSettings.uagc_module.lead_flow_system.states;
      var degrees = drupalSettings.uagc_module.lead_flow_system.degrees;
      var interests = drupalSettings.uagc_module.lead_flow_system.interests;
      var nursing = drupalSettings.uagc_module.lead_flow_system.bs_nursing;

      // lets hide some fields if they are empty
      form.find(".js-form-item-clientdegreeid").hide();
      form.find(".js-registered-nurse").hide();
      form.find(".js-registerednurse-validation-message").hide();

      // set inital values
      // There is a lot going on here. so keep up.

      // Check to see if state is filled out.
      if (form.find("select[name='state']").val() !== "" && getState(form.find("select[name='state']").val(), states) != null) {
        var selectedState = getState(form.find("select[name='state']").val(), states);
        // NOTE: This doesn't seem to trigger :(
        form.find("select[name='state']").trigger("change");

        // check to see if interest is filled out
        if (form.find("select[name='college_of_interest']").val() != "" && doesStateHaveInterest(selectedState, form.find("select[name='college_of_interest']").val())) {
          var selectedInterest = form.find("select[name='college_of_interest']").val();
          // blank Interests
          form.find("select[name='college_of_interest']").empty().append('<option value="">Please Select</option>');
          // append state Interests
          $.each(selectedState.in, function (index, value) {
            var interest = getInterest(value, interests);
            if (interest && interest.i == selectedInterest) {
              form.find("select[name='college_of_interest']").append('<option value="' + interest.i + '" selected>' + interest.n + '</option>');
            } else {
              form.find("select[name='college_of_interest']").append('<option value="' + interest.i + '">' + interest.n + '</option>');
            }
          });
          var qDegrees = degreesWithInterest(selectedState.d, selectedInterest, degrees);
          var selectedDegree = form.find("select[name='clientdegreeid']").val();
          if (selectedDegree != '') {
            form.find("select[name='clientdegreeid']").empty().append('<option value="" selected>Please Select</option>');
          } else {
            form.find("select[name='clientdegreeid']").empty().append('<option value="">Please Select</option>');
          }
          $.each(qDegrees, function (index, value) {
            if (selectedDegree == value.ci) {
              form.find("select[name='clientdegreeid']").append('<option value="' + value.ci + '" selected="true">' + value.n + '</option>');
              // NOTE: This doesn't seem to trigger :(
              form.find("select[name='clientdegreeid']").trigger("change");
            } else {
              form.find("select[name='clientdegreeid']").append('<option value="' + value.ci + '">' + value.n + '</option>');
            }
          });

          // NOTE: This doesn't seem to trigger :(
          form.find("select[name='college_of_interest']").trigger("change");
          form.find(".js-form-item-clientdegreeid").show();
        } else {
          // blank Interests
          form.find("select[name='college_of_interest']").empty().append('<option value="" selected>Please Select</option>');
          // append state Interests
          $.each(selectedState.in, function (index, value) {
            var interest = getInterest(value, interests);
            if (interest) {
              form.find("select[name='college_of_interest']").append('<option value="' + interest.i + '">' + interest.n + '</option>');
            }
          });
        }
      }

      // Ok now that some values have been set. We can setup the rest of the form.

      // conversion
      var data;
      data = getConversionData();
      form.find('input[name="referrer"]').val(data.referrer);
      form.find('input[name="originpage"]').val(data.originpage);

      // if state changesd
      form.on("change", "select[name='state']", function () {
        resetNursing();
        form.find("select[name='college_of_interest']").empty().append('<option value="" selected="selected">Please Select</option>');
        form.find("select[name='clientdegreeid']").empty().append('<option value="" selected="selected">Please Select</option>');
        if ($(this).val() !== "") {
          var selectedState = getState($(this).val(), states);
        } else {
          var selectedInterest = form.find("select[name='college_of_interest']").val();

          // blank Interests
          form.find("select[name='college_of_interest']").empty().append('<option value="" selected="selected">Please Select</option>');
          // append state Interests
          $.each(selectedState.in, function (index, value) {
            var interest = getInterest(value, interests);
            if (interest) {
              form.find("select[name='college_of_interest']").append('<option value="' + interest.i + '">' + interest.n + '</option>');
            }
          });
          form.find(".js-form-item-clientdegreeid").hide();
          return;
        }

        // blank Interests
        form.find("select[name='college_of_interest']").empty().append('<option value="" selected="selected">Please Select</option>');
        // append state Interests
        $.each(selectedState.in, function (index, value) {
          var interest = getInterest(value, interests);
          if (interest) {
            form.find("select[name='college_of_interest']").append('<option value="' + interest.i + '">' + interest.n + '</option>');
          }
        });
        form.find("select[name='clientdegreeid']").empty().append('<option value="" selected="selected">Please Select</option>');
      });
      form.on('change', 'input[name="do_you_have_any_u_s_military_affiliation_"]', function () {
        var milSelects = $('.form-item-please-select-affiliation, .form-item-please-select-military-branch-');
        if ($(this).val().toLowerCase() == 'no') {
          milSelects.hide();
        } else {
          milSelects.show();
        }
      });
      form.on('submit', function () {
        var mil = $('input[name="do_you_have_any_u_s_military_affiliation_"]');
        if (mil.val().toLowerCase() === 'yes') {
          var affiliation = $('select[name="please_select_affiliation"]');
          var branch = $('select[name="please_select_military_branch_"');
        }
      });

      // if Interests changesd
      form.on("change", "select[name='college_of_interest']", function () {
        resetNursing();
        var selectedDegree = form.find("select[name='clientdegreeid']").val();
        // blank degrees
        if (selectedDegree != '') {
          form.find("select[name='clientdegreeid']").empty().append('<option value="">Please Select</option>');
        } else {
          form.find("select[name='clientdegreeid']").empty().append('<option value="" selected="selected">Please Select</option>');
        }
        if ($(this).val() !== "" && form.find("select[name='state']").val() !== "") {
          var selectedState = getState(form.find("select[name='state']").val(), states);
          var selectedInterest = $(this).val();
          form.find(".js-form-item-clientdegreeid").show();
        } else {
          form.find(".js-form-item-clientdegreeid").hide();
          return;
        }
        var qDegrees = degreesWithInterest(selectedState.d, selectedInterest, degrees);
        // update degreess
        $.each(qDegrees, function (index, value) {
          if (value.in == selectedInterest) {
            form.find("select[name='clientdegreeid']").append('<option value="' + value.ci + '">' + value.n + '</option>');
          }
        });

        // Nursing
        form.on("change", "select[name='clientdegreeid']", function () {
          if ($(this).val() == nursing) {
            $('.webform-submission-academic-partner-rfi-form .form-item-registerednurse').closest('.js-webform-type-radios').show();
            $('.webform-submission-academic-partner-rfi-form .js-form-submit').attr("disabled", true);
          } else {
            resetNursing();
          }
        });
        form.on("change", "input[name='registerednurse']", function () {
          if ($(this).val() == 'No') {
            // show nursing message
            $('.webform-submission-academic-partner-rfi-form .js-registerednurse-validation-message').show();
            //disable button
            $('.webform-submission-academic-partner-rfi-form .js-form-submit').attr("disabled", true);
          } else {
            // re-enable button
            if ($('.webform-submission-academic-partner-rfi-form .js-form-submit').prop("disabled")) {
              $('.webform-submission-academic-partner-rfi-form .js-form-submit').removeAttr("disabled");
            }
            // hide nursing message
            if ($('.webform-submission-academic-partner-rfi-form .js-registerednurse-validation-message').is(':visible')) {
              $('.webform-submission-academic-partner-rfi-form .js-registerednurse-validation-message').hide();
            }
          }
        });
      });
      function resetNursing() {
        // hide nursing radios
        if ($('.webform-submission-academic-partner-rfi-form .form-item-registerednurse').closest('.js-webform-type-radios').is(':visible')) {
          $('.webform-submission-academic-partner-rfi-form .form-item-registerednurse').closest('.js-webform-type-radios').hide();
        }
        // hide nursing message
        if ($('.webform-submission-academic-partner-rfi-form .js-registerednurse-validation-message').is(':visible')) {
          $('.webform-submission-academic-partner-rfi-form .js-registerednurse-validation-message').hide();
        }
        // reset the radios
        $("input[name='registerednurse']").prop('checked', false);

        // re-enable button
        if ($('.webform-submission-academic-partner-rfi-form .js-form-submit').prop("disabled")) {
          $('.webform-submission-academic-partner-rfi-form .js-form-submit').removeAttr("disabled");
        }
      }
    });
  });
})(jQuery, Drupal, drupalSettings, document, window.Cookies);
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/lead-form-event.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/lead-form-event.js.map