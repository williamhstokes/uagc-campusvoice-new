let resultsText = document.querySelector('.search-results__form + h2');
let searchTerm = document.querySelector('input.form-search').value;
if (resultsText) {
    resultsText.innerHTML = 'Results for ' + '"' + searchTerm + '"';
}