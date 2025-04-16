(function ($, Drupal) {
  'use strict';

  let getCookie = function(cname) {
    var name = cname + "=";
    var decodedCookie = decodeURIComponent(document.cookie);
    var ca = decodedCookie.split(';');
    for(var i = 0; i <ca.length; i++) {
      var c = ca[i];
      while (c.charAt(0) == ' ') {
        c = c.substring(1);
      }
      if (c.indexOf(name) == 0) {
        return c.substring(name.length, c.length);
      }
    }
    return "";
  };

  let setCookie = function(cname, cvalue) {
    document.cookie = cname + "=" + cvalue + ";path=/";
  };

  let getData = function(key) {
    var cookieData = getCookie("uagc_modal");

    if(cookieData) {
      cookieData = JSON.parse(decodeURIComponent(cookieData));
      return cookieData[key];
    }

    return null;
  };

  let setData = function(key, value) {
    var cookieData = getCookie("uagc_modal");
    if(cookieData) {
      cookieData = JSON.parse(decodeURIComponent(cookieData));
    } else {
      cookieData = new Object();
    }

    cookieData[key] = value;
    cookieData = encodeURIComponent(JSON.stringify(cookieData));
    setCookie("uagc_modal", cookieData);
  };

  let setGA = function() {
    if(window.dataLayer) {
      window.dataLayer.push({
        'event': 'lightbox submit'
      });
    }
  };

  let openModal = function(bypassCookie = false) {
    var onRFIPage = (window.location.pathname.includes("request-information") ? true : false);

    if(window.uagc_hide_modal && window.uagc_hide_modal == true && bypassCookie == false) {
      return;
    }

    if(document.querySelector('.modalrfi') && !onRFIPage) {
      document.querySelector('.modalrfi').style.display = 'block';
      document.querySelector("body").classList.add("modal-open");
    }
  };

  let closeModal = function() {
    if(document.querySelector(".modalrfi")) {
      document.querySelector(".modalrfi").style.display = 'none';
      document.querySelector("body").classList.remove("modal-open");
      var trigger = $(".modalrfi").data("trigger");
      // skip if modal was forced.
      if (trigger && $(trigger).data("is-modal") == 1) {
        return;
      }
      // update the cookie to show modal was closed
      setData("modalClosed", true);
    }
  };

  let hasClosed = function() {
    return getData("modalClosed");
  };

  let initModalCookies = function() {
    // creates the modal cookie only if it needs to
    if(!getCookie("uagc_modal") || !getData("visitCnt")) {
      setData("visitCnt", 0);
      setData("modalClosed", false);
    }
  };

  let increaseVisitCnt = function() {
    setData("visitCnt", (getData("visitCnt") + 1));
  };

  let checkVisitCnt = function() {
    var visitCntThreshold = drupalSettings.uagc_module.modal_rfi.visit_cnt_threshold;
    var enabledForDesk = drupalSettings.uagc_module.modal_rfi.enable_for_desk;
    var enabledForMob = drupalSettings.uagc_module.modal_rfi.enable_for_mob;

    if (getData("visitCnt") >= visitCntThreshold && !hasClosed()) {
      if (
        window.innerWidth < 1024 && enabledForMob ||
        window.innerWidth >= 1024 && enabledForDesk
      ) {
        openModal();
      }
    }
  };

  let checkPageTime = function(event, startTime, currentTime) {
    var pageTimeThreshold = 78000;

    if(currentTime - startTime >= pageTimeThreshold && !hasClosed()) {
      openModal();
    }
  };

  let exitIntent = function() {
    if(!hasClosed()) {
      openModal();
    }
  };


  document.addEventListener('DOMContentLoaded', function() {

    if(document.querySelectorAll('main.js-disable-lightbox-rfi').length === 0 && document.querySelector('.modalrfi')) {

      //Disable the lightbox rfi for the lightweight testing pages.
      if (window.location.pathname == '/tuition-financial-aid-2' || window.location.pathname == '/online-degrees/business/bachelor-of-arts-operations-management-analysis-2' || window.location.pathname.indexOf('/request-information') === 0) {
        return;
      }

      if (window.uagc_module && window.uagc_module.thankyoupage && window.uagc_module.thankyoupage === true) {
        setData("modalClosed", true);
      }

      // make sure the cookies we need for the modal are created
      initModalCookies();

      // check if user has satisfied modal condition: 3-5 pages loaded
      increaseVisitCnt();
      checkVisitCnt();

      // watch for modal close
      document.querySelector('.modalrfi svg.js-modal-close').addEventListener('click', function() {
        closeModal();
      });


      window.openModal = openModal;

      // on submit, set the GA datalayer
      document.querySelector('.modalrfi input[type="submit"]').addEventListener('click', function(e) {
        e.preventDefault();
        let validateFormSubmit = function() {
          let form = document.querySelector('.modalrfi form');
          this.state = form.querySelector('select[name="state"]');
          this.militaryRadiosContainer = form.querySelector('div[data-drupal-selector="edit-military-validation-message-container"]');
          this.militaryRadios = form.querySelectorAll('input[type="radio"][name="are_you_a_member_of_the_military_"]');
          this.militaryMessage = form.querySelector('[id*="edit-military-validation-message"].js-form-type-processed-text');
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
            });

            if (this.state.value == 'NC' && militaryValue == '' && !form.querySelector(':invalid')) {
              let btn = form.querySelector('input[type="submit"]');
              btn && btn.removeAttribute('disabled');
              return false;
            }
          }
          return true;
        }.bind({});
        if(document.querySelector('.modalrfi form').checkValidity() && validateFormSubmit()) {
          setGA();
          setCookie("storyRFI_name", document.querySelector(".modalrfi [name='firstname']").value);
          let disableBtn = function(form){
            let btn = form.querySelector('input[type="submit"]');
            btn && btn.setAttribute('disabled', 'disabled');
          }
          disableBtn(document.querySelector('.modalrfi form'));
          document.querySelector('.modalrfi form').submit();

          setData("modalClosed", true);
        } else {
          document.querySelector('.modalrfi form').reportValidity();
        }
      });
    }
  });

})(jQuery, Drupal);
