(function ($, Drupal) {
  'use strict';

  let getCookie = function (cname) {
    var name = cname + "=";
    var decodedCookie = decodeURIComponent(document.cookie);
    var ca = decodedCookie.split(';');
    for (var i = 0; i < ca.length; i++) {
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

  let setCookie = function (cname, cvalue) {
    document.cookie = cname + "=" + cvalue + ";path=/";
  };

  let getData = function (key) {
    var cookieData = getCookie("uagc_modal");

    if (cookieData) {
      cookieData = JSON.parse(decodeURIComponent(cookieData));
      return cookieData[key];
    }

    return null;
  };

  let setData = function (key, value) {
    var cookieData = getCookie("uagc_modal");
    if (cookieData) {
      cookieData = JSON.parse(decodeURIComponent(cookieData));
    } else {
      cookieData = new Object();
    }

    cookieData[key] = value;
    cookieData = encodeURIComponent(JSON.stringify(cookieData));
    setCookie("uagc_modal", cookieData);
  };

  let setGA = function () {
    if (window.dataLayer) {
      window.dataLayer.push({
        'event': 'lightbox submit'
      });
    }
  };

  let openModal = function (bypassCookie = false) {
    var onRFIPage = (window.location.pathname.includes("request-information") ? true : false);

    if (window.uagc_hide_modal && window.uagc_hide_modal == true && bypassCookie == false) {
      return;
    }

    if (document.querySelector('.modalrfi') && !onRFIPage) {
      document.querySelector('.modalrfi').style.display = 'block';
      document.querySelector("body").classList.add("modal-open");
    }
  };

  let closeModal = function () {
    if (document.querySelector(".modalrfi")) {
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

  let hasClosed = function () {
    return getData("modalClosed");
  };

  let initModalCookies = function () {
    // creates the modal cookie only if it needs to
    if (!getCookie("uagc_modal") || !getData("visitCnt")) {
      setData("visitCnt", 0);
      setData("modalClosed", false);
    }
  };

  let increaseVisitCnt = function () {
    setData("visitCnt", (getData("visitCnt") + 1));
  };

  let checkVisitCnt = function () {
    var visitCntThreshold = drupalSettings.uagc_module.modal_rfi.visit_cnt_threshold;
    var enabledForDesk = drupalSettings.uagc_module.modal_rfi.enable_for_desk;
    var enabledForMob = drupalSettings.uagc_module.modal_rfi.enable_for_mob;

    if (getData("visitCnt") >= visitCntThreshold && !hasClosed()) {
      if (
        window.innerWidth < 1024 && enabledForMob ||
        window.innerWidth >= 1024 && enabledForDesk
      ) {
        // openModal();
      }
    }
  };

  let checkPageTime = function (event, startTime, currentTime) {
    var pageTimeThreshold = 78000;

    if (currentTime - startTime >= pageTimeThreshold && !hasClosed()) {
      openModal();
    }
  };

  let exitIntent = function () {
    if (!hasClosed()) {
      openModal();
    }
  };
  ////////////////
  const config = {
    steps: [
      { title: "Request Received", description: "Verifying submission details" },
      { title: "Processing Data", description: "Analyzing your information" },
      { title: "Finalizing", description: "Finalizing your request..." }
    ],
    stepDuration: 0, // will be calculated below
    redirectUrl: "/request-information/thank-you",
    showProgressText: true
  };
  
  let currentStepIndex = 0;
  let progressInterval;
  
  // Set total duration based on browser
  let totalDuration = 3000;
  config.stepDuration = totalDuration / config.steps.length;
  
  let hideContent = function () {
    document.querySelectorAll('body div').forEach(div => div.style.display = 'none');
    document.querySelectorAll('body section').forEach(section => section.style.display = 'none');
    document.body.classList.remove('modal-open');
  };
  
  let showLoader = function (callback) {
    var fullhtml = `<!-- <!DOCTYPE html>
                    <html lang="en">
                    <head>
                        <meta charset="UTF-8">    
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>Processing Your Request | UAGC</title> -->
                        <style>
                            :root {
                                --primary: #0c234b;
                                --secondary: #ef9600;
                                --accent: #ef9600;
                                --text: #f8f9fa;
                                --error: #ab0520;
                            }

                            body {
                                min-height: 100vh;
                                margin: 0;
                                background: linear-gradient(135deg, var(--primary), #1e3a8a);
                                font-family: 'Fira Sans', sans-serif;
                                color: var(--text);
                                padding: 1rem;
                            }

                            .processing-container {
                                width: 100%;
                                max-width: 600px;
                                padding: 2rem;
                                background: rgba(255, 255, 255, 0.04);
                                border-radius: 16px;
                                border: 1px solid rgba(255, 255, 255, 0.1);
                                box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
                            }

                            @supports (backdrop-filter: blur(12px)) {
                                .processing-container {
                                    backdrop-filter: blur(12px);
                                    background: rgba(255, 255, 255, 0.08);
                                }
                            }

                            .logo img {
                                width: min(100%, 240px);
                                margin: 0 auto 2rem;
                                display: block;
                                animation: logoBounce 2s infinite;
                            }

                            @keyframes logoBounce {
                                0%, 100% { transform: translateY(0); }
                                50% { transform: translateY(-8px); }
                            }

                            .progress-bar {
                                height: 10px;
                                background: rgba(255, 255, 255, 0.1);
                                border-radius: 3px;
                                margin: 2rem 0;
                                overflow: hidden;
                            }

                            .progress-fill {
                                width: 0%;
                                height: 100%;
                                background: linear-gradient(90deg, var(--secondary), var(--accent));
                                transition: width 0.4s ease;
                                position: relative;
                                will-change: width;
                            }

                            .progress-fill::after {
                                content: '';
                                position: absolute;
                                top: 0;
                                left: -100%;
                                width: 100%;
                                height: 100%;
                                background: linear-gradient(90deg,
                                    transparent,
                                    rgba(255, 255, 255, 0.2),
                                    transparent);
                                animation: progressShine 2s infinite;
                            }

                            @keyframes progressShine {
                                100% { left: 100%; }
                            }

                            .progress-meta {
                                display: flex;
                                justify-content: space-between;
                                margin: 1rem 0;
                                font-size: 0.9rem;
                                color: rgba(255, 255, 255, 0.8);
                            }

                            .step-container {
                                background: rgba(255, 255, 255, 0.05);
                                border-radius: 12px;
                                padding: 1.5rem;
                                margin-top: 2rem;
                                min-height: 120px;
                                position: relative;
                            }

                            .processing-step {
                                display: flex;
                                align-items: center;
                                gap: 1.5rem;
                                padding: 1rem;
                                opacity: 0;
                                position: absolute;
                                width: calc(100% - 3rem);
                                transition: opacity 0.5s ease;
                                will-change: transform, opacity;
                            }

                            .processing-step.active {
                                opacity: 1;
                                position: relative;
                            }

                            .step-icon {
                                width: 40px;
                                height: 40px;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                position: relative;
                                flex-shrink: 0;
                            }

                            .loading-circle {
                                width: 24px;
                                height: 24px;
                                border: 3px solid rgba(255, 255, 255, 0.2);
                                border-top-color: var(--accent);
                                border-radius: 50%;
                                animation: spin 1s linear infinite;
                            }

                            .checkmark {
                                display: none;
                                width: 24px;
                                height: 24px;
                            }

                            .completed .loading-circle {
                                display: none;
                            }

                            .completed .checkmark {
                                display: block;
                                animation: checkPop 0.4s ease;
                            }

                            .step-content {
                                flex-grow: 1;
                            }

                            .step-content h2 {
                                margin: 0 0 0.25rem 0;
                                font-size: 1.7rem;
                            }

                            .step-content p {
                                margin: 0;
                                font-size: 1.1rem;
                                color: #ef9600;
                            }

                            /* Error State */
                            .error-state {
                                display: none;
                                background: rgba(244, 67, 54, 0.1);
                                border: 1px solid var(--error);
                                padding: 1rem;
                                border-radius: 8px;
                                margin-top: 1.5rem;
                                animation: slideIn 0.4s ease-out;
                                text-align: center;
                            }

                            .error-icon {
                                font-size: 2rem;
                                margin-bottom: 1rem;
                            }

                            #retry-btn {
                                background: var(--accent);
                                border: none;
                                padding: 0.5rem 1.5rem;
                                border-radius: 4px;
                                cursor: pointer;
                                margin-top: 1rem;
                                color: var(--primary);
                                font-weight: 600;
                            }

                            @keyframes spin {
                                to { transform: rotate(360deg); }
                            }

                            @keyframes checkPop {
                                0% { transform: scale(0); }
                                90% { transform: scale(1.1); }
                                100% { transform: scale(1); }
                            }

                            @keyframes slideIn {
                                from { transform: translateY(20px); opacity: 0; }
                                to { transform: translateY(0); opacity: 1; }
                            }

                            /* 
                              -- Responsive Adjustments for Smaller Screens --
                              Only changing font sizes & container widths in media queries.
                            */
                            @media (max-width: 768px) {
                                .processing-container {
                                    max-width: 90%;
                                }
                                .progress-meta {
                                    font-size: 0.85rem;
                                }
                                /* Slightly reduce step-content headlines at tablet size */
                                .step-content h2 {
                                    font-size: 1.6rem;
                                }
                                .step-content p {
                                    font-size: 1.05rem;
                                }
                            }

                            @media (max-width: 600px) {
                                /* More reduction for narrower devices */
                                .step-content h2 {
                                    font-size: 1.5rem;
                                }
                                .step-content p {
                                    font-size: 1rem;
                                }
                            }

                            @media (max-width: 480px) {
                                .processing-container {
                                    padding: 1rem;
                                }
                                .step-icon {
                                    width: 32px;
                                    height: 32px;
                                }
                                /* Even smaller headings on very small screens */
                                .step-content h2 {
                                    font-size: 1.1rem;
                                }
                                .step-content p {
                                    font-size: 0.7rem;
                                }
                                .progress-meta {
                                    flex-direction: column;
                                    gap: 0.5rem;
                                    text-align: center;
                                }
                            }
                        </style>
                    <!-- </head> -->
                    <!-- <body> -->
                        <div class="processing-container">
                            <div class="logo">
                                <img src="data:image/png;base64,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" 
                                    alt="UAGC Logo"
                                    aria-hidden="true">
                            </div>

                            <div class="progress-bar" 
                                role="progressbar" 
                                aria-valuenow="0" 
                                aria-valuemin="0" 
                                aria-valuemax="100">
                                <div class="progress-fill" id="progress-fill"></div>
                            </div>

                            <div class="progress-meta">
                                <span class="percentage" id="percentage">0%</span>
                                <span class="time-remaining" id="time-remaining">Estimated time: 15s</span>
                            </div>

                            <div class="step-container">
                                <div class="processing-step active" 
                                    role="status" 
                                    aria-live="polite"
                                    data-step="1">
                                    <div class="step-icon">
                                        <div class="loading-circle"></div>
                                        <svg class="checkmark" viewBox="0 0 24 24" fill="var(--accent)">
                                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                                        </svg>
                                    </div>
                                    <div class="step-content">
                                        <h2>Request Received</h2>
                                        <p>Verifying submission details</p>
                                    </div>
                                </div>

                                <div class="processing-step" 
                                    role="status" 
                                    aria-live="polite"
                                    data-step="2">
                                    <div class="step-icon">
                                        <div class="loading-circle"></div>
                                        <svg class="checkmark" viewBox="0 0 24 24" fill="var(--accent)">
                                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                                        </svg>
                                    </div>
                                    <div class="step-content">
                                        <h2>Processing Data</h2>
                                        <p>Analyzing your information</p>
                                    </div>
                                </div>

                                <div class="processing-step" 
                                    role="status" 
                                    aria-live="polite"
                                    data-step="3">
                                    <div class="step-icon">
                                        <div class="loading-circle"></div>
                                        <svg class="checkmark" viewBox="0 0 24 24" fill="var(--accent)">
                                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                                        </svg>
                                    </div>
                                    <div class="step-content">
                                        <h2>Finalizing</h2>
                                        <p>Finalizing your request...</p>
                                    </div>
                                </div>
                            </div>

                            <div class="error-state" id="error-state">
                                <div class="error-icon">⚠️</div>
                                <p>Oops! Something went wrong.</p>
                                <button id="retry-btn">Try Again</button>
                            </div>
                        </div>


                    <!-- </body>
                    </html> -->
                    `;
    let loaderContainer = document.createElement("div");
    loaderContainer.classList.add("my-loader-class");
    loaderContainer.innerHTML = fullhtml;
    hideContent();
    document.body.appendChild(loaderContainer);

    initProcessor().then(() => {
      if (typeof callback === "function") callback();
    });
  };
  // let showLoader = function (callback) {
  //   fetch("/themes/uagc/templates/html/progress-bar.html")
  //     .then((response) => response.text())
  //     .then((html) => {
  //       let loaderContainer = document.createElement("div");
  //       loaderContainer.classList.add("my-loader-class");
  //       loaderContainer.innerHTML = html;
  //       hideContent();
  //       document.body.appendChild(loaderContainer);
  
  //       initProcessor().then(() => {
  //         if (typeof callback === "function") callback();
  //       });
  //     })
  //     .catch((error) => console.error("Error loading the loader page:", error));
  // };
  
  let updateProgress = function (percentage) {
    const elements = {
        progressFill: document.getElementById('progress-fill'),
        percentage: document.getElementById('percentage'),
        timeRemaining: document.getElementById('time-remaining'),
        steps: document.querySelectorAll('.processing-step'),
        errorState: document.getElementById('error-state'),
        retryBtn: document.getElementById('retry-btn')
    };
    elements.progressFill.style.width = `${percentage}%`;
    var maxtiming = Math.round(percentage);
      if (maxtiming > 100){
         maxtiming = 100;
      }
    elements.percentage.textContent = `${maxtiming}%`;
    elements.timeRemaining.textContent = `Estimated time: ${Math.ceil((totalDuration - (percentage / 100 * totalDuration)) / 1000)}s`;
  };
  
  let activateNextStep = function () {
    try {
      const steps = document.querySelectorAll('.processing-step');
      steps[currentStepIndex].classList.add('completed');
      currentStepIndex++;
  
      if (currentStepIndex < config.steps.length) {
        steps[currentStepIndex - 1].classList.remove('active');
        steps[currentStepIndex].classList.add('active');
      }
    } catch (error) {
      handleError(error);
    }
  };
  
  let handleError = function (error) {
    document.getElementById('error-state').style.display = 'block';
    clearInterval(progressInterval);
  };
  
  let initProcessor = function () {
    return new Promise((resolve, reject) => {
        try {
            const startTime = Date.now();
            const endTime = startTime + totalDuration;

            progressInterval = setInterval(() => {
                const now = Date.now();
                const elapsed = now - startTime;
                let progress = (elapsed / totalDuration) * 100;

                if (progress >= 100) {
                    progress = 100; // Clamp
                    updateProgress(progress);
                    clearInterval(progressInterval);
                    resolve(); // Done processing
                } else {
                    updateProgress(progress);
                }
            }, 100);

            const stepInterval = setInterval(() => {
                if (currentStepIndex < config.steps.length - 1) {
                    activateNextStep();
                } else {
                    clearInterval(stepInterval);
                }
            }, config.stepDuration);
        } catch (error) {
            handleError(error);
            reject(error);
        }
    });
};



  document.addEventListener('DOMContentLoaded', function () {

    if (document.querySelectorAll('main.js-disable-lightbox-rfi').length === 0 && document.querySelector('.modalrfi')) {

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
      document.querySelector('.modalrfi svg.js-modal-close').addEventListener('click', function () {
        closeModal();
      });


      window.openModal = openModal;

      // on submit, set the GA datalayer
      document.querySelector('.modalrfi input[type="submit"]').addEventListener('click', function (e) {
        e.preventDefault();
        let validateFormSubmit = function () {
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
        if (document.querySelector('.modalrfi form').checkValidity() && validateFormSubmit()) {
          setGA();
          setCookie("storyRFI_name", document.querySelector(".modalrfi [name='firstname']").value);
          let disableBtn = function (form) {
            let btn = form.querySelector('input[type="submit"]');
            btn && btn.setAttribute('disabled', 'disabled');
          }
          showLoader(function () {
            disableBtn(document.querySelector('.modalrfi form'));
            document.querySelector('.modalrfi form').submit();
            setData("modalClosed", true);
          });
          // debugger;
          // disableBtn(document.querySelector('.modalrfi form'));
          // document.querySelector('.modalrfi form').submit();          
        } else {
          document.querySelector('.modalrfi form').reportValidity();
        }
      });
    }
  });

})(jQuery, Drupal);
