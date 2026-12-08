function createBirthdayIntro({ name, reducedMotion }) {
  const scene = document.getElementById("birthday-intro");
  const canvas = document.getElementById("intro-particles");
  const ctx = canvas.getContext("2d");
  const lines = [...scene.querySelectorAll(".intro-line")];
  const nameText = document.getElementById("intro-name");
  const day = document.getElementById("intro-day");
  const reel = day.firstElementChild;
  nameText.textContent = name;

  const mask = document.createElement("canvas");
  const ink = mask.getContext("2d", { willReadFrequently: true });
  const clamp = t => Math.max(0, Math.min(1, t));
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  function random(seed) {
    const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  const stalks = [
    { end: [-142, -224], bend: -52, at: .44, leaf: -.92, size: .84, flower: 2.70 },
    { end: [ 137, -264], bend:  49, at: .60, leaf:  .98, size: .93, flower: 2.96 },
    { end: [ -92, -326], bend: -32, at: .28, leaf: -.72, size: 1.1, flower: 2.42 },
    { end: [  79, -340], bend:  29, at: .38, leaf:  .71, size: 1.05, flower: 2.55 },
    { end: [  -9, -383], bend:  -7, at: .08, leaf: -.35, size: 1.13, flower: 2.25 },
    { end: [ 187, -137], bend:  61, at: .29, leaf: 1.45, size: 1.03 },
    { end: [-181, -114], bend: -66, at: .36, leaf: -1.37, size: 1.04 }
  ];
  const fruiting = stalks.filter(stalk => stalk.flower);
  const colors = {
    stem: ["#305942", "#3d774b", "#619950", "#86b45c", "#b6d978"],
    leaf: ["#254a3e", "#3e6d46", "#5d964f", "#83b456", "#a9cc72", "#d1e396"],
    petal: ["#c48691", "#deb3ad", "#f5daca", "#fff0db", "#fff7e8"],
    pollen: ["#e9aa73", "#efc379", "#f7d999", "#fff0be", "#fff3db"],
    greenFruit: ["#52653a", "#779347", "#a9b85f", "#dce196"],
    redFruit: ["#6f2035", "#aa344a", "#d84b60", "#f37481", "#ffad9f"]
  };

  function stalkPoint(stalk, t) {
    const [x, y] = stalk.end;
    return [t * (2 * (1 - t) * stalk.bend + t * x),
      t * (2 * (1 - t) * y * .54 + t * y)];
  }
  function leaflet(x, y, angle, length, width) {
    const points = [];
    const sin = Math.sin(angle), cos = Math.cos(angle);
    for (let i = 0; i < 300; i++) {
      const t = random(i + 7), side = random(i + 521) * 2 - 1;
      const teeth = .87 + .13 * Math.cos(t * 110);
      const u = Math.pow(Math.sin(Math.PI * t), .83) * width * teeth * side;
      const v = t * length;
      const shade = Math.abs(side) < .11 ? 4 : Math.floor(
        clamp(.18 + .43 * t + .19 * side + .22 * random(i + 91)) * 5);
      points.push([x + u * cos + v * sin, y + u * sin - v * cos,
        shade, .60 + random(i + 202) * 1.14, .1 + .9 * t]);
    }
    return points;
  }
  for (const stalk of stalks) {
    stalk.twig = Array.from({ length: 230 }, (_, i) => {
      const t = i / 229, [x, y] = stalkPoint(stalk, t);
      const offset = (random(i + stalk.bend) - .5) * (6 - 4 * t);
      return [x + offset, y, i % 11 === 0 ? 4 : 1 + i % 3, 1.1 + random(i + 39) * 1.1, t];
    });
    const at = stalk.flower ? .54 : .96, [x, y] = stalkPoint(stalk, at);
    stalk.leafPoints = leaflet(x, y, stalk.leaf, 83 * stalk.size, 23 * stalk.size)
      .concat(leaflet(x, y, stalk.leaf - .74, 65 * stalk.size, 19 * stalk.size),
        leaflet(x, y, stalk.leaf + .74, 63 * stalk.size, 18 * stalk.size));
  }
  const petals = Array.from({ length: 540 }, (_, i) => {
    const a = Math.floor(i / 108) * Math.PI * 2 / 5 - Math.PI / 2;
    const theta = random(i + 77) * Math.PI * 2, r = Math.sqrt(random(i + 630));
    const x = 10 * r * Math.cos(theta), y = 12 * r * Math.sin(theta) - 14;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a),
      Math.min(4, Math.floor(1 + (1 - r) * 3.3 + random(i + 910))),
      .70 + random(i + 438) * 1.22, random(i + 49)];
  });
  const flowerCenter = Array.from({ length: 120 }, (_, i) => {
    const a = random(i + 386) * Math.PI * 2, r = Math.sqrt(random(i + 181)) * 8;
    return [r * Math.cos(a), r * Math.sin(a), i % 5, .9 + random(i + 591), r / 9];
  });
  const fruit = Array.from({ length: 860 }, (_, i) => {
    const t = random(i + 91), side = random(i + 372) * 2 - 1;
    const width = Math.pow(Math.sin(Math.PI * Math.pow(t, .65)), .62) * 23;
    const shade = Math.floor(clamp(.57 - .29 * side - .25 * t + .26 * random(i + 61)) * 4.99);
    return [side * width, 3 + t * 59, shade, .65 + random(i + 294) * 1.37, .1 + .9 * t];
  });
  const seeds = Array.from({ length: 44 }, (_, i) => {
    const t = .12 + Math.floor(i / 8) * .146;
    const span = Math.pow(Math.sin(Math.PI * Math.pow(t, .65)), .62) * 21;
    const x = ((i % 8 + (Math.floor(i / 8) % 2) * .47) / 7.5 * 2 - 1) * span;
    return [x, 3 + t * 59, (i + 2) % 5, 1.15 + random(i + 197) * .6, t];
  });
  const calyx = leaflet(0, 5, -1.16, 24, 4).concat(
    leaflet(0, 5, .96, 23, 4), leaflet(0, 6, -.12, 19, 4));

  const timings = [
    { start: 6.45, end: 8.45 },
    { start: 7.40, end: 9.35 },
    { start: 9.80, end: 11.74 }
  ];
  const greetingAt = 12.15, handoffAt = 13.35;
  const pollenColors = ["#f6bf76", "#ffce83", "#ffe1a3", "#ffe9cb", "#fff4dc"];
  const ambient = Array.from({ length: 64 }, (_, i) => ({
    x: random(i + 133), y: random(i + 366), phase: random(i + 671) * 6.28,
    radius: .6 + random(i + 444) * 1.15, color: pollenColors[i % pollenColors.length]
  }));

  let width, height, dpr, scale, rootX, rootY, letterPoints;
  let frameId = 0, began = 0, stillSince, active = false, sentGreeting = false, lastDay = -1;
  let onGreeting, onEnd, shown = [false, false, false];

  function setDay(value) {
    const n = Math.min(31, Math.floor(value));
    if (lastDay !== n) {
      reel.children[0].textContent = String(n).padStart(2, "0");
      reel.children[1].textContent = String(Math.min(n + 1, 31)).padStart(2, "0");
      lastDay = n;
    }
    reel.style.transform = `translateY(${-50 * (value - n)}%)`;
  }

  function measureLetters(dayText = "01") {
    return lines.map((line, row) => {
      const box = line.getBoundingClientRect();
      mask.width = Math.max(1, Math.ceil(box.width));
      mask.height = Math.max(1, Math.ceil(box.height));
      ink.fillStyle = "#fff";
      ink.textAlign = "center";
      for (const part of line.querySelectorAll("[data-letter-part]")) {
        const bounds = part.getBoundingClientRect(), style = getComputedStyle(part);
        ink.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const metrics = ink.measureText("Mg");
        const y = (box.height + (metrics.fontBoundingBoxAscent ?? bounds.height * .75) -
          (metrics.fontBoundingBoxDescent ?? bounds.height * .25)) / 2;
        ink.fillText(part === day ? dayText : part.textContent, bounds.left + bounds.width / 2 - box.left, y);
      }
      const { data } = ink.getImageData(0, 0, mask.width, mask.height);
      const step = Math.max(1.45, Math.min(width, height) / 420), points = [];
      for (let y = step / 2; y < box.height; y += step) {
        for (let x = step / 2; x < box.width; x += step) {
          if (data[(Math.floor(y) * mask.width + Math.floor(x)) * 4 + 3] < 105) continue;
          const i = points.length + row * 2000;
          const source = fruiting[i % fruiting.length].end;
          points.push({
            x: box.left + x, y: box.top + y,
            sx: rootX + source[0] * scale + (random(i + 2261) - .5) * 24 * scale,
            sy: Math.min(rootY + source[1] * scale, box.top - 30) + random(i + 987) * 17 * scale,
            lag: random(i + 12) * .49, phase: random(i + 144) * Math.PI * 2,
            drift: (random(i + 688) - .5) * width * .20, size: step * (.48 + random(i + 71) * .42),
            color: pollenColors[i % pollenColors.length]
          });
        }
      }
      return points;
    });
  }

  function fit() {
    width = scene.clientWidth;
    height = scene.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.8);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    scale = Math.min(width / 580, height / 550, 1.65);
    rootX = width * .5;
    rootY = Math.min(height * .83, height * .50 + 174 * scale);
    letterPoints = measureLetters();
  }

  function drawDots(points, palette, x, y, size, progress, alpha, sway = 0) {
    if (alpha <= 0 || progress <= 0) return;
    for (const [px, py, color, radius, at] of points) {
      if (at > progress) continue;
      const r = radius * Math.max(.68, size);
      ctx.globalAlpha = alpha * (.55 + .45 * smooth((progress - at) * 8));
      ctx.fillStyle = palette[color];
      ctx.fillRect(x + (px + sway) * size - r / 2, y + py * size - r / 2, r, r);
    }
  }

  function drawPlant(time) {
    const visibility = 1 - smooth((time - 7.05) / 2.12);
    if (visibility <= 0) return;
    ctx.globalCompositeOperation = "lighter";
    const halo = ctx.createRadialGradient(rootX, rootY - 155 * scale, 0,
      rootX, rootY - 155 * scale, 220 * scale);
    halo.addColorStop(0, "#456c3134");
    halo.addColorStop(.54, "#263f271f");
    halo.addColorStop(1, "#263f2700");
    ctx.globalAlpha = visibility * smooth(time / 1.2);
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);
    for (const p of ambient) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = visibility * smooth(time / .85) * (.11 + .30 * Math.sin(p.phase + time) ** 2);
      const x = rootX + (p.x - .5) * 490 * scale, y = rootY - p.y * 390 * scale;
      ctx.fillRect(x + Math.sin(p.phase + time * .6) * scale * 7, y, p.radius * scale, p.radius * scale);
    }

    ctx.save();
    ctx.translate(rootX, rootY);
    ctx.scale(scale, scale);
    ctx.globalCompositeOperation = "source-over";
    for (const stalk of stalks) {
      const growth = smooth((time - stalk.at) / 2.15);
      const sway = Math.sin(time * 1.22 + stalk.bend) * 2.9 * growth;
      drawDots(stalk.twig, colors.stem, 0, 0, 1, growth, visibility, sway * .5);
      drawDots(stalk.leafPoints, colors.leaf, 0, 0, 1,
        smooth((time - stalk.at - 1.20) / 1.47), visibility, sway);
      if (!stalk.flower) continue;
      const [endX, endY] = stalk.end;
      const x = endX + sway * 1.2;
      const bloom = smooth((time - stalk.flower) / 1.05);
      const ripenAt = stalk.flower + 1.65 + Math.abs(endX) / 280;
      const drop = smooth((time - ripenAt) / .58);
      const berry = smooth((time - ripenAt - .16) / 1.18);
      const red = smooth((time - ripenAt - .7) / .96);
      if (bloom > 0) {
        const size = stalk.size * (.28 + .72 * bloom);
        drawDots(petals, colors.petal, x, endY, size, bloom, visibility * (1 - drop));
        drawDots(flowerCenter, colors.pollen, x, endY, size, bloom, visibility * (1 - drop * .86));
      }
      if (berry > 0) {
        const size = stalk.size * (.20 + .80 * berry);
        drawDots(fruit, colors.greenFruit, x, endY, size, 1, visibility * berry * (1 - red));
        drawDots(fruit, colors.redFruit, x, endY, size, 1, visibility * berry * red);
        drawDots(calyx, colors.leaf, x, endY, size, 1, visibility * berry);
        drawDots(seeds, colors.pollen, x, endY, size, 1, visibility * berry * red * .84);
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawPollen(time) {
    ctx.globalCompositeOperation = "lighter";
    for (let row = 0; row < letterPoints.length; row++) {
      const { start, end } = timings[row];
      if (time < start || time >= end + .25) continue;
      for (const p of letterPoints[row]) {
        const elapsed = time - start - p.lag;
        if (elapsed < 0) continue;
        const t = clamp(elapsed / (end - start - p.lag)), soft = smooth(t);
        const flutter = Math.sin(p.phase + t * 9) * (1 - soft);
        const x = mix(p.sx, p.x, soft) + p.drift * Math.sin(Math.PI * soft) + flutter * 6;
        const y = mix(p.sy, p.y, 1 - (1 - t * t) ** 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = smooth(elapsed / .18) * (1 - .78 * smooth((time - end) / .25));
        ctx.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
        if (t < .83 && p.size > 1.1) {
          ctx.globalAlpha *= .17;
          ctx.fillRect(x - p.size / 3, y - 4 - 10 * t, p.size * .66, 4 + 10 * t);
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function render(now) {
    if (!active) return;
    const still = reducedMotion.matches;
    if (still) stillSince ??= now;
    else stillSince = undefined;
    const time = (now - began) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (!still) {
      drawPlant(time);
      drawPollen(time);
    }
    for (let i = 0; i < lines.length; i++) {
      const visible = still || time >= timings[i].end - .11;
      if (visible !== shown[i]) {
        shown[i] = visible;
        lines[i].classList.toggle("visible", visible);
      }
    }
    if (still || time >= 11.52) setDay(21);
    else if (time >= 10.72) setDay(mix(31, 21, smooth((time - 10.72) / .80)));
    else if (time >= 9.32) setDay(mix(1, 31, 1 - (1 - clamp((time - 9.32) / 1.09)) ** 1.5));

    if (!sentGreeting && (still || time >= greetingAt)) {
      sentGreeting = true;
      onGreeting();
    }
    if (still ? now - stillSince >= 950 : time >= handoffAt) {
      const source = still ? [] : measureLetters("21").flat().map(({ x, y, size, color }) => ({ x, y, size, color }));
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
    shown = [false, false, false];
  }

  function start({ greeting, end }) {
    stop();
    scene.classList.remove("hide");
    onGreeting = greeting;
    onEnd = end;
    sentGreeting = false;
    stillSince = undefined;
    setDay(1);
    fit();
    active = true;
    began = performance.now();
    frameId = requestAnimationFrame(render);
  }

  addEventListener("resize", () => { if (active) fit(); });
  return { start, stop, fade() { scene.classList.add("fading"); } };
}
