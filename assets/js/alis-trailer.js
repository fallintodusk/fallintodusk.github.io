/*
 * Homepage trailer carousel for the single .alis-trailer-video element.
 *
 * index.html keeps the first clip as a real src and loops it, so the preview
 * still works without JavaScript. This script takes playback ownership on load:
 * it stops the loop, picks a random starting clip, advances on each "ended",
 * keeps the card link and caption in step with the active clip, and reveals
 * the dot controls.
 */
(function () {
  var video = document.querySelector(".alis-trailer-video");
  if (!video) {
    return;
  }

  var card = document.querySelector(".alis-trailer-card");
  var link = card ? card.querySelector("a") : null;
  var headline = document.querySelector("[data-trailer-headline]");
  var caption = document.querySelector("[data-trailer-caption]");
  var dotsWrap = card ? card.querySelector(".alis-trailer-dots") : null;
  var dots = dotsWrap
    ? Array.prototype.slice.call(dotsWrap.querySelectorAll(".alis-trailer-dot"))
    : [];

  var items = dots.map(function (dot) { return dot.dataset; });
  if (!items.length) {
    return;
  }

  var current = 0;

  function clipIndex(dot) {
    return parseInt(dot.getAttribute("data-clip"), 10);
  }

  function activate(index, load) {
    current = (index + items.length) % items.length;
    var item = items[current];

    if (load) {
      video.src = item.src;
      video.load();
    }

    var playback = video.play();
    if (playback && typeof playback.catch === "function") {
      playback.catch(function () {});
    }

    if (link) {
      link.setAttribute("href", item.href);
      link.setAttribute("aria-label", item.label);
    }
    if (headline) {
      headline.textContent = item.headline;
    }
    if (caption) {
      caption.textContent = item.caption;
    }

    dots.forEach(function (dot) {
      var active = clipIndex(dot) === current;
      dot.classList.toggle("is-active", active);
      if (active) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  // The HTML loop keeps the no-JS preview continuous; the carousel needs the
  // "ended" event, which does not fire while loop is on.
  video.loop = false;

  function chooseStart() {
    var key = "alis.trailer.starts";
    var sources = items.map(function (item) { return item.src; });
    var catalog = new Set(sources);
    var history = [];
    try {
      var saved = JSON.parse(window.sessionStorage.getItem(key));
      if (Array.isArray(saved)) {
        history = saved.filter(function (src) { return catalog.has(src); });
      }
    } catch (error) {
      console.warn("Starting a fresh trailer rotation.", error.name);
      if (error.name === "SecurityError") return Math.floor(Math.random() * items.length);
    }

    var seen = new Set(history);
    var available = sources.filter(function (src) { return !seen.has(src); });
    if (!available.length) {
      // Avoid an immediate repeat where two rounds meet.
      var last = history[history.length - 1];
      available = sources.filter(function (src) { return src !== last; });
      if (!available.length) available = sources;
      history = [];
    }
    var selected = available[Math.floor(Math.random() * available.length)];
    history.push(selected);
    try {
      window.sessionStorage.setItem(key, JSON.stringify(history));
    } catch (error) {
      console.warn("Could not save trailer rotation for this tab.", error.name);
    }
    return sources.indexOf(selected);
  }

  var start = chooseStart();
  // Index 0 is already the HTML src, so only reload when the roll picks another.
  activate(start, start !== 0);

  video.addEventListener("ended", function () {
    activate(current + 1, true);
  });

  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      var index = clipIndex(dot);
      if (index !== current) {
        activate(index, true);
      }
    });
  });

  if (dotsWrap) {
    dotsWrap.hidden = false;
  }
})();
