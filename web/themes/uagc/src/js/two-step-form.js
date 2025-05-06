function nonPaidTwoStep() {

  const nonPaidTwoStep = {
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
    init: function (form, option) {
      if (!this.originalDOM) {
        this.originalDOM = jQuery.clone(form, true);
        this.originalDOM.removeAttribute('data-init-option');
      }
      if (this.form && option) {
        let parent = this.form.parentNode;
        // debugger
        this.form.outerHTML = this.originalDOM.outerHTML;
        // parent.replaceChild(this.originalDOM,  this.form);
        let form = parent.querySelector('.form-twostep');
        let lForm = Object.assign({}, leadForm);
        lForm.init(form);
        form.setAttribute('data-init-option', option);
        let twoStep = new window.nonPaidTwoStep();
        twoStep.init(form);
        form.nonPaidTwoStep = twoStep;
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

      this.allInputs.forEach((e, i, arr) => {
        let container = e.closest('.js-form-item');
        if (container) {
          this.allInputContainers.push(container);
          this.showElements(this.allInputContainers);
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

      this.hideElements([
        this.contactContainer,
        this.tcpaContainer,
        this.internationalTranscripts,
        this.militaryRadiosContainer
      ]);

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
        this.statusLabel.innerHTML = 'Step ' + this.currentStep + ' of ' + + this.steps.length;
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
    insertAfter: function (newNode, existingNode) {
      existingNode.parentNode.insertBefore(newNode, existingNode.nextSibling);
    },
    createStep: function () {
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
    validation: function () {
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
          let nursingValue = '';

          this.nursingRadios.forEach(function (e, i, arr) {
            if (e.checked == true) {
              nursingValue = e.value;
            }
          })

          if (nursingValue == 'No' || nursingValue == '') {
            return false;
          }
        }
        if (this.militaryRadios) {

          let militaryValue = '';

          this.militaryRadios.forEach(function (e, i, arr) {
            if (e.checked == true) {
              militaryValue = e.value;
            }
          })

          if (this.state.value == 'NC' && (militaryValue == '')) {
            return;
          }
        }
      }
      else {
        if (this.country.value == '' || this.timezone.value == '' || this.company.value == '') {
          return false;
        }
      }
      return true;
    },
    initStep: function () {
      this.steps.forEach(function (v, i) {
        this.hideElements([v]);
        this.steps[i].classList.add('--inactive');
        this.form.classList.remove('--step-' + i);
      }.bind(this));

      this.steps[this.currentStep - 1].classList.remove('--inactive');
      this.showElements([this.steps[this.currentStep - 1]]);

    },
    handleNextButton: function (evt) {
      if (!this.validation() || this.currentStep >= this.steps.length) {

        return;
      }

      this.form.classList.add('--second-step');


      evt.stopPropagation();
      evt.preventDefault();
      this.currentStep++;
      if (this.currentStep != this.steps.length) {
        this.nextButton.innerHTML = '<span>Next</span> | Step ' + this.currentStep + ' of ' + this.steps.length;
      }
      else {
        this.hideElements([this.nextButton,this.militaryMessage]);
      }
      if (this.statusLabel) {
        this.statusLabel.innerHTML = 'Step ' + this.currentStep + ' of ' + + this.steps.length;
      }

      this.initStep();
      this.form.classList.add('--step-' + this.currentStep);

      if (this.currentStep == this.steps.length) {
        this.showElements([
          this.submitButton,
          this.disclaimer,
          this.tcpaContainer,
          this.internationalTranscripts,
          this.militaryRadiosContainer
        ]);
        this.submitButton.setAttribute('disabled', 'disabled');
        this.militaryRadiosContainer.style.display = 'flex';
        this.contactContainer.style.display = 'flex';

        this.tcpaContainer.style.display = 'flex';
        this.internationalTranscripts && (this.internationalTranscripts.style.display = 'flex');
      }
      if (this.statusLabel) {
        this.statusLabel.innerHTML = 'Step ' + this.currentStep + ' of ' + + this.steps.length;
      }
    },
    handleCollegeChange: function () {
      if (this.showFieldsInOrder === true) {
        if (this.college.selectedIndex == 0) {
          this.hideElements([this.degree.parentNode]);
        }
        else {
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
    handleStateChange: function () {

      if (this.state.selectedIndex == 0) {
        return;
      }

      //We've only got one interest. Don't show the interest dropdown.
      if (this.college.options.length == 2) {
        return;
      }
    },
    handleContactChanges: function (evt) {
      let returnCheck = false;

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
      let currentInterest = this.getInterest(this.college.value, this.interests);
      let degrees = this.degreesWithInterest(this.degrees, currentInterest);
      let state = this.getState(this.state.value, this.states);
      let myArray = [];
      degrees.forEach((e, i, arr) => {
        if (state && state.d.indexOf(e.ci) > -1) {
          myArray.push(e.ci)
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
    getInterest: function (id, interests) {
      for (var i = 0; i < interests.length; i++) {
        if (parseInt(interests[i]['i']) === parseInt(id)) {
          return interests[i];
        }
      }

      return null;
    },
    getState: function (abr, states) {
      for (var i = 0; i < states.length; i++) {
        if (states[i]['a'] == abr) {
          return states[i];
        }
      }

      return null;
    },
    degreesWithInterest: function (degrees, interest) {
      let degreeList = [];

      degrees.forEach((e, i, arr) => {
        if (e && interest && e.in === interest.i) {
          let deg = e;
          degreeList.push(deg);
        }
      });

      return degreeList;
    },
    handleSelectGrayBackground: function (evt) {
      let select;
      if (evt.target) {
        select = evt.target;
      }
      else {
        select = evt;
      }
      if (select.tagName == 'INPUT') {
        if (select.value.length === 0) {
          if (select.classList.contains('--grey-default') === false) {
            select.classList.add('--grey-default');
          }
        }
        else {
          select.classList.remove('--grey-default');
        }
      }
      else {
        if (select.selectedIndex === 0) {
          if (select.classList.contains('--grey-default') === false) {
            select.classList.add('--grey-default');
          }
        }
        else {
          select.classList.remove('--grey-default');
        }
      }
    },
    addEventListeners: (elements, eventString, callback) => {
      let events = eventString.split(',');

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
    hideElements: function (elements) {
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
    showElements: function (elements) {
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
        }
        else {
          e.style.display = 'block';
        }
      });
    }
  }
  return nonPaidTwoStep;
}


document.addEventListener('DOMContentLoaded', function () {
  let forms = document.querySelectorAll('.form-twostep');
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
    const outerDiv = document.querySelector('.two-step-sticky-rfi');
    if (outerDiv) {
      const innerElement = outerDiv.querySelector('#edit-contact-information');
      if (
        !innerElement && 
        !["/partnerships", "/blog", "/student-experience"].some(path => window.location.href.includes(path))
      ) {
        document.getElementById('edit-contact-information').style.setProperty('display', 'flex', 'important');
        document.getElementById('edit-contact-information').style.setProperty('flex-direction', 'column', 'important');
      }
      else if(document.getElementById('edit-contact-information') && /\/partnerships\/[^/]+\/[^/]+/.test(window.location.href)){
        document.getElementById('edit-contact-information').style.setProperty('flex-direction', 'column', 'important');
        document.getElementById('edit-actions--7').style.setProperty('justify-content', 'center', 'important');
      }
    }
    // document.getElementById('edit-contact-information').style.setProperty('display', 'flex', 'important');
    // document.getElementById('edit-contact-information').style.setProperty('flex-direction', 'column', 'important');
  }
  forms.forEach(function (e, i, arr) {
    let twoStep = new nonPaidTwoStep();
    twoStep.init(e);
    e.nonPaidTwoStep = twoStep;
  });
});
