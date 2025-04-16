document.addEventListener("DOMContentLoaded", function () {
  var targetNode = document.querySelector("form.grid-filter");

  var featuredCategoryWrapper = document.querySelector(
    ".--category-filter-applied"
  );

  if (
    featuredCategoryWrapper !== null &&
    featuredCategoryWrapper !== "undefined"
  ) {
    var selectCategoryOnLoad = true;
  } else {
    var selectCategoryOnLoad = false;
  }

  function setSelectedCategory() {
    if (selectCategoryOnLoad) {
      var categoryToSelect = document.querySelector(
        ".featured-articles__heading"
      ).innerText;
      document
        .querySelectorAll(
          ".blog-listing__details-wrapper .js-form-type-checkbox label.option"
        )
        .forEach(function (label) {
          if (label.innerText === categoryToSelect) {
            label.click();
            selectCategoryOnLoad = false;
          }
        });
    }
  }
  setSelectedCategory();


  function setDropdownState() {
    // set the collapsible section to closed on page load
    if (window.innerWidth < 1024) {
      var dropdownWrapper = document.querySelector(
        ".grid-filter__dropdown-wrapper"
      );
      dropdownWrapper.removeAttribute("open");
    }
  }
  setDropdownState(); // only run once on page load


});

if (Drupal.AjaxCommands) {
  Drupal.AjaxCommands.prototype.viewsScrollTop = function() {
    let blogContainer = document.querySelector('.blog-listing__main-wrapper');

    var top = 0;
    if (blogContainer) {
      top = window.pageYOffset + blogContainer.getBoundingClientRect().top - 55;
    }

    window.scrollTo( {
      top: top,
      left: 0,
      behavior: 'smooth'
    });
  };
}
