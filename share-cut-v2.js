"use strict";

(() => {
  const sceneURL = "https://reels.iftodo.ai/night-shift/";
  const lighthouse = document.querySelector("#setup");
  const moon = document.querySelector("#answer");
  const ending = document.querySelector("#ending");
  const share = document.querySelector("#share-cut");
  const field = document.querySelector("#cut-link-field");
  const link = document.querySelector("#cut-link");
  const status = document.querySelector("#status");

  const options = Array.from(ending.options);
  const defaultEnding = (options.find(option => option.defaultSelected) || options[0]).value;
  const copied = "Cut link copied. Anyone with the link can play your version.";
  const fallback = "Copy the selected link to share your cut.";

  function clearShareFeedback() {
    field.hidden = true;
    if (status.textContent === copied || status.textContent === fallback) {
      status.textContent = "";
    }
  }

  function loadCut() {
    const saved = new URLSearchParams(location.hash.slice(1));
    if (saved.get("cut") !== "1" || !saved.has("lighthouse") || !saved.has("moon")) {
      lighthouse.value = lighthouse.defaultValue;
      moon.value = moon.defaultValue;
      ending.value = defaultEnding;
      return;
    }

    lighthouse.value = saved.get("lighthouse").slice(0, lighthouse.maxLength);
    moon.value = saved.get("moon").slice(0, moon.maxLength);
    const savedEnding = saved.get("ending");
    ending.value = options.some(option => option.value === savedEnding) ? savedEnding : defaultEnding;
  }

  loadCut();
  window.addEventListener("hashchange", () => {
    loadCut();
    clearShareFeedback();
  });

  for (const line of [lighthouse, moon]) {
    line.addEventListener("input", clearShareFeedback);
  }
  ending.addEventListener("change", clearShareFeedback);

  share.addEventListener("click", async () => {
    const url = new URL(sceneURL);
    url.hash = new URLSearchParams({
      cut: "1",
      lighthouse: lighthouse.value,
      moon: moon.value,
      ending: ending.value,
    }).toString();

    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = copied;
    } catch {
      link.value = url.href;
      field.hidden = false;
      link.focus();
      link.select();
      status.textContent = fallback;
    }
  });

  share.hidden = false;
})();
