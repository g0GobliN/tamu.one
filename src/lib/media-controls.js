/*
 * Skipping the silent lead-in of an inline recording.
 *
 * Some source files open with a few seconds of silence. The player is the
 * browser's own, with no button of ours beside it, so this script listens for
 * the reader pressing its play control and moves the clock past the silence the
 * first time playback begins. Nothing else about the player is touched: volume,
 * pause and the scrubber stay exactly as the browser draws them.
 *
 * It is inlined into the document head, so it is live before the body is
 * parsed, and it is written to run once however many times it is included.
 */
(function () {
  if (window.__mediaLeadSkipReady) return;
  window.__mediaLeadSkipReady = true;

  function seekPastLead(media) {
    if (media.dataset.leadSkipped === "1") return;
    var at = parseFloat(media.getAttribute("data-start-at") || "0");
    if (!(at > 0)) return;
    if (media.currentTime >= at) {
      media.dataset.leadSkipped = "1";
      return;
    }
    var jump = function () {
      media.dataset.leadSkipped = "1";
      try {
        media.currentTime = at;
      } catch (error) {
        // A file that cannot seek still plays from its start; the note under
        // the player tells the reader why the opening is quiet.
      }
    };
    // A seek before the file knows its own length is dropped by some browsers.
    if (media.readyState >= 1) jump();
    else media.addEventListener("loadedmetadata", jump, { once: true });
  }

  // `play` does not bubble, but the capture phase still reaches every ancestor.
  document.addEventListener(
    "play",
    function (event) {
      var media = event.target;
      if (!media || (media.tagName !== "AUDIO" && media.tagName !== "VIDEO")) return;
      seekPastLead(media);
    },
    true,
  );
})();
