(function ($, Drupal, drupalSettings) {
    'use strict';
  
    var button = document.querySelector('.uagc-chat-button');
    if (button) {
        button.style.display = 'block';
    }
  
    var chatCallbackCounter = 0;
    var chatCallback = function () {
        var container = document.querySelector('.embeddedServiceSidebar');
        if (container) {
            var button = document.querySelector('.uagc-chat-button');
            if (button) {
                button.style.display = 'none';
            }
        } else {
            chatCallbackCounter++;
            if (chatCallbackCounter < 300) {
                setTimeout(chatCallback, 200);
            }
        }
    };
    setTimeout(chatCallback, 100);
  
    var initESW = function (gslbBaseURL) {
        embedded_svc.settings.displayHelpButton = false;
        embedded_svc.settings.language = '';
        embedded_svc.settings.enabledFeatures = ['LiveAgent'];
        embedded_svc.settings.entryFeature = 'LiveAgent';
        
        embedded_svc.settings.chatbotAvatarImgURL = drupalSettings.uagc_module.settings.chatbotAvatarImgURL || 'https://zovio--c.vf.force.com/resource/1630021009000/Avatarwebchat';
        embedded_svc.settings.smallCompanyLogoImgURL = drupalSettings.uagc_module.settings.smallCompanyLogoImgURL || 'https://zovio--c.vf.force.com/resource/1630021009000/Avatarwebchat';
  
        embedded_svc.settings.extraPrechatInfo = [{
            "entityFieldMaps": [{
                "doCreate": false,
                "doFind": true,
                "fieldName": "LastName",
                "isExactMatch": true,
                "label": "Last Name"
            }, {
                "doCreate": false,
                "doFind": true,
                "fieldName": "FirstName",
                "isExactMatch": true,
                "label": "First Name"
            }, {
                "doCreate": false,
                "doFind": true,
                "fieldName": "Email",
                "isExactMatch": true,
                "label": "Email"
            }],
            "entityName": "Contact"
        }];
  
        embedded_svc.init(
            drupalSettings.uagc_module.settings.initParam0 || 'https://zovio.my.salesforce.com',
            drupalSettings.uagc_module.settings.initParam1 || 'https://zovio.force.com/faculty',
            gslbBaseURL,
            drupalSettings.uagc_module.settings.initParam3 || '00D1U000000r1Nf',
            drupalSettings.uagc_module.settings.initParam4 || 'skillBasedChats',
            {
                baseLiveAgentContentURL: drupalSettings.uagc_module.settings.baseLiveAgentContentURL || 'https://c.la3-c1-ia4.salesforceliveagent.com/content',
                deploymentId: drupalSettings.uagc_module.settings.deploymentId || '5724y000000XZBj',
                buttonId: drupalSettings.uagc_module.settings.buttonId || '5734y000000XZCY',
                baseLiveAgentURL: drupalSettings.uagc_module.settings.baseLiveAgentURL || 'https://d.la3-c1-ia4.salesforceliveagent.com/chat',
                eswLiveAgentDevName: drupalSettings.uagc_module.settings.eswLiveAgentDevName || 'EmbeddedServiceLiveAgent_Parent04I4y000000TN2rEAG_17b85028180',
                isOfflineSupportEnabled: false
            }
        );
  
        var urlSearchParams = new URLSearchParams(window.location.search);
        var myParam = urlSearchParams.get('chat');
        if (myParam === 'default') {
            embedded_svc.addEventHandler("onSettingsCallCompleted", function (data) {
                embedded_svc.bootstrapEmbeddedService();
            });
        }
  
        $("[data-live-chat]").click(function (){
          event.preventDefault();
          embedded_svc.bootstrapEmbeddedService();
        });
  
        embedded_svc.addEventHandler("afterDestroy", function (data) {
            var button = document.querySelector('.uagc-chat-button');
            if (button) {
                button.style.display = 'block';
            }
        });
    };
  
    if (!window.embedded_svc) {
        var s = document.createElement('script');
        s.setAttribute('src', 'https://zovio.my.salesforce.com/embeddedservice/5.0/esw.min.js');
        s.onload = function () {
            initESW(null);
        };
        document.body.appendChild(s);
    } else {
        initESW('https://service.force.com');
    }
  
    Drupal.behaviors.initSalesforceChat = {
        attach: function (context, settings) {
            initESW('https://service.force.com');
        }
    };
  
  })(jQuery, Drupal, drupalSettings);
  