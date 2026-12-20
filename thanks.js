/* Final section — Thank You: fills text from THANKS_CONFIG, adds floating petals, fade-in on scroll */
(function () {
  var section = document.getElementById("thanks");
  var cfg = window.THANKS_CONFIG;
  if (!section || !cfg) return;

  function set(key, v) {
    var n = section.querySelector('[data-ty="' + key + '"]');
    if (n && v != null) n.textContent = v;
  }
  set("heading", cfg.heading);
  set("closing", cfg.closing);
  set("bride", cfg.bride);
  set("groom", cfg.groom);
  var box = section.querySelector('[data-ty="messages"]');
  (cfg.messages || []).forEach(function (t) {
    var p = document.createElement("p");
    p.textContent = t;
    box.appendChild(p);
  });

  /* A few petals: most drift down from the leaves, a few lift gently off the lotus. Positions are % of the artwork. */
  var holder = section.querySelector(".ty__petals");
  var petals = [
    // x%, y%, size(cqw), dx(cqw), dy(cqw), duration, delay
    [58, 3, 2.3, -14, 62, 19, 0],
    [70, 6, 1.9, -22, 66, 23, -7],
    [49, 2, 2.0, 10, 58, 21, -13],
    [78, 4, 1.7, -30, 64, 25, -4],
    [64, 8, 2.1, 6, 60, 22, -17],
    [54, 5, 1.6, -8, 56, 20, -10],
    [24, 63, 1.9, 18, -34, 17, -3],
    [12, 66, 1.7, 26, -30, 19, -11],
    [30, 60, 1.6, 14, -26, 16, -8],
  ];
  var dpr = function (n) {
    return n + "cqw";
  };
  petals.forEach(function (p, i) {
    var s = document.createElement("span");
    s.className = "ty__petal";
    s.style.cssText =
      "--x:" +
      p[0] +
      "%;--y:" +
      p[1] +
      "%;--s:" +
      dpr(p[2]) +
      ";--dx:" +
      dpr(p[3]) +
      ";--dy:" +
      dpr(p[4] * 1.7) +
      ";--dur:" +
      p[5] +
      "s;--delay:" +
      p[6] +
      "s;--flut:" +
      (3.6 + (i % 4) * 0.7) +
      "s";
    s.appendChild(document.createElement("i"));
    holder.appendChild(s);
  });

  if (!("IntersectionObserver" in window)) {
    section.classList.add("is-in", "is-active");
    return;
  }
  var once = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          section.classList.add("is-in");
          once.disconnect();
        }
      });
    },
    { threshold: 0.2 },
  );
  once.observe(section);
  new IntersectionObserver(
    function (es) {
      // ambient movement only while visible
      es.forEach(function (e) {
        section.classList.toggle("is-active", e.isIntersecting);
      });
    },
    { threshold: 0 },
  ).observe(section);
  /* ---------- Auto Scroll to Footer after 2 seconds ---------- */

  var footerTimer = null;

  var footer = document.querySelector(".site-footer");

  if (footer) {
    var footerObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            footerObserver.disconnect();
            return;
          }

          if (section.classList.contains("is-in")) {
            footerTimer = setTimeout(function () {
              footer.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }, 2000);
          }
        });
      },
      { threshold: 0.5 },
    );

    footerObserver.observe(footer);
  }
})();
