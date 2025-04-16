var checkBoxes = document.querySelectorAll('.password__visible-display');
checkBoxes.forEach(function (e, i, arr) {
    e.addEventListener('click', function () {
        var pwdField = e.parentNode.querySelector('input[name="password"]');
        if (pwdField.getAttribute('type') == 'text') {
            pwdField.setAttribute('type', 'password');
        } else {
            pwdField.setAttribute('type', 'text');
        }

    });
});