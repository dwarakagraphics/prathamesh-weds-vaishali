(function () {
  var doc = document.documentElement;
  doc.classList.add("js");

  var section = document.getElementById("couple");
  if (!section) return;

  /* ---- Petals: positions come from the reference illustration (736 × 1308) ---- */
  // x, y, w, h = place in the reference art; ax, ay = place in the petals.webp sheet
  var REF = { w: 736, h: 1308 },
    SHEET = { w: 252, h: 108 };
  var PETALS = [
    [391, 26, 35, 29, 0, 0],
    [486, 209, 37, 31, 42, 0],
    [347, 320, 40, 31, 84, 0],
    [433, 376, 38, 31, 126, 0],
    [20, 403, 38, 30, 168, 0],
    [294, 423, 39, 35, 210, 0],
    [399, 445, 27, 21, 0, 36],
    [229, 473, 37, 28, 42, 36],
    [0, 477, 35, 32, 84, 36],
    [368, 477, 37, 30, 126, 36],
    [60, 508, 42, 30, 168, 36],
    [612, 509, 41, 33, 210, 36],
    [679, 532, 33, 28, 0, 72],
    [660, 888, 36, 32, 42, 72],
    [90, 932, 41, 36, 84, 72],
    [610, 989, 38, 33, 126, 72],
    [69, 1022, 41, 35, 168, 72],
    [111, 1212, 41, 34, 210, 72],
  ];

  // small deterministic variation so each petal drifts differently
  function rnd(i, s) {
    var x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  var hosts = {
    top: section.querySelector('[data-petals="top"]'),
    left: section.querySelector('[data-petals="left"]'),
    right: section.querySelector('[data-petals="right"]'),
  };

  PETALS.forEach(function (p, i) {
    var x = p[0],
      y = p[1],
      w = p[2],
      h = p[3],
      ax = p[4],
      ay = p[5];
    var el = document.createElement("span");
    el.className = "petal";
    var s = el.style;
    s.width = "calc(var(--u) * " + w + ")";
    s.height = "calc(var(--u) * " + h + ")";
    s.backgroundSize =
      "calc(var(--u) * " + SHEET.w + ") calc(var(--u) * " + SHEET.h + ")";
    s.backgroundPosition =
      "calc(var(--u) * " + -ax + ") calc(var(--u) * " + -ay + ")";

    var host;
    if (y < 700) {
      // around the feet
      host = hosts.top;
      s.left = "calc(var(--u) * " + x + ")";
      s.top = "calc(var(--u) * (" + y + " - var(--crop)))";
    } else if (x < REF.w / 2) {
      // bottom-left corner
      host = hosts.left;
      s.left = "calc(var(--lu) * " + x + ")";
      s.bottom = "calc(var(--lu) * " + (REF.h - y - h) + ")";
      s.width = "calc(var(--lu) * " + w + ")";
      s.height = "calc(var(--lu) * " + h + ")";
      s.backgroundSize =
        "calc(var(--lu) * " + SHEET.w + ") calc(var(--lu) * " + SHEET.h + ")";
      s.backgroundPosition =
        "calc(var(--lu) * " + -ax + ") calc(var(--lu) * " + -ay + ")";
    } else {
      // bottom-right corner
      host = hosts.right;
      s.right = "calc(var(--lu) * " + (REF.w - x - w) + ")";
      s.bottom = "calc(var(--lu) * " + (REF.h - y - h) + ")";
      s.width = "calc(var(--lu) * " + w + ")";
      s.height = "calc(var(--lu) * " + h + ")";
      s.backgroundSize =
        "calc(var(--lu) * " + SHEET.w + ") calc(var(--lu) * " + SHEET.h + ")";
      s.backgroundPosition =
        "calc(var(--lu) * " + -ax + ") calc(var(--lu) * " + -ay + ")";
    }
    s.setProperty("--dx", (rnd(i, 1) * 18 - 9).toFixed(1) + "px");
    s.setProperty("--dy", (6 + rnd(i, 2) * 12).toFixed(1) + "px");
    s.setProperty("--rot", (rnd(i, 3) * 40 - 20).toFixed(1) + "deg");
    s.setProperty("--dur", (8 + rnd(i, 4) * 6).toFixed(1) + "s");
    s.setProperty("--delay", (-rnd(i, 5) * 8).toFixed(1) + "s");
    host.appendChild(el);
  });

  /* ---- Portraits: show the empty frame only until each photo file is added ---- */
  section.querySelectorAll(".couple__photo").forEach(function (box) {
    var im = box.querySelector("img");
    function markEmpty() {
      box.classList.add("is-empty");
    }
    im.addEventListener("error", markEmpty);
    if (im.complete && im.naturalWidth === 0) markEmpty();
  });

  /* ---- Scroll-triggered reveals (plain vertical scrolling, nothing hijacked) ---- */
  if (!("IntersectionObserver" in window)) {
    section.classList.add("is-active");
    section.querySelectorAll("[data-reveal]").forEach(function (el) {
      el.classList.add("is-in");
    });
    return;
  }

  // play the ambient motion only while the section is on screen
  new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        section.classList.toggle("is-active", e.isIntersecting);
      });
    },
    { threshold: 0 },
  ).observe(section);

  // one-time reveals
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
  );
  section.querySelectorAll("[data-reveal]").forEach(function (el) {
    io.observe(el);
  });

  const music = document.getElementById("weddingMusic");
  const musicBtn = document.getElementById("musicBtn");

  let isPlaying = false;

  function toggleMusic() {
    if (isPlaying) {
      music.pause();
      musicBtn.innerHTML = "🎵 Music On";
      isPlaying = false;
    } else {
      music
        .play()
        .then(() => {
          musicBtn.innerHTML = "🔇 Music Off";
          isPlaying = true;
        })
        .catch(() => {
          alert("Please try again to play music.");
        });
    }
  }
})();
