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
})({"js/two-step-paid.js":[function(require,module,exports) {
var twoStepForm = {
  allInputs: undefined,
  allInputContainers: undefined,
  state: undefined,
  college: undefined,
  degree: undefined,
  form: undefined,
  nextButton: undefined,
  submitButton: undefined,
  actionsContainer: undefined,
  contactContainer: undefined,
  tcpaContainer: undefined,
  informationContainer: undefined,
  nursing: undefined,
  nursingRadios: undefined,
  steps: undefined,
  disclaimer: undefined,
  isSticky: false,
  isInternational: false,
  showInstantly: true,
  init: function init(form) {
    var _this = this;
    this.form = form;
    this.allInputs = form.querySelectorAll('input, select');
    this.allInputContainers = [];
    this.allInputs.forEach(function (e, i, arr) {
      var container = e.closest('.js-form-item');
      if (container) {
        _this.allInputContainers.push(container);
        _this.showElements(_this.allInputContainers);
      }
    });
    this.showElements(this.allInputs);
    if (typeof Drupal.ashfordCRO === 'undefined') {
      Drupal.ashfordCRO = {};
    }
    if (this.form.querySelector('.webform-submission-request-information-internationa-form')) {
      this.isInternational = true;
    }
    Drupal.ashfordCRO.showingTwoStepRFI = true;
    Drupal.ashfordCRO.showingStepTwo = false;
    Drupal.ashfordCRO.showingCollegeFirst = true;
    this.country = this.form.querySelector('select[name="country"');
    this.timezone = this.form.querySelector('select[name="timezone"');
    this.company = this.form.querySelector('input[name="company"');
    this.state = this.form.querySelector('select[name="state"');
    this.college = this.form.querySelector('select[name="college_of_interest"');
    this.degree = this.form.querySelector('select[name="clientdegreeid"');
    this.nursing = drupalSettings.uagc_module.lead_flow_system.bs_nursing;
    this.nursingRadios = this.form.querySelectorAll('input[type="radio"][name="registerednurse"]');
    this.contactContainer = this.form.querySelector('div[data-drupal-selector="edit-contact-information"]');
    this.militaryRadiosContainer = this.form.querySelector('div[data-drupal-selector="edit-military-validation-message-container"]');
    this.militaryRadios = this.form.querySelectorAll('input[type="radio"][name="are_you_a_member_of_the_military_"]');
    this.militaryMessage = this.form.querySelector('[id*="edit-military-validation-message"].js-form-type-processed-text');
    this.firstName = this.form.querySelector('input[name="firstname"]');
    this.lastName = this.form.querySelector('input[name="lastname"]');
    this.phone = this.form.querySelector('input[name="phone1"]');
    this.email = this.form.querySelector('input[name="emailaddress"]');
    this.tcpaCheckbox = this.form.querySelector('input[name="tcpa_checkbox"]');
    this.informationContainer = this.form.querySelector('div[data-drupal-selector="edit-interest-information"]');
    this.steps = this.form.closest('.paid-twostep').querySelector('.paid-twostep__status-steps');
    this.steps_new = this.form.closest('.paid-twostep').querySelector('.paid-twostep__status-steps.--new');
    this.tcpaContainer = this.form.querySelector('input[name="tcpa_checkbox"]').closest('.js-form-item');
    this.internationalTranscripts = this.form.querySelector('input[name="international_transcripts_diplomas"]') ? this.form.querySelector('input[name="international_transcripts_diplomas"]').closest('.js-form-item') : null;
    this.disclaimer = this.form.querySelector('.form-disclaimer');
    var elementToHide = [
    // this.college ? this.college.closest('.js-form-item') : null,
    this.degree ? this.degree.closest('.js-form-item') : null, this.contactContainer, this.tcpaContainer, this.internationalTranscripts];
    this.hideElements(elementToHide);
    this.state && this.state.classList.add('--grey-default');
    this.college && this.college.classList.add('--grey-default');
    this.degree && this.degree.classList.add('--grey-default');
    this.country && this.country.classList.add('--grey-default');
    this.timezone && this.timezone.classList.add('--grey-default');
    this.company && this.company.classList.add('--grey-default');
    this.actionsContainer = this.form.querySelector('.js-form-submit').parentNode;

    //Add submit button.
    this.nextButton = document.createElement('button');
    this.nextButton.classList.add('webform-button--submit', 'button', 'button-primary', 'form-submit', '--next-button');
    this.nextButton.innerHTML = '<span>Next</span> | Step 1 of 2';
    this.submitButton = this.form.querySelector('input[type="submit"]');
    this.actionsContainer.appendChild(this.nextButton);
    this.submitButton.style.display = 'none';
    this.addEventListeners([this.state, this.college, this.degree], 'change, blur', this.handleSelectGrayBackground.bind(this));
    this.addEventListeners(this.state, 'change, blur', this.handleStateChange.bind(this));
    this.addEventListeners(this.college, 'change, blur', this.handleCollegeChange.bind(this));
    this.addEventListeners(this.nextButton, 'click', this.handleNextButton.bind(this));
    this.addEventListeners(this.submitButton, 'click', this.handleSubmit.bind(this));
    this.addEventListeners([this.firstName, this.lastName, this.phone, this.email, this.tcpaCheckbox], 'change, blur', this.handleContactChanges.bind(this));
    this.handleSticky();
    this.handleShowHide();
    if (this.form.closest('.show-hide-sticky')) {
      this.handleShowHideSticky();
    }
    if (this.form.closest('.blog-sidebar-form') || this.form.closest('.show-all-inputs')) {
      this.addAlwaysDisplay();
    } else {
      this.handleFormDisplayOnTablet();
      this.addEventListeners(window, 'resize', function () {
        window.requestAnimationFrame(_this.handleFormDisplayOnTablet.bind(_this));
      });
    }
    this.handleStateChange();
  },
  removeAlwaysDisplay: function removeAlwaysDisplay() {
    var inputs = this.form.querySelectorAll('select[name="state"], select[name="clientdegreeid"], select[name="college_of_interest"], input[name="firstname"], input[name="lastname"],  input[name="phone1"], input[name="emailaddress"]');
    inputs.forEach(function (e, i, arr) {
      e.classList.remove('--always-display');
      e.closest('.form-item').classList.remove('--always-display');
    });
  },
  addAlwaysDisplay: function addAlwaysDisplay() {
    var inputs = this.form.querySelectorAll('select[name="state"], select[name="clientdegreeid"], select[name="college_of_interest"], input[name="firstname"], input[name="lastname"],  input[name="phone1"], input[name="emailaddress"]');
    inputs.forEach(function (e, i, arr) {
      e.classList.add('--always-display');
      e.closest('.form-item').classList.add('--always-display');
    });
  },
  handleFormDisplayOnTablet: function handleFormDisplayOnTablet() {
    // var parentColumnLeft = this.form.closest('.columns__left');
    var parentColumnRight = this.form.closest('.columns__right');
    //Only on tablet.
    if (window.innerWidth >= 768) {
      this.addAlwaysDisplay();
    }
    if (parentColumnRight || window.innerWidth < 768) {
      //Remove the classes.
      this.removeAlwaysDisplay();
    }
  },
  handleSubmit: function handleSubmit(evt) {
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
      if (this.state.value == 'NC' && militaryValue == '' && !this.form.querySelector(':invalid')) {
        evt.preventDefault();
        return;
      }
    }
  },
  handleNextButton: function handleNextButton(evt) {
    if (this.isInternational === false) {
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
    } else {
      if (this.country.value == '' || this.timezone.value == '' || this.company.value == '') {
        return;
      }
    }
    evt.stopPropagation();
    evt.preventDefault();
    this.hideElements([this.informationContainer, this.nextButton]);
    this.showElements([this.submitButton, this.disclaimer]);
    this.contactContainer.style.display = '';
    this.tcpaContainer.style.display = 'flex';
    this.internationalTranscripts && (this.internationalTranscripts.style.display = 'flex');
    this.submitButton.setAttribute('disabled', 'disabled');
    this.steps.querySelector('.paid-twostep__status-label').innerHTML = 'Step 2 of 2';
    this.steps.classList.add('--step-2');
    if (this.steps_new) {
      this.steps_new.querySelector('.step-1').classList.remove('active');
      this.steps_new.querySelector('.step-2').classList.add('active');
    }
  },
  handleCollegeChange: function handleCollegeChange() {
    if (this.college.selectedIndex == 0) {
      this.degree.closest('.js-form-item').style.display = 'none';
      this.degree.setAttribute('disabled', 'disabled');
      return;
    }

    //We've only got one degree. Don't show the degree dropdown.
    if (this.degree.options.length == 2) {
      return;
    }
    this.degree.removeAttribute('disabled');
    this.degree.closest('.js-form-item').style.display = 'block';
  },
  handleStateChange: function handleStateChange() {
    if (this.state.selectedIndex == 0 && this.college.selectedIndex == 0) {
      // this.college.setAttribute('disabled', 'disabled');
      this.degree.setAttribute('disabled', 'disabled');
      // this.college.closest('.js-form-item').style.display = 'none';
      this.degree.closest('.js-form-item').style.display = 'none';
      return;
    }

    //We've only got one interest. Don't show the interest dropdown.
    if (this.college.options.length == 2) {
      return;
    }
    this.college.removeAttribute('disabled');
    this.college.closest('.js-form-item').style.display = 'block';
  },
  handleSelectGrayBackground: function handleSelectGrayBackground(evt) {
    var select = evt.target;
    if (select.selectedIndex === 0) {
      if (select.classList.contains('--grey-default') === false) {
        select.classList.add('--grey-default');
      }
    } else {
      select.classList.remove('--grey-default');
    }
  },
  addEventListeners: function addEventListeners(elements, eventString, callback) {
    var events = eventString.split(',');

    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }
    elements.forEach(function (e, i, arr) {
      if (!e) {
        return;
      }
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
      if (!e) {
        return;
      }
      e.style.display = 'none';
    });
  },
  showElements: function showElements(elements) {
    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }
    elements.forEach(function (e, i, arr) {
      if (!e) {
        return;
      }
      e.style.display = 'block';
    });
  },
  hideStickyForm: function hideStickyForm() {
    this.form.closest('.paid-twostep').classList.add('visually-hidden');
  },
  showStickyForm: function showStickyForm() {
    this.form.closest('.paid-twostep').classList.remove('visually-hidden');
  },
  setProperStickyHeaderState: function setProperStickyHeaderState(formSelector) {
    var isDesk = window.innerWidth > 1024;
    if (!isDesk) {
      return false;
    }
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
      if (window.scrollY === 0) {
        hideForm = false;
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
  },
  handleShowHideSticky: function handleShowHideSticky() {
    var _this2 = this;
    var formSelectors = ['.form-onestep',
    //hiding the sticky rfi from appearing for certain
    // screen sizes until after the mid page rfi
    '.form-one-step-module.--init-as-two-step', '.blog-sidebar-form', '.section--advisor-form', '.webform-submission-zes-drupal-rfi-form', '.form-twostep:not(.form-twostep-mobile)', '.paid-twostep:not(.form-twostep-mobile, .sidebar-form)', '.--request-information-inline:not(.hidden)'];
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
        for (var i = 0; i < _this2.formOnPageSelectors.length; i++) {
          hideIt = _this2.setProperStickyHeaderState(_this2.formOnPageSelectors[i]);
          if (hideIt === true) {
            break;
          }
        }
        if (window.scrollY === 0) {
          hideIt = false;
        }
        if (hideIt === true) {
          _this2.hideStickyForm();
        } else {
          _this2.showStickyForm();
        }
      });
    });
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
    if (returnCheck == true) {
      this.submitButton.setAttribute('disabled', 'disabled');
      return;
    }
    this.submitButton.removeAttribute('disabled');
  },
  handleShowHide: function handleShowHide() {
    var formContainer = this.form.closest('.paid-twostep');
    var link = formContainer.querySelector('.paid-twostep__header a');
    link && link.addEventListener('click', function () {
      event.preventDefault();
      if (formContainer.classList.contains('form-open')) {
        formContainer.classList.remove('form-open');
        formContainer.classList.add('form-close');
      } else {
        formContainer.classList.add('form-open');
        formContainer.classList.remove('form-close');
      }
    });
  },
  handleSticky: function handleSticky() {
    var _this3 = this;
    // test if we are in the right column, if so we want to simulate sticky
    // positioning
    var sideBarContainer = this.form.closest('.columns__right');
    if (sideBarContainer) {
      var formContainer = this.form.closest('.paid-twostep');
      var topHeaderElement = document.querySelector('.site-header');
      window.addEventListener('scroll', function () {
        window.requestAnimationFrame(function () {
          var _sideBarContainer$get = sideBarContainer.getBoundingClientRect(),
            sideBarContainerTop = _sideBarContainer$get.top,
            sideBarContainerBottom = _sideBarContainer$get.bottom,
            sideBarContainerWidth = _sideBarContainer$get.width;
          var isDesk = window.innerWidth > 1024;
          var adminToolbar = document.querySelector('.toolbar-fixed') ? parseInt(document.querySelector('.toolbar-fixed').style.paddingTop) : 0;
          var headerHeight = Math.max(topHeaderElement.clientHeight, 112);
          var formContainerHeight = formContainer.clientHeight;
          var sideBarDistanceFromBottom = sideBarContainerBottom - formContainerHeight - headerHeight;
          var sideBarContainerTopOffset = headerHeight + adminToolbar + 50; //409 + headerHeight;//sideBarContainerTop - headerHeight;

          // The sideBarContainerWidth can change based on breakpoint
          if (!isDesk) {
            formContainer.style.position = 'relative';
            formContainer.style.marginTop = null;
            formContainer.style.paddingTop = '16px';
            formContainer.style.top = 'unset';
            _this3.isSticky = false;
            formContainer.style.maxHeight = null;
            formContainer.style.overflow = null;
            formContainer.style.paddingTop = null;
            formContainer.style.width = null;
            return;
          }
          formContainer.style.width = "".concat(sideBarContainerWidth, "px");
          if (!_this3.isSticky && window.scrollY > sideBarContainerTopOffset && sideBarDistanceFromBottom > 0) {
            formContainer.style.position = 'fixed';
            formContainer.style.paddingTop = '16px';
            formContainer.style.top = "".concat(headerHeight + adminToolbar, "px");
            formContainer.style.marginTop = 0;
            formContainer.style.bottom = 'unset';
            formContainer.style.maxHeight = 'calc(100vh - 112px)';
            formContainer.style.overflow = 'auto';
            formContainer.style.paddingTop = null;
            _this3.isSticky = true;
          } else if (_this3.isSticky) {
            if (window.scrollY <= sideBarContainerTopOffset) {
              formContainer.style.position = 'relative';
              formContainer.style.marginTop = null;
              formContainer.style.paddingTop = '16px';
              formContainer.style.top = 'unset';
              _this3.isSticky = false;
              formContainer.style.maxHeight = null;
              formContainer.style.overflow = null;
              formContainer.style.paddingTop = null;
            } else if (sideBarDistanceFromBottom <= 0) {
              formContainer.style.position = 'absolute';
              formContainer.style.paddingTop = '16px';
              formContainer.style.top = 'unset';
              formContainer.style.bottom = '0';
              _this3.isSticky = false;
              formContainer.style.paddingTop = null;
            }
          }
        }, true);
      });
      var resizeObserver = new ResizeObserver(function (entries) {
        if (entries.length > 0) {
          // if resize occured
          var _sideBarContainer$get2 = sideBarContainer.getBoundingClientRect(),
            sideBarContainerWidth = _sideBarContainer$get2.width;
          formContainer.style.width = "".concat(sideBarContainerWidth, "px");
        }
      });
      resizeObserver.observe(sideBarContainer);
    }
  }
};
document.addEventListener('DOMContentLoaded', function () {
  var forms = document.querySelectorAll('.two-step-webform:not(.two-step-sticky-rfi), .section--featured-space-basic-form.two-step-webform');
  forms.forEach(function (e, i, arr) {
    var twoStep = Object.assign({}, twoStepForm);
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/two-step-paid.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/two-step-paid.js.map