/* =========================================================
   Section 5 — Wedding Functions
   Only Haldi Card + Swiper + Event Details + Auto Scroll
   ========================================================= */

(function () {
  var section = document.getElementById("functions");
  var cfg = window.FUNCTIONS_CONFIG;

  if (!section || !cfg) return;

  // ONLY HALDI EVENT
  var events = (cfg.events || []).filter(function (ev) {
    return /halad|haldi|हळद|हळदी/i.test(
      [ev.name, ev.heading, ev.type, ev.title].join(" "),
    );
  });

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function set(sel, v, root) {
    var el = (root || section).querySelector(sel);
    if (el && v != null) el.textContent = v;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  set('[data-fn="eyebrow"]', cfg.eyebrow);
  set('[data-fn="title"]', cfg.title);
  set('[data-fn="subtitle"]', cfg.subtitle);

  /* ---------- Cards ---------- */

  var wrapper = section.querySelector(".swiper-wrapper");
  var dotsBox = section.querySelector('[data-fn="dots"]');
  var prevBtn = section.querySelector('[data-fn="prev"]');
  var nextBtn = section.querySelector('[data-fn="next"]');

  var cards = [];
  var dots = [];

  if (!wrapper || !dotsBox || !prevBtn || !nextBtn) return;

  // Remove old cards and dots
  wrapper.innerHTML = "";
  dotsBox.innerHTML = "";

  events.forEach(function (ev, i) {
    var slide = el("div", "swiper-slide");

    var btn = el("button", "fn-card");
    btn.type = "button";
    btn.setAttribute("aria-label", "View " + ev.name + " details");

    var mount = el("span", "fn-card__mount");
    var photo = el("span", "fn-card__photo");

    photo.style.display = "block";

    var img = new Image();
    img.alt = ev.imageAlt || ev.name;
    img.draggable = false;
    img.decoding = "async";
    img.loading = "eager";

    img.addEventListener("error", function () {
      photo.classList.add("is-empty");
    });

    img.src = ev.image;
    photo.appendChild(img);

    var info = el("span", "fn-card__info");

    info.appendChild(el("span", "fn-card__ititle", ev.heading || ev.name));

    info.appendChild(el("span", "fn-card__irule"));

    var grid = el("span", "fn-card__igrid");

    [
      // ["Date", ev.date, ""],
      ["Time", ev.time, ""],
      // ["Venue", ev.venueName, "is-wide"],
      // ["Address", ev.venueAddress, "is-wide"],
    ].forEach(function (r) {
      var row = el("span", "fn-card__irow " + r[2]);

      row.appendChild(el("span", "fn-card__ilabel", r[0]));
      row.appendChild(el("span", "fn-card__ival", r[1]));

      grid.appendChild(row);
    });

    info.appendChild(grid);
    photo.appendChild(info);

    mount.appendChild(photo);
    btn.appendChild(mount);

    btn.appendChild(el("span", "fn-card__name", ev.name));

    btn.appendChild(el("span", "fn-card__hint", "Tap to enlarge"));

    btn.addEventListener("click", function () {
      openDetail(i, btn);
    });

    slide.appendChild(btn);
    wrapper.appendChild(slide);

    cards.push(btn);

    var d = el("button", "fn__dot");
    d.type = "button";
    d.setAttribute("aria-label", "Show " + ev.name);

    d.addEventListener("click", function () {
      if (swiper) swiper.slideTo(i);
    });

    dotsBox.appendChild(d);
    dots.push(d);
  });

  /* ---------- Swiper ---------- */

  var swiper = null;

  function syncUi() {
    var a = swiper ? swiper.activeIndex : 0;

    dots.forEach(function (d, i) {
      d.classList.toggle("is-on", i === a);
    });

    prevBtn.disabled = a <= 0;
    nextBtn.disabled = a >= events.length - 1;
  }

  if (window.Swiper && events.length > 0) {
    swiper = new Swiper(section.querySelector(".swiper"), {
      slidesPerView: 1,
      slidesPerGroup: 1,
      centeredSlides: true,
      spaceBetween: 24,
      speed: reduceMotion ? 0 : 650,
      grabCursor: true,
      simulateTouch: true,
      threshold: 6,
      touchAngle: 35,
      touchStartPreventDefault: false,
      touchReleaseOnEdges: true,
      resistanceRatio: 0.3,
      longSwipesRatio: 0.15,
      keyboard: {
        enabled: true,
        onlyInViewport: true,
      },
      a11y: {
        enabled: true,
      },
      breakpoints: {
        600: {
          slidesPerView: 1.7,
          spaceBetween: 28,
        },
        960: {
          slidesPerView: 3,
          spaceBetween: 32,
        },
      },
    });

    prevBtn.addEventListener("click", function () {
      swiper.slidePrev();
    });

    nextBtn.addEventListener("click", function () {
      swiper.slideNext();
    });

    swiper.on("slideChange", syncUi);

    section.classList.add("has-swiper");
  } else {
    prevBtn.hidden = true;
    nextBtn.hidden = true;

    wrapper.style.cssText =
      "display:flex;gap:24px;overflow-x:auto;padding:0 8px";

    wrapper.querySelectorAll(".swiper-slide").forEach(function (s) {
      s.style.flex = "0 0 min(72vw,300px)";
    });
  }

  syncUi();

  /* ---------- Event Details View ---------- */

  var overlay = el("div", "fn-detail");

  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "fn-detail-title");

  overlay.innerHTML =
    '<div class="fn-detail__panel">' +
    '<div class="fn-detail__photo"><img alt="" decoding="async"></div>' +
    '<button class="fn-detail__close" type="button" aria-label="Close details"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button>' +
    '<div class="fn-detail__card">' +
    '<h3 class="fn-detail__title" id="fn-detail-title"></h3>' +
    '<hr class="fn-detail__rule">' +
    '<dl class="fn-detail__list">' +
    '<div class="fn-detail__row"><dt>Date</dt><dd data-d="date"></dd></div>' +
    '<div class="fn-detail__row"><dt>Time</dt><dd data-d="time"></dd></div>' +
    '<div class="fn-detail__row"><dt>Venue</dt><dd data-d="venue"></dd></div>' +
    '<div class="fn-detail__row"><dt>Address</dt><dd data-d="address"></dd></div>' +
    "</dl>" +
    '<p class="fn-detail__desc" data-d="desc"></p>' +
    '<button class="fn-detail__back" type="button">Back</button>' +
    "</div>" +
    "</div>";

  document.body.appendChild(overlay);

  var dImg = overlay.querySelector(".fn-detail__photo img");
  var dPhoto = overlay.querySelector(".fn-detail__photo");
  var closeBtn = overlay.querySelector(".fn-detail__close");
  var backBtn = overlay.querySelector(".fn-detail__back");

  var opener = null;
  var isOpen = false;
  var savedY = 0;
  var root = document.documentElement;

  function fill(ev) {
    dPhoto.classList.remove("is-empty");

    dImg.onerror = function () {
      dImg.style.visibility = "hidden";
    };

    dImg.style.visibility = "visible";
    dImg.alt = ev.imageAlt || ev.name;
    dImg.src = ev.image;

    overlay.querySelector("#fn-detail-title").textContent =
      ev.heading || ev.name;

    set('[data-d="date"]', ev.date, overlay);
    set('[data-d="time"]', ev.time, overlay);
    set('[data-d="venue"]', ev.venueName, overlay);
    set('[data-d="address"]', ev.venueAddress, overlay);
    set('[data-d="desc"]', ev.description || "", overlay);
  }

  function openDetail(i, from) {
    fill(events[i]);

    opener = from;
    isOpen = true;

    savedY = window.pageYOffset || root.scrollTop || 0;

    document.body.style.top = -savedY + "px";
    document.body.classList.add("fn-lock");

    overlay.classList.add("is-open");

    setTimeout(
      function () {
        closeBtn.focus({ preventScroll: true });
      },
      reduceMotion ? 0 : 80,
    );
  }

  function closeDetail() {
    if (!isOpen) return;

    isOpen = false;

    overlay.classList.remove("is-open");
    document.body.classList.remove("fn-lock");
    document.body.style.top = "";

    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";

    var y = savedY;

    function restore() {
      if (Math.abs((window.pageYOffset || 0) - y) > 1) {
        window.scrollTo(0, y);
      }
    }

    window.scrollTo(0, y);

    requestAnimationFrame(function () {
      restore();

      requestAnimationFrame(function () {
        restore();
        root.style.scrollBehavior = prev;
      });
    });

    setTimeout(restore, 250);

    if (opener) {
      try {
        opener.focus({ preventScroll: true });
      } catch (e) {}
    }
  }

  closeBtn.addEventListener("click", closeDetail);
  backBtn.addEventListener("click", closeDetail);

  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeDetail();
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen) return;

    if (e.key === "Escape") {
      closeDetail();
      return;
    }

    if (e.key === "Tab") {
      var f = [closeBtn, backBtn];
      var first = f[0];
      var last = f[1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Scroll Reveal + Auto Scroll to Venue ---------- */

  var functionScrollTimer = null;
  var movedToVenue = false;

  if (!("IntersectionObserver" in window)) {
    section.classList.add("is-in", "is-active");
  } else {
    new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            section.classList.add("is-in", "is-active");

            if (!functionScrollTimer && !movedToVenue) {
              functionScrollTimer = setTimeout(function () {
                if (isOpen || movedToVenue) return;

                var venue = document.getElementById("venue");
                if (!venue) return;

                movedToVenue = true;

                window.scrollTo({
                  top: venue.getBoundingClientRect().top + window.pageYOffset,
                  behavior: reduceMotion ? "auto" : "smooth",
                });
              }, 8000);
            }
          } else {
            section.classList.remove("is-active");
          }
        });
      },
      { threshold: 0.1 },
    ).observe(section);
  }
  
})();
