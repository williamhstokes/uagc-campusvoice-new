const leadFullForm = {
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
  init: function(form) {
    this.form = form;
    this.wrapper = this.form.closest('.request-information-full-wrapper');
    this.allInputs =  form.querySelectorAll('input, select');
    this.showElements(this.allInputs);

    if (this.form.closest('.two-step-webform, .form-twostep')) {
      this.isTwoStep = true;
      this.hideElements(this.form.querySelector('.js-form-submit'));
    }

    if (this.form.closest('.section--advisor-form-two-step')) {
      this.isTwoStep = true;
      let tcpaCheckBox = this.form.querySelector('input[type="checkbox"][name="tcpa_checkbox"]');
      tcpaCheckBox.style.display = '';
      tcpaCheckBox.closest('.js-form-item').style.display = 'none';
      this.form.querySelector('div[data-drupal-selector="edit-registerednurse-validation-message-container"]').style.display = 'none';
    }

    if (this.form.closest('.request-information-inline')) {
      let tcpaCheckBox = this.form.querySelector('input[type="checkbox"][name="tcpa_checkbox"]');
      tcpaCheckBox.style.display = '';
      tcpaCheckBox.closest('.js-form-item').style.display = 'none';
      tcpaCheckBox.checked = true;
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

    this.firstName = form.querySelector('[name="firstname"]');
    this.lastName = form.querySelector('[name="lastname"]');
    this.phone = form.querySelector('[name="phone1"]');
    this.email = form.querySelector('[name="emailaddress"');
    this.registerednurseWrapper = form.querySelector('[data-drupal-selector="edit-registerednurse-validation-message-container"]');
    this.agree = form.querySelector('[name="tcpa_checkbox"]');
    this.submitAction = form.querySelector('.form-actions');

    if (this.state.value) {
      this.selectedState = this.state.value;
    }
    if (this.college.value) {
      this.selectedCollageInterest = this.college.value;
    }
    if (this.degree.value) {
      this.selectedDegree = this.degree.value;
    }

    this.wrapper.querySelector('.state-wrapper').appendChild(this.state.closest('.form-item'));
    this.wrapper.querySelector('.college-wrapper').appendChild(this.college.closest('.form-item'));
    this.wrapper.querySelector('.degree-wrapper').appendChild(this.degree.closest('.form-item'));

    this.wrapper.querySelector('.state-wrapper').appendChild(this.state.closest('.form-item'));
    this.wrapper.querySelector('.college-wrapper').appendChild(this.college.closest('.form-item'));
    this.wrapper.querySelector('.degree-wrapper').appendChild(this.degree.closest('.form-item'));

    this.wrapper.querySelector('.first-name-wrapper').appendChild(this.firstName.closest('.form-item'));
    this.wrapper.querySelector('.last-name-wrapper').appendChild(this.lastName.closest('.form-item'));
    this.wrapper.querySelector('.phone-wrapper').appendChild(this.phone.closest('.form-item'));
    this.wrapper.querySelector('.email-wrapper').appendChild(this.email.closest('.form-item'));
    this.wrapper.querySelector('.registerednurse-wrapper').appendChild(this.registerednurseWrapper);
    this.wrapper.querySelector('.action-wrapper').appendChild(this.agree.closest('.form-item'));
    this.wrapper.querySelector('.action-wrapper').appendChild(this.submitAction);
    let disclaimer = form.querySelector('.form-disclaimer');
    this.wrapper.querySelector('.disclaimer-wrapper').appendChild(disclaimer);
    if (disclaimer && disclaimer.closest('.request-information-inline')) {
      disclaimer.style.display = 'none';
    }
    form.appendChild(this.wrapper.querySelector('.rfi-form-wrapper'));


    this.nursingRadiosContainer = this.form.querySelector('div[data-drupal-selector="edit-registerednurse-validation-message-container"]');
    this.nursingRadios = this.form.querySelectorAll('input[type="radio"][name="registerednurse"]');
    this.nursingMessage = this.form.querySelector('.js-registerednurse-validation-message .js-form-type-processed-text');
    this.tcpaContainer = this.form.querySelector('input[name="tcpa_checkbox"]').closest('.js-form-item');

    //We're on a two step and force showing is causing problems.
    if (this.form.closest('.js-show-fields-in-order')) {
      if (!this.form.closest('.form-twostep') || !this.form.closest('.form-twostep').nonPaidTwoStep) {
        this.hideElements([this.college.parentNode, this.degree.parentNode]);
      }
    }

    this.fixLabels();

    let formContainer = this.form.closest('[data-containerid]');
    if (formContainer) {
      let containerId = formContainer.getAttribute('data-containerid');

      if (containerId) {
        let formFilterData = window.ashfordlfs[containerId];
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

    this.nextButton = document.createElement('button');
    this.nextButton.classList.add('webform-button--submit', 'button', 'button-primary', 'form-submit', '--next-button');
    this.nextButton.innerHTML = '<span>Request Information</span>';
    this.nextButton.addEventListener('click', function(){
      this.submitButton.dispatchEvent(new Event('click'));
    });

    this.wrapper.querySelector('.action-wrapper').appendChild(this.nextButton);

    let newDegrees = [];
    let newInterests = [];

    this.degrees.forEach((degree,i,arr) => {
      if (this.degreeFilter.indexOf(degree.n) > -1) {
        newDegrees.push(degree)
      }
    });

    this.interests.forEach((interest,i,arr) => {
      if (this.interestFilter.indexOf(interest.n) > -1) {
        newInterests.push(interest)
      }
    });

    //Degrees override interests.
    if (newDegrees.length > 0) {
      newInterests = [];
      this.interests.forEach((interest,i,arr) => {
        newDegrees.forEach(function(degree) {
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

    this.addEventListeners(this.state, 'blur, change', this.handleStateChange.bind(this));
    this.addEventListeners(this.college, 'blur, change', this.handleInterestChange.bind(this));
    this.addEventListeners(this.degree, 'blur, change', this.handleDegreeChange.bind(this));
    this.addEventListeners(this.nursingRadios, 'change', this.handleNursingMessage.bind(this));

    this.addEventListeners(this.nursingRadios, 'change', this.handleContactChanges.bind(this));
    this.addEventListeners([
      this.state,
      this.college,
      this.degree,
      this.firstName,
      this.lastName,
      this.phone,
      this.email,
      this.tcpaCheckbox
    ], 'change, blur', this.handleContactChanges.bind(this));


    this.overrideSourceId();
    this.populateOmniangleFields();
    this.setConversionData();
    this.submitButton.setAttribute('disabled', 'disabled');
    this.nextButton.setAttribute('disabled', 'disabled');
    this.hideElements([this.submitButton]);

    this.state.dispatchEvent( new Event('change'));
    this.college.dispatchEvent( new Event('change'));
    this.degree.dispatchEvent( new Event('change'));
    this.form.closest('.request-information-full-wrapper').style.display = 'flex';
    this.headerPosition();
  },
  setConversionData: function() {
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
    var returnCheck = false
    if (
      this.state.value.trim() === '' ||
      this.college.value.trim() === '' ||
      this.degree.value.trim() === ''
    ) {
      returnCheck = true;
    }

    let currentDegree = this.getDegree(this.degree.value, this.degrees);
    if (currentDegree && currentDegree.ci == this.nursing) {
      let check = false;
      this.nursingRadios.forEach(function(el){
        if(el.checked && el.value == 'Yes') {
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
      this.submitButton.setAttribute('disabled', 'disabled');
      this.nextButton.setAttribute('disabled', 'disabled');
      return;
    }

    this.submitButton.removeAttribute('disabled');
    this.nextButton.removeAttribute('disabled');
  },
  populateOmniangleFields: function() {
    var urlField = this.form.querySelector('input[name="weblandingurl"]');

    urlField.value = window.location.href;

    //Add the unique lead id.
    var dt = (new Date()).getTime();
    var leadUniqueId = 'uagc-website-'+dt.toString();
    var leadIdField = this.form.querySelector('input[name="unique_lead_id"]');
    leadIdField.value = leadUniqueId;
  },
  overrideSourceId: function() {

    let containerID = null;
    if (this.form.closest('[data-containerid]')) {
      this.form.closest('[data-containerid]').getAttribute('data-containerid');
      if (typeof containerID === 'undefined' || containerID ==null || containerID == '') {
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
  fixLabels: function() {
    this.allInputs.forEach(function(e, i, arr) {
      let container = e.closest('.js-form-item');
      if (container) {
        container.querySelector('label').classList.remove('visually-hidden');
      }
    });

    if (!this.form.closest('.section--advisor-form-two-step')) {
      let label = this.tcpaContainer.querySelector('label');
      let span = this.tcpaContainer.querySelector('span');
      label.innerText = '';
      label.classList.remove('visually-hidden');
      this.tcpaContainer.appendChild(label);
      this.tcpaContainer.appendChild(span);
      label.style.display = 'inline-block';
      label.style.marginRight = '10px';
    }
  },
  handleDegreeChange: function() {
    this.handleNursing();
    this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
    this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
  },
  handleNursingMessage: function(evt) {
    if(evt.target.value == 'No') {
      this.nursingMessage.style.display = 'block';
    } else {
      this.nursingMessage.style.display = 'none';
    }
  },
  handleNursing: function(){
    let currentDegree = this.getDegree(this.degree.value, this.degrees);
    if (this.degree.value == '') {
      this.nursingRadiosContainer.style.display = 'none';
      if (this.form.querySelector('[data-drupal-selector="edit-registerednurse"]')) {
        this.form.querySelector('[data-drupal-selector="edit-registerednurse"]').style.display = 'block';
      }
      this.nursingRadios.forEach(function(e,i,arr) {
        e.checked = false;
      });
      return;
    }
    if (currentDegree.ci !== this.nursing) {
      this.nursingRadiosContainer.style.display = 'none';
      this.nursingMessage.style.display= 'none';

      this.nursingRadios.forEach(function(e,i,arr) {
        e.checked = false;
      });
    } else {
      this.nursingRadiosContainer.style.display = 'block';
      this.nursingMessage.style.display= 'none';
    }
  },
  populateInterestDropdown: function() {
    if (this.state.selectedIndex === 0) {
      return;
    }

    if (this.interests.length === 1) {
      this.college.add(new Option(this.interests[0].n, this.interests[0].i));
      this.college.selectedIndex = 1;
      this.college.dispatchEvent(new Event('change'));
      this.college.dispatchEvent(new Event('blur'));
      return;
    }

    let currentState = this.getState(this.state.value, this.states);
    currentState.in.forEach((e,i,arr) => {
      let thisInterest = this.getInterest(e, this.interests);
      if (!(thisInterest)) {
        return;
      }
      this.college.add(new Option(thisInterest.n, thisInterest.i));
    });
    if (this.selectedCollageInterest && this.college.querySelector('option[value="' + this.selectedCollageInterest + '"]')) {
      this.college.value = this.selectedCollageInterest;
    }
  },
  handleInterestChange: function() {
    this.clearDegree();
    this.handleNursing();
    this.populateDegreeDropdown();
    this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
    this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
  },

  populateDegreeDropdown: function () {
    if (this.degrees.length === 1) {
      this.degree.add(new Option(this.degrees[0].n, this.degrees[0].i));
      this.degree.selectedIndex = 1;
      this.degree.dispatchEvent(new Event('change'));
      this.degree.dispatchEvent(new Event('blur'));
      return;
    }

    let currentInterest = this.getInterest(this.college.value, this.interests);
    let degrees = this.degreesWithInterest(this.degrees, currentInterest);
    let state = this.getState(this.state.value, this.states);

    degrees.forEach((e,i,arr) => {
      if (state && state.d && state.d.indexOf(e.ci) > -1) {
        this.degree.add(new Option(e.n, e.ci));
      }
    });
    if (this.selectedDegree && this.degree.querySelector('option[value="' + this.selectedDegree + '"]')) {
      this.degree.value = this.selectedDegree;
    }
  },
  handleStateChange: function() {
    this.clearInterest();
    this.clearDegree();
    this.handleNursing();
    this.populateInterestDropdown();
    this.college.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
    this.degree.dispatchEvent(new CustomEvent('selectGrayBackgroundTest'));
  },
  defaultStateDropdown: function() {

    this.clearState();

    this.states.forEach((e, i, arr) => {
      this.state.add(new Option(e.n, e.a));
    });
    if (this.selectedState && this.state.querySelector('option[value="' + this.selectedState + '"]')) {
      this.state.value = this.selectedState;
    }
  },
  clearState: function() {
    this.state.length = 0;

    if (this.isTwoStep) {
      this.state.add(new Option('Select State*', ''));
    } else {
      this.state.add(new Option('Select State', ''));
    }
  },
  clearInterest: function() {
    this.college.length = 0;

    if (this.isTwoStep) {
      this.college.add(new Option('Select Area of Interest*', ''));
    } else {
      this.college.add(new Option('Select Area of Interest', ''));
    }
  },
  clearDegree: function() {
    this.degree.length = 0;

    if (this.isTwoStep) {
      this.degree.add(new Option('Select Your Degree*', ''));
    } else {
      this.degree.add(new Option('Select Your Degree', ''));
    }
  },
  getDegree: function(id, degrees) {
    for (var i = 0; i < degrees.length; i++) {
      if (degrees[i]['ci'] == id) {
        return degrees[i];
      }
    }

    return null;
  },
  getInterest: function(id, interests) {
    for (var i = 0; i < interests.length; i++) {
      if (parseInt(interests[i]['i']) === parseInt(id)) {
        return interests[i];
      }
    }

    return null;
  },
  getState: function(abr, states) {
    for (var i = 0; i < states.length; i++) {
      if (states[i]['a'] == abr) {
        return states[i];
      }
    }

    return null;
  },
  doesStateHaveInterest: function(state, interest) {
    for (var i = 0; i < state.in.length; i++) {
      if (state.in[i] == interest) {
        return true;
      }
    }

    return false;
  },
  degreesWithInterest: function(degrees, interest) {
    let degreeList = [];

    degrees.forEach((e,i,arr) => {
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
    if (NodeList.prototype.isPrototypeOf(elements ) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }

    elements.forEach(function(e,i,arr) {
      events.forEach(function(event) {
        e.addEventListener(event.trim(), callback);
      });
    });
  },
  hideElements: function(elements) {
    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements ) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }

    elements.forEach(function(e,i,arr) {
      e.style.display='none';
    });
  },

  showElements: function(elements) {
    //If we only have one element, need to make it iterable.
    if (NodeList.prototype.isPrototypeOf(elements ) === false && Array.isArray(elements) == false) {
      elements = [elements];
    }

    elements.forEach(function(e,i,arr) {
      e.style.display='block';
    });
  },
  getCookie: function (cname) {
    let name = cname + "=";
    let decodedCookie = decodeURIComponent(document.cookie);
    let ca = decodedCookie.split(';');

    for (let i = 0; i < ca.length; i++) {
      let c = ca[i];

      while (c.charAt(0) == ' ') {
        c = c.substring(1);
      }

      if (c.indexOf(name) == 0) {
        return c.substring(name.length, c.length);
      }
    }

    return "";
  },
  setCookie: function(cname, cvalue) {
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
  setData: function(key, value) {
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
  paramCollection: function() {

    if(location.search == '') {
      return null;
    }

    let params = location.search.substring(1);

    params = params.split('&')
    let objParam = {};

    params.forEach(function(e,i,arr) {
      let param = e.split('=');
      objParam[param[0]] = param[1];
    });

    return objParam;
  },
  headerPosition: function() {
    let header = document.querySelector('.request-information-page header');
    if (header) {
      window.addEventListener('resize', function() {
        this.setTimeout(function(){
          let height = header.clientHeight;
          let top = header.clientTop;
          document.querySelector('main.request-information-page').style.paddingTop = (height + top) + 'px';
        }, 500);
      });
      window.dispatchEvent(new Event('resize'));
    }
  }
}

document.addEventListener('DOMContentLoaded', function() {
  let forms = document.querySelectorAll('.request-information-full-wrapper .webform-submission-lead-flow-system-form');

  forms.forEach(function(e, i, arr) {
    e.addEventListener('submit', function(){
      let btn = e.querySelector('input[type="submit"]');
      btn && btn.setAttribute('disabled', 'disabled');
    });
    //Uniquify labels across the forms.
    var inputs = e.querySelectorAll('input, select');

    if (inputs) {
      inputs.forEach(function(input, index) {
        let container = input.closest('.js-form-item');
        if (container) {
          let label =  container.querySelector('label');
          if (label) {
            let id = input.getAttribute('id');
            if (id) {
              input.setAttribute('id', id + '-' + i.toString());
              label.setAttribute('for', id + '-' + i.toString());
            }
          }
        }
      })
    }

    //Hook up the forms.
    let form = Object.assign({}, leadFullForm);
    form.init(e);
  });
});
