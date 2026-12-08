function createBirthdayIntro({ name, reducedMotion }) {
  const scene = document.getElementById("birthday-intro");
  const canvas = document.getElementById("intro-particles");
  const ctx = canvas.getContext("2d");
  const greeting = document.getElementById("intro-greeting");
  const lines = [...greeting.querySelectorAll(".intro-line")];
  const day = document.getElementById("intro-day");
  const reel = day.firstElementChild;
  document.getElementById("intro-name").textContent = name;

  const plant = createStrawberryPlant();
  const plantLayer = document.createElement("canvas");
  const plantInk = plantLayer.getContext("2d");
  const mask = document.createElement("canvas");
  const ink = mask.getContext("2d", { willReadFrequently: true });
  const plantBox = { x: -275, y: -383, width: 550, height: 410 };

  // These are elapsed seconds from the opening of the scene.
  const lettering = [
    { release: 7.16, formed: 8.74 },
    { release: 7.65, formed: 9.38 },
    { release: 8.26, formed: 9.93 }
  ];
  const dateRollStarts = 8.62;
  const dissolveAt = 11.32;
  const centerAt = 12.27;
  const handoffAt = 15.65;
  const gold = ["#dfac59", "#efcb78", "#ffe0a4", "#fff0c4", "#fff7e8"];

  let width, height, pixels, scale, rootX, rootY, lowPosition;
  let letterPoints, plantDust, shownRows = 0;
  let frameId = 0, began = 0, stillSince, active = false, lastDay;
  let drawRain, onEnd;

  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }
  function random(seed) {
    const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function setDay(value) {
    const n = Math.floor(value);
    if (lastDay !== n) {
      reel.children[0].textContent = String(n).padStart(2, "0");
      reel.children[1].textContent = String(Math.min(n + 1, 31)).padStart(2, "0");
      lastDay = n;
    }
    reel.style.transform = "translateY(" + (-50 * (value - n)) + "%)";
  }

  function setGreetingPosition(position) {
    greeting.style.top = position * 100 + "%";
  }

  function measureLetters(withSources) {
    const sources = withSources ? plant.pollenSources(lettering[0].release) : [];
    return lines.map((line, row) => {
      const box = line.getBoundingClientRect();
      mask.width = Math.max(1, Math.ceil(box.width));
      mask.height = Math.max(1, Math.ceil(box.height));
      ink.fillStyle = "#fff";
      ink.textAlign = "center";
      for (const part of line.querySelectorAll("[data-letter-part]")) {
        const bounds = part.getBoundingClientRect();
        const style = getComputedStyle(part);
        ink.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
        const metrics = ink.measureText("Mg");
        const baseline = bounds.top - box.top + (bounds.height +
          (metrics.fontBoundingBoxAscent ?? bounds.height * .75) -
          (metrics.fontBoundingBoxDescent ?? bounds.height * .25)) / 2;
        ink.fillText(part === day ? "21" : part.textContent, bounds.left + bounds.width / 2 - box.left, baseline);
      }
      const { data } = ink.getImageData(0, 0, mask.width, mask.height);
      const step = Math.max(1.55, Math.min(width, height) / 358);
      const points = [];
      for (let y = step / 2; y < box.height; y += step) {
        for (let x = step / 2; x < box.width; x += step) {
          if (data[(Math.floor(y) * mask.width + Math.floor(x)) * 4 + 3] < 108) continue;
          const seed = points.length + row * 2400;
          const point = {
            x: box.left + x, y: box.top + y, size: step * (.44 + random(seed + 401) * .50),
            color: gold[seed % gold.length]
          };
          if (withSources) {
            const source = sources[seed % sources.length];
            point.sx = rootX + source.x * scale + (random(seed + 61) - .5) * 18 * scale;
            point.sy = rootY + source.y * scale + (random(seed + 32) - .5) * 13 * scale;
            point.gatherX = rootX + (random(seed + 9) - .5) * 56 * scale;
            point.gatherY = mix(rootY, point.y, .19 + .20 * random(seed + 12));
            point.delay = random(seed + 721) * .38;
            point.phase = random(seed + 441) * Math.PI * 2;
            point.drift = (random(seed + 81) - .5) * 74 * scale;
          }
          points.push(point);
        }
      }
      return points;
    });
  }

  function fit() {
    width = scene.clientWidth;
    height = scene.clientHeight;
    pixels = Math.min(window.devicePixelRatio || 1, 1.8);
    canvas.width = Math.round(width * pixels);
    canvas.height = Math.round(height * pixels);
    scale = Math.min(width / (width < height ? 570 : 970), height / 530, 2.25);
    rootX = width * .5;
    rootY = Math.min(height * .70, height * .56 + 88 * scale);
    lowPosition = width < height ? .774 : .827;
    plantLayer.width = Math.ceil(plantBox.width * scale * pixels);
    plantLayer.height = Math.ceil(plantBox.height * scale * pixels);
    plantDust = null;
    greeting.style.removeProperty("--intro-date-scale");
    const dateWidth = lines[1].offsetWidth;
    if (dateWidth > width - 30) greeting.style.setProperty("--intro-date-scale", (width - 30) / dateWidth);
    setGreetingPosition(lowPosition);
    letterPoints = measureLetters(true);
  }

  function paintPlant(time) {
    plantInk.setTransform(1, 0, 0, 1, 0, 0);
    plantInk.clearRect(0, 0, plantLayer.width, plantLayer.height);
    const resolution = scale * pixels;
    plantInk.setTransform(resolution, 0, 0, resolution, -plantBox.x * resolution, -plantBox.y * resolution);
    plant.draw(plantInk, time);
  }

  function samplePlant() {
    paintPlant(dissolveAt);
    const { width: w, height: h } = plantLayer;
    const { data } = plantInk.getImageData(0, 0, w, h);
    const dots = [];
    const step = Math.max(2, Math.round(2.7 * pixels * Math.max(.75, scale)));
    for (let row = 0; row < h; row += step) {
      for (let col = 0; col < w; col += step) {
        const seed = row * w + col;
        const px = Math.min(w - 1, col + Math.floor(random(seed) * step));
        const py = Math.min(h - 1, row + Math.floor(random(seed + 58) * step));
        const at = (py * w + px) * 4;
        if (data[at + 3] < 110 || random(seed + 18) < .31) continue;
        const color = "rgb(" + Math.min(255, data[at] + 31) + "," +
          Math.min(255, data[at + 1] + 24) + "," + Math.min(255, data[at + 2] + 12) + ")";
        dots.push({
          x: px / pixels, y: py / pixels, color, phase: random(seed + 324) * 6.28,
          delay: py / h * .64 + random(seed + 71) * .32,
          dx: (random(seed + 28) - .5) * 175 * scale,
          dy: (78 + random(seed + 881) * 173) * scale,
          size: .66 + random(seed + 79) * 1.42
        });
      }
    }
    return dots;
  }

  function drawPlant(time) {
    if (time > dissolveAt + 2.22) return;
    const x = rootX + plantBox.x * scale;
    const y = rootY + plantBox.y * scale;
    const w = plantLayer.width / pixels;
    const h = plantLayer.height / pixels;
    if (time < dissolveAt) {
      paintPlant(time);
      ctx.drawImage(plantLayer, x, y, w, h);
      return;
    }
    plantDust ??= samplePlant();
    const elapsed = time - dissolveAt;
    const bands = 24;
    for (let i = 0; i < bands; i++) {
      const sy = Math.round(i * plantLayer.height / bands);
      const end = Math.round((i + 1) * plantLayer.height / bands);
      const band = end - sy;
      if (!band) continue;
      ctx.globalAlpha = 1 - ease((elapsed - i / bands * .81) / .55);
      ctx.drawImage(plantLayer, 0, sy, plantLayer.width, band, x, y + sy / pixels, w, band / pixels);
    }
    for (const dot of plantDust) {
      const t = (elapsed - dot.delay) / 1.24;
      if (t <= 0 || t >= 1) continue;
      ctx.globalAlpha = Math.sin(t * Math.PI) ** .85 * .82;
      ctx.fillStyle = dot.color;
      ctx.fillRect(x + dot.x + dot.dx * t + Math.sin(dot.phase + t * 7) * t * 9,
        y + dot.y + dot.dy * t ** 1.56, dot.size, dot.size * (1 + .8 * t));
    }
    ctx.globalAlpha = 1;
  }

  function drawPollen(time) {
    for (let row = 0; row < lettering.length; row++) {
      const { release, formed } = lettering[row];
      if (time < release || time > formed + .28) continue;
      const seal = 1 - ease((time - formed + .07) / .35);
      for (const dot of letterPoints[row]) {
        const t = clamp((time - release - dot.delay) / (formed - release - dot.delay));
        if (t <= 0) continue;
        const fall = clamp(t / .65);
        const settle = ease((t - .59) / .41);
        const curl = Math.sin(dot.phase + t * 11) * Math.sin(Math.PI * t);
        const x = mix(mix(dot.sx, dot.gatherX, ease(fall)), dot.x, settle) + dot.drift * curl * .45;
        const y = mix(mix(dot.sy, dot.gatherY, fall ** 1.35), dot.y, settle);
        ctx.globalAlpha = Math.min(1, t * 8) * seal * (.77 + .23 * settle);
        ctx.fillStyle = dot.color;
        ctx.fillRect(x - dot.size / 2, y - dot.size / 2, dot.size, dot.size * (1.8 - .8 * settle));
      }
    }
    ctx.globalAlpha = 1;
  }

  function render(now) {
    if (!active) return;
    const still = reducedMotion.matches;
    if (still) stillSince ??= now;
    else stillSince = undefined;
    const time = (now - began) / 1000;
    ctx.setTransform(pixels, 0, 0, pixels, 0, 0);
    ctx.clearRect(0, 0, width, height);
    setGreetingPosition(still ? .50 : mix(lowPosition, .50, ease((time - centerAt) / 1.39)));

    if (!still) {
      drawRain(time);
      drawPlant(time);
      drawPollen(time);
    }

    const daySweep = ease((time - dateRollStarts) / .49);
    const dayReturn = ease((time - dateRollStarts - .53) / .36);
    const displayDay = time >= dateRollStarts + .9 || still ? 21 : mix(1 + 30 * daySweep, 21, dayReturn);
    setDay(displayDay);
    const visibleRows = still ? lines.length : lettering.filter(({ formed }) => time >= formed - .08).length;
    if (visibleRows !== shownRows) {
      shownRows = visibleRows;
      lines.forEach((line, i) => line.classList.toggle("visible", i < shownRows));
    }

    if (still ? now - stillSince >= 950 : time >= handoffAt) {
      const source = still ? [] : measureLetters(false).flat();
      active = false;
      frameId = 0;
      onEnd(source);
      return;
    }
    frameId = requestAnimationFrame(render);
  }

  function stop() {
    active = false;
    cancelAnimationFrame(frameId);
    frameId = 0;
    scene.classList.add("hide");
    scene.classList.remove("fading");
    lines.forEach(line => line.classList.remove("visible"));
    shownRows = 0;
  }

  function start({ background, end }) {
    stop();
    scene.classList.remove("hide");
    drawRain = background;
    onEnd = end;
    stillSince = undefined;
    setDay(1);
    fit();
    active = true;
    began = performance.now();
    frameId = requestAnimationFrame(render);
  }

  addEventListener("resize", () => {
    if (active) fit();
  });
  return { start, stop, fade() { scene.classList.add("fading"); } };
}
