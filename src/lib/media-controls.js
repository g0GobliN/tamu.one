/*
 * The inline recording's play/stop control.
 *
 * The button and the player are written once, on the server, and React does not
 * re-render them: hydrating a media element reapplies its attributes, which
 * makes the browser reload the file and drop whatever the reader had started.
 * So this script owns the control. It is inlined into the document head and
 * live before the body is parsed, which means the very first click on a cold
 * load plays — no waiting for a bundle.
 *
 * It starts the recording unmuted at full volume, skips a silent lead-in once,
 * stops on a second click, and keeps the label, aria-pressed and aria-label in
 * step with what the player is doing.
 */
(function () {
  if (window.__mediaControlsReady) return;
  window.__mediaControlsReady = true;

  function labelFor(button, playing) {
    var text = button.getAttribute(playing ? "data-stop-label" : "data-play-label");
    if (!text) return;
    var span = button.querySelector("span");
    if (span) span.textContent = text;
    else button.textContent = text;
    var title = button.getAttribute("data-title");
    if (title) button.setAttribute("aria-label", text + ": " + title);
    button.setAttribute("aria-pressed", playing ? "true" : "false");
  }

  function listenToMedia(button, media) {
    var sync = function () {
      labelFor(button, !media.paused);
    };
    var remember = function () {
      if (!media.paused) media.dataset.resumeAt = String(media.currentTime);
    };
    media.addEventListener("play", sync);
    media.addEventListener("playing", sync);
    media.addEventListener("pause", function () {
      if (!media.ended) media.dataset.resumeAt = String(media.currentTime);
      sync();
      // If the browser reloads the file itself just after the reader pressed
      // play, pick the recording back up once, and only in that moment, so the
      // reader's own stop always stands.
      if (media.dataset.userStarted !== "1" || media.dataset.resumeWindow !== "1") return;
      if (media.ended) return;
      media.dataset.resumeWindow = "0";
      var at = Number(media.dataset.resumeAt || "0");
      window.setTimeout(function () {
        if (media.dataset.userStarted !== "1" || !media.paused) return;
        if (at > 0) media.currentTime = at;
        var resumed = media.play();
        if (resumed && typeof resumed.catch === "function") resumed.catch(function () {});
      }, 150);
    });
    media.addEventListener("timeupdate", remember);
    media.addEventListener("ended", sync);
  }

  function handle(event, button) {
    if (event.__mediaHandled) return;
    var figure = button.closest("figure");
    var media = figure ? figure.querySelector("audio, video") : null;
    if (!media) return;

    // From here the click belongs to exactly one handler, early or hydrated.
    event.__mediaHandled = true;
    if (!button.hasAttribute("data-media-wired")) {
      button.setAttribute("data-media-wired", "1");
      listenToMedia(button, media);
    }

    media.muted = false;
    media.volume = 1;

    if (!media.paused) {
      media.dataset.userStarted = "0";
      media.dataset.resumeWindow = "0";
      media.pause();
      labelFor(button, false);
      return;
    }

    media.dataset.userStarted = "1";
    media.dataset.resumeWindow = "1";
    media.dataset.resumeAt = String(media.currentTime);

    var startAt = parseFloat(button.getAttribute("data-start-at") || "0");
    if (startAt > 0 && !button.hasAttribute("data-started")) {
      button.setAttribute("data-started", "1");
      if (media.currentTime < startAt) media.currentTime = startAt;
    }

    labelFor(button, true);
    startPlayback(button, media);
  }

  // A handler on the element itself, so a click still works if it lands before
  // the document-level listener or while the page is being brought to life.
  function wire(button) {
    if (button.__mediaToggleWired) return;
    button.__mediaToggleWired = true;
    button.addEventListener("click", function (event) {
      handle(event, button);
    });
  }

  function wireAll() {
    var buttons = document.querySelectorAll("[data-media-toggle]");
    for (var i = 0; i < buttons.length; i++) wire(buttons[i]);
  }

  // Capture phase: this runs before any framework handler and is not skipped by
  // anything that stops a click bubbling up the tree. Whichever handler acts
  // first claims the click, so the recording never toggles twice.
  document.addEventListener(
    "click",
    function (event) {
      var target = event.target;
      var button = target && target.closest ? target.closest("[data-media-toggle]") : null;
      if (button) handle(event, button);
    },
    true,
  );

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireAll);
  } else {
    wireAll();
  }

  // A click during loading can have its play() request cancelled; ask again
  // once the file can actually play instead of leaving a silent button.
  function startPlayback(button, media) {
    var first = media.play();
    if (!first || typeof first.catch !== "function") return;
    first.catch(function () {
      var retry = function () {
        var again = media.play();
        if (again && typeof again.catch === "function") {
          again.catch(function () {
            labelFor(button, false);
          });
        }
      };
      if (media.readyState >= 3) return retry();
      media.addEventListener("canplay", retry, { once: true });
      media.addEventListener("loadeddata", retry, { once: true });
      window.setTimeout(retry, 2000);
    });
  }
})();
