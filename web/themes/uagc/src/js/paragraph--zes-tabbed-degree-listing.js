if (window.innerWidth < 870) {
    var container = document.querySelector('.section--tabs.--degree-listing');
    var tabs = container.querySelectorAll('.section__tab-content');
    tabs.forEach(function (e, i) {
        var results = e.querySelector('.view__filters .view__header.view__header--mobile');
        var container = e.querySelector('.view__collapsible-wrapper');
        container.after(results);
    });

    var targetNodes = document.querySelectorAll('.section--tabs.--degree-listing .section__tab-content');
    targetNodes.forEach(function (e, i, arr) {
        var targetNode = e;

        // Options for the observer (which mutations to observe)
        var config = { attributes: true, childList: true, subtree: true };

        var callback = function (mutationsList, observer) {
            for (var mutation of mutationsList) {
                if (mutation.type === 'childList') {
                    var results = mutation.target.querySelector('.view__filters .view__header.view__header--mobile');
                    var container = mutation.target.querySelector('.view__collapsible-wrapper');

                    if (results && container) {
                        container.after(results);
                    }
                }
            }
        };

        // Create an observer instance linked to the callback function
        var observer = new MutationObserver(callback);

        // Start observing the target node for configured mutations
        observer.observe(targetNode, config);
    });
}


var fixDisplayLinksOnTabbedDegrees = function () {
    var links = document.querySelectorAll('.js-degree-listings-displayurl .js-displaypage-url');

    links.forEach(function (e, i, arr) {
        var displayUrl = e.getAttribute('data-displaypageurl');
        if (displayUrl !== '') {
            e.setAttribute('href', displayUrl);
        }
    });
}

fixDisplayLinksOnTabbedDegrees();

var targetNodes = document.querySelectorAll('.section--tabs.--degree-listing .section__tab-content');
targetNodes.forEach(function (e, i, arr) {
    var targetNode = e;

    // Options for the observer (which mutations to observe)
    var config = { attributes: true, childList: true, subtree: true };

    var callback = function (mutationsList, observer) {
        for (var mutation of mutationsList) {
            if (mutation.type === 'childList') {

                fixDisplayLinksOnTabbedDegrees();
            }
        }
    };

    // Create an observer instance linked to the callback function
    var observer = new MutationObserver(callback);

    // Start observing the target node for configured mutations
    observer.observe(targetNode, config);
});