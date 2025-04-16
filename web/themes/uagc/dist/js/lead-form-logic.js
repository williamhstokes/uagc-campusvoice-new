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
})({"js/lead-form-logic.js":[function(require,module,exports) {
var leadForm = {
  form: undefined,
  allInputs: undefined,
  state: undefined,
  college: undefined,
  degree: undefined,
  states: undefined,
  degrees: undefined,
  interests: undefined,
  nursing: undefined,
  nursingRadiosContainer: undefined,
  nursingMessage: undefined,
  isTwoStep: false,
  tcpaContainer: undefined,
  degreeFilter: [],
  interestFilter: [],
  selectedState: null,
  selectedCollageInterest: null,
  selectedDegree: null,
  isInternational: false,
  submitButton: undefined,
  internationalTranscripts: null,
  init: function init(form) {
    var _this = this;
    this.form = form;
    if (this.form.classList.contains('webform-submission-request-information-internationa-form')) {
      this.isInternational = true;
    }
    this.allInputs = form.querySelectorAll('input, select');
    this.showElements(this.allInputs);
    if (this.form.closest('.two-step-webform, .form-twostep')) {
      this.isTwoStep = true;
      this.hideElements(this.form.querySelector('.js-form-submit'));
    }
    if (this.form.closest('.section--advisor-form-two-step')) {
      this.isTwoStep = true;
      var tcpaCheckBox = this.form.querySelector('input[type="checkbox"][name="tcpa_checkbox"]');
      tcpaCheckBox.style.display = '';
      tcpaCheckBox.closest('.js-form-item').style.display = 'none';
      this.form.querySelector('div[data-drupal-selector="edit-registerednurse-validation-message-container"]').style.display = 'none';
    }
    if (typeof Drupal.ashfordCRO === 'undefined') {
      Drupal.ashfordCRO = {};
    }
    Drupal.ashfordCRO.showingTwoStepRFI = true;
    Drupal.ashfordCRO.showingStepTwo = false;
    Drupal.ashfordCRO.showingCollegeFirst = true;
    this.state = form.querySelector('select[name="state"]');
    this.college = form.querySelector('select[name="college_of_interest"]');
    this.degree = form.querySelector('select[name="clientdegreeid"]');
    if (this.state && this.state.value) {
      this.selectedState = this.state.value;
    }
    if (this.college && this.college.value) {
      this.selectedCollageInterest = this.college.value;
    }
    if (this.degree && this.degree.value) {
      this.selectedDegree = this.degree.value;
    }
    this.nursingRadiosContainer = this.form.querySelector('div[data-drupal-selector="edit-registerednurse-validation-message-container"]');
    this.nursingRadios = this.form.querySelectorAll('input[type="radio"][name="registerednurse"]');
    this.nursingMessage = this.form.querySelector('.js-registerednurse-validation-message .js-form-type-processed-text');
    this.tcpaContainer = this.form.querySelector('input[name="tcpa_checkbox"]').closest('.js-form-item');
    this.militaryRadiosContainer = this.form.querySelector('div[data-drupal-selector="edit-military-validation-message-container"]');
    this.militaryRadios = this.form.querySelectorAll('input[type="radio"][name="are_you_a_member_of_the_military_"]');
    this.militaryMessage = this.form.querySelector('[id*="edit-military-validation-message"].js-form-type-processed-text');
    this.internationalTranscripts = this.form.querySelector('input[name="international_transcripts_diplomas"]') ? this.form.querySelector('input[name="international_transcripts_diplomas"]').closest('.js-form-item') : null;

    //We're on a two step and force showing is causing problems.
    if (this.form.closest('.js-show-fields-in-order')) {
      if (!this.form.closest('.form-twostep') || !this.form.closest('.form-twostep').nonPaidTwoStep) {
        this.hideElements([this.college ? this.college.parentNode : null, this.degree ? this.degree.parentNode : null]);
      }
    }
    this.fixLabels();
    var formContainer = this.form.closest('[data-containerid]');
    if (formContainer) {
      var containerId = formContainer.getAttribute('data-containerid');
      if (containerId && window.ashfordlfs) {
        var formFilterData = window.ashfordlfs[containerId];
        if (formFilterData.degrees && formFilterData.degrees.length > 0) {
          this.degreeFilter = formFilterData.degrees;
        }
        if (formFilterData.interests && formFilterData.interests.length > 0) {
          this.interestFilter = formFilterData.interests;
        }
      }
    }
    this.states = drupalSettings.uagc_module.lead_flow_system.states;
    this.degrees = drupalSettings.uagc_module.lead_flow_system.degrees;
    this.interests = drupalSettings.uagc_module.lead_flow_system.interests;
    this.nursing = drupalSettings.uagc_module.lead_flow_system.bs_nursing;
    var newDegrees = [];
    var newInterests = [];
    this.degrees.forEach(function (degree, i, arr) {
      if (_this.degreeFilter.indexOf(degree.n) > -1) {
        newDegrees.push(degree);
      }
    });
    this.interests.forEach(function (interest, i, arr) {
      if (_this.interestFilter.indexOf(interest.n) > -1) {
        newInterests.push(interest);
      }
    });

    //Degrees override interests.
    if (newDegrees.length > 0) {
      newInterests = [];
      this.interests.forEach(function (interest, i, arr) {
        newDegrees.forEach(function (degree) {
          if (degree.in == interest.i) {
            newInterests.push(interest);
          }
        });
      });
    }
    if (newInterests.length > 0) {
      this.interests = newInterests;
    }
    if (newDegrees.length > 0) {
      this.degrees = newDegrees;
    }
    if (!this.isInternational) {
      this.clearState();
      this.clearInterest();
      this.clearDegree();
      this.defaultStateDropdown();
      this.addEventListeners(this.state, 'blur, change', this.handleStateChange.bind(this));
      this.addEventListeners(this.college, 'blur, change', this.handleInterestChange.bind(this));
      this.addEventListeners(this.degree, 'blur, change', this.handleDegreeChange.bind(this));
      this.addEventListeners(this.nursingRadios, 'change', this.handleNursingMessage.bind(this));
      this.addEventListeners(this.militaryRadios, 'change', this.handleMilitaryMessage.bind(this));
      this.overrideSourceId();
      this.populateOmniangleFields();
      this.setConversionData();
      this.state.dispatchEvent(new Event('change'));
      this.college.dispatchEvent(new Event('change'));
      this.degree.dispatchEvent(new Event('change'));
    }
  },
  setConversionData: function setConversionData() {
    var data;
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
    data = this.getData('uagc_module');
    if (data && !isExternal) {
      return data;
    }
    data = this.paramCollection();
    if (data === null) {
      data = {};
    }
    data.referrer = document.referrer;
    data.originpage = location.href;
    this.setCookie('uagc_module', encodeURI(JSON.stringify(data)));
  },
  populateOmniangleFields: function populateOmniangleFields() {
    var urlField = this.form.querySelector('input[name="weblandingurl"]');
    urlField.value = window.location.href;

    //Add the unique lead id.
    var dt = new Date().getTime();
    var leadUniqueId = 'uagc-website-' + dt.toString();
    var leadIdField = this.form.querySelector('input[name="unique_lead_id"]');
    leadIdField.value = leadUniqueId;
  },
  overrideSourceId: function overrideSourceId() {
    var containerID = null;
    if (this.form.closest('[data-containerid]')) {
      this.form.closest('[data-containerid]').getAttribute('data-containerid');
      if (typeof containerID === 'undefined' || containerID == null || containerID == '') {
        containerID = this.form.closest('[data-containerid]').getAttribute('data-containerid');
      }
    }
    if (window.ashfordlfs && window.ashfordlfs[containerID]) {
      if (window.ashfordlfs[containerID].clientdocumentid) {
        this.form.querySelector('input[name="clientdocumentid"]').value = window.ashfordlfs[containerID].clientdocumentid;
      } else {
        this.form.querySelector('input[name="clientdocumentid"]').value = '215';
      }
      if (window.ashfordlfs[containerID].revisionid) {
        this.form.querySelector('input[name="revisionid"]').value = window.ashfordlfs[containerID].revisionid;
      } else {
        this.form.querySelector('input[name="revisionid"]').value = 'ASH.112916';
      }
      if (window.ashfordlfs[containerID].formidclass) {
        this.form.addClass(window.ashfordlfs[containerID].formidclass);
      }
    } else {
      //Set default.
      this.form.querySelector('input[name="revisionid"]').value = 'ASH.112916';
      this.form.querySelector('input[name="clientdocumentid"]').value = '215';
    }
  },
  fixLabels: function fixLabels() {
    this.allInputs.forEach(function (e, i, arr) {
      var container = e.closest('.js-form-item');
      if (container) {
        container.querySelector('label').classList.remove('visually-hidden');
      }
    });
    if (!this.form.closest('.section--advisor-form-two-step')) {
      var fixCheckbox = function fixCheckbox(container) {
        if (!container) {
          return;
        }
        var label = container.querySelector('label');
        var span = container.querySelector('span');
        label.innerText = '';
        label.classList.remove('visually-hidden');
        container.appendChild(label);
        container.appendChild(span);
        label.style.display = 'inline-block';
        label.style.marginRight = '10px';
      };
      fixCheckbox(this.internationalTranscripts);
      fixCheckbox(this.tcpaContainer);
    }
  },
  handleDegreeChange: function handleDegreeChange() {
    this.handleNursing();
    this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
    this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
  },
  handleNursingMessage: function handleNursingMessage(evt) {
    if (evt.target.value == 'No') {
      this.nursingMessage.style.display = 'block';
    } else {
      this.nursingMessage.style.display = 'none';
    }
  },
  handleMilitaryMessage: function handleMilitaryMessage(evt) {
    if (evt.target.value == 'No' && this.state.value == 'NC') {
      this.militaryMessage.style.display = 'none';
    } else {
      this.militaryMessage.style.display = 'none';
    }
    this.validateMilitary();
  },
  validateMilitary: function validateMilitary() {
    if (this.militaryRadios) {
      var militaryValue = '';
      this.militaryRadios.forEach(function (e, i, arr) {
        if (e.checked == true) {
          militaryValue = e.value;
        }
      });
      this.nextButton = this.form.querySelector('.--next-button');
      if (this.nextButton && this.state.value == 'NC' && militaryValue == '') {
        this.nextButton.setAttribute('disabled', 'disabled');
      } else if (this.nextButton) {
        this.nextButton.removeAttribute('disabled');
      }
    }
  },
  handleMilitary: function handleMilitary() {
    var currentState = this.getState(this.state.value, this.states);
    var req = false;
    if (this.state.value == 'NC') {
      req = true;
    }
    this.militaryRadios.forEach(function (e, i, arr) {
      e.checked = false;
      if (req) {
        e.setAttribute('required', 'required');
      } else {
        e.removeAttribute('required');
      }
    });
    if (this.state.value == '' || this.state.value != 'NC') {
      this.militaryRadiosContainer.style.display = 'none';
      return;
    }
    this.militaryRadiosContainer.style.display = 'block';
    this.militaryMessage.style.display = 'none';
    this.validateMilitary();
  },
  handleNursing: function handleNursing() {
    var currentDegree = this.getDegree(this.degree.value, this.degrees);
    if (this.degree.value == '') {
      this.nursingRadiosContainer.style.display = 'none';
      if (this.form.querySelector('[data-drupal-selector="edit-registerednurse"]')) {
        this.form.querySelector('[data-drupal-selector="edit-registerednurse"]').style.display = 'block';
      }
      this.nursingRadios.forEach(function (e, i, arr) {
        e.checked = false;
      });
      return;
    }
    if (currentDegree.ci !== this.nursing) {
      this.nursingRadiosContainer.style.display = 'none';
      this.nursingMessage.style.display = 'none';
      this.nursingRadios.forEach(function (e, i, arr) {
        e.checked = false;
      });
    } else {
      this.nursingRadiosContainer.style.display = 'block';
      this.nursingMessage.style.display = 'none';
    }
  },
  populateInterestDropdown: function populateInterestDropdown() {
    var _this2 = this;
    if (this.interests.length === 1) {
      this.college.add(new Option(this.interests[0].n, this.interests[0].i));
      this.college.selectedIndex = 1;
      this.college.dispatchEvent(new Event('change'));
      this.college.dispatchEvent(new Event('blur'));
      return;
    }
    this.interests.forEach(function (e, i, arr) {
      _this2.college.add(new Option(e.n, e.i));
    });
    if (this.selectedCollageInterest && this.college.querySelector('option[value="' + this.selectedCollageInterest + '"]')) {
      this.college.value = this.selectedCollageInterest;
    }
  },
  handleInterestChange: function handleInterestChange() {
    this.clearDegree();
    this.handleNursing();
    this.populateDegreeDropdown();
    this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
    this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
  },
  populateDegreeDropdown: function populateDegreeDropdown() {
    var _this3 = this;
    if (this.degrees.length === 1) {
      this.degree.add(new Option(this.degrees[0].n, this.degrees[0].i));
      this.degree.selectedIndex = 1;
      this.degree.dispatchEvent(new Event('change'));
      this.degree.dispatchEvent(new Event('blur'));
      return;
    }
    var currentInterest = this.getInterest(this.college.value, this.interests);
    var degrees = this.degreesWithInterest(this.degrees, currentInterest);
    var state = this.getState(this.state.value, this.states);
    degrees.forEach(function (e, i, arr) {
      // if (state && state.d.indexOf(e.ci) > -1) {
      _this3.degree.add(new Option(e.n, e.ci));
      // }
    });

    if (this.selectedDegree && this.degree.querySelector('option[value="' + this.selectedDegree + '"]')) {
      this.degree.value = this.selectedDegree;
    }
  },
  handleStateChange: function handleStateChange() {
    this.checkdegree();
    this.handleNursing();
    this.handleMilitary();
    this.populateInterestDropdown();
    this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
    this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
  },
  checkdegree: function checkdegree() {
    var currentInterest = this.getInterest(this.college.value, this.interests);
    var degrees = this.degreesWithInterest(this.degrees, currentInterest);
    var state = this.getState(this.state.value, this.states);
    var myArray = [];
    degrees.forEach(function (e, i, arr) {
      if (state && state.d.indexOf(e.ci) > -1) {
        myArray.push(e.ci);
      }
    });
    var myPtag = document.getElementById("myPtag");
    if (myPtag) {
      myPtag.remove();
    }
    this.submitButton = this.form.querySelector('input[type="submit"]');
    if (myArray.indexOf(parseInt(this.degree.value)) === -1 && myArray.length != 0) {
      var element = document.createElement("span");
      element.id = 'myPtag';
      element.className = 'myPtag-alert';
      var node = document.createTextNode("Selected Degree is not available for selected state.");
      element.appendChild(node);
      this.state.after(element);
      var alertMessage = document.querySelectorAll('.myPtag-alert');
      if (this.state.parentElement.parentElement.id === 'edit-contact-information') {
        alertMessage.forEach(function (element) {
          element.style.display = 'block';
          element.style.width = '100%';
          element.style.textAlign = 'center';
          element.style.color = 'red';
          element.style.fontSize = '12px';
          element.style.margin = '4px 0';
          element.style.position = 'absolute';
          var mediaQuery = window.matchMedia("(max-width: 425px)");

          // Check if the media query matches
          if (mediaQuery.matches) {
            element.style.textWrap = 'wrap';
            element.style.bottom = '-35px';
          } else {
            element.style.textWrap = 'nowrap';
            element.style.bottom = '-20px';
          }
        });
      } else {
        alertMessage.forEach(function (element) {
          element.style.display = 'block';
          element.style.width = '100%';
          element.style.textAlign = 'center';
          element.style.color = 'red';
          element.style.fontSize = '12px';
          element.style.margin = '4px 0';
          element.style.position = 'absolute';
          var mediaQuery = window.matchMedia("(max-width: 425px)");

          // Check if the media query matches
          if (mediaQuery.matches) {
            element.style.textWrap = 'wrap';
            element.style.bottom = '-35px';
          } else {
            element.style.textWrap = 'nowrap';
            element.style.bottom = '-35px';
          }
        });
      }
      this.state.parentElement.style.marginBottom = '20px';
      document.getElementById('edit-form-info--6').style.gap = '35px';
      this.submitButton.setAttribute('disabled', 'disabled');
    }
  },
  defaultStateDropdown: function defaultStateDropdown() {
    var _this4 = this;
    this.clearState();
    this.states.forEach(function (e, i, arr) {
      _this4.state.add(new Option(e.n, e.a));
    });
    if (this.selectedState && this.state.querySelector('option[value="' + this.selectedState + '"]')) {
      this.state.value = this.selectedState;
    }
  },
  clearState: function clearState() {
    this.state.length = 0;
    if (this.isTwoStep) {
      this.state.add(new Option('Select State*', ''));
    } else {
      this.state.add(new Option('Select State', ''));
    }
  },
  clearInterest: function clearInterest() {
    this.college.length = 0;
    if (this.isTwoStep) {
      this.college.add(new Option('Select Area of Interest*', ''));
    } else {
      this.college.add(new Option('Select Area of Interest', ''));
    }
  },
  clearDegree: function clearDegree() {
    this.degree.length = 0;
    if (this.isTwoStep) {
      this.degree.add(new Option('Select Your Degree*', ''));
    } else {
      this.degree.add(new Option('Select Your Degree', ''));
    }
  },
  getDegree: function getDegree(id, degrees) {
    for (var i = 0; i < degrees.length; i++) {
      if (degrees[i]['ci'] == id) {
        return degrees[i];
      }
    }
    return null;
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
  doesStateHaveInterest: function doesStateHaveInterest(state, interest) {
    for (var i = 0; i < state.in.length; i++) {
      if (state.in[i] == interest) {
        return true;
      }
    }
    return false;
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
  getCookie: function getCookie(cname) {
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
  },
  setCookie: function setCookie(cname, cvalue) {
    document.cookie = cname + "=" + cvalue + ";path=/";
  },
  getData: function getData(key) {
    var cookieData = this.getCookie("uagc_modal");
    if (cookieData) {
      cookieData = JSON.parse(decodeURIComponent(cookieData));
      return cookieData[key];
    }
    return null;
  },
  setData: function setData(key, value) {
    var cookieData = this.getCookie("uagc_modal");
    if (cookieData) {
      cookieData = JSON.parse(decodeURIComponent(cookieData));
    } else {
      cookieData = new Object();
    }
    cookieData[key] = value;
    cookieData = encodeURIComponent(JSON.stringify(cookieData));
    this.setCookie("uagc_modal", cookieData);
  },
  paramCollection: function paramCollection() {
    if (location.search == '') {
      return null;
    }
    var params = location.search.substring(1);
    params = params.split('&');
    var objParam = {};
    params.forEach(function (e, i, arr) {
      var param = e.split('=');
      objParam[param[0]] = param[1];
    });
    return objParam;
  }
};
document.addEventListener('DOMContentLoaded', function () {
  var forms = document.querySelectorAll('.webform-submission-lead-flow-system-form, .webform-submission-request-information-internationa-form');
  setTimeout(function () {
    document.querySelectorAll('.paid-twostep__form').forEach(function (el) {
      el.classList.add('visible');
    });
    document.querySelectorAll('.form-twostep__form').forEach(function (el) {
      el.classList.add('visible');
    });
  }, 0);
  forms.forEach(function (e, i, arr) {
    if (document.querySelector('main.request-information-page') || e.closest('.rfi-form-search') || e.closest('.rfi-form-new')) {
      return;
    }
    e.addEventListener('submit', function () {
      var btn = e.querySelector('input[type="submit"]');
      btn && btn.setAttribute('disabled', 'disabled');
    });
    //Uniquify labels across the forms.
    var inputs = e.querySelectorAll('input, select');
    if (inputs) {
      inputs.forEach(function (input, index) {
        var container = input.closest('.js-form-item');
        if (container) {
          var label = container.querySelector('label');
          if (label) {
            var id = input.getAttribute('id');
            if (id) {
              input.setAttribute('id', id + '-' + i.toString());
              label.setAttribute('for', id + '-' + i.toString());
            }
          }
        }
      });
    }

    //Hook up the forms.
    var form = Object.assign({}, leadForm);
    form.init(e);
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/lead-form-logic.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/lead-form-logic.js.map