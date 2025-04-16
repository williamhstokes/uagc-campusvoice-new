// try to move form before visual header if exist.
(function moveFullFormBeforeFooter() {
    var visual_footer = document.querySelector('.site-footer__container');
    var full_form_rfi = document.querySelector('.--request-information-inline');
    if (visual_footer && full_form_rfi) {
        var parent_footer_node = visual_footer.parentNode;
        parent_footer_node.insertBefore(full_form_rfi, visual_footer);
    }
})();