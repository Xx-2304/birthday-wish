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
  const plantInk = plantLayer.getContext("2d", { willReadFrequently: true });
  const glowLayer = document.createElement("canvas");
  const glowInk = glowLayer.getContext("2d");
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
  let pointGrid, dotKernels, glowImage;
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
    fitPlantPoints();
    plantDust = null;
    greeting.style.removeProperty("--intro-date-scale");
    const dateWidth = lines[1].offsetWidth;
    if (dateWidth > width - 30) greeting.style.setProperty("--intro-date-scale", (width - 30) / dateWidth);
    setGreetingPosition(lowPosition);
    letterPoints = measureLetters(true);
  }

  function fitPlantPoints() {
    const spacing = Math.min(4.35, Math.max(2.2, scale * 3.4));
    plantLayer.width = Math.max(1, Math.ceil(plantBox.width * scale / spacing));
    plantLayer.height = Math.max(1, Math.ceil(plantBox.height * scale / spacing));
    glowLayer.width = Math.max(1, Math.ceil(plantBox.width * scale * pixels));
    glowLayer.height = Math.max(1, Math.ceil(plantBox.height * scale * pixels));
    glowImage = glowInk.createImageData(glowLayer.width, glowLayer.height);
    const colWidth = glowLayer.width / plantLayer.width;
    const rowHeight = glowLayer.height / plantLayer.height;

    // Give each cell a steady position and brightness so growth reads as a field of lights.
    const dotRadii = [.32, .39, .46].map(radius => radius * Math.min(colWidth, rowHeight));
    const margin = Math.ceil(dotRadii[2] + .66);
    dotKernels = dotRadii.map(radius => {
      const patch = [];
      for (let y = -margin; y <= margin; y++) {
        for (let x = -margin; x <= margin; x++) {
          const distance = Math.hypot(x, y);
          const alpha = distance === 0 ? 1 : .43 * clamp(radius + .66 - distance) ** 1.43;
          if (alpha > .025) patch.push({ x, y, alpha });
        }
      }
      return patch;
    });
    pointGrid = Array.from({ length: plantLayer.width * plantLayer.height }, (_, i) => {
      const col = i % plantLayer.width, row = Math.floor(i / plantLayer.width);
      return {
        x: Math.floor((col + .5 + (random(i + 133) - .5) * .25) * colWidth),
        y: Math.floor((row + .5 + (random(i + 721) - .5) * .22) * rowHeight),
        brightness: .73 + .27 * random(i + 47),
        size: Math.floor(random(i + 532) * dotKernels.length),
        phase: random(i - 21) * 2 * Math.PI,
        flicker: random(i + 860) > .91
      };
    });
  }

  function paintPlant(time, dust) {
    const { width: cols, height: rows } = plantLayer;
    plantInk.setTransform(1, 0, 0, 1, 0, 0);
    plantInk.clearRect(0, 0, cols, rows);
    const sx = cols / plantBox.width, sy = rows / plantBox.height;
    plantInk.setTransform(sx, 0, 0, sy, -plantBox.x * sx, -plantBox.y * sy);
    plant.draw(plantInk, time);

    const source = plantInk.getImageData(0, 0, cols, rows).data;
    const light = glowImage.data;
    const { width: w, height: h } = glowImage;
    light.fill(0);
    for (let i = 0; i < pointGrid.length; i++) {
      const from = i * 4;
      const coverage = source[from + 3] / 255;
      if (coverage < .12) continue;
      const point = pointGrid[i];
      const twinkle = point.flicker ? .21 * Math.sin(time * 4.8 + point.phase) : 0;
      const alpha = clamp(coverage ** .64 * (point.brightness + twinkle));
      const red = Math.min(255, source[from] * 1.52 + 43);
      const green = Math.min(255, source[from + 1] * 1.60 + 48);
      const blue = Math.min(255, source[from + 2] * 1.31 + 31);
      for (const pixel of dotKernels[point.size]) {
        const x = point.x + pixel.x, y = point.y + pixel.y;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const to = (y * w + x) * 4;
        const intensity = 255 * alpha * pixel.alpha;
        if (light[to + 3] >= intensity) continue;
        light[to] = red;
        light[to + 1] = green;
        light[to + 2] = blue;
        light[to + 3] = intensity;
      }
      if (dust && alpha > .4 && random(i + 18) > .37) {
        dust.push({
          x: point.x / pixels, y: point.y / pixels, phase: point.phase,
          color: "rgb(" + (red | 0) + "," + (green | 0) + "," + (blue | 0) + ")",
          delay: point.y / h * .72 + random(i + 71) * .24,
          dx: (random(i + 28) - .5) * 167 * scale,
          dy: (77 + random(i + 881) * 171) * scale,
          size: .70 + point.size * .31, alpha
        });
      }
    }
    glowInk.putImageData(glowImage, 0, 0);
  }

  function drawPlant(time) {
    if (time > dissolveAt + 2.22) return;
    const x = Math.round((rootX + plantBox.x * scale) * pixels) / pixels;
    const y = Math.round((rootY + plantBox.y * scale) * pixels) / pixels;
    const w = glowLayer.width / pixels;
    const h = glowLayer.height / pixels;
    if (time < dissolveAt) {
      paintPlant(time);
      ctx.drawImage(glowLayer, x, y, w, h);
      return;
    }
    if (!plantDust) {
      plantDust = [];
      paintPlant(dissolveAt, plantDust);
    }
    const elapsed = time - dissolveAt;
    const bands = 24;
    for (let i = 0; i < bands; i++) {
      const sy = Math.round(i * glowLayer.height / bands);
      const end = Math.round((i + 1) * glowLayer.height / bands);
      const band = end - sy;
      if (!band) continue;
      ctx.globalAlpha = 1 - ease((elapsed - i / bands * .81) / .55);
      ctx.drawImage(glowLayer, 0, sy, glowLayer.width, band, x, y + sy / pixels, w, band / pixels);
    }
    for (const dot of plantDust) {
      const t = (elapsed - dot.delay) / 1.24;
      if (t <= 0 || t >= 1) continue;
      ctx.globalAlpha = Math.sin(t * Math.PI) ** .85 * dot.alpha;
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
