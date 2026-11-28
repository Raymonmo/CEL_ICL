const runs = [...document.querySelectorAll(".experiment")];
const continuous = document.getElementById("continuous");

runs.forEach((run, index) => {
  const video = run.querySelector("video");
  const steps = [...run.querySelectorAll("[data-start]")];

  function markCurrentStep() {
    for (const [i, button] of steps.entries()) {
      const start = Number(button.dataset.start);
      const end = steps[i + 1] ? Number(steps[i + 1].dataset.start) : Infinity;
      if (video.currentTime >= start && video.currentTime < end) {
        button.setAttribute("aria-current", "step");
      } else {
        button.removeAttribute("aria-current");
      }
    }
  }

  for (const button of steps) {
    button.addEventListener("click", () => {
      // Browsers retain this seek as the default start position until metadata loads.
      video.currentTime = Number(button.dataset.start);
      video.play().catch(() => video.focus());
    });
  }

  video.addEventListener("play", () => {
    for (const otherRun of runs) {
      if (otherRun !== run) otherRun.querySelector("video").pause();
    }
    markCurrentStep();
  });
  video.addEventListener("timeupdate", markCurrentStep);
  video.addEventListener("seeked", markCurrentStep);
  video.addEventListener("ended", async () => {
    const next = runs[index + 1];
    if (!continuous.checked || !next) return;
    const nextVideo = next.querySelector("video");
    nextVideo.currentTime = 0;
    try {
      await nextVideo.play();
      next.scrollIntoView({ block: "start" });
    } catch {
      nextVideo.focus();
    }
  });
  run.querySelector(".source").addEventListener("click", () => video.pause());
});
