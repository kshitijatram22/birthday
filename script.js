/* =========================================================
   HAPPY BIRTHDAY DIMPLE ❤️ — script.js
   Countdown, birthday reveal, confetti, lightbox, gift box,
   music, scroll effects... all in vanilla JavaScript.
   ========================================================= */

(function () {
  "use strict";

  /* -------------------------------------------------------
     Global helpers
  ------------------------------------------------------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(id) {
    return document.getElementById(id);
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  /* Decorative symbols used by the floating hearts/stars.
     Declared up-front so they are ready before anything runs. */
  var HEART_SYMBOLS = ["❤️", "💖", "💕", "✨", "⭐", "🌸", "💫", "🤍"];

  /* =======================================================
     1) COUNTDOWN & MIDNIGHT BIRTHDAY REVEAL
     Target: 13 December 2026, 12:00 AM IST
     IST = UTC + 5:30  ->  12 Dec 2026, 18:30 UTC
  ======================================================= */
  var BIRTHDAY_TARGET = Date.UTC(2026, 11, 12, 18, 30, 0); // 13 Dec 2026, 00:00 IST

  var countdownScreen = $("countdownScreen");
  var birthdayScreen = $("birthdayScreen");
  var daysEl = $("days");
  var hoursEl = $("hours");
  var minutesEl = $("minutes");
  var secondsEl = $("seconds");
  var countdownTimer = $("countdownTimer");
  var revealDone = false;

  function pad(number) {
    return number < 10 ? "0" + number : String(number);
  }

  /* Show the birthday celebration immediately */
  function showBirthdayReveal() {
    if (revealDone) return;
    revealDone = true;

    if (countdownScreen) countdownScreen.hidden = true;
    if (countdownTimer) countdownTimer.setAttribute("aria-hidden", "true");
    if (birthdayScreen) birthdayScreen.hidden = false;

    // Celebration effects
    launchConfetti(4200);
    spawnHearts("heroParticles", 14);
    playMusic(true); // try once (browser may still require a tap)
  }

  /* Update the countdown every second */
  function updateCountdown() {
    var now = Date.now();
    var distance = BIRTHDAY_TARGET - now;

    // Birthday already started (or exactly midnight) -> reveal at once
    if (distance <= 0) {
      showBirthdayReveal();
      return;
    }

    var days = Math.floor(distance / (1000 * 60 * 60 * 24));
    var hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    var minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    var seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = pad(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minutesEl) minutesEl.textContent = pad(minutes);
    if (secondsEl) secondsEl.textContent = pad(seconds);
  }

  /* NOTE: the countdown is started at the very END of this file,
     after every other feature is wired up, so a countdown problem
     can never break the rest of the page. */

  /* =======================================================
     2) FLOATING HEARTS & TWINKLING STARS
  ======================================================= */

  function spawnHearts(layerId, count) {
    var layer = $(layerId);
    if (!layer || reduceMotion) return;

    var symbols = HEART_SYMBOLS && HEART_SYMBOLS.length ? HEART_SYMBOLS : ["❤️", "✨"];

    for (var i = 0; i < count; i++) {
      var particle = document.createElement("span");
      particle.className = "particle";
      particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      particle.style.left = rand(2, 96) + "%";
      particle.style.fontSize = rand(14, 30) + "px";
      particle.style.animationDuration = rand(9, 18) + "s";
      particle.style.animationDelay = rand(0, 12) + "s";
      layer.appendChild(particle);
    }
  }

  spawnHearts("heroParticles", 18);
  spawnHearts("finaleParticles", 16);

  /* =======================================================
     3) CONFETTI ENGINE (lightweight canvas)
  ======================================================= */
  var canvas = $("confettiCanvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var confettiPieces = [];
  var confettiFrame = null;
  var CONFETTI_COLORS = ["#ff9dbb", "#c9b6f5", "#ffd9c0", "#ffe9a8", "#ffffff", "#a98cf0", "#ff7ba3"];

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function createConfettiPiece() {
    return {
      x: rand(0, canvas.width),
      y: rand(-40, -10),
      size: rand(6, 13),
      speedY: rand(1.6, 4.6),
      speedX: rand(-1.4, 1.4),
      rotation: rand(0, Math.PI * 2),
      rotationSpeed: rand(-0.12, 0.12),
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      shape: Math.random() > 0.35 ? "rect" : "circle",
      wobble: rand(0, Math.PI * 2)
    };
  }

  function drawConfetti() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (var i = confettiPieces.length - 1; i >= 0; i--) {
      var piece = confettiPieces[i];
      piece.wobble += 0.08;
      piece.x += piece.speedX + Math.sin(piece.wobble) * 0.6;
      piece.y += piece.speedY;
      piece.rotation += piece.rotationSpeed;

      if (piece.y > canvas.height + 30) {
        confettiPieces.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.rotation);
      ctx.fillStyle = piece.color;

      if (piece.shape === "rect") {
        ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (confettiPieces.length > 0) {
      confettiFrame = window.requestAnimationFrame(drawConfetti);
    } else {
      confettiFrame = null;
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* Launch a confetti burst for a set duration (ms) */
  function launchConfetti(duration) {
    if (!ctx || reduceMotion) return;

    var end = Date.now() + duration;

    var interval = window.setInterval(function () {
      if (Date.now() > end) {
        window.clearInterval(interval);
        return;
      }
      for (var i = 0; i < 6; i++) {
        confettiPieces.push(createConfettiPiece());
      }
    }, 60);

    if (!confettiFrame) confettiFrame = window.requestAnimationFrame(drawConfetti);
  }

  /* =======================================================
     4) REVEAL-ON-SCROLL ANIMATIONS
  ======================================================= */
  var revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  } else {
    // No observer support or reduced motion -> show everything
    revealElements.forEach(function (element) {
      element.classList.add("visible");
    });
  }

  /* =======================================================
     5) SCROLL PROGRESS BAR + SCROLL INDICATOR
  ======================================================= */
  var scrollProgress = $("scrollProgress");
  var scrollIndicator = $("scrollIndicator");

  function handleScroll() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var progress = scrollable > 0 ? (scrollTop / scrollable) * 100 : 0;

    if (scrollProgress) scrollProgress.style.width = progress + "%";

    if (scrollIndicator) {
      if (scrollTop > 120) {
        scrollIndicator.classList.add("hidden");
      } else {
        scrollIndicator.classList.remove("hidden");
      }
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* =======================================================
     6) PHOTO GALLERY — missing images + lightbox
  ======================================================= */
  var galleryFigures = Array.prototype.slice.call(document.querySelectorAll(".photo"));
  var galleryImages = [];

  /* Beautiful placeholder when a photo file is missing */
  function showPlaceholder(img) {
    var frame = img.parentElement;
    if (!frame || frame.querySelector(".photo-placeholder")) return;

    var placeholder = document.createElement("div");
    placeholder.className = "photo-placeholder";
    placeholder.innerHTML = "<span>🌸</span><span>A lovely memory lives here</span><small>add images/" +
      img.getAttribute("src").split("/").pop() + "</small>";

    img.remove();
    frame.appendChild(placeholder);
  }

  galleryFigures.forEach(function (figure) {
    var img = figure.querySelector(".gallery-img");
    if (img) {
      galleryImages.push(img);

      // If the file is missing or already failed, swap in the placeholder
      if (img.complete && img.naturalWidth === 0) {
        showPlaceholder(img);
      } else {
        img.addEventListener("error", function () {
          showPlaceholder(img);
        });
      }

      // Click a photo -> open the lightbox
      figure.querySelector(".photo-frame").addEventListener("click", function () {
        openLightbox(galleryImages.indexOf(img) === -1 ? 0 : galleryImages.indexOf(img));
      });
    }
  });

  /* ---------- Lightbox ---------- */
  var lightbox = $("lightbox");
  var lightboxImg = $("lightboxImg");
  var lightboxFrame = $("lightboxFrame");
  var lightboxCaption = $("lightboxCaption");
  var lightboxCounter = $("lightboxCounter");
  var currentPhotoIndex = 0;
  var lastFocusedElement = null;

  function getPhotoFigure(index) {
    return galleryFigures[index];
  }

  function renderLightbox(index) {
    if (!galleryFigures.length) return;

    currentPhotoIndex = (index + galleryFigures.length) % galleryFigures.length;
    var figure = getPhotoFigure(currentPhotoIndex);
    var sourceImg = figure.querySelector(".gallery-img");
    var caption = figure.getAttribute("data-caption") || "";

    // Clear any previous placeholder inside the lightbox frame
    var oldPlaceholder = lightboxFrame.querySelector(".photo-placeholder");
    if (oldPlaceholder) oldPlaceholder.remove();

    if (sourceImg) {
      lightboxImg.src = sourceImg.getAttribute("src");
      lightboxImg.alt = sourceImg.alt || "Dimple's memory";
      lightboxImg.style.display = "block";

      lightboxImg.onerror = function () {
        lightboxImg.style.display = "none";
        var placeholder = document.createElement("div");
        placeholder.className = "photo-placeholder";
        placeholder.innerHTML = "<span>🌸</span><span>A lovely memory lives here</span>";
        lightboxFrame.appendChild(placeholder);
      };
    } else {
      lightboxImg.style.display = "none";
      var placeholder = document.createElement("div");
      placeholder.className = "photo-placeholder";
      placeholder.innerHTML = "<span>🌸</span><span>A lovely memory lives here</span>";
      lightboxFrame.appendChild(placeholder);
    }

    lightboxCaption.textContent = caption;
    lightboxCounter.textContent = currentPhotoIndex + 1 + " / " + galleryFigures.length;

    // Replay the zoom-in animation
    lightboxFrame.style.animation = "none";
    void lightboxFrame.offsetWidth; // force reflow
    lightboxFrame.style.animation = "";
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocusedElement = document.activeElement;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    renderLightbox(index);
    $("lightboxClose").focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedElement && lastFocusedElement.focus) lastFocusedElement.focus();
  }

  function nextPhoto() {
    renderLightbox(currentPhotoIndex + 1);
  }

  function prevPhoto() {
    renderLightbox(currentPhotoIndex - 1);
  }

  if (lightbox) {
    $("lightboxClose").addEventListener("click", closeLightbox);
    $("lightboxNext").addEventListener("click", nextPhoto);
    $("lightboxPrev").addEventListener("click", prevPhoto);

    // Close when clicking the dark background (but not the photo itself)
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    // Keyboard controls: Esc to close, arrows to navigate
    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowRight") nextPhoto();
      if (event.key === "ArrowLeft") prevPhoto();
    });

    // Basic swipe support on touch devices
    var touchStartX = 0;
    lightbox.addEventListener(
      "touchstart",
      function (event) {
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      "touchend",
      function (event) {
        var delta = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 55) {
          delta < 0 ? nextPhoto() : prevPhoto();
        }
      },
      { passive: true }
    );
  }

  /* =======================================================
     7) GIFT BOX — open animation, hearts & message
  ======================================================= */
  var giftStage = $("giftStage");
  var giftBox = $("giftBox");
  var openGiftBtn = $("openGiftBtn");
  var giftMessage = $("giftMessage");
  var flyingHearts = $("flyingHearts");
  var giftOpened = false;

  function flyHearts() {
    if (!flyingHearts || reduceMotion) return;

    for (var i = 0; i < 22; i++) {
      var heart = document.createElement("span");
      heart.className = "flying-heart";
      heart.textContent = ["❤️", "💖", "💕", "✨", "🎉", "🌸"][Math.floor(Math.random() * 6)];
      heart.style.setProperty("--fly-x", rand(-260, 260) + "px");
      heart.style.setProperty("--fly-y", rand(-320, -80) + "px");
      heart.style.setProperty("--fly-r", rand(-180, 180) + "deg");
      heart.style.animationDelay = rand(0, 0.5) + "s";
      heart.style.fontSize = rand(20, 40) + "px";
      flyingHearts.appendChild(heart);

      (function (node) {
        window.setTimeout(function () {
          if (node.parentElement) node.parentElement.removeChild(node);
        }, 3200);
      })(heart);
    }
  }

  function openGift() {
    if (giftOpened) return;
    giftOpened = true;

    if (giftBox) giftBox.classList.add("opening");
    if (giftStage) giftStage.classList.add("opened");

    flyHearts();
    launchConfetti(3500);

    window.setTimeout(function () {
      if (giftMessage) {
        giftMessage.hidden = false;
        giftMessage.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
    }, reduceMotion ? 0 : 900);
  }

  if (openGiftBtn) openGiftBtn.addEventListener("click", openGift);
  if (giftBox) giftBox.addEventListener("click", openGift);

  /* =======================================================
     8) BACKGROUND MUSIC CONTROL
     -> Uses images/birthday-song.mp3 when available.
     -> Never autoplays without user interaction.
  ======================================================= */
  var audio = $("birthdayMusic");
  var musicBtn = $("musicBtn");
  var musicPlayer = $("musicPlayer");
  var musicStatus = $("musicStatus");
  var musicAvailable = true;
  var userTriedToPlay = false;

  function setMusicUI(playing) {
    if (!musicPlayer || !musicBtn) return;
    if (playing) {
      musicPlayer.classList.add("playing");
      musicBtn.setAttribute("aria-label", "Pause background music");
      musicStatus.textContent = "Music playing";
    } else {
      musicPlayer.classList.remove("playing");
      musicBtn.setAttribute("aria-label", "Play background music");
      musicStatus.textContent = musicAvailable ? "Music off" : "Song not found";
    }
  }

  /* The audio file is only loaded when the button is clicked.
     This way a missing images/birthday-song.mp3 never throws a
     console error while the page is loading. */
  var MUSIC_SRC = "images/birthday-song.mp3";

  function ensureMusicLoaded() {
    if (!audio || audio.getAttribute("src")) return;
    audio.setAttribute("src", MUSIC_SRC);
  }

  /* Try to start the music (browsers may block it before a click) */
  function playMusic(auto) {
    if (!audio || !musicAvailable) return;
    if (auto && !userTriedToPlay) return; // never force-play before user interaction
    if (!audio.getAttribute("src")) return; // nothing loaded yet

    var playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(function () {
          setMusicUI(true);
        })
        .catch(function () {
          setMusicUI(false);
        });
    }
  }

  if (audio) {
    // The audio file is missing -> friendly status, button stays harmless
    audio.addEventListener("error", function () {
      musicAvailable = false;
      setMusicUI(false);
    });

    audio.addEventListener("ended", function () {
      setMusicUI(false);
    });
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", function () {
      userTriedToPlay = true;

      if (!musicAvailable || !audio) {
        musicStatus.textContent = "Add birthday-song.mp3";
        window.setTimeout(function () {
          setMusicUI(false);
        }, 2200);
        return;
      }

      if (audio.paused) {
        ensureMusicLoaded();
        playMusic(false);
      } else {
        audio.pause();
        setMusicUI(false);
      }
    });
  }

  /* =======================================================
     9) "OPEN YOUR SURPRISE" BUTTON (hero) + CELEBRATE AGAIN
  ======================================================= */
  var celebrateBtn = $("celebrateBtn");

  if (celebrateBtn) {
    celebrateBtn.addEventListener("click", function () {
      launchConfetti(3500);
      spawnHearts("finaleParticles", 8);
    });
  }

  /* Smooth scrolling for the hero surprise button (works without CSS smooth-scroll too) */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      var target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  /* =======================================================
     10) START THE COUNTDOWN LAST
     Everything above is now safely wired up, so the countdown
     (and the instant birthday reveal after midnight) can run
     without any risk of breaking the rest of the page.
  ======================================================= */
  try {
    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  } catch (error) {
    // Last-resort safety net: still show the birthday screen
    showBirthdayReveal();
    if (window.console && console.warn) {
      console.warn("Countdown fallback:", error);
    }
  }
})();
