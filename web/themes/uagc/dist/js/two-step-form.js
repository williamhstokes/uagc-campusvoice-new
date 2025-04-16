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
})({"js/two-step-form.js":[function(require,module,exports) {
function nonPaidTwoStep() {
  var nonPaidTwoStep = {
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
    statusLabel: undefined,
    nursing: undefined,
    nursingRadios: undefined,
    steps: [],
    disclaimer: undefined,
    showFieldsInOrder: undefined,
    init_option: undefined,
    isInternational: false,
    init: function init(form, option) {
      var _this = this;
      if (!this.originalDOM) {
        this.originalDOM = jQuery.clone(form, true);
        this.originalDOM.removeAttribute('data-init-option');
      }
      if (this.form && option) {
        var parent = this.form.parentNode;
        // debugger
        this.form.outerHTML = this.originalDOM.outerHTML;
        // parent.replaceChild(this.originalDOM,  this.form);
        var _form = parent.querySelector('.form-twostep');
        var lForm = Object.assign({}, leadForm);
        lForm.init(_form);
        _form.setAttribute('data-init-option', option);
        var twoStep = new window.nonPaidTwoStep();
        twoStep.init(_form);
        _form.nonPaidTwoStep = twoStep;
        return;
      }
      if (form) {
        this.form = form;
      }
      if (this.form.querySelector('.webform-submission-request-information-internationa-form')) {
        this.isInternational = true;
      }
      this.init_option = this.form.attributes.getNamedItem('data-init-option') ? this.form.attributes.getNamedItem('data-init-option').value : 'original';
      this.allInputs = this.form.querySelectorAll('input, select');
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
      Drupal.ashfordCRO.showingTwoStepRFI = true;
      Drupal.ashfordCRO.showingStepTwo = false;
      Drupal.ashfordCRO.showingCollegeFirst = true;
      this.interests = drupalSettings.uagc_module.lead_flow_system.interests;
      this.degrees = drupalSettings.uagc_module.lead_flow_system.degrees;
      this.states = drupalSettings.uagc_module.lead_flow_system.states;
      this.country = this.form.querySelector('select[name="country"');
      this.timezone = this.form.querySelector('select[name="timezone"');
      this.company = this.form.querySelector('input[name="company"');
      this.state = this.form.querySelector('select[name="state"');
      this.college = this.form.querySelector('select[name="college_of_interest"');
      this.degree = this.form.querySelector('select[name="clientdegreeid"');
      this.nursing = drupalSettings.uagc_module.lead_flow_system.bs_nursing;
      this.nursingRadios = this.form.querySelectorAll('input[type="radio"][name="registerednurse"]');
      this.contactContainer = this.form.querySelector('div[data-drupal-selector="edit-contact-information"]');
      this.informationContainer = this.form.querySelector('div[data-drupal-selector="edit-interest-information"]');
      this.informationContainerExtra = this.form.querySelector('div[data-drupal-selector="edit-interest-information-extra"]');
      this.steps.push(this.informationContainer);
      this.steps.push(this.contactContainer);
      this.internationalTranscripts = this.form.querySelector('input[name="international_transcripts_diplomas"]') ? this.form.querySelector('input[name="international_transcripts_diplomas"]').closest('.js-form-item') : null;
      this.tcpaContainer = this.form.querySelector('input[name="tcpa_checkbox"]').closest('.js-form-item');
      this.disclaimer = this.form.querySelector('.form-disclaimer');
      this.statusLabel = this.form.querySelector('.form-twostep__status-label');
      this.firstName = this.form.querySelector('input[name="firstname"]');
      this.lastName = this.form.querySelector('input[name="lastname"]');
      this.phone = this.form.querySelector('input[name="phone1"]');
      this.email = this.form.querySelector('input[name="emailaddress"]');
      this.tcpaCheckbox = this.form.querySelector('input[name="tcpa_checkbox"]');
      this.militaryRadiosContainer = this.form.querySelector('div[data-drupal-selector="edit-military-validation-message-container"]');
      this.militaryRadios = this.form.querySelectorAll('input[type="radio"][name="are_you_a_member_of_the_military_"]');
      this.militaryMessage = this.form.querySelector('[id*="edit-military-validation-message"].js-form-type-processed-text');
      this.showFieldsInOrder = false;
      this.currentStep = 1;
      if (this.form.classList.contains('js-show-fields-in-order')) {
        this.showFieldsInOrder = true;
        this.hideElements([this.degree.parentNode]);
      }
      if (this.init_option == 'two-step-expanded') {
        this.showFieldsInOrder = false;
        this.showElements([this.college.parentNode, this.degree.parentNode]);
      }
      if (this.init_option == 'three-step') {
        this.showFieldsInOrder = false;
        this.showElements([this.college.parentNode, this.degree.parentNode]);
        this.createStep();
      }
      this.hideElements([this.contactContainer, this.tcpaContainer, this.internationalTranscripts]);
      this.state && this.state.classList.add('--grey-default');
      this.college && this.college.classList.add('--grey-default');
      this.degree && this.degree.classList.add('--grey-default');
      this.country && this.country.classList.add('--grey-default');
      this.timezone && this.timezone.classList.add('--grey-default');
      this.company && this.company.classList.add('--grey-default');
      this.actionsContainer = this.form.querySelector('.js-form-submit').parentNode;

      //Add submit button.
      if (!this.nextButton) {
        this.nextButton = document.createElement('button');
        this.nextButton.classList.add('webform-button--submit', 'button', 'button-primary', 'form-submit', '--next-button');
        this.nextButton.innerHTML = '<span>Next</span> | Step ' + this.currentStep + ' of ' + this.steps.length;
      }
      if (this.statusLabel) {
        this.statusLabel.innerHTML = 'Step ' + this.currentStep + ' of ' + +this.steps.length;
      }
      this.submitButton = this.form.querySelector('input[type="submit"]');
      if (this.submitButton.closest('.stickyrfi-mobile')) {
        this.submitButton.value = 'Send Request';
      }
      this.informationContainer.appendChild(this.nextButton);
      if (this.steps.length > 2) {
        this.form.querySelector('form').appendChild(this.nextButton);
      }
      this.form.querySelector('.js-form-item-tcpa-checkbox').addEventListener('click', function (el) {
        if (el.target.tagName == 'LABEL' || el.target.tagName == 'INPUT') {
          return;
        }
        if (el.target.querySelector('input')) {
          // el.target.querySelector('input').attributes.setAttribute('checked', 'checked');
          el.target.querySelector('input').checked = !el.target.querySelector('input').checked;
          el.target.querySelector('input').dispatchEvent(new Event('change'));
        }
      });
      this.form.classList.add('--total-' + this.steps.length);
      this.initStep();
      this.hideElements([this.submitButton]);
      this.addEventListeners([this.state, this.college, this.degree], 'change, blur, selectGrayBackgroundTest', this.handleSelectGrayBackground.bind(this));
      this.addEventListeners([this.country, this.timezone, this.company], 'change, blur, input', this.handleSelectGrayBackground.bind(this));
      this.addEventListeners(this.state, 'change, blur', this.handleStateChange.bind(this));
      this.addEventListeners(this.college, 'change, blur', this.handleCollegeChange.bind(this));
      this.addEventListeners(this.nextButton, 'click', this.handleNextButton.bind(this));
      this.addEventListeners([this.state, this.firstName, this.lastName, this.phone, this.email, this.tcpaCheckbox], 'change, blur', this.handleContactChanges.bind(this));
      this.form.classList.remove('visually-hidden');
    },
    insertAfter: function insertAfter(newNode, existingNode) {
      existingNode.parentNode.insertBefore(newNode, existingNode.nextSibling);
    },
    createStep: function createStep() {
      if (!this.informationContainerExtra) {
        this.informationContainerExtra = document.createElement('div');
        this.informationContainerExtra.setAttribute('data-drupal-selector', 'edit-interest-information-extra');
        this.informationContainerExtra.classList.add('form-wrapper');
      }
      // move dom to new element
      this.informationContainerExtra.appendChild(this.college.parentNode);
      this.informationContainerExtra.appendChild(this.degree.parentNode);
      this.insertAfter(this.informationContainerExtra, this.informationContainer);
      this.form.querySelectorAll('.validation-message').forEach(function (el) {
        this.informationContainerExtra.appendChild(el);
      }.bind(this));
      this.steps.splice(1, 0, this.informationContainerExtra);
    },
    validation: function validation() {
      if (this.isInternational === false) {
        if (this.init_option == 'original' || this.init_option == 'two-step-expanded') {
          if (this.college.value == '' || this.degree.value == '') {
            return false;
          }
        }
        if (this.init_option == 'three-step') {
          if (this.currentStep == 1) {
            return false;
          }
          if (this.currentStep == 2 && (this.college.value == '' || this.degree.value == '')) {
            return false;
          }
        }
        if (this.degree.value == this.nursing) {
          var nursingValue = '';
          this.nursingRadios.forEach(function (e, i, arr) {
            if (e.checked == true) {
              nursingValue = e.value;
            }
          });
          if (nursingValue == 'No' || nursingValue == '') {
            return false;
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
          return false;
        }
      }
      return true;
    },
    initStep: function initStep() {
      this.steps.forEach(function (v, i) {
        this.hideElements([v]);
        this.steps[i].classList.add('--inactive');
        this.form.classList.remove('--step-' + i);
      }.bind(this));
      this.steps[this.currentStep - 1].classList.remove('--inactive');
      this.showElements([this.steps[this.currentStep - 1]]);
    },
    handleNextButton: function handleNextButton(evt) {
      if (!this.validation() || this.currentStep >= this.steps.length) {
        return;
      }
      this.form.classList.add('--second-step');
      evt.stopPropagation();
      evt.preventDefault();
      this.currentStep++;
      if (this.currentStep != this.steps.length) {
        this.nextButton.innerHTML = '<span>Next</span> | Step ' + this.currentStep + ' of ' + this.steps.length;
      } else {
        this.hideElements([this.nextButton]);
      }
      if (this.statusLabel) {
        this.statusLabel.innerHTML = 'Step ' + this.currentStep + ' of ' + +this.steps.length;
      }
      this.initStep();
      this.form.classList.add('--step-' + this.currentStep);
      if (this.currentStep == this.steps.length) {
        this.showElements([this.submitButton, this.disclaimer, this.tcpaContainer, this.internationalTranscripts]);
        this.submitButton.setAttribute('disabled', 'disabled');
        this.contactContainer.style.display = 'flex';
        this.tcpaContainer.style.display = 'flex';
        this.internationalTranscripts && (this.internationalTranscripts.style.display = 'flex');
      }
      if (this.statusLabel) {
        this.statusLabel.innerHTML = 'Step ' + this.currentStep + ' of ' + +this.steps.length;
      }
    },
    handleCollegeChange: function handleCollegeChange() {
      if (this.showFieldsInOrder === true) {
        if (this.college.selectedIndex == 0) {
          this.hideElements([this.degree.parentNode]);
        } else {
          this.showElements([this.degree.parentNode]);
        }
      }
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
    handleSelectGrayBackground: function handleSelectGrayBackground(evt) {
      var select;
      if (evt.target) {
        select = evt.target;
      } else {
        select = evt;
      }
      if (select.tagName == 'INPUT') {
        if (select.value.length === 0) {
          if (select.classList.contains('--grey-default') === false) {
            select.classList.add('--grey-default');
          }
        } else {
          select.classList.remove('--grey-default');
        }
      } else {
        if (select.selectedIndex === 0) {
          if (select.classList.contains('--grey-default') === false) {
            select.classList.add('--grey-default');
          }
        } else {
          select.classList.remove('--grey-default');
        }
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
        if (e.style.display == 'none') {
          e.style.display = null;
        } else {
          e.style.display = 'block';
        }
      });
    }
  };
  return nonPaidTwoStep;
}
document.addEventListener('DOMContentLoaded', function () {
  var forms = document.querySelectorAll('.form-twostep');
  var outerDiv = document.querySelector('.block__content .webform-submission-add-form #edit-contact-information--4');
  if (!outerDiv) {
    //bottom
    var element = document.querySelector('#edit-interest-information--4 .js-form-item-state');
    var state_validation = document.querySelector('#edit-interest-information--4 #edit-state-validation-message-container--4');
    var military_validation = document.querySelector('#edit-interest-information--4 #edit-military-validation-message-container--4');
    var destination = document.querySelector('#edit-contact-information--4');
    if (element) {
      destination.append(element);
      destination.append(state_validation);
      destination.after(military_validation);
    }
  }
  var outerDiv = document.querySelector('.block__content .webform-submission-add-form #edit-contact-information--7');
  if (!outerDiv) {
    //bottom
    var element = document.querySelector('#edit-interest-information--7 .js-form-item-state');
    var state_validation = document.querySelector('#edit-interest-information--7 #edit-state-validation-message-container--7');
    var military_validation = document.querySelector('#edit-interest-information--7 #edit-military-validation-message-container--7');
    var destination = document.querySelector('#edit-contact-information--7');
    if (element) {
      destination.append(element);
      destination.append(state_validation);
      destination.after(military_validation);
    }
  }
  //bottom
  var element = document.querySelector('#edit-interest-information--3 .js-form-item-state');
  var state_validation = document.querySelector('#edit-interest-information--3 #edit-state-validation-message-container--3');
  var military_validation = document.querySelector('#edit-interest-information--3 #edit-military-validation-message-container--3');
  var destination = document.querySelector('#edit-contact-information--3');
  if (element) {
    destination.append(element);
    destination.append(state_validation);
    destination.after(military_validation);
  }

  //navigation
  var element = document.querySelector('#edit-interest-information--6 .js-form-item-state');
  var state_validation = document.querySelector('#edit-interest-information--6 #edit-state-validation-message-container--6');
  var military_validation = document.querySelector('#edit-interest-information--6 #edit-military-validation-message-container--6');
  var destination = document.querySelector('#edit-contact-information--6');
  if (element) {
    destination.append(element);
    destination.append(state_validation);
    destination.after(military_validation);
  }

  //navigation
  var element = document.querySelector('#edit-interest-information--2 .js-form-item-state');
  var state_validation = document.querySelector('#edit-interest-information--2 #edit-state-validation-message-container--2');
  var military_validation = document.querySelector('#edit-interest-information--2 #edit-military-validation-message-container--2');
  var destination = document.querySelector('#edit-contact-information--2');
  if (element) {
    destination.append(element);
    destination.append(state_validation);
    destination.after(military_validation);
  }
  var outerDiv = document.querySelector('.block__content .webform-submission-add-form #edit-contact-information--5');
  if (!outerDiv) {
    //navigation
    var element = document.querySelector('#edit-interest-information--5 .js-form-item-state');
    var state_validation = document.querySelector('#edit-interest-information--5 #edit-state-validation-message-container--5');
    var military_validation = document.querySelector('#edit-interest-information--5 #edit-military-validation-message-container--5');
    var destination = document.querySelector('#edit-contact-information--5');
    if (element) {
      destination.append(element);
      destination.append(state_validation);
      destination.after(military_validation);
    }
  }
  var outerDiv = document.querySelector('.block__content .webform-submission-add-form #edit-contact-information--8');
  if (!outerDiv) {
    //navigation
    var element = document.querySelector('#edit-interest-information--8 .js-form-item-state');
    var state_validation = document.querySelector('#edit-interest-information--8 #edit-state-validation-message-container--8');
    var military_validation = document.querySelector('#edit-interest-information--8 #edit-military-validation-message-container--8');
    var destination = document.querySelector('#edit-contact-information--8');
    if (element) {
      destination.append(element);
      destination.append(state_validation);
      destination.after(military_validation);
    }
  }

  //sidebar
  var element = document.querySelector('#edit-interest-information .js-form-item-state');
  var state_validation = document.querySelector('#edit-interest-information #edit-state-validation-message-container');
  var military_validation = document.querySelector('#edit-interest-information #edit-military-validation-message-container');
  var destination = document.querySelector('#edit-contact-information');
  if (element) {
    destination.append(element);
    destination.append(state_validation);
    destination.after(military_validation);
  }

  // sidebar
  var smallScreen = window.matchMedia("(min-width: 1280px)");
  if (smallScreen.matches) {
    var element = document.querySelector('#edit-contact-information .form-item-state');
    // Check if the element exists
    if (element) {
      document.querySelector('#edit-contact-information .form-item-state').style.marginBottom = '8px';
    }
  }
  var element = document.querySelector('#edit-contact-information .form-item-state');
  // Check if the element exists
  if (element) {
    document.querySelector('#edit-contact-information .form-item-state').style.order = '3';
    document.querySelector('#edit-contact-information .form-item-phone1').style.order = '4';
    document.querySelector('#edit-contact-information .form-item-emailaddress').style.order = '5';
  }
  var outerDiv = document.querySelector('.block__content .webform-submission-add-form #edit-contact-information--4');
  if (!outerDiv) {
    //bottom
    var element = document.querySelector('#edit-contact-information--4 .form-item-state');
    // Check if the element exists
    if (element) {
      document.querySelector('#edit-contact-information--4 .form-item-state').style.order = '3';
      document.querySelector('#edit-contact-information--4 .form-item-phone1').style.order = '4';
      document.querySelector('#edit-contact-information--4 .form-item-emailaddress').style.order = '5';
    }
  }
  //bottom
  var element = document.querySelector('#edit-contact-information--3 .form-item-state');
  // Check if the element exists
  if (element) {
    document.querySelector('#edit-contact-information--3 .form-item-state').style.order = '3';
    document.querySelector('#edit-contact-information--3 .form-item-phone1').style.order = '4';
    document.querySelector('#edit-contact-information--3 .form-item-emailaddress').style.order = '5';
  }
  var outerDiv = document.querySelector('.block__content .webform-submission-add-form #edit-contact-information--7');
  if (!outerDiv) {
    //bottom
    var element = document.querySelector('#edit-contact-information--7 .form-item-state');
    // Check if the element exists
    if (element) {
      document.querySelector('#edit-contact-information--7 .form-item-state').style.order = '3';
      document.querySelector('#edit-contact-information--7 .form-item-phone1').style.order = '4';
      document.querySelector('#edit-contact-information--7 .form-item-emailaddress').style.order = '5';
    }
  }

  //navigation
  var element = document.querySelector('#edit-contact-information--6 .form-item-state');
  // Check if the element exists
  if (element) {
    document.querySelector('#edit-contact-information--6 .form-item-state').style.order = '3';
    document.querySelector('#edit-contact-information--6 .form-item-phone1').style.order = '4';
    document.querySelector('#edit-contact-information--6 .form-item-emailaddress').style.order = '5';
  }
  var outerDiv = document.querySelector('.block__content .webform-submission-add-form #edit-contact-information--8');
  if (!outerDiv) {
    //navigation
    var element = document.querySelector('#edit-contact-information--8 .form-item-state');
    // Check if the element exists
    if (element) {
      document.querySelector('#edit-contact-information--8 .form-item-state').style.order = '3';
      document.querySelector('#edit-contact-information--8 .form-item-phone1').style.order = '4';
      document.querySelector('#edit-contact-information--8 .form-item-emailaddress').style.order = '5';
    }
  }
  var outerDiv = document.querySelector('.block__content .webform-submission-add-form #edit-contact-information--5');
  if (!outerDiv) {
    //navigation
    var element = document.querySelector('#edit-contact-information--5 .form-item-state');
    // Check if the element exists
    if (element) {
      document.querySelector('#edit-contact-information--5 .form-item-state').style.order = '3';
      document.querySelector('#edit-contact-information--5 .form-item-phone1').style.order = '4';
      document.querySelector('#edit-contact-information--5 .form-item-emailaddress').style.order = '5';
    }
  }
  var element = document.querySelector('#edit-contact-information--2 .form-item-state');
  // Check if the element exists
  if (element) {
    document.querySelector('#edit-contact-information--2 .form-item-state').style.order = '3';
    document.querySelector('#edit-contact-information--2 .form-item-phone1').style.order = '4';
    document.querySelector('#edit-contact-information--2 .form-item-emailaddress').style.order = '5';
  }
  if (window.matchMedia("(max-width: 768px)").matches) {
    document.getElementById('edit-contact-information').style.setProperty('display', 'flex', 'important');
    document.getElementById('edit-contact-information').style.setProperty('flex-direction', 'column', 'important');
    document.getElementById('edit-contact-information--4').style.setProperty('display', 'flex', 'important');
    document.getElementById('edit-contact-information--4').style.setProperty('flex-direction', 'column', 'important');
  } else {
    var _outerDiv = document.querySelector('.two-step-sticky-rfi');
    if (_outerDiv) {
      var innerElement = _outerDiv.querySelector('#edit-contact-information');
      if (!innerElement && !["/partnerships", "/blog", "/student-experience"].some(function (path) {
        return window.location.href.includes(path);
      })) {
        document.getElementById('edit-contact-information').style.setProperty('display', 'flex', 'important');
        document.getElementById('edit-contact-information').style.setProperty('flex-direction', 'column', 'important');
      } else if (document.getElementById('edit-contact-information') && /\/partnerships\/[^/]+\/[^/]+/.test(window.location.href)) {
        document.getElementById('edit-contact-information').style.setProperty('flex-direction', 'column', 'important');
        document.getElementById('edit-actions--7').style.setProperty('justify-content', 'center', 'important');
      }
    }
    // document.getElementById('edit-contact-information').style.setProperty('display', 'flex', 'important');
    // document.getElementById('edit-contact-information').style.setProperty('flex-direction', 'column', 'important');
  }

  forms.forEach(function (e, i, arr) {
    var twoStep = new nonPaidTwoStep();
    twoStep.init(e);
    e.nonPaidTwoStep = twoStep;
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/two-step-form.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/two-step-form.js.map