document.querySelectorAll('.--js-partner-display-no-results').forEach(function (noResultElement) {
    let inputElement = noResultElement.closest('.partner-display').querySelector('input.form-text[name="title"]');
    document.querySelector('.partner-display__no-results-query').innerText = inputElement.value;

});