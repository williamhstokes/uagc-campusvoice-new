(function ($, Drupal, once) {
  'use strict';

  Drupal.behaviors.articleCategoriesFilter = {
    attach: function (context, settings) {
      $(once('articleCategoriesFilter', '.grid-filter__fieldset', context)).each(function(){

        let $blog_view = $(this).closest('.blog-listing');
        $blog_view.find('.pager a').each(function() {
          $(this).on('click', function() {
            let url = new URL(location.href);
            let page_url = new URL(location.protocol + '//' + location.hostname + '/' + $(this).attr('href'));
            let page = +page_url.searchParams.get('page');
            url.searchParams.set('page', page);
            history.replaceState({}, "", url.href);
          });
        });
        if (this.closest('.exposed-filters')) {
          return;
        }
        let $filters = $(this).closest('.views-exposed-form');
        var updateSearchHistory = function(param, val) {
          let url = new URL(location.href);
          url.searchParams.set(param, val);
          history.replaceState({}, "", url.href);
        }
        var updateHistory = function(term_obj) {
          let url = location.pathname.match(/^(.*category\/)/);
          let no_category = true;
          if (url && url[1]) {
            url = url[1];
          }
          else {
            url = location.pathname;
            no_category = false;
          }
          if (!term_obj) {
            history.replaceState({}, "", url.replace('/category', ''));
            return;
          }
          let $btn = $filters.find('[type="submit"]');
          let ajax = Drupal.ajax.instances.filter((el)=>{return el && el.element && $btn[0] == el.element});
          if (ajax && ajax[0]) {
            ajax[0].url = '/views/ajax'; //force page = 0;
            ajax[0].options.url = ajax[0].options.url.replace(/page=\d+/, '');
          }
          history.replaceState({}, "", url.replace(/\/$/, '') + (no_category ? '/' : '/category/') + term_obj.alias);
        }
        var getAndSetCheckedCheckboxes = function getAndSetCheckedCheckboxes() {
          var activeCategories = 0;
          // count the number of active categories
          this
            .querySelectorAll(".js-form-type-checkbox input.form-checkbox")
            .forEach(function (checkbox) {
              // set the checked state on
              if (checkbox.checked) {
                var checkedLabel = checkbox.nextElementSibling;
                // also handles applying the class to make selected categories blue
                checkedLabel.classList.add("--js-checkbox-checked");
                activeCategories++;
              }
            });

          return activeCategories;
        }.bind(this);
        // the sort by button is separate from the exposed filters in drupal
        // so this function moves the sort by dropdown above the category filters
        var moveSortByDropdown = function moveSortByDropdown() {
          if (Object.keys(drupalSettings.article_categories).length == 0) {
            return;
          }
          var sortByDropdown = this.closest('form').querySelector(
            ".js-form-item-sort-bef-combine"
          );

          var detailContent = this.closest('.details-content-wrapper');
          detailContent.prepend(sortByDropdown);

        }.bind(this);
        // handles properly setting the state of the category links
        var setUpCategoryButtons = function setUpCategoryButtons() {
          //generate markup for the
          var allNewsDiv = document.createElement("div");
          allNewsDiv.classList.add("grid-filter__all-news", "js-form-type-checkbox");

          var allNewsLabel = document.createElement("label");
          allNewsLabel.classList.add("option", "grid-filter__all-news-label");
          allNewsLabel.innerText = "All News";
          allNewsDiv.appendChild(allNewsLabel);
          // set all news button to blue if there are no categories selected
          if (getAndSetCheckedCheckboxes() === 0) {
            allNewsLabel.classList.add("--js-checkbox-checked");
          }

          allNewsLabel.addEventListener("click", function (event) {
            allNewsLabel.classList.add("--js-checkbox-checked");
            this
              .querySelectorAll("input.form-checkbox")
              .forEach(function (checkbox) {
                if (getAndSetCheckedCheckboxes() > 1) {
                  event.preventDefault();
                  checkbox.checked = false;
                } else if (getAndSetCheckedCheckboxes() === 1) {
                  if (checkbox.checked) {
                    checkbox.click();
                  }
                }
              });
            this
              .querySelectorAll(".bef-checkboxes label.option")
              .forEach(function (label) {
                if (label.classList.contains("--js-checkbox-checked")) {
                  label.classList.remove("--js-checkbox-checked");
                }
              });
          });

          var checkboxWrapper = document.querySelector("div.bef-checkboxes");

          checkboxWrapper.insertAdjacentElement("afterbegin", allNewsDiv);

          var categoriesLabel = document.createElement("label");

          categoriesLabel.innerHTML = "Categories";
          categoriesLabel.classList.add("--js-categories-label");
          var checkboxBox = document.querySelector(".grid-filter .form-checkboxes");
          checkboxBox.parentNode.insertBefore(categoriesLabel, checkboxBox);
        }.bind(this);

        // this runs every time something changes with the filter
        function updateFilters() {
          moveSortByDropdown();
          setUpCategoryButtons();
        }
        updateFilters();
        // debugger
        $(this).hide();
        var $details = $(this).closest('details');
        var $applyBtn = $('<button class="button js-form-submit form-submit apply-btn">Apply Filters</button>');
        var $form = $details.closest('form');
        $applyBtn.on('click', function(event){
          event.preventDefault();
          let title = $form.find('[name="title"]').val();
          let sort = $form.find('[name="sort_bef_combine"]').val();
          updateSearchHistory('title', title);
          updateSearchHistory('sort_bef_combine', sort);
          $form.find('[type="submit"]').trigger('click');
        });
        var applyFilter = function() {
          if ($(window).width() > 1024) {
            $applyBtn.trigger('click');
          }
        }
        $form.find('[name="sort_bef_combine"]').on('change', function(){
          applyFilter();
        });
        var timeout;
        $form.find('[name="title"]').on('keyup', function(e){
          if (timeout) {
            clearTimeout(timeout);
          }
          if (e.key === 'Enter' || e.keyCode === 13) {
            $applyBtn.trigger('click');
            return;
          }
          var ignoredKeyCodes = [
            16, // Shift.
            17, // Ctrl.
            18, // Alt.
            20, // Caps lock.
            33, // Page up.
            34, // Page down.
            35, // End.
            36, // Home.
            37, // Left arrow.
            38, // Up arrow.
            39, // Right arrow.
            40, // Down arrow.
            9, // Tab.
            13, // Enter.
            27  // Esc.
          ];
          if ($.inArray(e.keyCode, ignoredKeyCodes) !== -1) {
            return;
          }
          timeout = setTimeout(function(){
            $applyBtn.trigger('click');
          }, 1000);
        });

        $details.append($applyBtn);
        $(window).trigger('resize');
        var article_category;
        if (Object.keys(drupalSettings.article_categories).length > 0) {
          article_category = '<div class="article-category grid-filter__fieldset">' +
            '<div class="fieldset-wrapper"><label class="--js-categories-label">Categories</label></div>';
          if (!$('body').hasClass('path-taxonomy')) {
            article_category += '<div class="grid-filter__all-news js-form-type-checkbox" bis_skin_checked="1"><label class="option grid-filter__all-news-label --js-checkbox-checked">All News</label></div>';
          }
          article_category += '</div>';
        }

        var $article_category = $(article_category);
        var $allNewsLabel = $article_category.find('.grid-filter__all-news-label');
        $allNewsLabel.on('click', function (event) {
          updateHistory();
          $(this).addClass("--js-checkbox-checked");
          $article_category.find("input.form-checkbox")
          .each(function () {
            this.checked = false;
            $(this).next().removeClass("--js-checkbox-checked");
            // If mobile trigger change;
            if ($(window).width() < 1024) {
              $(this).trigger('change');
            }
          });
          $article_category.prev().find("input.form-checkbox")
            .each(function () {
              event.preventDefault();
              this.checked = false;
            });
          $article_category.prev().find("input.form-checkbox").first().trigger('change');
          applyFilter();
        });
        $(this).after($article_category);

        Object.keys(drupalSettings.article_categories).forEach(function(term){
          var term_obj = drupalSettings.article_categories[term];
          var $term = $('<div class="form-item"><input data-term-id="' + term_obj.id + '" id="edit-field-article-category-target-id-ext-' + term_obj.id + '" name="field_article_category_target_id_ext[' + term_obj.id + ']" type="checkbox" class="form-checkbox" /><label for="edit-field-article-category-target-id-ext-' + term_obj.id + '" class="option">' + term_obj.label + '</label><div class="children hidden"></div></div>');
          var checked = document.querySelector('[name="field_article_category_target_id[' + term_obj.id + ']"]').checked;
          $term.find(' > input').on('change', function(){

            let checked = this.checked;
            $article_category.find("input.form-checkbox")
              .each(function () {
                this.checked = false;
                let term_id = $(this).data('term-id');
                if (term_id) {
                  document.querySelector('[name="field_article_category_target_id[' + term_id + ']"]').checked = false;
                }
                $(this).removeAttr('checked');
                $(this).next().removeClass("--js-checkbox-checked");
                $(this).closest('.form-item').find('.children').addClass('hidden');
              });
            document.querySelector('[name="field_article_category_target_id[' + term_obj.id + ']"]').checked = checked;
            if (checked) {
              updateHistory(term_obj);
              $allNewsLabel.removeClass('--js-checkbox-checked');
              $(this).next().addClass('--js-checkbox-checked');
              $(this).closest('.form-item').addClass('checked');
              $(this).closest('.form-item').find('.children').each(function(){
                if ($(this).children().length) {
                  $(this).removeClass('hidden');
                }
              });
            }
            else {
              $(this).closest('.form-item').removeClass('checked');
              $(this).next().removeClass('--js-checkbox-checked');
              // Uncheck childrens.
              Object.keys(term_obj.children).forEach(function(ch) {
                var ch_obj = term_obj.children[ch];
                document.querySelector('[name="field_article_category_target_id_ext[' + ch_obj.id + ']"]').checked = false;
                document.querySelector('[name="field_article_category_target_id[' + ch_obj.id + ']"]').checked = false;
              });

              $(this).closest('.form-item').find('.children').addClass('hidden');
              $(this).closest('.form-item').find('.children input').each(function(){
                this.checked = false;
                // If mobile trigger change;
                if ($(window).width() < 1024) {
                  $(this).trigger('change');
                }
              });
            }
            applyFilter();
            // document.querySelector('[name="field_article_category_target_id[' + term_obj.id + ']"]').trigger('change');
          });
          if (checked) {
            $term.find('.children').removeClass('hidden');
            $term.find(' > input')[0].checked = true;
            $term.find(' > input').attr('checked', 'checked');
            $term.addClass('checked');
            $term.find(' > label').addClass('--js-checkbox-checked');
            $article_category.find('.grid-filter__all-news-label').removeClass('--js-checkbox-checked');
          }
          Object.keys(term_obj.children).forEach(function(ch){
            if (!Object.keys(term_obj.children).length) {
              return;
            }
            var ch_obj = term_obj.children[ch];
            var checked = document.querySelector('[name="field_article_category_target_id[' + ch_obj.id + ']"]').checked;
            $term.find('.children').append('<div class="form-item"><input data-term-id="' + ch_obj.id + '" id="edit-field-article-category-target-id-ext-' + ch_obj.id + '" name="field_article_category_target_id_ext[' + ch_obj.id + ']" type="checkbox" class="form-checkbox" /><label for="edit-field-article-category-target-id-ext-' + ch_obj.id + '" class="option">' + ch_obj.label + '</label></div>');
            $term.find('input[name="field_article_category_target_id_ext[' + ch_obj.id + ']"]').on('change', function(){
              let termObj = document.querySelector('[name="field_article_category_target_id[' + term_obj.id + ']"]');
              if (termObj.checked) {
                termObj.checked = false;
              }
              let checked = this.checked;
              $article_category.find("input.form-checkbox")
              .each(function () {
                this.checked = false;
                let term_id = $(this).data('term-id');
                if (term_id) {
                  document.querySelector('[name="field_article_category_target_id[' + term_id + ']"]').checked = false;
                }
                $(this).removeAttr('checked');
                $(this).next().removeClass("--js-checkbox-checked");
                // // If mobile trigger change;
                // if ($(window).width() < 1024) {
                //   $(this).trigger('change');
                // }
              });
              document.querySelector('[name="field_article_category_target_id[' + ch_obj.id + ']"]').checked = checked;
              if (checked) {
                $allNewsLabel.removeClass('--js-checkbox-checked');
                $(this).next().addClass('--js-checkbox-checked');
                $term.find('input[name="field_article_category_target_id_ext[' + ch_obj.id + ']"]')[0].checked = true;
                $term.find('input[name="field_article_category_target_id_ext[' + ch_obj.id + ']"]').attr('checked', 'checked');
              }
              else {
                $(this).next().removeClass('--js-checkbox-checked');
              }
              applyFilter();
              // document.querySelector('[name="field_article_category_target_id[' + term_obj.id + ']"]').trigger('change');
            });
            if (checked) {
              updateHistory(ch_obj);
              $term.find('input[name="field_article_category_target_id_ext[' + ch_obj.id + ']"]').closest('.children').removeClass('hidden');
              $term.find('input[name="field_article_category_target_id_ext[' + ch_obj.id + ']"]')[0].checked = true;
              $term.find('input[name="field_article_category_target_id_ext[' + ch_obj.id + ']"]').attr('checked', 'checked');
              $term.find('input[name="field_article_category_target_id_ext[' + ch_obj.id + ']"] + label').addClass('--js-checkbox-checked');
              $article_category.find('.grid-filter__all-news-label').removeClass('--js-checkbox-checked');
            }
          });
          $article_category.append($term);
        });
        if (Object.keys(drupalSettings.article_categories).length == 0) {
          // Hide filter as there no data.
          $details.hide();
        }
        var form = this.closest('form');
        var wrapper = this.closest('.blog-listing-wrapper');
        if ($(wrapper).find('.exposed-filters form').length) {
          $(wrapper).find('.exposed-filters form').replaceWith(form);
        }
        else {
          $(wrapper).find('.exposed-filters').append(form);
        }
      });
    }
  }
})(jQuery, Drupal, once);


