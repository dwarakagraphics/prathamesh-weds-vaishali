(function () {
  var hero = document.getElementById("hero");
  if (!hero) return;

  var video = hero.querySelector(".hero__video");

  if (!video) return;

  // VIDEO SETTINGS
  var OPEN_AT = parseFloat(hero.dataset.openAt) || 6.9;
  var START_AT = parseFloat(hero.dataset.start) || 0;

  var started = false;

  function reveal() {
    if (started) return;
    started = true;
    hero.classList.add("is-ready");
  }

  function begin() {
    if (START_AT > 0) {
      video.addEventListener("seeked", reveal, { once: true });

      try {
        video.currentTime = START_AT;
      } catch (e) {
        reveal();
      }
    } else if (video.readyState >= 2) {
      reveal();
    } else {
      video.addEventListener("loadeddata", reveal, { once: true });
    }
  }

  if (video.readyState >= 1) {
    begin();
  } else {
    video.addEventListener("loadedmetadata", begin, { once: true });
  }

  setTimeout(reveal, 1500);

  // VIDEO PLAYHEAD
  var finished = false;

  function sync() {
    if (video.ended) finished = true;

    hero.classList.toggle("is-open", finished || video.currentTime >= OPEN_AT);

    if (!finished) requestAnimationFrame(sync);
  }

  requestAnimationFrame(sync);

  video.addEventListener("ended", function () {
    finished = true;
    hero.classList.add("is-open");
  });

  // WEDDING MUSIC
  (function () {
    var music = document.getElementById("weddingMusic");
    var button = document.getElementById("musicBtn");

    if (!music) return;

    music.loop = true;
    music.volume = 1;

    function updateButton() {
      if (button) {
        button.textContent = music.paused ? "🔇 Music off" : "🎵 Music On";
      }
    }

    function playMusic() {
      music
        .play()
        .then(updateButton)
        .catch(function (error) {
          console.log("Browser blocked autoplay:", error);
          updateButton();
        });
    }

    // Try autoplay
    playMusic();

    if (button) {
      button.addEventListener("click", function (event) {
        event.stopPropagation();

        if (music.paused) {
          playMusic();
        } else {
          music.pause();
          updateButton();
        }
      });
    } else {
      // Start on first interaction if autoplay is blocked
      function firstInteraction() {
        playMusic();

        document.removeEventListener("click", firstInteraction);
        document.removeEventListener("touchstart", firstInteraction);
      }

      document.addEventListener("click", firstInteraction);
      document.addEventListener("touchstart", firstInteraction);
    }

    music.addEventListener("play", updateButton);
    music.addEventListener("pause", updateButton);

    updateButton();
  })();

  // AUTO SCROLL
  (function () {
    var sections = Array.from(document.querySelectorAll("main > section"));

    var functionsSection = document.getElementById("functions");
    var venueSection = document.getElementById("venue");

    if (sections.length <= 1 || !functionsSection || !venueSection) {
      return;
    }

    var functionsIndex = sections.indexOf(functionsSection);
    var venueIndex = sections.indexOf(venueSection);

    var current = 0;
    var timer = null;
    var reachedFunctions = false;
    var reachedVenue = false;

    function stopScroll() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function startScroll() {
      if (timer || current >= sections.length - 1) return;

      timer = setInterval(function () {
        if (current >= sections.length - 1) {
          stopScroll();
          return;
        }

        current++;

        var nextSection = sections[current];

        window.scrollTo({
          top: nextSection.getBoundingClientRect().top + window.pageYOffset,
          behavior: "smooth",
        });

        // Functions handles its own scroll to Venue
        if (nextSection === functionsSection) {
          reachedFunctions = true;
          stopScroll();
        }
      }, 8000);
    }

    // Start automatic scrolling from Hero
    startScroll();

    // Wait until Functions moves the page to Venue
    if ("IntersectionObserver" in window) {
      var venueObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && reachedFunctions && !reachedVenue) {
              reachedVenue = true;
              current = venueIndex;

              venueObserver.disconnect();

              // Continue from Venue to Thank You
              startScroll();
            }
          });
        },
        {
          threshold: 0.3,
        },
      );

      venueObserver.observe(venueSection);
    } else {
      // Fallback for older browsers
      window.addEventListener("scroll", function checkVenue() {
        if (
          reachedFunctions &&
          !reachedVenue &&
          window.scrollY >= venueSection.offsetTop - 100
        ) {
          reachedVenue = true;
          current = venueIndex;

          window.removeEventListener("scroll", checkVenue);
          startScroll();
        }
      });
    }
  })();

  // AUTO SCROLL
  (function () {
    var sections = Array.from(document.querySelectorAll("main > section"));

    var functionsSection = document.getElementById("functions");
    var venueSection = document.getElementById("venue");
    var footer = document.querySelector(".site-footer");

    if (sections.length <= 1 || !functionsSection || !venueSection) {
      return;
    }

    var functionsIndex = sections.indexOf(functionsSection);
    var venueIndex = sections.indexOf(venueSection);

    var current = 0;
    var timer = null;
    var footerTimer = null;

    var reachedFunctions = false;
    var reachedVenue = false;
    var reachedThankYou = false;

    function stopScroll() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function scrollToElement(element) {
      if (!element) return;

      window.scrollTo({
        top: element.getBoundingClientRect().top + window.pageYOffset,
        behavior: "smooth",
      });
    }

    function startScroll() {
      if (timer || current >= sections.length - 1) return;

      timer = setInterval(function () {
        if (current >= sections.length - 1) {
          stopScroll();
          return;
        }

        current++;

        var nextSection = sections[current];

        scrollToElement(nextSection);

        // Functions handles its own scroll to Venue
        if (nextSection === functionsSection) {
          reachedFunctions = true;
          stopScroll();
          return;
        }

        // Thank You reached - wait 2 seconds, then Footer
        if (nextSection.id === "thanks") {
          reachedThankYou = true;
          stopScroll();

          if (footer) {
            footerTimer = setTimeout(function () {
              scrollToElement(footer);
            }, 2000);
          }
        }
      }, 8000);
    }

    // Start automatic scrolling from Hero
    startScroll();

    // Wait until Functions moves the page to Venue
    if ("IntersectionObserver" in window) {
      var venueObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && reachedFunctions && !reachedVenue) {
              reachedVenue = true;
              current = venueIndex;

              venueObserver.disconnect();

              // Continue from Venue to Thank You
              startScroll();
            }
          });
        },
        {
          threshold: 0.3,
        },
      );

      venueObserver.observe(venueSection);
    } else {
      window.addEventListener("scroll", function checkVenue() {
        if (
          reachedFunctions &&
          !reachedVenue &&
          window.scrollY >= venueSection.offsetTop - 100
        ) {
          reachedVenue = true;
          current = venueIndex;

          window.removeEventListener("scroll", checkVenue);
          startScroll();
        }
      });
    }
  })();
})();
