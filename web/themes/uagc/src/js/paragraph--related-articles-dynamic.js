document.querySelectorAll('.related-articles__card-container .related-articles__category').forEach(function (category) {
    category.addEventListener("click", function (event) {
        window.location = category.getAttribute('data-category-url');
        event.stopPropagation();
        event.preventDefault();
    });
});