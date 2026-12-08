function createStrawberryPlant() {
  // A strawberry has separate leaf stalks and branching flower trusses rising from its crown.
  const leaves = [
    { x: -112, y: -131, z: -77, bow: -47, size:  .89, angle: -.76, tilt: .61, at: .51, shade: 1 },
    { x:  105, y: -136, z: -57, bow:  47, size:  .88, angle:  .78, tilt: .54, at: .77, shade: 1 },
    { x:  -34, y: -147, z: -108, bow: -19, size:  .83, angle: -.32, tilt: .69, at: 1.10, shade: 1 },
    { x: -129, y:  -91, z:  -3, bow: -70, size:  .89, angle: -1.03, tilt: .32, at: .42, shade: 0 },
    { x:  132, y:  -86, z:  13, bow:  66, size:  .85, angle: 1.13, tilt: .42, at: .71, shade: 0 },
    { x:   29, y: -124, z:  24, bow:  19, size:  .77, angle:  .60, tilt: .43, at: 1.29, shade: 0 },
    { x:  -71, y:  -59, z:  69, bow: -47, size:  .70, angle: -1.24, tilt: .26, at: .25, shade: 2 },
    { x:   71, y:  -58, z:  81, bow:  47, size:  .71, angle: 1.36, tilt: .33, at: .92, shade: 2 },
    { x:  -10, y:  -74, z:  99, bow:   7, size:  .64, angle: -.12, tilt: .62, at: 1.45, shade: 2 }
  ];
  const trusses = [
    { x: -63, y: -103, z: 15, bow: -28, at: .98, flowers: [
      { x: -112, y: -167, z: 38, at: 3.86, ripeAt: 7.40, size: 1.03, angle: -.33, face: .50 },
      { x:  -51, y: -159, z: 61, at: 4.63, ripeAt: 9.15, size:  .81, angle:  .19, face: .38 },
      { x: -149, y: -132, z: 25, at: 5.08, ripeAt: 12.70, size: .70, angle: -.56, face: .70 }
    ] },
    { x: 7, y: -146, z: -25, bow: -12, at: .88, flowers: [
      { x:    6, y: -205, z:  9, at: 3.78, ripeAt: 7.22, size: 1.18, angle: -.06, face: .47 },
      { x:   57, y: -192, z: 16, at: 4.54, ripeAt: 8.93, size:  .90, angle:  .28, face: .72 },
      { x:  -55, y: -193, z: -36, at: 5.36, ripeAt: 12.90, size: .78, angle: -.32, face: .27 }
    ] },
    { x: 66, y: -104, z: 27, bow: 26, at: 1.23, flowers: [
      { x:  105, y: -160, z: 52, at: 4.17, ripeAt: 8.27, size: 1.08, angle:  .29, face: .48 },
      { x:  152, y: -113, z: 20, at: 4.96, ripeAt: 9.57, size:  .84, angle:  .51, face: .61 },
      { x:   62, y: -132, z: 81, at: 5.60, ripeAt: 13.4, size: .70, angle: -.25, face: .54 }
    ] }
  ];

  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }
  function noise(seed) {
    const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return value - Math.floor(value);
  }

  function sprite(width, height, originX, originY, paint) {
    const canvas = document.createElement("canvas");
    const resolution = 2;
    canvas.width = width * resolution;
    canvas.height = height * resolution;
    const g = canvas.getContext("2d");
    g.setTransform(resolution, 0, 0, resolution, originX * resolution, originY * resolution);
    paint(g);
    return { canvas, width, height, originX, originY };
  }

  function stamp(g, art, x, y, angle, sx = 1, sy = sx) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(sx, sy);
    g.drawImage(art.canvas, -art.originX, -art.originY, art.width, art.height);
    g.restore();
  }

  const leafColors = [
    ["#173a27", "#37773d", "#74a44d", "#bfd67a"],
    ["#193528", "#34724d", "#5e9558", "#a1c473"],
    ["#294727", "#578c3d", "#9bb852", "#d8e58d"]
  ];
  let leafletArt, petalArt, flowerCenter, fruitArt;

  function makeLeaflet(colors, variant) {
    const edgeX = (t, right) => (right ? 1 : -1) * 33 *
      Math.sin(Math.PI * t ** 1.07) ** .59 * (right ? .94 : 1.07) + 5 * Math.sin(Math.PI * t);
    return sprite(78, 109, 38, 101, g => {
      const outline = new Path2D();
      outline.moveTo(0, 0);
      for (const right of [true, false]) {
        for (let tooth = 0; tooth < 29; tooth++) {
          const fraction = tooth / 29;
          const t = right ? fraction : 1 - fraction;
          const depth = tooth % 2 ? 1.055 : .91;
          const x = edgeX(t, right) * depth;
          outline.lineTo(x, -95 * t + (tooth % 2 ? -1.5 : 0));
        }
      }
      outline.closePath();
      const tint = g.createLinearGradient(-31, -33, 28, -60);
      tint.addColorStop(0, colors[0]);
      tint.addColorStop(.43, colors[1]);
      tint.addColorStop(.56, colors[2]);
      tint.addColorStop(.76, colors[1]);
      tint.addColorStop(1, colors[0]);
      g.fillStyle = tint;
      g.fill(outline);
      g.save();
      g.clip(outline);
      const light = g.createRadialGradient(-7, -55, 0, -7, -55, 41);
      light.addColorStop(0, colors[3] + "82");
      light.addColorStop(1, colors[3] + "00");
      g.fillStyle = light;
      g.fillRect(-38, -100, 78, 105);
      g.lineCap = "round";
      for (const right of [false, true]) {
        const side = right ? 1 : -1;
        for (let i = 0; i < 8; i++) {
          const base = .11 + i * .094, tip = base + .16;
          const x = edgeX(tip, right), y = -95 * tip;
          g.beginPath();
          g.moveTo(2 * Math.sin(base * Math.PI), -95 * base);
          g.quadraticCurveTo(x * .67, y + 13, x, y);
          g.strokeStyle = "#203f28a0";
          g.lineWidth = 2.15 - .12 * i;
          g.stroke();
          g.translate(-.48, -.69);
          g.strokeStyle = colors[3] + "ae";
          g.lineWidth = .87 - .055 * i;
          g.stroke();
          g.translate(.48, .69);
          for (let vein = 1; vein <= 3; vein++) {
            const v = vein / 4;
            g.beginPath();
            g.moveTo(x * v, mix(-95 * base, y, v) + 1.5);
            g.quadraticCurveTo(x * v + side * 4, y + 1, edgeX(tip + .051 * v, right) * (.67 + .25 * v), y - 5);
            g.strokeStyle = colors[3] + "53";
            g.lineWidth = .42;
            g.stroke();
          }
        }
      }
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(7, -44, .7, -94);
      g.strokeStyle = colors[3] + "e0";
      g.lineWidth = 1.65;
      g.stroke();
      for (let i = 0; i < 1600; i++) {
        const seed = variant * 2100 + i;
        const x = noise(seed + 23) * 78 - 38, y = -noise(seed * 2 + 89) * 99;
        g.fillStyle = i % 3 ? "#e5e9a228" : "#08261736";
        g.fillRect(x, y, .34 + noise(seed - 33) * .87, .34 + noise(seed + 73) * .84);
      }
      g.restore();
      g.strokeStyle = colors[3] + "6e";
      g.lineWidth = .66;
      g.stroke(outline);
    });
  }

  function makePetal(variation) {
    return sprite(44, 46, 22, 39, g => {
      const edge = new Path2D();
      edge.moveTo(0, 4);
      edge.bezierCurveTo(-12, 1, -20, -11, -20, -21);
      edge.bezierCurveTo(-19, -33, -10, -36, -1, -34);
      edge.bezierCurveTo(9, -38, 20, -31, 20, -21);
      edge.bezierCurveTo(20, -10, 12, 0, 0, 4);
      const tint = g.createLinearGradient(6, 4, -8, -34);
      tint.addColorStop(0, "#a3a678");
      tint.addColorStop(.24, "#d6d6b8");
      tint.addColorStop(.55, variation ? "#ffdce5" : "#fff6e0");
      tint.addColorStop(1, "#fffdf5");
      g.fillStyle = tint;
      g.fill(edge);
      g.save();
      g.clip(edge);
      for (let i = -4; i <= 4; i++) {
        g.beginPath();
        g.moveTo(i * .95, -1);
        g.quadraticCurveTo(i * 2.5 - 1.2, -15, i * 3.2, -29 + Math.abs(i) * .8);
        g.strokeStyle = i % 2 ? "#93957b24" : "#ffffff8a";
        g.lineWidth = .56;
        g.stroke();
      }
      g.restore();
      g.strokeStyle = "#fff5e2b0";
      g.lineWidth = .63;
      g.stroke(edge);
    });
  }

  function makeFlowerCenter() {
    return sprite(36, 36, 18, 18, g => {
      const core = g.createRadialGradient(-2, -3, 0, 0, 0, 11);
      core.addColorStop(0, "#d8d576");
      core.addColorStop(.6, "#a3a54b");
      core.addColorStop(1, "#727834");
      g.fillStyle = core;
      g.beginPath();
      g.arc(0, 0, 10, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 64; i++) {
        const a = i * 2.39996, r = i < 38 ? 10 + noise(i) * 4 : Math.sqrt(noise(i + 40)) * 8;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        g.strokeStyle = "#e5c88a";
        g.lineWidth = .7;
        g.beginPath();
        g.moveTo(x * .77, y * .77);
        g.lineTo(x, y);
        g.stroke();
        g.fillStyle = ["#ffc94e", "#e7a937", "#fff293", "#9c812f"][i % 4];
        g.beginPath();
        g.ellipse(x, y, 1.05 + noise(i + 9) * .62, .76, a, 0, Math.PI * 2);
        g.fill();
      }
    });
  }

  const berryColors = [
    ["#344222", "#687b38", "#a4b96a", "#e0e2ac"],
    ["#7e574a", "#b69565", "#e5cbb4", "#fff2d3"],
    ["#8b2545", "#d35163", "#f38b88", "#fff0cc"],
    ["#58132a", "#b52b50", "#fb7887", "#ffead3"]
  ];

  function makeBerry(colors) {
    return sprite(85, 97, 42, 8, g => {
      const edge = new Path2D();
      edge.moveTo(0, 4);
      edge.bezierCurveTo(-18, -7, -41, 2, -40, 25);
      edge.bezierCurveTo(-40, 48, -18, 68, -2, 73);
      edge.bezierCurveTo(14, 77, 40, 49, 40, 26);
      edge.bezierCurveTo(43, 5, 18, -5, 0, 4);
      const color = g.createRadialGradient(-14, 18, 2, 8, 35, 55);
      color.addColorStop(0, colors[2]);
      color.addColorStop(.42, colors[1]);
      color.addColorStop(.84, colors[0]);
      color.addColorStop(1, colors[0]);
      g.fillStyle = color;
      g.fill(edge);
      g.save();
      g.clip(edge);
      const shine = g.createRadialGradient(-16, 18, 0, -14, 20, 24);
      shine.addColorStop(0, colors[3] + "db");
      shine.addColorStop(.32, colors[3] + "90");
      shine.addColorStop(1, colors[3] + "00");
      g.fillStyle = shine;
      g.fillRect(-42, 0, 84, 87);
      const bounce = g.createRadialGradient(28, 51, 0, 25, 50, 24);
      bounce.addColorStop(0, colors[2] + "80");
      bounce.addColorStop(1, colors[2] + "00");
      g.fillStyle = bounce;
      g.fillRect(1, 25, 42, 58);
      for (let row = 0; row < 9; row++) {
        const y = 8 + row * 7.35;
        const width = 36 * Math.sin(Math.PI * ((y + 8) / 83) ** .67) ** .53;
        const count = Math.floor(width / 4.7) * 2 + 1;
        for (let col = 0; col < count; col++) {
          const seed = row * 61 + col;
          const longitude = ((col + (row % 2 ? .38 : .10)) / count * 2 - 1) * 1.45;
          const surface = Math.cos(longitude), u = Math.sin(longitude);
          const x = width * u + (noise(seed + 18) - .5) * 2.3;
          const cy = y + 7 * (1 - surface) + (noise(seed - 22) - .5) * 2.7;
          g.save();
          g.translate(x, cy);
          g.rotate(-u * .63 + .14);
          g.scale(.40 + .60 * surface, .80 + .20 * surface);
          const pit = g.createRadialGradient(0, -.55, .15, 0, 0, 3.2);
          pit.addColorStop(0, "#39051a96");
          pit.addColorStop(.55, "#39051a51");
          pit.addColorStop(1, colors[3] + "00");
          g.fillStyle = pit;
          g.fillRect(-4, -4, 8, 8);
          g.fillStyle = colors[3] + (surface > .7 ? "d0" : "8c");
          g.beginPath();
          g.ellipse(-.38, -.24, .67 + noise(seed + 44) * .34, 1.44 + noise(seed + 2) * .43, 0, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      }
      for (let i = 0; i < 460; i++) {
        g.fillStyle = i % 2 ? "#ffefd529" : "#360b141b";
        g.fillRect(noise(i + 9) * 77 - 37, noise(i * 5 + 71) * 84, .62, .68);
      }
      g.restore();
    });
  }

  function viewAt(time) {
    const yaw = -.29 + .55 * ease((time - .6) / 8.2) - .20 * ease((time - 9.2) / 6.3);
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const up = Math.sin(.21), level = Math.cos(.21);
    return ({ x, y, z }) => {
      const side = x * cos - z * sin;
      const forward = x * sin + z * cos;
      const depth = forward * level - y * up;
      const scale = 690 / (690 - depth);
      return { x: side * scale, y: (y * level + forward * up) * scale, depth, scale };
    };
  }

  function between(a, b, fraction) {
    return { x: mix(a.x, b.x, fraction), y: mix(a.y, b.y, fraction), z: mix(a.z, b.z, fraction) };
  }

  function drawStem(g, project, start, end, bow, growth, width) {
    const control = between(start, end, .63);
    control.x = mix(start.x, end.x, .35) + bow;
    control.y = mix(start.y, end.y, .87);
    control.z += bow * .20;
    const mid = between(start, control, growth);
    const tip = between(mid, between(control, end, growth), growth);
    const a = project(start), b = project(mid), c = project(tip);
    const tint = g.createLinearGradient(a.x, a.y, c.x, c.y);
    tint.addColorStop(0, "#584431");
    tint.addColorStop(.48, "#678443");
    tint.addColorStop(1, "#b2cc73");
    const base = width * .50 * a.scale, bend = width * .32 * b.scale, tipWidth = width * .19 * c.scale;
    g.beginPath();
    g.moveTo(a.x - base, a.y);
    g.quadraticCurveTo(b.x - bend, b.y, c.x - tipWidth, c.y);
    g.lineTo(c.x + tipWidth, c.y);
    g.quadraticCurveTo(b.x + bend, b.y, a.x + base, a.y);
    g.fillStyle = tint;
    g.fill();
    g.lineWidth = Math.max(.5, width * .18);
    g.strokeStyle = "#d3e49b89";
    g.beginPath();
    g.moveTo(a.x - base * .45, a.y);
    g.quadraticCurveTo(b.x - bend * .53, b.y, c.x - tipWidth * .64, c.y);
    g.stroke();
    return tip;
  }

  function leafSurface(project, base, angle, tilt, roll, sx, sy) {
    const sin = Math.sin(angle), cos = Math.cos(angle);
    const rise = Math.cos(tilt), forward = Math.sin(tilt);
    const right = Math.cos(roll), turn = Math.sin(roll);
    const edge = 30 * sx, length = 88 * sy;
    const a = project(base);
    const b = project({ x: base.x + edge * (cos * right + sin * forward * turn),
      y: base.y + edge * (sin * right - cos * forward * turn), z: base.z - edge * rise * turn });
    const c = project({ x: base.x + length * sin * rise, y: base.y - length * cos * rise,
      z: base.z + length * forward });
    return { a, b, c, depth: a.depth * .53 + c.depth * .47 };
  }

  function drawLeaf(g, project, surfaces, leaf, time, index) {
    const growth = ease((time - leaf.at) / 2.30);
    if (!growth) return;
    const opening = ease((time - leaf.at - 1.06) / 1.78);
    const sway = Math.sin(time * 1.22 + index * 1.9) * 3.3 * growth;
    const root = { x: (index % 5 - 2) * 4.5, y: -1, z: (index % 3 - 1) * 6 };
    const end = { x: leaf.x + sway, y: leaf.y, z: leaf.z };
    const tip = drawStem(g, project, root, end, leaf.bow, growth, 7.4 - leaf.shade);
    if (!opening) return;
    const angle = leaf.angle + .052 * Math.sin(time * 1.25 + index);
    const size = leaf.size * (.27 + .73 * opening);
    const spread = mix(.29, .94, opening);
    const art = leafletArt[leaf.shade];
    for (const side of [-1, 0, 1]) {
      const middle = side === 0;
      const xScale = size * (middle ? .37 + .70 * opening : .29 + .53 * opening);
      const yScale = size * (middle ? 1 : .76);
      const { a, b, c, depth } = leafSurface(project, tip, angle + side * spread,
        leaf.tilt + side * .17 + .19 * (1 - opening), side * .43 + .12 * sway, xScale, yScale);
      surfaces.push({ depth, paint: () => {
        g.save();
        g.transform((b.x - a.x) / 30, (b.y - a.y) / 30, (a.x - c.x) / 88, (a.y - c.y) / 88, a.x, a.y);
        g.globalAlpha = mix(.81, 1, clamp((depth + 100) / 190));
        g.drawImage(art.canvas, -art.originX, -art.originY, art.width, art.height);
        g.restore();
      } });
    }
  }

  function flowerPose(flower, time) {
    const bend = ease((time - flower.ripeAt + 2.35) / 2.55);
    return {
      x: flower.x + Math.sin(time * 1.1 + flower.x) * 2.8 + flower.angle * 19 * bend,
      y: flower.y + bend * (20 + flower.size * 14),
      z: flower.z + bend * 13
    };
  }

  function drawTruss(g, project, surfaces, truss, time) {
    const growth = ease((time - truss.at) / 1.92);
    if (!growth) return;
    const root = { x: truss.bow * .22, y: -3, z: -9 };
    const fork = drawStem(g, project, root, truss, truss.bow, growth, 6.2);
    for (const flower of truss.flowers) {
      const extension = ease((time - flower.at + 1.91) / 1.66);
      if (!extension) continue;
      const end = flowerPose(flower, time);
      const tip = drawStem(g, project, fork, end, (end.x - truss.x) * -.22, extension, 3.8);
      const bud = ease((extension - .61) / .28);
      if (!bud) continue;
      const spot = project(tip);
      surfaces.push({ depth: spot.depth + 13, paint: () => drawFlower(g, flower, time, spot, bud) });
    }
  }

  function drawFlower(g, flower, time, spot, bud) {
    const bloom = ease((time - flower.at) / 1.06);
    const fallAt = flower.ripeAt - 2.55;
    const fruitSet = ease((time - fallAt - .12) / 1.48);
    const silver = ease((time - flower.ripeAt + 1.22) / .89);
    const blush = ease((time - flower.ripeAt + .56) / .91);
    const ripen = ease((time - flower.ripeAt - .30) / .96);
    const calyx = leafletArt[0];
    const angle = flower.angle + Math.sin(time * 1.23 + flower.x) * .075;
    g.save();
    g.translate(spot.x, spot.y);
    g.rotate(angle * (.4 + fruitSet * .6));
    g.scale(bud * spot.scale, bud * spot.scale);

    const closed = 1 - ease(bloom * 2.2);
    if (closed) {
      g.globalAlpha = closed;
      stamp(g, calyx, 0, 2, -.34, .17, .16);
      stamp(g, calyx, 1, 2, .48, .15, .15);
      stamp(g, calyx, 0, 1, .02, .14, .19);
      g.globalAlpha = 1;
    }

    if (fruitSet > 0) {
      const size = flower.size * (.18 + .58 * fruitSet);
      const colors = [silver, blush, ripen];
      stamp(g, fruitArt[0], 0, 0, 0, size);
      colors.forEach((opacity, i) => {
        if (!opacity) return;
        g.globalAlpha = opacity;
        stamp(g, fruitArt[i + 1], 0, 0, 0, size);
      });
      g.globalAlpha = 1;
    }

    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      const sepal = .08 + bloom * .07 + fruitSet * .09;
      const rotation = mix(a, (i - 2) * .80 + Math.PI * .89, fruitSet);
      stamp(g, calyx, Math.sin(a) * (1 - fruitSet) * 3, fruitSet * 4, rotation, sepal * .48, sepal);
    }

    g.scale(1, mix(1, .68 + .38 * Math.cos(flower.face + .25), bloom));
    for (let i = 0; i < 5; i++) {
      const petalFall = Math.max(0, time - fallAt - i * .095);
      if (petalFall >= 1.04) continue;
      const opening = ease(bloom * 1.22 - i * .041);
      const a = i * Math.PI * 2 / 5 + noise(i + flower.x) * .24;
      const drift = petalFall * (17 * Math.sin(a) + 10 * Math.sin(i * 3));
      const drop = petalFall * (18 + petalFall * 69);
      const size = flower.size * (.28 + .72 * opening);
      g.globalAlpha = (1 - closed) * (1 - ease(petalFall / 1.04)) * (.88 + .12 * Math.cos(a + 1.1));
      stamp(g, petalArt[i % 2], Math.sin(a) * (1 + opening * 4) + drift,
        -Math.cos(a) * (1 + opening * 4) + drop, a + petalFall * (i - 2),
        size * (.32 + .68 * opening), size * (.26 + .74 * opening) * (1 - i % 3 * .072));
    }
    g.globalAlpha = (1 - closed) * (1 - ease((time - fallAt) / .58));
    stamp(g, flowerCenter, 0, 0, angle, flower.size * (.28 + .80 * bloom));
    g.restore();
  }

  function draw(g, time) {
    if (!leafletArt) {
      leafletArt = leafColors.map(makeLeaflet);
      petalArt = [makePetal(0), makePetal(1)];
      flowerCenter = makeFlowerCenter();
      fruitArt = berryColors.map(makeBerry);
    }
    const crown = ease((time - .12) / .72);
    if (!crown) return;
    const ground = g.createRadialGradient(0, -1, 1, 0, -1, 39);
    ground.addColorStop(0, "#7f904b7a");
    ground.addColorStop(1, "#5b6a2400");
    g.save();
    g.scale(1, .24);
    g.globalAlpha = crown;
    g.fillStyle = ground;
    g.fillRect(-39, -40, 78, 80);
    g.restore();
    const project = viewAt(time);
    const surfaces = [];
    leaves.forEach((leaf, index) => drawLeaf(g, project, surfaces, leaf, time, index));
    trusses.forEach(truss => drawTruss(g, project, surfaces, truss, time));
    surfaces.sort((a, b) => a.depth - b.depth).forEach(surface => surface.paint());
  }

  function pollenSources(time) {
    const flowers = trusses.flatMap(truss => truss.flowers);
    const open = flowers.filter(flower => flower.at + .6 < time && time < flower.ripeAt - 1.98);
    const project = viewAt(time);
    return (open.length ? open : flowers).map(flower => project(flowerPose(flower, time)));
  }

  return { draw, pollenSources };
}
