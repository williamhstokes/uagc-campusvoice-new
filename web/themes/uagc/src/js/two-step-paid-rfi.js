const paidTwoStep = {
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
  init: function (form) {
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

    this.hideElements([this.contactContainer, this.tcpaContainer, this.formInfo, this.preSubmit, this.submitButton, this.actionsContainer, this.militaryRadiosContainer]);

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
  handleNextButton: function (evt) {

      if (this.college.value == '' || this.degree.value == '') {
        return;
      }
  
   
    if (this.degree.value == this.nursing) {
      let nursingValue = '';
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

    this.form.classList.add('--second-step');

    evt.stopPropagation();
    evt.preventDefault();

    this.submitButton.value = 'Submit Request';

    this.hideElements([this.informationContainer, this.nextButton, this.validateMessage, this.militaryMessage]);
    this.showElements([this.submitButton, this.disclaimer, this.tcpaContainer, this.actionsContainer,this.militaryRadiosContainer]);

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
    const newDiv = document.createElement("div");
    newDiv.innerHTML = '<span class="arrow-right"></span>';
    this.actionsContainer.appendChild(newDiv.firstChild);

    this.tcpaContainer.style.display = 'flex';
  },
  handleCollegeChange: function () {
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
        console.log(2222);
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
  addEventListeners: (elements, eventString, callback) => {
    let events = eventString.split(',');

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
  hideElements: function (elements) {
    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }

    elements.forEach(function (e, i, arr) {
      e.style.display = 'none';
    });
  },
  showElements: function (elements) {
    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }

    elements.forEach(function (e, i, arr) {
      e.style.display = 'block';
    });
  }
}

document.addEventListener('DOMContentLoaded', function () {
  let forms = document.querySelectorAll('.paid-rfi form');

  forms.forEach(function (e, i, arr) {
    let twoStep = Object.assign({}, paidTwoStep);
    twoStep.init(e);
  });
});
