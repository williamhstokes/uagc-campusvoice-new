if (!handlePaidTwoStepMove) {

    //This gets called in node--paid-redesign-page.html.twig
    //It makes it instantaneous.
    function handlePaidTwoStepMove() {
        var columns = document.querySelector('.columns');
        //Not on a column page, leave it alone.

        if (columns) {

            //Grab the first form.
            var form = document.querySelector('.columns__left .paid-twostep');

            //If no form in the column, leave it alone.
            if (form) {

                //If we're on desktop, move it to the right column.
                if (window.innerWidth > 1024) {
                    var colRight = document.querySelector('.columns__right');
                    colRight.appendChild(form);
                }
            }
        }
    };
}
