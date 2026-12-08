function createBirthdayIntro({ name, reducedMotion }) {
  const scene = document.getElementById("birthday-intro");
  const canvas = document.getElementById("intro-particles");
  const ctx = canvas.getContext("2d");
  const greeting = document.getElementById("intro-greeting");
  const lines = [...greeting.querySelectorAll(".intro-line")];
  const day = document.getElementById("intro-day");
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
  const dateRollStarts = 9.42;
  const dissolveAt = 11.32;
  const centerAt = 12.27;
  const handoffAt = 15.65;
  const gold = ["#f9c476", "#ffe0a0", "#ffe9c1", "#fff1d8", "#fff9ed"];

  let width, height, pixels, scale, rootX, rootY, lowPosition;
  let pointGrid, dotKernels, glowImage;
  let letterPoints, datePositions, dateParticles, dateBox, pollenPoints, plantDust, shownRows = 0;
  let frameId = 0, began = 0, stillSince, active = false;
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

  function setGreetingPosition(position) {
    greeting.style.top = position * 100 + "%";
  }

  function measurePoints(box, parts, text, seedOffset) {
    const density = 2.5;
    mask.width = Math.max(1, Math.ceil(box.width * density));
    mask.height = Math.max(1, Math.ceil(box.height * density));
    ink.setTransform(density, 0, 0, density, 0, 0);
    ink.fillStyle = "#fff";
    ink.textAlign = "center";
    for (const { bounds, font, value } of parts) {
      ink.font = font;
      const metrics = ink.measureText("Mg");
      const baseline = bounds.top - box.top + (bounds.height +
        (metrics.fontBoundingBoxAscent ?? bounds.height * .75) -
        (metrics.fontBoundingBoxDescent ?? bounds.height * .25)) / 2;
      ink.fillText(text ?? value, bounds.left + bounds.width / 2 - box.left, baseline);
    }

    const { data } = ink.getImageData(0, 0, mask.width, mask.height);
    const step = Math.max(1.42, Math.min(2.32, parts[0].size / 17));
    const points = [];
    for (let y = step / 2; y < box.height; y += step) {
      for (let x = step / 2; x < box.width; x += step) {
        const at = (Math.floor(y * density) * mask.width + Math.floor(x * density)) * 4 + 3;
        const coverage = data[at] / 255;
        if (coverage < .26) continue;
        const seed = points.length + seedOffset;
        points.push({
          x: box.left + x, y: box.top + y,
          size: step * (.55 + random(seed + 401) * .27),
          color: gold[Math.floor(random(seed + 238) * gold.length)],
          brightness: (.86 + random(seed + 41) * .14) * (.61 + .39 * coverage),
          phase: random(seed + 441) * Math.PI * 2,
          sparkle: random(seed + 1301) > .91
        });
      }
    }
    return points;
  }

  function textPart(element) {
    const style = getComputedStyle(element);
    return {
      bounds: element.getBoundingClientRect(),
      font: style.fontWeight + " " + style.fontSize + " " + style.fontFamily,
      size: parseFloat(style.fontSize),
      value: element.textContent
    };
  }

  function measureGreeting() {
    const dayPart = textPart(day);
    dateBox = dayPart.bounds;
    const digits = Array.from({ length: 31 }, (_, i) =>
      measurePoints(dateBox, [dayPart], String(i + 1).padStart(2, "0"), 9301 + i * 139));
    // Each numeral repositions the same particles that landed as 01.
    const count = Math.max(...digits.map(points => points.length));
    const fallback = digits.find(points => points.length);
    datePositions = digits.map(points => {
      const shape = points.length ? points : fallback;
      return Array.from({ length: count }, (_, i) => shape[Math.floor(i * shape.length / count)]);
    });
    dateParticles = datePositions[0].map(point => ({ ...point }));
    letterPoints = lines.map((line, row) => {
      const parts = [...line.querySelectorAll("[data-letter-part]")].filter(part => part !== day);
      return measurePoints(line.getBoundingClientRect(), parts.map(textPart), null, row * 3100);
    });

    const sources = plant.pollenSources(lettering[0].release);
    pollenPoints = [letterPoints[0], letterPoints[1].concat(dateParticles), letterPoints[2]];
    pollenPoints.forEach((line, row) => line.forEach((point, i) => {
      const seed = i + row * 3100;
      const source = sources[seed % sources.length];
      Object.assign(point, {
        sx: rootX + (source.x + (random(seed + 61) - .5) * 18) * scale,
        sy: rootY + (source.y + (random(seed + 32) - .5) * 13) * scale,
        gatherX: rootX + (random(seed + 9) - .5) * 56 * scale,
        gatherY: mix(rootY, point.y, .19 + .20 * random(seed + 12)),
        delay: random(seed + 721) * .38,
        arrival: lettering[row].formed - random(seed + 362) * .15,
        drift: (random(seed + 81) - .5) * 74 * scale
      });
    }));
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
    fitPlantPoints();
    plantDust = null;
    greeting.style.removeProperty("--intro-date-scale");
    const dateWidth = lines[1].offsetWidth;
    if (dateWidth > width - 30) greeting.style.setProperty("--intro-date-scale", (width - 30) / dateWidth);
    const gap = height * (width < height ? .050 : .034);
    lowPosition = Math.min(.827, (rootY + gap + greeting.offsetHeight / 2) / height);
    setGreetingPosition(lowPosition);
    measureGreeting();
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

  function drawLetterPoint(dot, x, y, time, gain = 1) {
    const size = Math.max(1, Math.round(dot.size * pixels)) / pixels;
    const left = Math.round(x * pixels - size * pixels / 2) / pixels;
    const top = Math.round(y * pixels - size * pixels / 2) / pixels;
    const glint = dot.sparkle ? Math.max(0, Math.sin(time * 2.6 + dot.phase)) ** 7 : 0;
    ctx.fillStyle = dot.color;
    if (glint > .22) {
      ctx.globalAlpha = gain * glint * .15;
      ctx.fillRect(left - size * .60, top - size * .60, size * 2.2, size * 2.2);
    }
    ctx.globalAlpha = gain * Math.min(1, dot.brightness + glint * .33);
    ctx.fillRect(left, top, size, size);
  }

  function drawPollen(row, time) {
    const { release } = lettering[row];
    if (time < release) return;
    for (const dot of pollenPoints[row]) {
      const t = clamp((time - release - dot.delay) / (dot.arrival - release - dot.delay));
      if (t <= 0) continue;
      const fall = clamp(t / .64);
      const settle = ease((t - .58) / .42);
      const curl = Math.sin(dot.phase + t * 11) * Math.sin(Math.PI * t);
      const x = mix(mix(dot.sx, dot.gatherX, ease(fall)), dot.x, settle) + dot.drift * curl * .45;
      const y = mix(mix(dot.sy, dot.gatherY, fall ** 1.35), dot.y, settle);
      if (fall < 1) {
        ctx.globalAlpha = (1 - fall) * Math.min(1, t * 8) * .25;
        ctx.fillStyle = dot.color;
        ctx.fillRect(x, y - dot.size, dot.size * .72, dot.size * 1.8);
      }
      drawLetterPoint(dot, x, y, time, Math.min(1, t * 9) * (.72 + .28 * settle));
    }
  }

  function drawDate(time, shift, still) {
    const advance = ease((time - dateRollStarts) / .86);
    const back = ease((time - dateRollStarts - 1.10) / .62);
    const value = still ? 21 : mix(1 + 30 * advance, 21, back);
    const dayNumber = Math.floor(value);
    const slide = value - dayNumber;
    const current = datePositions[dayNumber - 1];
    if (!slide) {
      dateParticles.forEach((dot, i) => drawLetterPoint(dot, current[i].x, current[i].y + shift, time));
      return;
    }

    const next = datePositions[dayNumber];
    const travel = slide * dateBox.height;
    ctx.save();
    ctx.beginPath();
    ctx.rect(dateBox.left, dateBox.top + shift, dateBox.width, dateBox.height);
    ctx.clip();
    dateParticles.forEach((dot, i) => {
      const above = current[i];
      const below = next[i];
      const rollingOut = above.y - travel >= dateBox.top;
      const point = rollingOut ? above : below;
      const wrap = rollingOut ? 0 : dateBox.height;
      drawLetterPoint(dot, point.x, point.y + shift + wrap - travel, time);
    });
    ctx.restore();
  }

  function drawGreeting(time, shift, still) {
    for (let row = 0; row < letterPoints.length; row++) {
      if (!still && time < lettering[row].formed) {
        drawPollen(row, time);
        continue;
      }
      const shimmerTime = still ? 0 : time;
      for (const dot of letterPoints[row]) drawLetterPoint(dot, dot.x, dot.y + shift, shimmerTime);
      if (row === 1) drawDate(shimmerTime, shift, still);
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
    const position = still ? .50 : mix(lowPosition, .50, ease((time - centerAt) / 1.39));
    const shift = (position - lowPosition) * height;
    setGreetingPosition(position);

    if (!still) {
      drawRain(time);
      drawPlant(time);
    }
    drawGreeting(time, shift, still);
    const visibleRows = still ? lines.length : lettering.filter(({ formed }) => time >= formed).length;
    if (visibleRows !== shownRows) {
      shownRows = visibleRows;
      lines.forEach((line, i) => line.setAttribute("aria-hidden", String(i >= shownRows)));
    }

    if (still ? now - stillSince >= 950 : time >= handoffAt) {
      const source = still ? [] : letterPoints.flat().map(({ x, y, color, size }) => ({ x, y: y + shift, color, size }));
      if (!still) dateParticles.forEach(({ color, size }, i) => {
        const { x, y } = datePositions[20][i];
        source.push({ x, y: y + shift, color, size });
      });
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
    lines.forEach(line => line.setAttribute("aria-hidden", "true"));
    shownRows = 0;
  }

  function start({ background, end }) {
    stop();
    scene.classList.remove("hide");
    drawRain = background;
    onEnd = end;
    stillSince = undefined;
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
