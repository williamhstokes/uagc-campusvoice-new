const twoStepForm = {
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
  init: function (form) {
    this.form = form;
    this.allInputs = form.querySelectorAll('input, select');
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

    if (this.form.querySelector('.webform-submission-request-information-internationa-form'))  {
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
      this.degree ? this.degree.closest('.js-form-item') : null,
      this.contactContainer,
      this.tcpaContainer,
      this.internationalTranscripts,
      this.militaryRadiosContainer
    ];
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
    if (this.form.closest('.blog-sidebar-form') || this.form.closest('.show-all-inputs'))  {
      this.addAlwaysDisplay();
    }
    else {
      this.handleFormDisplayOnTablet();

      this.addEventListeners(window, 'resize', () => {
        window.requestAnimationFrame(this.handleFormDisplayOnTablet.bind(this))
      });
    }
    this.handleStateChange();
  },
  removeAlwaysDisplay: function() {
    var inputs = this.form.querySelectorAll('select[name="state"], select[name="clientdegreeid"], select[name="college_of_interest"], input[name="firstname"], input[name="lastname"],  input[name="phone1"], input[name="emailaddress"]');

    inputs.forEach(function (e, i, arr) {
      e.classList.remove('--always-display');
      e.closest('.form-item').classList.remove('--always-display');
    });
  },
  addAlwaysDisplay: function() {
    var inputs = this.form.querySelectorAll('select[name="state"], select[name="clientdegreeid"], select[name="college_of_interest"], input[name="firstname"], input[name="lastname"],  input[name="phone1"], input[name="emailaddress"]');

    inputs.forEach(function (e, i, arr) {
      e.classList.add('--always-display');
      e.closest('.form-item').classList.add('--always-display');
    });
  },
  handleFormDisplayOnTablet: function () {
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
  handleSubmit: function (evt) {
    if (this.militaryRadios) {

      let militaryValue = '';
      let req = false;
      if (this.state.value == 'NC') {
        req = true;
      }
      this.militaryRadios.forEach(function (e, i, arr) {
        if (e.checked == true) {
          militaryValue = e.value;
        }
        if (req) {
          e.setAttribute('required', 'required');
        }
        else {
          e.removeAttribute('required');
        }
      })

      if (this.state.value == 'NC' && militaryValue == '' && !this.form.querySelector(':invalid')) {
        evt.preventDefault();
        return;
      }
    }
  },
  handleNextButton: function (evt) {
    if (this.isInternational === false) {
      if (this.college.value == '' || this.degree.value == '') {
        return;
      }

      if (this.degree.value == this.nursing) {

        let nursingValue = '';

        this.nursingRadios.forEach(function (e, i, arr) {
          if (e.checked == true) {
            nursingValue = e.value;
          }
        })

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

        if (this.state.value == 'NC' && militaryValue == '') {
          return;
        }
      }
    }
    else {
      if (this.country.value == '' || this.timezone.value == '' || this.company.value == '') {
        return;
      }
    }

    evt.stopPropagation();
    evt.preventDefault();

    this.hideElements([this.informationContainer, this.nextButton,this.militaryMessage]);
    this.showElements([this.submitButton, this.disclaimer]);
    this.militaryRadiosContainer.style.display = 'flex';
    this.contactContainer.style.display = '';

    this.tcpaContainer.style.display = 'flex';
    this.internationalTranscripts && (this.internationalTranscripts.style.display = 'flex');
    this.submitButton.setAttribute('disabled', 'disabled');
    this.steps.querySelector('.paid-twostep__status-label').innerHTML = 'Step 2 of 2';
    this.steps.classList.add('--step-2')
    if (this.steps_new) {
      this.steps_new.querySelector('.step-1').classList.remove('active');
      this.steps_new.querySelector('.step-2').classList.add('active');
    }
  },
  handleCollegeChange: function () {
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
  handleStateChange: function () {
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
  handleSelectGrayBackground: function (evt) {
    let select = evt.target;
    if (select.selectedIndex === 0) {
      if (select.classList.contains('--grey-default') === false) {
        select.classList.add('--grey-default');
      }
    }
    else {
      select.classList.remove('--grey-default');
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
      e.style.display = 'block';
    });
  },
  hideStickyForm: function () {
    this.form.closest('.paid-twostep').classList.add('visually-hidden');
  },
  showStickyForm: function () {
    this.form.closest('.paid-twostep').classList.remove('visually-hidden');
  },
  setProperStickyHeaderState: function (formSelector) {
    let isDesk =  window.innerWidth > 1024;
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

      var isAboveForm = (e.getBoundingClientRect().top - window.innerHeight) > 0;
      var isBelowForm = (e.getBoundingClientRect().top + e.offsetHeight + window.scrollY) < window.scrollY;

      if (window.scrollY === 0) {
        hideForm = false;
        return;
      }

      if (!isAboveForm && !isBelowForm) {
        hideForm = true;
        return;
      }
      else {
        hideForm = false;
      }
    });

    return hideForm;
  },
  handleShowHideSticky: function() {
    let formSelectors = [
      '.form-onestep', //hiding the sticky rfi from appearing for certain
                       // screen sizes until after the mid page rfi
      '.form-one-step-module.--init-as-two-step',
      '.blog-sidebar-form',
      '.section--advisor-form',
      '.webform-submission-zes-drupal-rfi-form',
      '.form-twostep:not(.form-twostep-mobile)',
      '.paid-twostep:not(.form-twostep-mobile, .sidebar-form)',
      '.--request-information-inline:not(.hidden)',
    ];
    this.formOnPageSelectors = [];
    let numberOfSelectors = formSelectors.length;

    for (let i = 0; i < numberOfSelectors; i++) {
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

    window.addEventListener('scroll', () => {
      window.requestAnimationFrame(() => {
        let hideIt = false;

        for (var i = 0; i < this.formOnPageSelectors.length; i++) {
          hideIt = this.setProperStickyHeaderState(this.formOnPageSelectors[i]);
          if (hideIt === true) {
            break;
          }
        }

        if (window.scrollY === 0) {
          hideIt = false;
        }

        if (hideIt === true) {
          this.hideStickyForm();
        }
        else {
          this.showStickyForm();
        }

      });
    });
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

    if (returnCheck == true) {
      this.submitButton.setAttribute('disabled', 'disabled');
      return;
    }

    this.submitButton.removeAttribute('disabled');
  },
  handleShowHide: function() {
    const formContainer = this.form.closest('.paid-twostep');
    let link = formContainer.querySelector('.paid-twostep__header a');
    link && link.addEventListener('click', ()=>{
      event.preventDefault();
      if (formContainer.classList.contains('form-open')) {
        formContainer.classList.remove('form-open');
        formContainer.classList.add('form-close');
      }
      else {
        formContainer.classList.add('form-open');
        formContainer.classList.remove('form-close');
      }
    });
  },
  handleSticky: function () {
    // test if we are in the right column, if so we want to simulate sticky
    // positioning
    const sideBarContainer = this.form.closest('.columns__right');
    if (sideBarContainer) {
      const formContainer = this.form.closest('.paid-twostep');
      const topHeaderElement = document.querySelector('.site-header');


      window.addEventListener('scroll', () => {
        window.requestAnimationFrame(() => {
          let {
            top: sideBarContainerTop,
            bottom: sideBarContainerBottom,
            width: sideBarContainerWidth
          } = sideBarContainer.getBoundingClientRect();

          let isDesk =  window.innerWidth > 1024;
          const adminToolbar = document.querySelector('.toolbar-fixed') ? parseInt(document.querySelector('.toolbar-fixed').style.paddingTop) : 0;
          const headerHeight = Math.max(topHeaderElement.clientHeight, 112);
          const formContainerHeight = formContainer.clientHeight;
          const sideBarDistanceFromBottom = sideBarContainerBottom - formContainerHeight - headerHeight;
          const sideBarContainerTopOffset = headerHeight + adminToolbar + 50;//409 + headerHeight;//sideBarContainerTop - headerHeight;

          // The sideBarContainerWidth can change based on breakpoint
          if (!isDesk) {
            formContainer.style.position = 'relative';
            formContainer.style.marginTop = null;
            formContainer.style.paddingTop = '16px';
            formContainer.style.top = 'unset';
            this.isSticky = false;
            formContainer.style.maxHeight = null;
            formContainer.style.overflow = null;
            formContainer.style.paddingTop = null;
            formContainer.style.width = null;
            return;
          }
          formContainer.style.width = `${sideBarContainerWidth}px`;
          if (!this.isSticky && window.scrollY > sideBarContainerTopOffset && sideBarDistanceFromBottom > 0) {
            formContainer.style.position = 'fixed';
            formContainer.style.paddingTop = '16px';
            formContainer.style.top = `${headerHeight + adminToolbar}px`;
            formContainer.style.marginTop = 0;
            formContainer.style.bottom = 'unset';
            formContainer.style.maxHeight = 'calc(100vh - 112px)';
            formContainer.style.overflow = 'auto'
            formContainer.style.paddingTop = null;
            this.isSticky = true;
          }
          else if (this.isSticky) {
            if (window.scrollY <= sideBarContainerTopOffset) {
              formContainer.style.position = 'relative';
              formContainer.style.marginTop = null;
              formContainer.style.paddingTop = '16px';
              formContainer.style.top = 'unset';
              this.isSticky = false;
              formContainer.style.maxHeight = null;
              formContainer.style.overflow = null;
              formContainer.style.paddingTop = null;
            }
            else if (sideBarDistanceFromBottom <= 0) {
              formContainer.style.position = 'absolute';
              formContainer.style.paddingTop = '16px';
              formContainer.style.top = 'unset';
              formContainer.style.bottom = '0';
              this.isSticky = false;
              formContainer.style.paddingTop = null;
            }
          }
        }, true);
      });

      const resizeObserver = new ResizeObserver(entries => {
        if (entries.length > 0) { // if resize occured
          let {width: sideBarContainerWidth} = sideBarContainer.getBoundingClientRect()
          formContainer.style.width = `${sideBarContainerWidth}px`;
        }
      });

      resizeObserver.observe(sideBarContainer);
    }
  }
}

document.addEventListener('DOMContentLoaded', function () {
  let forms = document.querySelectorAll('.two-step-webform:not(.two-step-sticky-rfi), .section--featured-space-basic-form.two-step-webform');

  forms.forEach(function (e, i, arr) {
    let twoStep = Object.assign({}, twoStepForm);
    twoStep.init(e);
  });
});
