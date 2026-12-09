(() => {
  if (window.__vhsAudioInstalled) return;
  window.__vhsAudioInstalled = true;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "TAPE AUDIO: OFF";
  button.setAttribute("aria-label", "Toggle VHS background audio");
  Object.assign(button.style, {
    position: "fixed", right: "14px", bottom: "14px", zIndex: "99999",
    padding: "9px 12px", background: "#090909", color: "#bd7777",
    border: "1px solid #653333", font: "11px monospace",
    letterSpacing: "1px", cursor: "pointer", opacity: ".88"
  });
  document.body.appendChild(button);

  let audioContext, master, hissGain, humGain, noiseSource, humOscillator;
  let enabled = false;
  let popTimer;

  function makeNoise(ctx) {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.32;
    }
    return buffer;
  }

  function startAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      button.textContent = "AUDIO NOT SUPPORTED";
      return;
    }

    audioContext = audioContext || new AudioContextClass();
    audioContext.resume().catch(() => { button.textContent = "TAPE AUDIO: CLICK"; });

    master = audioContext.createGain();
    master.gain.value = 0.24;
    master.connect(audioContext.destination);

    const noise = audioContext.createBufferSource();
    noise.buffer = makeNoise(audioContext);
    noise.loop = true;

    const filter = audioContext.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2100;
    filter.Q.value = 0.65;

    hissGain = audioContext.createGain();
    hissGain.gain.value = 0.12;

    noise.connect(filter);
    filter.connect(hissGain);
    hissGain.connect(master);
    noise.start();
    noiseSource = noise;

    humOscillator = audioContext.createOscillator();
    humOscillator.type = "sine";
    humOscillator.frequency.value = 58;
    humGain = audioContext.createGain();
    humGain.gain.value = 0.035;
    humOscillator.connect(humGain);
    humGain.connect(master);
    humOscillator.start();

    popTimer = window.setInterval(() => {
      if (!enabled || !audioContext) return;
      if (Math.random() > 0.72) {
        const pop = audioContext.createBufferSource();
        const popBuffer = audioContext.createBuffer(1, Math.floor(audioContext.sampleRate * 0.035), audioContext.sampleRate);
        const samples = popBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) {
          samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
        }
        const popGain = audioContext.createGain();
        popGain.gain.setValueAtTime(0.0001, audioContext.currentTime);
        popGain.gain.exponentialRampToValueAtTime(0.045, audioContext.currentTime + 0.003);
        popGain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.035);
        pop.buffer = popBuffer;
        pop.connect(popGain);
        popGain.connect(master);
        pop.start();
      }
    }, 1800);
  }

  function stopAudio() {
    if (noiseSource) noiseSource.stop();
    if (humOscillator) humOscillator.stop();
    if (popTimer) window.clearInterval(popTimer);
    if (audioContext) audioContext.close();
    audioContext = null;
    noiseSource = null;
    humOscillator = null;
    master = null;
    enabled = false;
  }

  button.addEventListener("click", () => {
    if (!enabled) {
      enabled = true;
      try { localStorage.setItem("vhsAudioEnabled", "yes"); } catch (e) {}
      startAudio();
      button.textContent = "TAPE AUDIO: ON";
      button.style.color = "#a8d28b";
      button.style.borderColor = "#526d3d";
    } else {
      stopAudio();
      try { localStorage.removeItem("vhsAudioEnabled"); } catch (e) {}
      button.textContent = "TAPE AUDIO: OFF";
      button.style.color = "#bd7777";
      button.style.borderColor = "#653333";
    }
  });

  try {
    if (localStorage.getItem("vhsAudioEnabled") === "yes") {
      enabled = true;
      startAudio();
      button.textContent = "TAPE AUDIO: ON";
      button.style.color = "#a8d28b";
      button.style.borderColor = "#526d3d";
    }
  } catch (e) {}
})();