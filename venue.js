/* Section 6 — Wedding Venue: fills from VENUE_CONFIG, builds the map + directions links, scroll reveal */
(function () {
  var section = document.getElementById("venue");
  var cfg = window.VENUE_CONFIG;
  if (!section || !cfg) return;

  function set(key, v) {
    var n = section.querySelector('[data-vn="' + key + '"]');
    if (n && v != null) n.textContent = v;
  }
  set("eyebrow", cfg.eyebrow);
  set("title", cfg.title);
  set("date", cfg.date);
  set("time", cfg.time);
  set("venue", cfg.venueName);
  set("address", cfg.address);

  var q = encodeURIComponent(
    cfg.mapQuery || [cfg.venueName, cfg.address].join(", "),
  );

  /* Real Google Maps embed (zoom / pan / street view all work) */
  var frame = section.querySelector(".vn__frame");
  var iframe = document.createElement("iframe");
  iframe.title = "Map showing " + (cfg.venueName || "the venue");
  iframe.loading = "lazy";
  iframe.referrerPolicy = "no-referrer-when-downgrade";
  iframe.allowFullscreen = true;
  iframe.src =
    "https://www.google.com/maps?q=" +
    q +
    "&z=" +
    (cfg.mapZoom || 15) +
    "&output=embed";
  frame.insertBefore(iframe, frame.firstChild);

  /* Directions open in a new tab */
  var btn = section.querySelector('[data-vn="directions"]');
  btn.textContent = cfg.directionsLabel || "Get Directions";
  btn.href = "https://www.google.com/maps/dir/?api=1&destination=" + q;
  btn.target = "_blank";
  btn.rel = "noopener noreferrer";

  /* Touch screens: page scrolls normally until the visitor taps the map; it re-locks when they touch elsewhere */
  var lock = section.querySelector(".vn__lock");
  if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
    frame.classList.add("is-locked");
    lock.addEventListener("click", function () {
      frame.classList.remove("is-locked");
    });
    document.addEventListener(
      "touchstart",
      function (e) {
        if (!frame.contains(e.target)) frame.classList.add("is-locked");
      },
      { passive: true },
    );
  }

  /* Scroll reveal */
  if (!("IntersectionObserver" in window)) {
    section.classList.add("is-in");
    return;
  }
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          section.classList.add("is-in");
          io.disconnect();
        }
      });
    },
    { threshold: 0.18 },
  );
  io.observe(section);
})();
