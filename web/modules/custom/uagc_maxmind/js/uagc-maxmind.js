(function (drupalSettings) {
  'use strict';
  drupalSettings.uagc_maxmind = {
    set_client_info_by_ip: false
  };
  var setState = function(state) {
    if (!state) {
      return;
    }
    var select = document.querySelectorAll('.webform-submission-form select[name="state"], .stickyrfi-mobile__state');
    select.forEach(function(el) {
      el.value = state;
      if (el.classList.contains('stickyrfi-mobile__state')) {
        return;
      }
      el.dispatchEvent(new Event('change'));
    });
  }

  var setGlobalMaxmind = function(state) {
    window.uagc_maxmind = {
      setStateByIP: function(force) {
        if(!drupalSettings.uagc_maxmind.set_client_info_by_ip && !force) {
          return;
        }
        setState(state);
      }
    };
  }

  var setClientInfoByIP = function setClientInfoByIP() {
    let state = sessionStorage.getItem("uagc-maxmind-state");
    let lastDate = sessionStorage.getItem("uagc-maxmind-state-timestamp");
    let forceUpdate = false;
    if ((new Date()).getTime() - (new Date(lastDate)).getTime() > 3*60*60*1000) {
      forceUpdate = true;
    }
    if (!forceUpdate && state && state != '') {
      setGlobalMaxmind(state);
      document.querySelector('body').setAttribute('data-state', json.state);
      document.dispatchEvent(new Event('stateready'));
      return;
    }
    if (!forceUpdate && (!state || state === '')) {
      // Not able to get State. Wait session end.
      return;
    }
    sessionStorage.setItem("uagc-maxmind-state-timestamp", new Date());
    fetch('/api/uagc-maxmind').then(function(data){
      return data.json();
    }).then(function(json){
      if (json.state) {
        sessionStorage.setItem("uagc-maxmind-state", json.state);
        setGlobalMaxmind(json.state);
        document.querySelector('body').setAttribute('data-state', json.state);
        document.dispatchEvent(new Event('stateready'));
      }
      else {
        sessionStorage.setItem("uagc-maxmind-state", '');
      }
    });
  }
  window.addEventListener('DOMContentLoaded', function() {
    setClientInfoByIP();
  });
  document.addEventListener('stateready', function() {
    window.uagc_maxmind.setStateByIP();
  });
})(drupalSettings);

