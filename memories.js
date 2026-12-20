/* Section 4 — Our Memories: Automatic Gallery + Scroll Reveal */

(function () {
  var section = document.getElementById("memories");
  var cfg = window.GALLERY_CONFIG;

  if (!section || !cfg) return;

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Text ---------- */

  [
    ["eyebrow", cfg.eyebrow],
    ["title", cfg.title],
    ["subtitle", cfg.subtitle],
  ].forEach(function (p) {
    var el = section.querySelector('[data-mem="' + p[0] + '"]');

    if (el && p[1]) {
      el.textContent = p[1];
    }
  });

  /* ---------- Gallery ---------- */

  var gal = section.querySelector(".gal");

  if (!gal) return;

  var viewport = gal.querySelector(".gal__viewport");
  var track = gal.querySelector('[data-gal="track"]');
  var dotsBox = gal.querySelector('[data-gal="dots"]');
  var prevBtn = gal.querySelector('[data-gal="prev"]');
  var nextBtn = gal.querySelector('[data-gal="next"]');

  if (!viewport || !track) return;

  var photos = cfg.photos || [];

  var slides = [];
  var dots = [];

  var index = 0;
  var w = 1;

  var last = Math.max(0, photos.length - 1);

  var autoTimer = null;
  var autoStarted = false;
  var photoDelay = 2000;

  var EASE = "transform 0.55s cubic-bezier(0.22, 0.61, 0.36, 1)";

  /* ---------- Disable Manual Controls ---------- */

  if (prevBtn) {
    prevBtn.disabled = true;
    prevBtn.hidden = true;
  }

  if (nextBtn) {
    nextBtn.disabled = true;
    nextBtn.hidden = true;
  }

  if (dotsBox) {
    dotsBox.hidden = true;
  }

  /* ---------- Create Photos ---------- */

  photos.forEach(function (p, i) {
    var li = document.createElement("li");

    li.className = "gal__slide";
    li.setAttribute("role", "group");
    li.setAttribute("aria-roledescription", "slide");
    li.setAttribute("aria-label", i + 1 + " of " + photos.length);

    var frame = document.createElement("div");
    frame.className = "gal__photo";

    var img = new Image();

    img.alt = p.alt || "";
    img.draggable = false;
    img.decoding = "async";

    img.addEventListener("error", function () {
      frame.classList.add("is-empty");
    });

    img.src = p.src;

    frame.appendChild(img);
    li.appendChild(frame);
    track.appendChild(li);

    slides.push(li);

    if (dotsBox) {
      var b = document.createElement("button");

      b.type = "button";
      b.className = "gal__dot";
      b.disabled = true;
      b.setAttribute("aria-label", "Photograph " + (i + 1));

      dotsBox.appendChild(b);
      dots.push(b);
    }
  });

  /* ---------- Gallery Functions ---------- */

  function setX(x, animate) {
    track.style.transition = animate && !reduceMotion ? EASE : "none";

    track.style.transform = "translate3d(" + x + "px,0,0)";
  }

  function measure() {
    w = viewport.clientWidth || 1;
  }

  function render() {
    slides.forEach(function (li, i) {
      li.classList.toggle("is-current", i === index);
    });

    dots.forEach(function (b, i) {
      b.classList.toggle("is-on", i === index);
      b.setAttribute("aria-selected", i === index ? "true" : "false");
    });
  }

  function goTo(i) {
    index = Math.max(0, Math.min(last, i));

    setX(-index * w, true);

    render();
  }

  /* ---------- Automatic Slideshow ---------- */

  function startAutoGallery() {
    if (autoStarted || photos.length === 0) return;

    autoStarted = true;

    // पहिला फोटो 2 सेकंद दाखवून पुढचा फोटो सुरू होईल
    autoTimer = setInterval(function () {
      if (index < last) {
        goTo(index + 1);
      } else {
        // सहावा फोटो पूर्ण 2 सेकंद दाखवल्यानंतर
        clearInterval(autoTimer);

        autoTimer = null;

        setTimeout(function () {
          var sections = Array.from(document.querySelectorAll("section"));

          var currentIndex = sections.indexOf(section);

          var nextSection = sections[currentIndex + 1];

          if (nextSection) {
            window.scrollTo({
              top: nextSection.offsetTop,
              behavior: "smooth",
            });
          }
        }, photoDelay);
      }
    }, photoDelay);
  }

  /* ---------- Resize ---------- */

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () {
      measure();

      setX(-index * w, false);
    });

    ro.observe(viewport);
  } else {
    window.addEventListener("resize", function () {
      measure();

      setX(-index * w, false);
    });
  }

  measure();
  setX(0, false);
  render();

  /* ---------- Start When Memories Appears ---------- */

  if ("IntersectionObserver" in window) {
    var galleryObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            startAutoGallery();

            galleryObserver.disconnect();
          }
        });
      },
      {
        threshold: 0.5,
      },
    );

    galleryObserver.observe(section);
  } else {
    startAutoGallery();
  }

  /* ---------- Scroll Reveal ---------- */

  if (!("IntersectionObserver" in window)) {
    section.classList.add("is-in", "is-active");

    return;
  }

  new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          section.classList.add("is-in");
        }

        section.classList.toggle("is-active", entry.isIntersecting);
      });
    },
    {
      threshold: 0.1,
    },
  ).observe(section);
})();
