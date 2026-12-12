(() => {
  // Prevent duplicate controls if this script is ever included twice.
  if (window.__vhsAudioInstalled) return;
  window.__vhsAudioInstalled = true;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "TAPE AUDIO: OFF";
  button.setAttribute("aria-label", "Toggle VHS background audio");

  Object.assign(button.style, {
    position: "fixed",
    right: "14px",
    bottom: "14px",
    zIndex: "99999",
    padding: "10px 13px",
    background: "#090909",
    color: "#bd7777",
    border: "1px solid #653333",
    font: "11px monospace",
    letterSpacing: "1px",
    cursor: "pointer",
    opacity: ".92"
  });

  document.body.appendChild(button);

  const tape = new Audio("./dewyproductions2022-real-vhs-169982.mp3");
  tape.loop = true;
  tape.preload = "auto";
  tape.volume = 0.75;

  let enabled = false;

  function showOn() {
    button.textContent = "TAPE AUDIO: ON";
    button.style.color = "#a8d28b";
    button.style.borderColor = "#526d3d";
  }

  function showOff() {
    button.textContent = "TAPE AUDIO: OFF";
    button.style.color = "#bd7777";
    button.style.borderColor = "#653333";
  }

  async function turnOn() {
    enabled = true;
    try {
      localStorage.setItem("vhsAudioEnabled", "yes");
    } catch (error) {}

    try {
      await tape.play();
      showOn();
    } catch (error) {
      // Browsers may block autoplay until the visitor clicks.
      button.textContent = "TAPE AUDIO: CLICK TO START";
      button.style.color = "#d7b56d";
      button.style.borderColor = "#76602e";
    }
  }

  function turnOff() {
    enabled = false;
    tape.pause();
    try {
      localStorage.removeItem("vhsAudioEnabled");
    } catch (error) {}
    showOff();
  }

  button.addEventListener("click", () => {
    if (enabled && !tape.paused) {
      turnOff();
    } else {
      turnOn();
    }
  });

  tape.addEventListener("playing", showOn);
  tape.addEventListener("error", () => {
    button.textContent = "TAPE FILE NOT FOUND";
    button.style.color = "#e07878";
    button.style.borderColor = "#8a3030";
  });

  // Remember the visitor's preference between pages.
  try {
    if (localStorage.getItem("vhsAudioEnabled") === "yes") {
      turnOn();
    }
  } catch (error) {}
})();
