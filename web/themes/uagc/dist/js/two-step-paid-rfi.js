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
})({"js/two-step-paid-rfi.js":[function(require,module,exports) {
var paidTwoStep = {
  allInputs: undefined,
  allInputContainers: undefined,
  state: undefined,
  college: undefined,
  degree: undefined,
  form: undefined,
  nextButton: undefined,
  firstName: undefined,
  lastName: undefined,
  phone: undefined,
  email: undefined,
  tcpaCheckbox: undefined,
  submitButton: undefined,
  actionsContainer: undefined,
  contactContainer: undefined,
  tcpaContainer: undefined,
  informationContainer: undefined,
  nursing: undefined,
  nursingRadios: undefined,
  disclaimer: undefined,
  formInfo: undefined,
  preSubmit: undefined,
  validateMessage: undefined,
  init: function init(form) {
    this.form = form;
    this.allInputs = form.querySelectorAll('input, select');
    this.allInputContainers = [];
    this.showElements(this.allInputs);
    if (typeof Drupal.ashfordCRO === 'undefined') {
      Drupal.ashfordCRO = {};
    }
    Drupal.ashfordCRO.showingTwoStepRFI = true;
    Drupal.ashfordCRO.showingStepTwo = false;
    Drupal.ashfordCRO.showingCollegeFirst = true;
    this.interests = drupalSettings.uagc_module.lead_flow_system.interests;
    this.degrees = drupalSettings.uagc_module.lead_flow_system.degrees;
    this.states = drupalSettings.uagc_module.lead_flow_system.states;
    this.state = this.form.querySelector('select[name="state"]');
    this.college = this.form.querySelector('select[name="college_of_interest"]');
    this.degree = this.form.querySelector('select[name="clientdegreeid"]');
    this.nursing = drupalSettings.uagc_module.lead_flow_system.bs_nursing;
    this.nursingRadios = this.form.querySelectorAll('input[type="radio"][name="registerednurse"]');
    this.contactContainer = this.form.querySelector('div[data-drupal-selector="edit-contact-information"]');
    this.informationContainer = this.form.querySelector('div[data-drupal-selector="edit-interest-information"]');
    this.tcpaContainer = this.form.querySelector('input[name="tcpa_checkbox"]').closest('.js-form-item');
    this.disclaimer = this.form.querySelector('.form-disclaimer');
    this.firstName = this.form.querySelector('input[name="firstname"]');
    this.lastName = this.form.querySelector('input[name="lastname"]');
    this.phone = this.form.querySelector('input[name="phone1"]');
    this.email = this.form.querySelector('input[name="emailaddress"]');
    this.tcpaCheckbox = this.form.querySelector('input[name="tcpa_checkbox"]');
    this.formInfo = this.form.querySelector('.form-info-container');
    this.preSubmit = this.form.querySelector('.pre-submit-container');
    this.submitButton = this.form.querySelector('input[type="submit"]');
    this.actionsContainer = this.form.querySelector('.js-form-submit').parentNode;
    this.validateMessage = this.form.querySelector('div[data-drupal-selector="edit-interest-information"] div.js-registerednurse-validation-message');
    this.militaryRadiosContainer = this.form.querySelector('div[data-drupal-selector="edit-military-validation-message-container"]');
    this.militaryRadios = this.form.querySelectorAll('input[type="radio"][name="are_you_a_member_of_the_military_"]');
    this.militaryMessage = this.form.querySelector('[id*="edit-military-validation-message"].js-form-type-processed-text');
    this.hideElements([this.contactContainer, this.tcpaContainer, this.formInfo, this.preSubmit, this.submitButton, this.actionsContainer]);
    this.state.classList.add('--grey-default');
    this.college.classList.add('--grey-default');
    this.degree.classList.add('--grey-default');

    //Add submit button.
    this.nextButton = document.createElement('button');
    this.nextButton.classList.add('webform-button--submit', 'button', 'button-primary', 'form-submit', '--next-button');
    this.nextButton.innerHTML = '<span>Next</span> | Step 1 of 2';
    this.form.appendChild(this.nextButton);
    this.form.appendChild(this.validateMessage);
    this.addEventListeners(this.state, 'change, blur', this.handleStateChange.bind(this));
    this.addEventListeners(this.college, 'change, blur', this.handleCollegeChange.bind(this));
    this.addEventListeners(this.nextButton, 'click', this.handleNextButton.bind(this));
    this.addEventListeners([this.state, this.firstName, this.lastName, this.phone, this.email, this.tcpaCheckbox], 'change, blur', this.handleContactChanges.bind(this));
  },
  handleNextButton: function handleNextButton(evt) {
    if (this.college.value == '' || this.degree.value == '') {
      return;
    }
    if (this.degree.value == this.nursing) {
      var nursingValue = '';
      this.nursingRadios.forEach(function (e, i, arr) {
        if (e.checked == true) {
          nursingValue = e.value;
        }
      });
      if (nursingValue == 'No' || nursingValue == '') {
        return;
      }
    }
    if (this.militaryRadios) {
      var militaryValue = '';
      this.militaryRadios.forEach(function (e, i, arr) {
        if (e.checked == true) {
          militaryValue = e.value;
        }
      });
      if (this.state.value == 'NC' && militaryValue == '') {
        return;
      }
    }
    this.form.classList.add('--second-step');
    evt.stopPropagation();
    evt.preventDefault();
    this.submitButton.value = 'Submit Request';
    this.hideElements([this.informationContainer, this.nextButton, this.validateMessage]);
    this.showElements([this.submitButton, this.disclaimer, this.tcpaContainer, this.actionsContainer]);
    this.preSubmit.style.display = '';
    this.formInfo.style.display = '';
    this.submitButton.setAttribute('disabled', 'disabled');
    this.contactContainer.style.display = '';
    this.contactContainer.parentNode.removeChild(this.contactContainer);
    this.disclaimer.parentNode.removeChild(this.disclaimer);
    this.tcpaContainer.parentNode.removeChild(this.tcpaContainer);
    this.actionsContainer.parentNode.removeChild(this.actionsContainer);
    this.formInfo.appendChild(this.contactContainer);
    this.formInfo.appendChild(this.disclaimer);
    this.preSubmit.appendChild(this.tcpaContainer);
    this.preSubmit.appendChild(this.actionsContainer);

    //Create new element to be the arrow to the right
    var newDiv = document.createElement("div");
    newDiv.innerHTML = '<span class="arrow-right"></span>';
    this.actionsContainer.appendChild(newDiv.firstChild);
    this.tcpaContainer.style.display = 'flex';
  },
  handleCollegeChange: function handleCollegeChange() {
    if (this.college.selectedIndex == 0) {
      return;
    }

    //We've only got one degree. Don't show the degree dropdown.
    if (this.degree.options.length == 2) {
      return;
    }
    this.degree.closest('.js-form-item').style.display = 'block';
  },
  handleStateChange: function handleStateChange() {
    if (this.state.selectedIndex == 0) {
      return;
    }

    //We've only got one interest. Don't show the interest dropdown.
    if (this.college.options.length == 2) {
      return;
    }
  },
  handleContactChanges: function handleContactChanges(evt) {
    var returnCheck = false;
    if (this.firstName.value.trim() === '' || this.lastName.value.trim() === '') {
      returnCheck = true;
    }
    if (this.phone.value.trim() === '' || this.phone.checkValidity() === false) {
      returnCheck = true;
    }
    if (this.email.value.trim() === '' || this.email.checkValidity() === false) {
      returnCheck = true;
    }
    if (this.tcpaCheckbox.checked !== true) {
      returnCheck = true;
    }
    var currentInterest = this.getInterest(this.college.value, this.interests);
    var degrees = this.degreesWithInterest(this.degrees, currentInterest);
    var state = this.getState(this.state.value, this.states);
    var myArray = [];
    degrees.forEach(function (e, i, arr) {
      if (state && state.d.indexOf(e.ci) > -1) {
        myArray.push(e.ci);
      }
    });
    if (myArray.indexOf(parseInt(this.degree.value)) === -1 && myArray.length != 0) {
      console.log(2222);
      returnCheck = true;
    }
    if (returnCheck == true) {
      this.submitButton.setAttribute('disabled', 'disabled');
      return;
    }
    this.submitButton.removeAttribute('disabled');
  },
  getInterest: function getInterest(id, interests) {
    for (var i = 0; i < interests.length; i++) {
      if (parseInt(interests[i]['i']) === parseInt(id)) {
        return interests[i];
      }
    }
    return null;
  },
  getState: function getState(abr, states) {
    for (var i = 0; i < states.length; i++) {
      if (states[i]['a'] == abr) {
        return states[i];
      }
    }
    return null;
  },
  degreesWithInterest: function degreesWithInterest(degrees, interest) {
    var degreeList = [];
    degrees.forEach(function (e, i, arr) {
      if (e && interest && e.in === interest.i) {
        var deg = e;
        degreeList.push(deg);
      }
    });
    return degreeList;
  },
  addEventListeners: function addEventListeners(elements, eventString, callback) {
    var events = eventString.split(',');

    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }
    elements.forEach(function (e, i, arr) {
      events.forEach(function (event) {
        e.addEventListener(event.trim(), callback);
      });
    });
  },
  hideElements: function hideElements(elements) {
    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }
    elements.forEach(function (e, i, arr) {
      e.style.display = 'none';
    });
  },
  showElements: function showElements(elements) {
    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }
    elements.forEach(function (e, i, arr) {
      e.style.display = 'block';
    });
  }
};
document.addEventListener('DOMContentLoaded', function () {
  var forms = document.querySelectorAll('.paid-rfi form');
  forms.forEach(function (e, i, arr) {
    var twoStep = Object.assign({}, paidTwoStep);
    twoStep.init(e);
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/two-step-paid-rfi.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/two-step-paid-rfi.js.map