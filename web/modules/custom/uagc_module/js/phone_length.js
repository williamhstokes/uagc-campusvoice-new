

(function (drupalSettings) {
  'use strict';

  var setPhoneLengthByCountry = function setPhoneLengthByCountry() {
    let phoneLength = sessionStorage.getItem("uagc-module-phone-length");
    let lastDate = sessionStorage.getItem("uagc-module-phone-length-timestamp");
    let forceUpdate = false;
    if ((new Date()).getTime() - (new Date(lastDate)).getTime() > 3 * 60 * 60 * 1000) {
      forceUpdate = true;
    }
    if (!forceUpdate && phoneLength && phoneLength != '') {
      drupalSettings.uagc_module_phone_length = phoneLength;
      document.dispatchEvent(new Event('phone-lenght-ready'));
      return;
    }
    if (!forceUpdate && (!phoneLength || phoneLength === '')) {
      // Not able to get phone length. Just set it to 10.
      drupalSettings.uagc_module_phone_length = 10;
      return;
    }
    sessionStorage.setItem("uagc-module-phone-length-timestamp", new Date());
    fetch('/api/phone-length').then(function (data) {
      return data.json();
    }).then(function (json) {
      if (json.phone_number_length) {
        sessionStorage.setItem("uagc-module-phone-length", json.phone_number_length);
        drupalSettings.uagc_module_phone_length = json.phone_number_length;
        document.dispatchEvent(new Event('phone-lenght-ready'));
      }
      else {
        sessionStorage.setItem("uagc-module-phone-length", '');
        drupalSettings.uagc_module_phone_length = 10;
      }
    });
  }

  setPhoneLengthByCountry();
})(drupalSettings);

