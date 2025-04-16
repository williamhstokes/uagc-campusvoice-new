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
})({"js/rfi-form-new.js":[function(require,module,exports) {
(function ($) {
  var leadFullSearch = {
    step: 0,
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
    wrapper: null,
    init: function init(form) {
      var _this = this;
      $(once('close-rfi', '.modalrfi')).each(function () {
        var $modal = $(this);
        $(this).find('.modal-close').on('click', function () {
          $modal.find('.form-item-state').removeClass('hidden');
          $modal.find('.form-item-college-of-interest').removeClass('hidden');
          $modal.find('.form-item-clientdegreeid').removeClass('hidden');
        });
      });
      this.form = form;
      this.wrapper = this.form.closest('.rfi-form-new');
      this.allInputs = form.querySelectorAll('input, select');
      this.showElements(this.allInputs);
      this.isTwoStep = true;
      var tcpaCheckBox = this.form.querySelector('input[type="checkbox"][name="tcpa_checkbox"]');
      tcpaCheckBox.style.display = 'flex';
      tcpaCheckBox.closest('.js-form-item').style.display = '';
      // tcpaCheckBox.checked = true;

      if (typeof Drupal.ashfordCRO === 'undefined') {
        Drupal.ashfordCRO = {};
      }
      Drupal.ashfordCRO.showingTwoStepRFI = true;
      Drupal.ashfordCRO.showingStepTwo = false;
      Drupal.ashfordCRO.showingCollegeFirst = true;
      this.state = form.querySelector('select[name="state"]');
      this.college = form.querySelector('select[name="college_of_interest"]');
      this.degree = form.querySelector('select[name="clientdegreeid"]');
      this.degree_level = form.querySelector('[name="degree_level"]');
      this.militaryRadiosContainer = this.form.querySelector('div[data-drupal-selector="edit-military-validation-message-container"]');
      this.militaryRadios = this.form.querySelectorAll('input[type="radio"][name="are_you_a_member_of_the_military_"]');
      this.militaryMessage = this.form.querySelector('[id*="edit-military-validation-message"].js-form-type-processed-text');
      this.firstName = form.querySelector('[name="firstname"]');
      this.lastName = form.querySelector('[name="lastname"]');
      this.phone = form.querySelector('[name="phone1"]');
      this.email = form.querySelector('[name="emailaddress"]');
      this.registerednurseWrapper = form.querySelector('[data-drupal-selector="edit-registerednurse-validation-message-container"]');
      this.agree = form.querySelector('[name="tcpa_checkbox"]');
      this.submitAction = form.querySelector('.form-actions');
      this.nursingRadios = this.form.querySelectorAll('input[type="radio"][name="registerednurse"]');
      this.tcpaContainer = this.form.querySelector('input[name="tcpa_checkbox"]').closest('.js-form-item');
      this.internationalTranscripts = this.form.querySelector('input[name="international_transcripts_diplomas"]') ? this.form.querySelector('input[name="international_transcripts_diplomas"]').closest('.js-form-item') : null;
      this.formInfo = this.form.querySelector('.form-info-container');
      this.contactContainer = this.form.querySelector('div[data-drupal-selector="edit-contact-information"]');
      this.informationContainer = this.form.querySelector('div[data-drupal-selector="edit-interest-information"]');
      this.preSubmit = this.form.querySelector('.pre-submit-container');
      this.disclaimer = this.form.querySelector('.form-disclaimer');
      this.hideElements([this.contactContainer, this.tcpaContainer, this.internationalTranscripts]);
      // Hide Some elements
      this.hideElements([this.state.closest('.form-item'), this.degree.closest('.form-item')]);
      var info_btn = $('<button class="info"><span>i</info></button>');
      $(info_btn).on('click', function () {
        event.preventDefault();
        Swal.fire({
          title: 'Why Is State Required?',
          text: 'Certain degree programs may not be available in all states.',
          toast: true,
          customClass: {
            popup: 'state-info'
          },
          showClass: {
            popup: ''
          },
          hideClass: {
            popup: 'hidden'
          },
          showConfirmButton: false,
          showCloseButton: true
        });
      });
      $(this.state.closest('.form-item')).find('label').append(info_btn);
      $(this.college.closest('.form-item')).insertBefore(this.state.closest('.form-item'));
      $(this.college.closest('.form-item')).find('label').text(Drupal.t('What are you interested in studying?'));
      this.state && this.state.classList.add('--grey-default');
      this.college && this.college.classList.add('--grey-default');
      this.degree && this.degree.classList.add('--grey-default');
      this.degree_level && this.degree_level.classList.add('--grey-default');

      // this.degree_level.closest('.form-item-degree-level').classList.remove('hidden');
      // this.degree_level.setAttribute('required', 'required');
      // this.degree.closest('.form-item-clientdegreeid').classList.add('hidden');

      if (this.state.value) {
        this.selectedState = this.state.value;
      }
      if (this.college.value) {
        this.selectedCollageInterest = this.college.value;
      }
      if (this.degree.value) {
        this.selectedDegree = this.degree.value;
      }

      // this.wrapper.querySelector('.state-wrapper').appendChild(this.state.closest('.form-item'));
      // this.wrapper.querySelector('.college-wrapper').appendChild(this.college.closest('.form-item'));
      // this.wrapper.querySelector('.degree-wrapper').appendChild(this.degree.closest('.form-item'));

      // this.wrapper.querySelector('.state-wrapper').appendChild(this.state.closest('.form-item'));
      // this.wrapper.querySelector('.college-wrapper').appendChild(this.college.closest('.form-item'));
      // this.wrapper.querySelector('.degree-wrapper').appendChild(this.degree.closest('.form-item'));

      // this.wrapper.querySelector('.first-name-wrapper').appendChild(this.firstName.closest('.form-item'));
      // this.wrapper.querySelector('.last-name-wrapper').appendChild(this.lastName.closest('.form-item'));
      // this.wrapper.querySelector('.phone-wrapper').appendChild(this.phone.closest('.form-item'));
      // this.wrapper.querySelector('.email-wrapper').appendChild(this.email.closest('.form-item'));
      // this.wrapper.querySelector('.registerednurse-wrapper').appendChild(this.registerednurseWrapper);
      // this.wrapper.querySelector('.action-wrapper').appendChild(this.agree.closest('.form-item'));
      // this.wrapper.querySelector('.action-wrapper').appendChild(this.submitAction);
      var disclaimer = form.querySelector('.form-disclaimer');
      // this.wrapper.querySelector('.disclaimer-wrapper').appendChild(disclaimer);
      if (disclaimer && disclaimer.closest('.request-information-inline')) {
        d;
        disclaimer.style.display = 'none';
      }
      // form.appendChild(this.wrapper.querySelector('.rfi-form-wrapper'));

      $(this.formInfo).insertAfter(this.informationContainer);
      this.nursingRadiosContainer = this.form.querySelector('div[data-drupal-selector="edit-registerednurse-validation-message-container"]');
      this.nursingRadios = this.form.querySelectorAll('input[type="radio"][name="registerednurse"]');
      this.nursingMessage = this.form.querySelector('.js-registerednurse-validation-message .js-form-type-processed-text');
      this.tcpaContainer = this.form.querySelector('input[name="tcpa_checkbox"]').closest('.js-form-item');
      this.fixLabels();
      var formContainer = this.form.closest('[data-containerid]');
      if (formContainer) {
        var containerId = formContainer.getAttribute('data-containerid');
        if (containerId) {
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
      this.tcpaCheckbox = this.form.querySelector('input[name="tcpa_checkbox"]');
      this.submitButton = this.form.querySelector('input[type="submit"]');
      this.prevButton = document.createElement('button');
      this.prevButton.classList.add('webform-button--submit', 'button', 'button-primary', 'form-submit', '--prev-button');
      this.prevButton.innerHTML = '<span>Back</span>';
      this.addEventListeners(this.submitButton, 'click', this.handleSubmit.bind(this));
      this.nextButton = document.createElement('button');
      this.nextButton.classList.add('webform-button--submit', 'button', 'button-primary', 'form-submit', '--next-button');
      this.nextButton.innerHTML = '<span>Next</span> | Step 1 of 2';
      if (this.isThreeStepForm()) {
        this.nextButton.innerHTML = '<span>Next</span> | Step 1 of 3';
      }
      // this.nextButton.addEventListener('click', function () {
      //    this.submitButton.dispatchEvent(new Event('click'));
      // });
      this.addEventListeners(this.nextButton, 'click', this.handleNextButton.bind(this));
      this.addEventListeners(this.prevButton, 'click', this.handlePrevButton.bind(this));
      this.actionsContainer = this.form.querySelector('.js-form-submit').parentNode;
      this.actionsContainer.appendChild(this.prevButton);
      this.actionsContainer.appendChild(this.nextButton);
      this.contactContainer.parentNode.removeChild(this.contactContainer);
      this.disclaimer.parentNode.removeChild(this.disclaimer);
      this.tcpaContainer.parentNode.removeChild(this.tcpaContainer);
      this.actionsContainer.parentNode.removeChild(this.actionsContainer);
      this.formInfo.appendChild(this.contactContainer);
      this.preSubmit.appendChild(this.tcpaContainer);
      this.preSubmit.appendChild(this.actionsContainer);
      this.preSubmit.appendChild(this.disclaimer);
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
      this.clearState();
      this.clearInterest();
      this.clearDegree();
      this.defaultStateDropdown();
      this.addEventListeners([this.state, this.college, this.degree, this.degree_level], 'change, blur, selectGrayBackgroundTest', this.handleSelectGrayBackground.bind(this));
      this.addEventListeners([this.state, this.college, this.degree, this.degree_level], 'change', this.setSessionFormData.bind(this));
      this.addEventListeners(this.state, 'input, change', this.handleStateChange.bind(this));
      this.addEventListeners(this.college, 'input, change', this.handleInterestChange.bind(this));
      this.addEventListeners(this.degree, 'input, change', this.handleDegreeChange.bind(this));
      this.addEventListeners(this.degree_level, 'input, change', this.handleDegreeLavelChange.bind(this));
      this.addEventListeners(this.militaryRadios, 'change', this.handleMilitaryMessage.bind(this));
      this.populateInterestDropdown(1);
      // this.addSearchButton();

      this.addEventListeners(this.nursingRadios, 'change', this.handleNursingMessage.bind(this));
      this.addEventListeners(this.nursingRadios, 'change', this.handleContactChanges.bind(this));
      this.addEventListeners([this.state, this.college, this.degree, this.firstName, this.lastName, this.phone, this.email, this.tcpaCheckbox], 'change, blur, input', this.handleContactChanges.bind(this));
      this.overrideSourceId();
      this.populateOmniangleFields();
      this.setConversionData();
      // this.submitButton.setAttribute('disabled', 'disabled');
      // this.nextButton.setAttribute('disabled', 'disabled');
      this.handleMilitary();
      this.hideElements([this.submitButton, this.prevButton]);

      // this.state.dispatchEvent(new Event('change'));
      // this.college.dispatchEvent(new Event('change'));
      // this.degree.dispatchEvent(new Event('change'));
      this.form.closest('.rfi-form-new').style.display = 'block';
      this.militaryRadiosContainer.style.display = 'none';
      this.headerPosition();
      this.restoreForm();
      this.wrapper.reinitForm = function () {
        this.step = 0;
        this.hideElements([this.militaryRadiosContainer, this.tcpaContainer, this.contactContainer, this.state.closest('.form-item'), this.degree.closest('.form-item'), this.submitButton, this.disclaimer]);
        this.contactContainer.style.display = 'none';
        this.nextButton.style.display = 'flex';
        this.showElements([this.college.closest('.form-item')]);
        this.nextButton.innerHTML = '<span>Next</span> | Step 1 of 2';
        this.handleContactChanges();
        if (this.isThreeStepForm() && this.step == 0) {
          this.nextButton.style.display = 'flex';
          this.nextButton.innerHTML = '<span>Next</span> | Step 1 of 3';
          this.militaryRadiosContainer.style.display = 'none';
        }
      }.bind(this);
    },
    isThreeStepForm: function isThreeStepForm() {
      return $(this.wrapper).hasClass('--variant-c');
    },
    handleSubmit: function handleSubmit(evt) {
      if (this.militaryRadios) {
        var militaryValue = '';
        this.militaryRadios.forEach(function (e, i, arr) {
          if (e.checked == true) {
            militaryValue = e.value;
          }
        });
        if (this.state.value == 'NC' && militaryValue == '' && !this.form.querySelector(':invalid')) {
          evt.preventDefault();
          return;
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
        this.handleContactChanges();
        return;
      }
      this.militaryRadiosContainer.style.display = 'block';
      this.militaryMessage.style.display = 'none';
    },
    handleMilitaryMessage: function handleMilitaryMessage(evt) {
      this.handleContactChanges();
      if (evt.target.value == 'No' && this.state.value == 'NC') {
        this.militaryMessage.style.display = 'block';
      } else {
        this.militaryMessage.style.display = 'none';
      }
    },
    handlePrevButton: function handlePrevButton(evt) {
      evt.stopPropagation();
      evt.preventDefault();
      if (this.step == 0) {
        return;
      }
      this.step--;
      this.hideElements([this.tcpaContainer, this.contactContainer, this.state.closest('.form-item'), this.degree.closest('.form-item'), this.submitButton, this.disclaimer]);
      this.contactContainer.style.display = 'none';
      this.nextButton.style.display = 'flex';
      this.showElements([this.college.closest('.form-item')]);
      if (this.isThreeStepForm() && this.step == 0) {
        this.nextButton.style.display = 'flex';
        this.nextButton.innerHTML = '<span>Next</span> | Step 1 of 3';
        this.hideElements([this.prevButton, this.militaryRadiosContainer]);
      }
      if (this.isThreeStepForm() && this.step == 1) {
        this.showElements([this.state.closest('.form-item'), this.degree.closest('.form-item')]);
        this.hideElements([this.contactContainer, this.submitButton, this.disclaimer, this.tcpaContainer]);
        this.hideElements([this.college.closest('.form-item')]);
        this.nextButton.style.display = 'flex';
        this.nextButton.innerHTML = '<span>Next</span> | Step 2 of 3';
      }
      this.handleContactChanges(evt);
    },
    handleNextButton: function handleNextButton(evt) {
      if (this.step == 2) {
        return;
      }
      this.step++;
      evt.stopPropagation();
      evt.preventDefault();
      this.hideElements([this.nextButton, this.prevButton]);
      this.showElements([this.tcpaContainer, this.contactContainer, this.state.closest('.form-item'), this.degree.closest('.form-item'), this.submitButton, this.disclaimer]);
      this.contactContainer.style.display = '';
      if (this.isThreeStepForm() && this.step == 1) {
        this.nextButton.style.display = 'flex';
        this.prevButton.style.display = 'flex';
        this.nextButton.innerHTML = '<span>Next</span> | Step 2 of 3';
        this.hideElements([this.contactContainer, this.submitButton, this.disclaimer, this.tcpaContainer]);
        this.hideElements([this.college.closest('.form-item')]);
        this.handleMilitary();
      }
      if (this.isThreeStepForm() && this.step == 2) {
        this.militaryRadiosContainer.style.display = 'none';
        this.hideElements([this.nextButton]);
        this.hideElements([this.state.closest('.form-item'), this.degree.closest('.form-item')]);
        this.showElements([this.tcpaContainer, this.contactContainer, this.submitButton, this.disclaimer]);
        this.prevButton.style.display = 'flex';
        this.contactContainer.style.display = '';
      }
      this.handleContactChanges(evt);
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
    handleContactChanges: function handleContactChanges(evt) {
      var returnCheck = false;
      if (this.step == 0 && this.college.value.trim() !== '') {
        this.submitButton.removeAttribute('disabled');
        this.nextButton.removeAttribute('disabled');
        return;
      }
      if (this.isThreeStepForm() && this.step == 1 && this.college.value.trim() !== '' && this.state.value.trim() !== '' && this.degree.value.trim() !== '') {
        if (this.militaryRadios) {
          var militaryValue = '';
          this.militaryRadios.forEach(function (e, i, arr) {
            if (e.checked == true) {
              militaryValue = e.value;
            }
          });
          // if (militaryValue == '' || this.state.value == 'NC' && militaryValue == 'No') {
          // validate military only for NC
          if (this.state.value == 'NC' && militaryValue == '') {
            this.nextButton.setAttribute('disabled', 'disabled');
            return;
          }
        }
        this.submitButton.removeAttribute('disabled');
        this.nextButton.removeAttribute('disabled');
        return;
      }
      if (this.state.value.trim() === '' || this.college.value.trim() === '' || this.degree.value.trim() === '') {
        returnCheck = true;
      }
      var currentDegree = this.getDegree(this.degree.value, this.degrees);
      if (currentDegree && currentDegree.ci == this.nursing) {
        var check = false;
        this.nursingRadios.forEach(function (el) {
          if (el.checked && el.value == 'Yes') {
            check = true;
          }
        });
        if (!check) {
          returnCheck = true;
        }
      }

      //this.nursingRadios,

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
        // this.submitButton.setAttribute('disabled', 'disabled');
        this.nextButton.setAttribute('disabled', 'disabled');
        return;
      }
      this.submitButton.removeAttribute('disabled');
      this.nextButton.removeAttribute('disabled');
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
    addSearchButton: function addSearchButton() {
      var _this2 = this;
      function insertAfter(referenceNode, newNode) {
        referenceNode.parentNode.insertBefore(newNode, referenceNode.nextSibling);
      }
      var info = this.wrapper.querySelector('.form-item-college-of-interest');
      var btn_wrapper = document.createElement('div');
      btn_wrapper.setAttribute('class', 'js-form-item form-item form-no-label');
      btn_wrapper.innerHTML = '<button class="webform-button--submit button button-primary form-submit --next-button"><span>' + Drupal.t('Find Programs') + '</span></button>';
      btn_wrapper.querySelector('button').addEventListener('click', function () {
        if (_this2.degree_level.value != '' && _this2.college.value != '' && _this2.state.value != '') {
          _this2.wrapper.querySelector('.rfi-form-search-degree-list').classList.remove('hidden');
          _this2.wrapper.querySelector('.rfi-form-search-degree-pager').classList.remove('hidden');
          event.preventDefault();
          return;
        }
      });
      insertAfter(info, btn_wrapper);
    },
    fixLabels: function fixLabels() {
      this.allInputs.forEach(function (e, i, arr) {
        var container = e.closest('.js-form-item');
        if (container) {
          container.querySelector('label').classList.remove('visually-hidden');
        }
      });
      if (!this.form.closest('.section--advisor-form-two-step')) {
        var label = this.tcpaContainer.querySelector('label');
        var span = this.tcpaContainer.querySelector('span');
        label.innerText = '';
        label.classList.remove('visually-hidden');
        this.tcpaContainer.appendChild(label);
        this.tcpaContainer.appendChild(span);
        label.style.display = 'inline-block';
        label.style.marginRight = '10px';
      }
    },
    handleDegreeLavelChange: function handleDegreeLavelChange() {
      this.handleInterestChange();
    },
    handleDegreeChange: function handleDegreeChange() {
      this.handleNursing();
      this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
      this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
      // document.querySelector('.modalrfi').querySelector('[name="clientdegreeid"]').value = this.degree.value;
      // document.querySelector('.modalrfi').querySelector('[name="clientdegreeid"]').dispatchEvent(new Event('change'));
    },

    handleNursingMessage: function handleNursingMessage(evt) {
      if (evt.target.value == 'No') {
        this.nursingMessage.style.display = 'block';
      } else {
        this.nursingMessage.style.display = 'none';
      }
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
    populateStateDropdown: function populateStateDropdown(force) {
      var _this3 = this;
      if (force) {
        this.states.forEach(function (el) {
          _this3.state.add(new Option(el.n, el.i));
        });
        return;
      }
      var currentInterest = this.getInterest(this.college.value, this.interests);
      if (!currentInterest) {
        return;
      }
      this.states.forEach(function (el) {
        if (el.in.indexOf(currentInterest.i) !== -1) {
          _this3.state.add(new Option(el.n, el.i));
        }
      });
    },
    populateInterestDropdown: function populateInterestDropdown(force) {
      var _this4 = this;
      if (force) {
        this.interests.forEach(function (el) {
          _this4.college.add(new Option(el.n, el.i));
        });
        return;
      }
      if (this.state.selectedIndex === 0 || this.state.selectedIndex === -1) {
        return;
      }
      if (this.interests.length === 1) {
        this.college.add(new Option(this.interests[0].n, this.interests[0].i));
        this.college.selectedIndex = 1;
        this.college.dispatchEvent(new Event('change'));
        this.college.dispatchEvent(new Event('blur'));
        return;
      }
      var currentState = this.getState(this.state.value, this.states);
      currentState.in.forEach(function (e, i, arr) {
        var thisInterest = _this4.getInterest(e, _this4.interests);
        if (!thisInterest) {
          return;
        }
        _this4.college.add(new Option(thisInterest.n, thisInterest.i));
      });
      if (this.selectedCollageInterest && this.college.querySelector('option[value="' + this.selectedCollageInterest + '"]')) {
        this.college.value = this.selectedCollageInterest;
      }
    },
    handleInterestChange: function handleInterestChange() {
      this.clearDegree();
      this.handleNursing();
      this.populateStateDropdown();
      this.populateDegreeDropdown();
      this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
      this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));

      // document.querySelector('.modalrfi').querySelector('[name="college_of_interest"]').value = this.college.value;
      // document.querySelector('.modalrfi').querySelector('[name="college_of_interest"]').dispatchEvent(new Event('change'));
    },

    populateDegreeDropdown: function populateDegreeDropdown() {
      var _this5 = this;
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
      var hasChild = false;
      this.clearDegreeList(1);
      degrees.forEach(function (e, i, arr) {
        if (_this5.college.value != '' && state && state.d && state.d.indexOf(e.ci) > -1) {
          _this5.degree.add(new Option(e.n, e.ci));
          _this5.addDegreeToList(e);
          hasChild = true;
        }
      });
      if (!hasChild) {
        this.clearDegreeList();
      }
      // this.initPager();

      if (this.selectedDegree && this.degree.querySelector('option[value="' + this.selectedDegree + '"]')) {
        this.degree.value = this.selectedDegree;
      }
    },
    initPager: function initPager() {
      var _this6 = this;
      var itemsPerPage = 5;
      this.currentPage = 0;
      this.pagesTotal = 0;
      var list = this.wrapper.querySelector('.rfi-form-search-degree-list');
      var pager = this.wrapper.querySelector('.rfi-form-search-degree-pager');
      this.pagesTotal = Math.ceil(list.children.length / itemsPerPage);
      pager.innerHTML = '';
      var buildList = function buildList() {
        list.childNodes.forEach(function (el, index) {
          var indexCount = _this6.currentPage * itemsPerPage;
          if (index >= indexCount && index < indexCount + itemsPerPage) {
            el.classList.remove('hidden');
          } else {
            el.classList.add('hidden');
          }
        });
        pager.children[0] && pager.children[0].classList.remove('hidden');
        pager.children[_this6.pagesTotal + 1] && pager.children[_this6.pagesTotal + 1].classList.remove('hidden');
        if (_this6.currentPage == 0) {
          pager.children[0] && pager.children[0].classList.add('hidden');
        }
        if (_this6.currentPage == _this6.pagesTotal - 1) {
          pager.children[_this6.pagesTotal + 1] && pager.children[_this6.pagesTotal + 1].classList.add('hidden');
        }
      };
      if (this.pagesTotal > 1) {
        var page = document.createElement('a');
        page.setAttribute('href', 'javascript:void(0)');
        page.classList.add('no-border');
        page.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<path d="M15 18L9 12L15 6" stroke="#0C234B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>' + '</svg>';
        page.addEventListener('click', function () {
          if (_this6.currentPage <= 0) {
            return;
          }
          pager.childNodes.forEach(function (el) {
            el.classList.remove('active');
          });
          _this6.currentPage -= 1;
          if (pager.childNodes[_this6.currentPage + 1]) {
            pager.children[_this6.currentPage + 1].classList.add('active');
          }
          buildList();
        });
        pager.appendChild(page);
        var _loop = function _loop(i) {
          var page = document.createElement('a');
          page.setAttribute('href', 'javascript:void(0)');
          page.addEventListener('click', function () {
            pager.childNodes.forEach(function (el) {
              el.classList.remove('active');
            });
            _this6.currentPage = i - 1;
            page.classList.add('active');
            buildList();
            // $('html, body').animate({
            //   scrollTop: $(this.form).offset().top - $(".site-header").outerHeight()
            // }, 500, ()=>{
            //   setTimeout(()=>{buildList();}, 500);
            // });
          });

          page.innerHTML = i;
          pager.appendChild(page);
          if (i == 1) {
            page.classList.add('active');
          }
        };
        for (var i = 1; i <= this.pagesTotal; i++) {
          _loop(i);
        }
        page = document.createElement('a');
        page.setAttribute('href', 'javascript:void(0)');
        page.classList.add('no-border');
        page.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' + '<path d="M9 18L15 12L9 6" stroke="#0C234B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>' + '</svg>';
        page.addEventListener('click', function () {
          if (_this6.currentPage >= _this6.pagesTotal - 1) {
            return;
          }
          pager.childNodes.forEach(function (el) {
            el.classList.remove('active');
          });
          _this6.currentPage += 1;
          if (pager.childNodes[_this6.currentPage + 1]) {
            pager.children[_this6.currentPage + 1].classList.add('active');
          }
          buildList();
        });
        pager.appendChild(page);
      }
      buildList();
    },
    clearDegreeList: function clearDegreeList(force) {
      if (force) {
        this.wrapper.querySelector('.rfi-form-search-degree-list').innerHTML = '';
        this.wrapper.querySelector('.rfi-form-search-degree-pager').innerHTML = '';
        return;
      }
      this.wrapper.querySelector('.rfi-form-search-degree-list').innerHTML = '<span class="no-results">' + Drupal.t('No Results') + '</sapn>';
      this.wrapper.querySelector('.rfi-form-search-degree-pager').innerHTML = '';
    },
    openModal: function openModal() {
      if (document.querySelector('.modalrfi')) {
        document.querySelector('.modalrfi').style.display = 'block';
        document.querySelector("body").classList.add("modal-open");
        document.querySelector('.modalrfi .form-item-state').classList.add('hidden');
        document.querySelector('.modalrfi .form-item-college-of-interest').classList.add('hidden');
        document.querySelector('.modalrfi .form-item-clientdegreeid').classList.add('hidden');
      }
    },
    setSessionFormData: function setSessionFormData() {
      // Save data to localStorage
      localStorage.setItem("rfi-form-degree_level", this.degree_level.value);
      localStorage.setItem("rfi-form-state", this.state.value);
      localStorage.setItem("rfi-form-college_of_interest", this.college.value);
      localStorage.setItem("rfi-form-degree", this.degree.value);
    },
    restoreForm: function restoreForm() {
      this.degree_level.value = localStorage.getItem("rfi-form-degree_level");
      this.degree_level.dispatchEvent(new Event('change'));
      this.state.value = localStorage.getItem("rfi-form-state");
      this.state.dispatchEvent(new Event('change'));
      this.college.value = localStorage.getItem("rfi-form-college_of_interest");
      this.college.dispatchEvent(new Event('change'));
      this.degree.value = localStorage.getItem("rfi-form-degree");
      this.degree.dispatchEvent(new Event('change'));

      // Set the default values for the form that may be hidden.
      if (this.degree_level.selectedIndex === -1) {
        this.degree_level.selectedIndex = 0;
        this.degree_level.classList.add('--grey-default');
      }
      if (this.state.selectedIndex === -1) {
        this.state.selectedIndex = 0;
        this.state.classList.add('--grey-default');
      }
      if (this.degree.selectedIndex === -1) {
        this.degree.selectedIndex = 0;
        this.degree.classList.add('--grey-default');
      }
      if (this.college.selectedIndex === -1) {
        this.college.selectedIndex = 0;
        this.college.classList.add('--grey-default');
      }
    },
    updateModal: function updateModal() {
      document.querySelector('.modalrfi').querySelector('[name="state"]').value = this.state.value;
      document.querySelector('.modalrfi').querySelector('[name="state"]').dispatchEvent(new Event('change'));
      document.querySelector('.modalrfi').querySelector('[name="college_of_interest"]').value = this.college.value;
      document.querySelector('.modalrfi').querySelector('[name="college_of_interest"]').dispatchEvent(new Event('change'));
    },
    addDegreeToList: function addDegreeToList(degree) {
      var list = this.wrapper.querySelector('.rfi-form-search-degree-list');
      var degreeEl = document.createElement('div');
      var reqLink = document.createElement('a');
      var learnMore = document.createElement('a');
      learnMore.setAttribute('href', degree.url);
      reqLink.setAttribute('href', '#');
      reqLink.innerHTML = Drupal.t('Request Information');
      reqLink.addEventListener('click', function () {
        event.preventDefault();

        // this.updateModal();

        this.degree.value = degree.ci;
        this.degree.dispatchEvent(new Event('change'));
        this.setSessionFormData();
        this.openModal();
      }.bind(this));
      learnMore.addEventListener('mousedown', function () {
        this.degree.value = degree.ci;
        this.degree.dispatchEvent(new Event('change'));
        this.setSessionFormData();
      }.bind(this));
      learnMore.innerHTML = Drupal.t('Learn more');
      degreeEl.innerHTML = '<div><div class="degree-name"></div><div class="degree-desc"></div></div><div class="degree-links"></div>';
      var link = document.createElement('a');
      link.setAttribute('href', degree.url);
      link.innerHTML = degree.n;
      degreeEl.querySelector('.degree-name').appendChild(link);
      degreeEl.querySelector('.degree-desc').innerHTML = degree.desc;
      degreeEl.querySelector('.degree-links').appendChild(reqLink);
      degreeEl.querySelector('.degree-links').appendChild(learnMore);
      list.appendChild(degreeEl);
    },
    handleStateChange: function handleStateChange() {
      var pevInterest = this.college.value;
      // this.clearInterest();
      this.clearDegree();
      this.handleNursing();
      this.handleMilitary();
      // this.populateInterestDropdown();
      this.populateDegreeDropdown();
      this.college.value = pevInterest;
      this.college.dispatchEvent(new Event('change'));
      this.degree.dispatchEvent(new Event('change'));
      this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
      this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));

      // document.querySelector('.modalrfi').querySelector('[name="state"]').value = this.state.value;
      // document.querySelector('.modalrfi').querySelector('[name="state"]').dispatchEvent(new Event('change'));
    },

    defaultStateDropdown: function defaultStateDropdown() {
      var _this7 = this;
      this.clearState();
      this.states.forEach(function (e, i, arr) {
        _this7.state.add(new Option(e.n, e.a));
      });
      if (this.selectedState && this.state.querySelector('option[value="' + this.selectedState + '"]')) {
        this.state.value = this.selectedState;
      }
    },
    clearState: function clearState() {
      this.state.length = 0;
      this.state.add(new Option('Select State*', ''));
    },
    clearInterest: function clearInterest() {
      this.college.length = 0;
      this.college.add(new Option('Select Area of Interest*', ''));
    },
    clearDegree: function clearDegree() {
      this.degree.length = 0;
      this.degree.add(new Option('Select Your Degree', ''));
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
        if (!e) return;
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
    },
    headerPosition: function headerPosition() {
      var header = document.querySelector('.request-information-page header');
      if (header) {
        window.addEventListener('resize', function () {
          this.setTimeout(function () {
            var height = header.clientHeight;
            var top = header.clientTop;
            document.querySelector('main.request-information-page').style.paddingTop = height + top + 'px';
          }, 500);
        });
        window.dispatchEvent(new Event('resize'));
      }
    }
  };
  document.addEventListener('DOMContentLoaded', function () {
    var forms = document.querySelectorAll('.rfi-form-new .webform-submission-lead-flow-system-form');
    forms.forEach(function (e, i, arr) {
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
      var form = Object.assign({}, leadFullSearch);
      form.init(e);
    });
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
},{}]},{},["../node_modules/parcel-bundler/src/builtins/hmr-runtime.js","js/rfi-form-new.js"], null)
//# sourceMappingURL=/themes/uagc/dist/js/rfi-form-new.js.map