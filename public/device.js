// The public site and the optional size-testing page share the same phone.
(() => {
  const screen = document.getElementById("screen");
  const site = document.getElementById("root");
  const desktop = window.matchMedia(
    "(min-width: 640px) and (min-height: 540px), (min-width: 640px) and (pointer: fine)",
  );
  // The size-testing page already supplies a frame around the app.
  const embedded = window.self !== window.top;
  if (site && embedded) return;

  screen.insertAdjacentHTML(
    "afterbegin",
    `<div id="status" aria-hidden="true">
            <time></time>
            <div id="camera"></div>
            <svg width="69" height="15" viewBox="0 0 69 15" fill="currentColor">
              <rect x="0" y="9" width="3" height="5" rx="1" />
              <rect x="4.5" y="6" width="3" height="8" rx="1" />
              <rect x="9" y="3" width="3" height="11" rx="1" />
              <rect x="13.5" y="1" width="3" height="13" rx="1" />
              <path
                d="M22 5Q30 .1 38 5M25 8Q30 5 35 8M28 11Q30 10 32 11"
                stroke="currentColor"
                stroke-width="2.3"
                fill="none"
              />
              <rect
                x="43"
                y="2"
                width="23"
                height="11"
                rx="3"
                stroke="currentColor"
                fill="none"
              />
              <rect x="44.8" y="3.8" width="19.4" height="7.4" rx="1.5" />
              <path d="M67.5 5v5q3-2.5 0-5" />
            </svg>
          </div>`,
  );
  screen.insertAdjacentHTML(
    "beforeend",
    '<div id="home" aria-hidden="true"></div>',
  );
  function clock() {
    document.querySelector("time").textContent = new Date()
      .toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
        hourCycle: "h12",
      })
      .replace(/\s*(am|pm)$/i, "");
  }
  clock();
  setInterval(clock, 10000);

  if (!site) return;
  const device = document.getElementById("device");
  function fit() {
    document.body.classList.toggle("framed", desktop.matches);
    device.style.setProperty(
      "--zoom",
      Math.min(1, (window.innerHeight - 44) / 874) + "",
    );
  }
  window.addEventListener("resize", fit);
  fit();
  if (new URLSearchParams(location.search).get("session") === "demo")
    document.getElementById("demo").hidden = false;
  if (location.hostname === "localhost")
    document.getElementById("preview").hidden = false;
})();
