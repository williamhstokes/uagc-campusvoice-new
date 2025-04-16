(function ($) {
  const stickyFormMobile = {
    stickyForm: null,
    formOnPageSelectors: null,
    state: null,
    isHidden: function(el) {
      return (el.offsetParent === null);
    },
    hideStickyForm: function () {
      this.stickyForm.style.opacity = '0';
      this.stickyForm.style.visibility = 'hidden';
    },

    showStickyForm: function () {
      this.stickyForm.style.opacity = '1.0';
      this.stickyForm.style.visibility = 'visible';
      this.stickyForm.style.display = 'block';
    },
    handleOriginFormOverlay: function() {
      let stateSelec = this.stickyForm.querySelectorAll(".form-twostep [data-drupal-selector='edit-state']");
      let state2 = this.stickyForm.querySelector('.stickyrfi-mobile__state');
      const event = new MouseEvent('change', {
        view: window,
        bubbles: true,
        cancelable: true
      });
      stateSelec.forEach(function(el) {
        el.value = state2.value;
        el.dispatchEvent(event);
        el.addEventListener('change', function(){
          state2.value = el.value;
        });
      });
      let collapsForm = this.stickyForm.querySelector('.stickyrfi-mobile-wrapper');
      collapsForm.classList.remove('--collapsed');
    },
    handleEduFormChange: function () {
      if (this.stickyForm.classList.contains('--init-paid')) {
        return this.handlePaidFormChange(true);
      }
      return this.handlePaidFormChange(false);
    },
    handlePaidFormChange: function (paid) {
      let url = this.stickyForm.attributes.getNamedItem('data-url') || '/request-information';
      if (this.stickyForm.classList.contains('--init-origin-overlay')) {
        return this.handleOriginFormOverlay();
      }
      if (this.stickyForm.classList.contains('--with-redirect') || paid === false) {
        window.location.href = url + '?state=' + this.state.value;
        return;
      }

      //Get closest form to current position.
      let closest_form = null;
      let min_pos = null;
      this.formOnPageSelectors.forEach(function (e, i, arr) {
        let forms = document.querySelectorAll(e);
        forms.forEach(function(form){
          var rect = form.getBoundingClientRect();
          if (form && !this.isHidden(form) && !form.closest('.stickyrfi-mobile')) {
            let pos = Math.abs(Math.abs(rect.top + document.documentElement.scrollTop) - window.scrollY);
            if (!min_pos || pos < min_pos) {
              closest_form = form;
              min_pos = pos;
            }
          }
        }.bind(this))
      }.bind(this));

      // this.formOnPageSelectors.forEach(function (e, i, arr) {
      //   let forms = document.querySelectorAll(e);
      //   forms.forEach(function(form){
      //     if (form && !this.isHidden(form) && !form.closest('.stickyrfi-mobile')) {
      //       let stickyForm2 = document.querySelector('.stickyrfi-mobile ');
      //       let state2 = stickyForm2.querySelector('select');
      //       const event = new MouseEvent('change', {
      //         view: window,
      //         bubbles: true,
      //         cancelable: true
      //       });
      //       let stateSelec = form.querySelector("[data-drupal-selector='edit-state']");
      //       stateSelec.value = state2.value;
      //       stateSelec.dispatchEvent(event);
      //     }
      //   }.bind(this));
      // }.bind(this));
      if (closest_form) {
        closest_form.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      }
      else {
        let openModal = function(trigger) {
          if ($('.modalrfi').length) {
            $('.modalrfi').show();
            $('body').addClass('modal-open');
            $('.modalrfi').data('trigger', trigger)
          }
        };
        let link = $('<a data-is-modal="1">');
        let self = this;
        link.click(function(e) {
          e.preventDefault();
          var isModal = $(this).data('is-modal');
          if (isModal){
            openModal(this);
            let form = document.querySelector('.modalrfi');
            const event = new MouseEvent('change', {
              view: window,
              bubbles: true,
              cancelable: true
            });
            let state2 = self.stickyForm.querySelector('.stickyrfi-mobile__state');
            let stateSelec = form.querySelector("[data-drupal-selector='edit-state']");
            stateSelec.value = state2.value;
            stateSelec.dispatchEvent(event);
          }
        });
        link.trigger('click');
      }

      return;
    },


    init: function (form) {


      //Desktop, nope.
      // if (window.innerWidth > 1024) {
      //   return;
      // }
      let bodyElement = document.querySelector('body');

      this.stickyForm = document.querySelector('.stickyrfi-mobile ');
      // if (bodyElement.classList.contains('page--node-type-degree') &&  bodyElement.classList.contains('--with-sidebar')) {
      //   this.stickyForm.setAttribute('class', 'stickyrfi-mobile --init-two-step');
      // }
      this.state = this.stickyForm.querySelector('select');
      this.btn = this.stickyForm.querySelector('.stickyrfi-mobile-wrapper-cta button');

      this.collapsBtns = this.stickyForm.querySelectorAll('.collaps-btn');
      let self = this;
      this.collapsBtns.forEach(function(btn){
        btn.addEventListener('click', function() {
          let collapsForm = this.stickyForm.querySelector('.stickyrfi-mobile-wrapper-two-step');
          if (btn.closest('.--init-origin-overlay')){
            collapsForm = this.stickyForm.querySelector('.stickyrfi-mobile-wrapper');
          }
          let collapsed = collapsForm.classList.contains('--collapsed');
          collapsed = !collapsed;
          if (collapsed) {
            collapsForm.classList.add('--collapsed');
            if (btn.closest('.--init-origin-overlay')) {
              let form = this.stickyForm.querySelector('.form-twostep');
              if (form.nonPaidTwoStep) {
                let two_step = form.nonPaidTwoStep;
                two_step.showElements([two_step.informationContainer, two_step.nextButton]);
                two_step.hideElements([two_step.contactContainer, two_step.submitButton, two_step.disclaimer, two_step.tcpaContainer]);
              }
            }
          }
          else {
            collapsForm.classList.remove('--collapsed');
          }
        }.bind(self));
      });
      // if (window.location.pathname.indexOf('/success') !== 0 && window.innerWidth <= 1024) {
      //   this.state.addEventListener('change', this.handleEduFormChange.bind(this));
      //   this.btn.addEventListener('click', this.handleEduFormChange.bind(this));
      // }

      if (window.innerWidth <= 1024) {
        this.state.addEventListener('change', event => {
          this.handlePaidFormChange();
        });
        this.btn.addEventListener('click', event => {
          this.handlePaidFormChange();
        });
      }



      //If no state data, bail instead of showing the form.
      if (this.addStates() == false) {
        return;
      }


      if (true || window.innerWidth < 1025) { // don't fire on desktop, only on mobile
        let formSelectors = [
          '.form-onestep',
          '.form-twostep',
          '.paid-twostep',
          '.rfi-form-new',
          '.rfi-form-search',
          '.blog-sidebar-form',
          '.section--advisor-form',
          '.webform-submission-zes-drupal-rfi-form',
          '.mediumformheader__form',
          '.section--advisor-form-wrapper'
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

        window.addEventListener('scroll', () => {

          window.requestAnimationFrame(() => {
            var hideIt = false;

            for (var i = 0; i < this.formOnPageSelectors.length; i++) {
              hideIt = this.setProperStickyHeaderState(this.formOnPageSelectors[i]);
              // if there's a reason to hide the sticky rfi, no further checking is neccesary
              if (hideIt == true) {
                break;
              }
            }

            if (hideIt === true) {
              this.hideStickyForm();
            } else {
              this.showStickyForm();
            }


          });
        });
      }
    },
    addStates: function () {
      if (drupalSettings.uagc_module && drupalSettings.uagc_module.lead_flow_system && drupalSettings.uagc_module.lead_flow_system.states) {
        drupalSettings.uagc_module.lead_flow_system.states.forEach((e, i, arr) => {
          this.state.add(new Option(e.n, e.a));
        });
      } else {
        return false;
      }

    },



    // this will hide the sticky rfi if any of the elements in formSelector are visible on page.
    // if this isn't working with one of the RFI forms, just add  a selector for the forms wrapper
    // to the formSelectors array above
    // this will return true if it hid a form, which means all other checking must stop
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
        if (e.offsetParent === null || e.closest('.stickyrfi-mobile')) {
          return;
        }
        //We've already detected a form.
        if (hideForm === true) {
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
        } else {
          hideForm = false;
        }
      });

      return hideForm;



    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    let form = document.querySelector('.stickyrfi-mobile');
    if (form) {
      stickyFormMobile.init(form);
    }
  });
})(jQuery);
