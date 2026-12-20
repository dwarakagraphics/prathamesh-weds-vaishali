/* Section 3 — Save the Date: Countdown + Scroll Reveal */

(function () {
  var section = document.getElementById("save-the-date");

  if (!section) return;

  /* ---------- Wedding Configuration ---------- */

  var cfg = window.WEDDING_CONFIG || {};

  cfg.date = "2026-12-27";
  cfg.time = "00:45";
  cfg.utcOffset = "+05:30";
  cfg.timeZone = "Asia/Kolkata";
  cfg.timeZoneLabel = "IST";
  cfg.time = "12:45";

  /* ---------- Target Date ---------- */

  var target = new Date(cfg.date + "T" + cfg.time + ":00" + cfg.utcOffset);

  if (isNaN(target.getTime())) {
    console.error("Invalid Wedding Date");
    return;
  }

  /* ---------- Date and Time Display ---------- */

  function text(selector, value) {
    var el = section.querySelector(selector);

    if (el) {
      el.textContent = value;
    }
  }

  var dateText = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: cfg.timeZone,
  }).format(target);

  var timeText = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: cfg.timeZone,
  }).format(target);

  text('[data-save="date"]', dateText);
  text('[data-save="time"]', timeText + " IST");

  /* ---------- Countdown Elements ---------- */

  var nodes = {
    days: section.querySelector('[data-unit="days"]'),
    hours: section.querySelector('[data-unit="hours"]'),
    minutes: section.querySelector('[data-unit="minutes"]'),
    seconds: section.querySelector('[data-unit="seconds"]'),
  };

  var message = section.querySelector('[data-save="message"]');

  var timer = null;

  /* ---------- Number Format ---------- */

  function pad(number) {
    return number < 10 ? "0" + number : String(number);
  }

  /* ---------- Wedding Complete ---------- */

  function finish() {
    section.classList.add("is-done");

    if (message) {
      message.hidden = false;
    }
  }

  /* ---------- Countdown Function ---------- */

  function tick() {
    var now = Date.now();

    var difference = target.getTime() - now;

    if (difference <= 0) {
      ["days", "hours", "minutes", "seconds"].forEach(function (key) {
        if (nodes[key]) {
          nodes[key].textContent = "00";
        }
      });

      finish();

      return;
    }

    var totalSeconds = Math.floor(difference / 1000);

    var days = Math.floor(totalSeconds / 86400);

    var hours = Math.floor((totalSeconds % 86400) / 3600);

    var minutes = Math.floor((totalSeconds % 3600) / 60);

    var seconds = totalSeconds % 60;

    if (nodes.days) {
      nodes.days.textContent = pad(days);
    }

    if (nodes.hours) {
      nodes.hours.textContent = pad(hours);
    }

    if (nodes.minutes) {
      nodes.minutes.textContent = pad(minutes);
    }

    if (nodes.seconds) {
      nodes.seconds.textContent = pad(seconds);
    }

    timer = setTimeout(tick, 1000 - (now % 1000) + 5);
  }

  /* ---------- Restart Countdown ---------- */

  function restart() {
    clearTimeout(timer);

    tick();
  }

  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      restart();
    }
  });

  restart();

  /* ---------- Scroll Reveal ---------- */

  if (!("IntersectionObserver" in window)) {
    section.classList.add("is-in", "is-active");

    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          section.classList.add("is-in");
        }

        section.classList.toggle("is-active", entry.isIntersecting);
      });
    },

    {
      threshold: 0.12,
    },
  );

  observer.observe(section);
})();
