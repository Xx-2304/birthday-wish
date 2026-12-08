function createStrawberryPlant() {
  // A strawberry has separate leaf stalks and branching flower trusses rising from its crown.
  const leaves = [
    { x: -121, y: -199, bow: -47, size:  .93, angle: -.95, at: .57, shade: 1 },
    { x:  101, y: -201, bow:  36, size:  .91, angle:  .75, at: .86, shade: 1 },
    { x:  -28, y: -214, bow: -20, size:  .78, angle: -.26, at: 1.19, shade: 1 },
    { x: -146, y: -135, bow: -75, size:  .90, angle: -1.26, at: .42, shade: 0 },
    { x:  144, y: -129, bow:  61, size:  .93, angle:  1.14, at: .71, shade: 0 },
    { x:   42, y: -138, bow:  22, size:  .78, angle:  .59, at: 1.42, shade: 0 },
    { x:  -80, y:  -72, bow: -38, size:  .79, angle: -1.44, at: .25, shade: 2 },
    { x:   96, y:  -75, bow:  43, size:  .74, angle:  1.56, at: 1.02, shade: 2 },
    { x:   -6, y:  -86, bow:   7, size:  .61, angle: -.32, at: 1.64, shade: 2 }
  ];
  const trusses = [
    { x: -69, y: -167, bow: -31, at: .98, flowers: [
      { x: -125, y: -246, at: 3.86, ripeAt: 7.40, size: 1.01, angle: -.34 },
      { x:  -42, y: -224, at: 4.63, ripeAt: 9.15, size:  .76, angle:  .26 },
      { x: -155, y: -192, at: 5.08, ripeAt: 12.70, size: .77, angle: -.59 }
    ] },
    { x: 15, y: -216, bow: -14, at: .88, flowers: [
      { x:   -5, y: -286, at: 3.78, ripeAt: 7.22, size: 1.18, angle: -.10 },
      { x:   57, y: -253, at: 4.54, ripeAt: 8.93, size:  .88, angle:  .31 },
      { x:  -60, y: -280, at: 5.36, ripeAt: 12.90, size: .76, angle: -.28 }
    ] },
    { x: 78, y: -156, bow: 24, at: 1.23, flowers: [
      { x:  105, y: -238, at: 4.17, ripeAt: 8.27, size: 1.02, angle:  .29 },
      { x:  155, y: -195, at: 4.96, ripeAt: 9.57, size:  .85, angle:  .57 },
      { x:   53, y: -191, at: 5.60, ripeAt: 13.4, size: .73, angle: -.33 }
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
      Math.sin(Math.PI * t ** 1.11) ** .63 * (right ? .94 : 1.07) + 5 * Math.sin(Math.PI * t);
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
    ["#65142b", "#bc214a", "#f14f67", "#ffc2a1"]
  ];

  function makeBerry(colors) {
    return sprite(85, 97, 42, 8, g => {
      const edge = new Path2D();
      edge.moveTo(0, 4);
      edge.bezierCurveTo(-16, -6, -39, 3, -38, 23);
      edge.bezierCurveTo(-38, 43, -14, 69, -2, 73);
      edge.bezierCurveTo(10, 77, 36, 46, 38, 26);
      edge.bezierCurveTo(42, 5, 18, -5, 0, 4);
      const color = g.createRadialGradient(-14, 19, 1, 3, 35, 56);
      color.addColorStop(0, colors[2]);
      color.addColorStop(.31, colors[1]);
      color.addColorStop(.70, colors[0]);
      color.addColorStop(1, colors[0]);
      g.fillStyle = color;
      g.fill(edge);
      g.save();
      g.clip(edge);
      const shine = g.createRadialGradient(-12, 22, 0, -13, 25, 29);
      shine.addColorStop(0, colors[3] + "d2");
      shine.addColorStop(.17, colors[3] + "57");
      shine.addColorStop(1, colors[3] + "00");
      g.fillStyle = shine;
      g.fillRect(-40, 0, 80, 88);
      for (let row = 0; row < 9; row++) {
        const y = 8 + row * 7.35;
        const width = 36 * Math.sin(Math.PI * ((y + 8) / 83) ** .67) ** .53;
        const count = Math.floor(width / 4.7) * 2 + 1;
        for (let col = 0; col < count; col++) {
          const seed = row * 61 + col, u = (col + (row % 2 ? .38 : .10)) / count * 2 - 1;
          const x = width * u + (noise(seed + 18) - .5) * 2.3;
          const cy = y + 5 * u * u + (noise(seed - 22) - .5) * 2.7;
          g.save();
          g.translate(x, cy);
          g.rotate(-u * .63 + .14);
          const pit = g.createRadialGradient(0, -.55, .15, 0, 0, 3.2);
          pit.addColorStop(0, "#39051a96");
          pit.addColorStop(.55, "#39051a51");
          pit.addColorStop(1, colors[3] + "00");
          g.fillStyle = pit;
          g.fillRect(-4, -4, 8, 8);
          g.fillStyle = colors[3] + "b8";
          g.beginPath();
          g.ellipse(-.38, -.24, .57 + noise(seed + 44) * .31, 1.35 + noise(seed + 2) * .4, 0, 0, Math.PI * 2);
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

  function drawStem(g, x, y, endX, endY, bow, growth, width) {
    if (growth <= 0) return;
    const controlX = mix(x, endX, .24) + bow, controlY = mix(y, endY, .93);
    // A partial quadratic keeps the growing tip on the same path as the mature stalk.
    const ax = mix(x, controlX, growth), ay = mix(y, controlY, growth);
    const bx = mix(controlX, endX, growth), by = mix(controlY, endY, growth);
    const tipX = mix(ax, bx, growth), tipY = mix(ay, by, growth);
    const tint = g.createLinearGradient(x, y, tipX, tipY);
    tint.addColorStop(0, "#4b3827");
    tint.addColorStop(.28, "#526c39");
    tint.addColorStop(1, "#98b967");
    g.beginPath();
    g.moveTo(x - width * .49, y);
    g.quadraticCurveTo(ax - width * .36, ay, tipX - width * .21, tipY);
    g.lineTo(tipX + width * .21, tipY);
    g.quadraticCurveTo(ax + width * .36, ay, x + width * .49, y);
    g.fillStyle = tint;
    g.fill();
    g.lineWidth = Math.max(.4, width * .14);
    g.strokeStyle = "#cfdb8988";
    g.beginPath();
    g.moveTo(x - width * .22, y);
    g.quadraticCurveTo(ax - width * .19, ay, tipX - width * .11, tipY);
    g.stroke();
    return { x: tipX, y: tipY };
  }

  function drawLeaf(g, leaf, time, index) {
    const growth = ease((time - leaf.at) / 2.30);
    const opening = ease((time - leaf.at - 1.06) / 1.78);
    const sway = Math.sin(time * 1.22 + index * 1.9) * 3.3 * growth;
    const tip = drawStem(g, (index % 5 - 2) * 4.5, -1, leaf.x + sway, leaf.y, leaf.bow, growth, 7 - leaf.shade);
    if (!opening) return;
    g.save();
    g.translate(tip.x, tip.y);
    g.rotate(leaf.angle + .052 * Math.sin(time * 1.25 + index));
    const size = leaf.size * (.27 + .73 * opening);
    const spread = mix(.24, 1.02, opening);
    const art = leafletArt[leaf.shade];
    stamp(g, art, -2, 0, -spread, size * (.23 + .48 * opening), size * .75);
    stamp(g, art, 2, 0, spread * .90, size * (.29 + .46 * opening), size * .79);
    stamp(g, art, 0, -2, -.08, size * (.33 + .67 * opening), size);
    g.restore();
  }

  function flowerPose(flower, time) {
    const bend = ease((time - flower.ripeAt + 2.35) / 2.55);
    return {
      x: flower.x + Math.sin(time * 1.1 + flower.x) * 2.8 + flower.angle * 17 * bend,
      y: flower.y + bend * (34 + flower.size * 17)
    };
  }

  function drawTruss(g, truss, time) {
    const growth = ease((time - truss.at) / 1.92);
    if (!growth) return;
    const fork = drawStem(g, truss.bow * .25, -2, truss.x, truss.y, truss.bow, growth, 5.8);
    for (const flower of truss.flowers) {
      const extension = ease((time - flower.at + 1.91) / 1.66);
      if (!extension) continue;
      const { x, y } = flowerPose(flower, time);
      const tip = drawStem(g, fork.x, fork.y, x, y, (x - truss.x) * -.23, extension, 3.5);
      const bud = ease((extension - .61) / .28);
      if (bud) drawFlower(g, flower, time, tip.x, tip.y, bud);
    }
  }

  function drawFlower(g, flower, time, x, y, bud) {
    const bloom = ease((time - flower.at) / 1.06);
    const fallAt = flower.ripeAt - 2.55;
    const fruitSet = ease((time - fallAt - .12) / 1.48);
    const silver = ease((time - flower.ripeAt + 1.22) / .89);
    const blush = ease((time - flower.ripeAt + .56) / .91);
    const ripen = ease((time - flower.ripeAt - .30) / .96);
    const calyx = leafletArt[0];
    const angle = flower.angle + Math.sin(time * 1.23 + flower.x) * .075;
    g.save();
    g.translate(x, y);
    g.rotate(angle * (.4 + fruitSet * .6));
    g.scale(bud, bud);

    const closed = 1 - ease(bloom * 2.2);
    if (closed) {
      g.globalAlpha = closed;
      stamp(g, calyx, 0, 2, -.34, .17, .16);
      stamp(g, calyx, 1, 2, .48, .15, .15);
      stamp(g, calyx, 0, 1, .02, .14, .19);
      g.globalAlpha = 1;
    }

    if (fruitSet > 0) {
      const size = flower.size * (.18 + .54 * fruitSet);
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

    for (let i = 0; i < 5; i++) {
      const petalFall = Math.max(0, time - fallAt - i * .095);
      if (petalFall >= 1.04) continue;
      const opening = ease(bloom * 1.22 - i * .041);
      const a = i * Math.PI * 2 / 5 + noise(i + flower.x) * .24;
      const drift = petalFall * (17 * Math.sin(a) + 10 * Math.sin(i * 3));
      const drop = petalFall * (18 + petalFall * 69);
      const size = flower.size * (.28 + .72 * opening);
      g.globalAlpha = (1 - closed) * (1 - ease(petalFall / 1.04));
      stamp(g, petalArt[i % 2], Math.sin(a) * (1 + opening * 4) + drift,
        -Math.cos(a) * (1 + opening * 4) + drop, a + petalFall * (i - 2),
        size * (.32 + .68 * opening), size * (.26 + .74 * opening) * (1 - i % 3 * .072));
    }
    g.globalAlpha = (1 - closed) * (1 - ease((time - fallAt) / .58));
    stamp(g, flowerCenter, 0, 0, angle, flower.size * (.28 + .72 * bloom));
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
    leaves.forEach((leaf, index) => { if (leaf.shade !== 2) drawLeaf(g, leaf, time, index); });
    trusses.forEach(truss => drawTruss(g, truss, time));
    leaves.forEach((leaf, index) => { if (leaf.shade === 2) drawLeaf(g, leaf, time, index); });
  }

  function pollenSources(time) {
    return trusses.flatMap(truss => truss.flowers
      .filter(flower => flower.at + .6 < time && time < flower.ripeAt - 1.98)
      .map(flower => flowerPose(flower, time)));
  }

  return { draw, pollenSources };
}
