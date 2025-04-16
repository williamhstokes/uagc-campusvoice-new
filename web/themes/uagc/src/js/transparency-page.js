(function ($, Drupal, drupalSettings) {
    'use strict';

    document.addEventListener("DOMContentLoaded", function () {
         

        // Start processing

        const forms = document.querySelectorAll(".webform-submission-add-form"); // Replace with your form ID
        //webform-submission-lead-flow-system-node-14996-add-form--4
        forms.forEach((form) => {
            const submitButton = form.querySelector('input[type="submit"]');

            submitButton.addEventListener("click", function (event) {
                
                event.preventDefault(); // Prevent immediate form submission
                showLoader();
                setTimeout(() => {
                    form.submit();
                }, 1000); // Adjust delay if needed   
            });
        });

        function showLoader() {
            
            fetch("/themes/uagc/templates/html/progress-bar.html") // Ensure this file is accessible via your Drupal theme/module
                .then((response) => response.text())
                .then((html) => {
                    let loaderContainer = document.createElement("div");
                    loaderContainer.classList.add("my-loader-class");
            loaderContainer.innerHTML = html;

            // Append to the body or a specific container
            document.body.innerHTML = ""; // Clear existing content
            document.body.appendChild(loaderContainer);

            // Wait for DOM update before accessing elements
            setTimeout(initProcessor, 100);
                })
                .catch((error) => console.error("Error loading the loader page:", error));
        }
        const config = {
            steps: [
                { title: "Request Received", description: "Verifying submission details" },
                { title: "Processing Data", description: "Analyzing your information" },
                { title: "Finalizing", description: "Finalizing your request..." }
            ],
            stepDuration: 4000,
            redirectUrl: "/request-information/thank-you",
            showProgressText: true
        };

        

        let currentStepIndex = 0;
        let totalDuration = config.stepDuration * config.steps.length;
        let progressInterval;

        function updateProgress(percentage) {
            let elements = {
                progressFill: document.getElementById('progress-fill'),
                percentage: document.getElementById('percentage'),
                timeRemaining: document.getElementById('time-remaining'),
                steps: document.querySelectorAll('.processing-step'),
                errorState: document.getElementById('error-state'),
                retryBtn: document.getElementById('retry-btn')
            };
            elements.progressFill.style.width = `${percentage}%`;
            elements.percentage.textContent = `${Math.round(percentage)}%`;
            elements.timeRemaining.textContent = `Estimated time: ${Math.ceil((totalDuration - (percentage/100 * totalDuration))/1000)}s`;
        }

        function activateNextStep() {
            try {
                let elements = {
                    progressFill: document.getElementById('progress-fill'),
                    percentage: document.getElementById('percentage'),
                    timeRemaining: document.getElementById('time-remaining'),
                    steps: document.querySelectorAll('.processing-step'),
                    errorState: document.getElementById('error-state'),
                    retryBtn: document.getElementById('retry-btn')
                };
                elements.steps[currentStepIndex].classList.add('completed');
                currentStepIndex++;
                
                if(currentStepIndex < config.steps.length) {
                    elements.steps[currentStepIndex - 1].classList.remove('active');
                    elements.steps[currentStepIndex].classList.add('active');
                }
            } catch (error) {
                handleError(error);
            }
        }

        function handleError(error) {
            elements.errorState.style.display = 'block';
            clearInterval(progressInterval);
        }

        function initProcessor() {
            try {
                let progress = 0;
                const increment = 100 / (totalDuration / 100);
                
                progressInterval = setInterval(() => {
                    progress += increment;
                    updateProgress(progress);
                    
                    if(progress >= 100) {
                        clearInterval(progressInterval);
                        setTimeout(() => {
                            // window.location.href = config.redirectUrl;
                        }, 1000);
                    }
                }, 100);

                const stepInterval = setInterval(() => {
                    if(currentStepIndex < config.steps.length - 1) {
                        activateNextStep();
                    } else {
                        clearInterval(stepInterval);
                    }
                }, config.stepDuration);
            } catch (error) {
                handleError(error);
            }
        }

        // Event Listeners
        elements.retryBtn.addEventListener('click', () => {
            location.reload();
        });

        // Start processing
        initProcessor();
    });


})(jQuery, Drupal, drupalSettings);
