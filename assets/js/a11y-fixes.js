// WCAG 2.1.1 (Keyboard): the theme makes highlighted code blocks keyboard-scrollable.
// Do the same for wide tables and for <pre> blocks outside a Rouge wrapper.
document.addEventListener("DOMContentLoaded", function () {
  document
    .querySelectorAll(".main-content .table-wrapper, .main-content pre:not(.highlight)")
    .forEach(function (el) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
    });

  // WCAG 4.1.3 (Status Messages): announce search results to screen readers.
  // The search widget lives in the theme's just-the-docs.js, so mirror its output
  // into a visually hidden polite live region.
  var results = document.getElementById("search-results");
  if (!results) return;

  var status = document.createElement("div");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.style.cssText =
    "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;" +
    "clip:rect(0,0,0,0);white-space:nowrap;border:0;";
  results.parentNode.insertBefore(status, results);

  var update = function () {
    var count = results.querySelectorAll(".search-result").length;
    var input = document.getElementById("search-input");
    if (!input || input.value.trim() === "") {
      status.textContent = "";
    } else if (count === 0) {
      status.textContent = "No results found";
    } else {
      status.textContent = count + (count === 1 ? " result" : " results");
    }
  };

  new MutationObserver(update).observe(results, { childList: true });
});
