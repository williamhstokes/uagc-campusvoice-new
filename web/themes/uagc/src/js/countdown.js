document.addEventListener("DOMContentLoaded", () => {
  let checkCountdown = function() {
    function dateToText(date) {
      const month = date.getMonth()
      const day = date.getDate();
      const year = date.getFullYear();

      const monthNames = [
        "Jan.", "Feb.", "Mar.", "Apr.", "May", "Jun.",
        "Jul.", "Aug.", "Sep.", "Oct.", "Nov.", "Dec."
      ];

      return monthNames[month] + ' ' + day;
    }
    function formatDate(date) {
      let day = date.getDate();
      let month = date.getMonth() + 1; // Months are zero-indexed
      let year = date.getFullYear();

      // Add leading zeros to day and month if necessary
      day = day < 10 ? '0' + day : day;
      month = month < 10 ? '0' + month : month;

      return month + '/' + day + '/' + year;
    }
    let Countdown = document.querySelectorAll('[date-countdown-item]');
    let show_date = null;
    let show_date_value = null;

    let getShowDate = function getShowDate(offset) {
      Countdown.forEach(function(item) {
        item.style.display = 'none';
        // let tz = item.attributes.getNamedItem('data-tz').value;
        let date = item.attributes.getNamedItem('data-date').value;
        let cur_date = new Date();
        let item_date = new Date(date + '+00:00'); // Make sure we set UTC date
        let item_date_offset = new Date(date + '+00:00'); // Make sure we set UTC date
        // 7 day offset
        item_date_offset.setDate(item_date.getDate() - offset);

        if (!show_date && cur_date < item_date_offset) {
          show_date = item_date;
          show_date_value = date;
          // get total seconds between the times
          let delta = Math.abs(item_date.getTime() - cur_date.getTime()) / 1000;

          // calculate (and subtract) whole days
          let days = Math.floor(delta / 86400);
          delta -= days * 86400;

          // calculate (and subtract) whole hours
          let hours = Math.floor(delta / 3600) % 24;
          delta -= hours * 3600;

          // calculate (and subtract) whole minutes
          let minutes = Math.floor(delta / 60) % 60;
          delta -= minutes * 60;

          item.querySelector('#days').innerHTML = days;
          item.querySelector('#hours').innerHTML = hours;
          item.querySelector('#minutes').innerHTML = minutes;
        }
      });
    }

    getShowDate(7);

    if(!show_date_value) {
      getShowDate(0);
    }

    if (show_date_value) {
      let countdown = document.querySelector('[data-date="' + show_date_value + '"]');
      if (countdown.closest('.countdown-banner').querySelector('.dollar-amount.replace-start-date')) {
        let text = countdown.closest('.countdown-banner').querySelector('.dollar-amount.replace-start-date').innerHTML.replace('Start Date', formatDate(show_date));
        countdown.closest('.countdown-banner').querySelector('.dollar-amount.replace-start-date').innerHTML = text;
      }
      countdown.closest('.countdown-banner-wrapper') && countdown.closest('.countdown-banner-wrapper').classList.remove('no-bg');
      countdown.closest('.banner-right-flex') && countdown.closest('.banner-right-flex').classList.remove('d-none');
      let head = document.querySelector('[data-date="' + show_date_value + '"]').closest('.inner-box').querySelector('.inner-box-t');
      if (head) {
        head.style.borderRadius = '16px 16px 0 0';
      }
      document.querySelector('[data-date="' + show_date_value + '"]').style.display = 'block';
    }
    setTimeout(function(){
      checkCountdown();
    }, 3000);
  }
  checkCountdown();
});
