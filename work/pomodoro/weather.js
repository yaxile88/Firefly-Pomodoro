// Window coordinates follow the 1670 × 941 study illustration, including its zoom.
const windowWeather = (() => {
  const canvas = document.createElement('canvas');
  canvas.className = 'skyWeather';
  // Only the small area outside the window needs a fresh frame.
  canvas.width = 460;
  canvas.height = 340;
  canvas.style.cssText = 'position:absolute;left:calc(61000% / 1670);top:calc(4000% / 941);width:calc(46000% / 1670);height:calc(34000% / 941);pointer-events:none;z-index:2';
  canvas.setAttribute('aria-hidden', 'true');
  document.querySelector('.studyArt').append(canvas);
  const g = canvas.getContext('2d');
  g.translate(-610,-40);

  // Only the fanlight and the two casements can collect condensation.
  const panes = new Path2D(`
    M644 103 L673 87 L707 102Z M677 84 Q692 77 713 72 V99Z
    M721 89 V70 L764 61 Q737 70 721 89Z M725 100 C748 75 789 62 832 60 V100Z
    M843 60 C895 62 932 77 952 100 L843 101Z M913 61 Q939 70 955 90 L955 71Z
    M964 73 L999 84 L964 100Z M972 102 L1004 87 Q1020 94 1033 102Z
    M628 136 L646 141 V197 L628 194Z M654 142 L671 148 V201 L654 198Z
    M628 204 L646 206 V258 L628 258Z M654 207 L671 210 V260 L654 258Z
    M628 268 H646 V346 L628 349Z M654 268 H671 V341 L654 344Z
    M1010 148 L1028 142 V199 L1010 201Z M1037 141 L1055 136 V194 L1037 197Z
    M1010 210 L1028 207 V258 L1010 259Z M1037 206 L1055 204 V258 L1037 258Z
    M1010 268 H1028 V342 L1010 341Z M1037 268 H1055 V318 Q1048 323 1037 336Z`);
  const outside = new Path2D(`
    M635 117 Q844 114 1046 117 L996 136 V244 Q991 244 993 269 L996 271
    V356 L1014 361 L1009 369 H636 L686 355 V270 Q690 267 689 247 L686 244 V136Z`);
  outside.addPath(panes);
  // The hanging shell, its strings, beads and star are in front of the opening.
  const chime = new Path2D(`
    M610 40 H1070 V380 H610Z
    M953 100 H960 V122 Q981 131 982 143 Q980 149 971 152 V163
    Q988 173 971 183 V192 Q985 201 969 207 Q954 201 967 192 V183
    Q950 173 967 163 V154 H959 V185 L962 196 L959 205 V210 L963 216
    L972 214 L965 222 L967 232 L957 227 L947 233 L949 223 L942 215
    L952 216 L955 210 V205 L951 196 L954 185 V154 H946 V163
    Q963 173 946 183 V192 Q959 201 944 207 Q929 201 942 192 V183
    Q925 173 942 163 V151 Q933 149 931 142 Q934 131 953 122Z`);

  // Keep a stable field when switching schemes or disabling animation.
  let seed = 27419;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const tau = 2 * Math.PI;
  const particles = Array.from({length: 222}, () => ({
    x: random() * 480, y: random() * 360, depth: random() ** 1.7, offset: random() * tau
  }));
  const drops = Array.from({length: 100}, (_, i) => ({
    x: [630, 656, 1012, 1039][i % 4] + random() * 14,
    y: random() * 214, r: .65 + random() ** 3 * 1.7, speed: i % 7 ? 0 : 3 + random() * 8
  }));
  const ripples = Array.from({length: 22}, () => ({
    x: 698 + random() * 181, y: 323 + random() * 41, offset: random(), rate: .8 + random()
  }));
  const glints = [[712,332],[732,306],[758,320],[783,355],[807,335],[742,349],[869,342],[765,303]];
  const reflection = {dawn:'#fff6d9', day:'#fffff5', dusk:'#ffe7b9', night:'#d5f9ff'};
  let phase, weather, motion, time = 0, frame = 0, previous = 0;

  function sunshine() {
    g.fillStyle = reflection[phase];
    glints.forEach(([x,y], i) => {
      const pulse = (.5 + .5 * Math.sin(time * (1.6 + i * .09) + i * 2.6)) ** 4;
      if (pulse < .04) return;
      const r = (2.2 + 2.4 * pulse) * (i % 3 ? 1 : .7);
      g.globalAlpha = pulse * (phase === 'night' ? .6 : .97);
      g.beginPath();
      g.moveTo(x-r*1.6, y);
      g.quadraticCurveTo(x, y, x, y-r);
      g.quadraticCurveTo(x, y, x+r*1.6, y);
      g.quadraticCurveTo(x, y, x, y+r);
      g.quadraticCurveTo(x, y, x-r*1.6, y);
      g.fill();
    });
  }

  function rain() {
    g.lineCap = 'round';
    g.strokeStyle = '#edfaff';
    const wind = .23 + Math.sin(time * .71) * .035;
    for (const p of particles) {
      const travel = time * (217 + 199 * p.depth);
      const x = 600 + (p.x + (-travel * .23 + 8 * Math.sin(time)) % 480 + 480) % 480;
      const y = 29 + (p.y + travel) % 360;
      const length = 8 + p.depth * 17;
      g.globalAlpha = (.24 + p.depth * .44) * (phase === 'night' ? .68 : 1);
      g.lineWidth = .67 + p.depth * .66;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x-wind*length, y+length);
      g.stroke();
    }
    g.lineWidth = .85;
    for (const p of ripples) {
      const age = (time * p.rate + p.offset) % 1;
      g.globalAlpha = .6 * (1-age);
      g.beginPath();
      g.ellipse(p.x, p.y, 1 + age*6, .3 + age, 0, 0, tau);
      g.stroke();
    }
    g.clip(panes);
    for (const p of drops) {
      const x = p.x, y = 136 + (p.y + p.speed * time) % 214, r = p.r;
      g.globalAlpha = .7;
      g.fillStyle = '#395a803c';
      g.beginPath();
      g.ellipse(x,y,r,r*(p.speed ? 1.6 : 1.18),0,0,tau);
      g.fill();
      g.fillStyle = '#f7ffff';
      g.beginPath();
      g.arc(x-r*.26,y-r*.39,r*.45,0,tau);
      g.fill();
      g.beginPath();
      g.arc(x,y+r*.18,r*.87,.3,2.2);
      g.stroke();
    }
  }

  function snow() {
    const gust = 11 * Math.sin(time * .65);
    g.fillStyle = '#f9fdff';
    for (const p of particles) {
      const drift = time * (3 + p.depth * 8) + gust + 9 * Math.sin(time * 1.2 + p.offset);
      const x = 600 + (p.x - drift % 480 + 480) % 480;
      const y = 32 + (p.y + time * (15 + p.depth * 35)) % 360;
      const r = .7 + 2.45 * p.depth;
      g.globalAlpha = .39 + .55 * p.depth;
      g.beginPath();
      g.arc(x,y,r,0,tau);
      g.fill();
      if (p.depth > .55) {
        g.globalAlpha = .17;
        g.beginPath();
        g.arc(x,y,r*1.58,0,tau);
        g.fill();
      }
    }
  }

  const paint = {clear: sunshine, rain, snow};
  const fps = {clear: 14, rain: 30, snow: 24};
  function clip(ctx) {
    ctx.clip(outside);
    ctx.clip(chime, 'evenodd');
  }
  function draw() {
    g.clearRect(610,40,460,340);
    g.save();
    clip(g);
    if (phase==='night') {
      // A distant lighthouse turns slowly. Shorter beams fade into the mist.
      g.save();
      g.translate(902,247);
      g.rotate(.145+.12*Math.sin(time*.43));
      g.scale(.8+.16*Math.cos(time*.43),1);
      const beam=g.createLinearGradient(-295,0,0,0);
      beam.addColorStop(0,'#ffecbe00');beam.addColorStop(.8,'#ffedbc60');beam.addColorStop(1,'#fff9d89c');
      g.fillStyle=beam;
      g.beginPath();g.moveTo(0,-1.35);g.lineTo(-296,-34);g.lineTo(-296,34);g.lineTo(0,1.35);g.fill();
      g.restore()
    }
    paint[weather]();
    g.restore();
  }
  function tick(now) {
    const dt = now - previous;
    if (dt >= 1000 / fps[weather] - 1) {
      time += Math.min(dt, 120) / 1000;
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (document.hidden || !weather) return;
    draw();
    if (motion) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function set(options) {
    if (phase === options.phase && weather === options.weather && motion === options.motion) return;
    ({phase, weather, motion} = options);
    sync();
  }
  document.addEventListener('visibilitychange', sync);
  return {set, clip};
})();
