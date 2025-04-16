const stickyformDesktop = {
  stickyForm: null,
  formOnPageSelectors: null,
  showInstantly: false,
  hideStickyForm: function () {
    this.stickyForm.classList.remove('visible');
  },
  showStickyForm: function () {
    this.stickyForm.classList.add('visible');
  },
  init: function () {
    if (window.location.pathname.indexOf('/request-information') === 0 || window.location.pathname.indexOf('/do-not-sell') === 0) {
      return;
    }

    if (window.location.pathname.indexOf('/online-degrees/comparison') === 0) {
      this.showInstantly = true;
    }

    this.stickyForm = document.querySelector('.header-sticky-rfi-forms');
    this.stickyForm.stickyFormSetPosition = function(position) {
      if (window.innerWidth < 1023) {
        return;
      }
      if (position == 'top') {
        document.querySelector('header').append(this.stickyForm);
        this.stickyForm.classList.remove('--position-bottom');
      }
      else {
        document.querySelector('body').append(this.stickyForm);
        this.stickyForm.classList.add('--position-bottom');
      }
    }.bind(this);
    if (window.innerWidth > 1023) { // don't fire on mobile, only on desktop
      let formSelectors = [
        '.form-onestep', //hiding the sticky rfi from appearing for certain
                         // screen sizes until after the mid page rfi
        '.form-one-step-module.--init-as-two-step',
        '.blog-sidebar-form',
        '.section--advisor-form',
        '.webform-submission-zes-drupal-rfi-form',
        '.form-twostep:not(.form-twostep-mobile)',
        '.paid-twostep:not(.form-twostep-mobile)',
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

          if (window.pageYOffset === 0) {
            hideIt = true;
          }

          if (hideIt === true) {
            this.hideStickyForm();
          }
          else {
            this.showStickyForm();
          }

        });
      });
    }
    document.dispatchEvent(new Event('sticky-form-inited'));
  },
  // this will hide the sticky rfi if any of the elements in formSelector are
  // visible on page. if this isn't working with one of the RFI forms, just add
  //  a selector for the forms wrapper to the formSelectors array above this
  // will return true if it hid a form, which means all other checking must
  // stop
  setProperStickyHeaderState: function (formSelector) {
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

      // Don't show form if we're at the top of the page
      if (window.scrollY === 0) {
        hideForm = true;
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
  }
};

document.addEventListener('DOMContentLoaded', function () {
  let form = document.querySelector('.header-sticky-rfi-forms');
  if (form) {
    stickyformDesktop.init();
  }
});
