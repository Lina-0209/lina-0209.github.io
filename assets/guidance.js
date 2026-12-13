(() => {
  'use strict';
  const scene = document.querySelector('.guide-scene');
  const canvas = scene?.querySelector('canvas');
  const hero = canvas?.getContext('2d');
  const destination = document.querySelector('.destination canvas');
  const footer = destination?.getContext('2d');
  let c = hero;
  if (!c) return;
  const controls = scene.querySelector('.guide-controls');
  const button = controls.querySelector('button');
  const shell = new Image();
  shell.src = 'assets/guide-shell.svg';
  const tau = Math.PI * 2, navy = '#12374b';
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  function line(points, color, width) {
    c.beginPath();
    points.forEach(([x,y]) => c.lineTo(x,y));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function oval(x,y,rx,ry,color) {
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,tau);
    c.fillStyle = color;
    c.fill();
  }
  function disc(x,y,r,color) { oval(x,y,r,r,color); }

  // One gait cycle covers two steps. Opposite pairs plant together.
  function leg(x,y,phase,far,moving) {
    const t = (phase + 1) % 1;
    const swing = clamp(2*t-1);
    const footX = x + (t < .5 ? 22 - 88*t : -22 + 44*ease(swing))*moving;
    const footY = (far ? 113 : 130) - 24*Math.sin(Math.PI*swing)*moving;
    // Intersect the two equal-length links at the backward-bending knee.
    const dx = footX-x, dy = footY-y;
    const bend = Math.sqrt(Math.max(0, 53**2/(dx*dx+dy*dy) - .25));
    const knee = [x + dx*.5 - dy*bend, y + dy*.5 + dx*bend];
    const joints = [[x,y],knee,[footX,footY]];
    line(joints,navy,15);
    line(joints,far ? '#678799' : '#ccdee5',6);
    line([[footX-5,footY],[footX+7,footY]],navy,10);
    disc(...knee,10,navy);
    disc(...knee,6,far ? '#6692a3' : '#27c8af');
  }
  // Articulated pedestrian, in local units measured from the ground.
  const paths = new Map();
  function shape(d, fill, edge, width = 1.5) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    const path = paths.get(d);
    c.fillStyle = fill;
    c.fill(path);
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(path);
    }
  }
  const skin = '#efab79', ink = '#16354a', coat = '#168582';
  function stride(far,phase,moving,bob) {
    const t = (phase+(far ? .5 : 0))%1;
    const swing = clamp((t-.56)/.44);
    const lift = Math.sin(Math.PI*swing);
    const foot = (t < .56 ? 23-46*t/.56 : -23+46*ease(swing));
    const heel = (far ? 11 : -8)*(1-moving) + foot*moving;
    const ankle = (far ? -11 : -8) - 12*lift*moving;
    const hip = [far ? 3 : -3, -83+bob];
    // Front-bending knee, constrained by the hip and planted ankle.
    const dx = heel-hip[0], dy = ankle-hip[1];
    const segment = far ? 37.8 : 39;
    const flex = Math.sqrt(Math.max(0,segment**2/(dx*dx+dy*dy)-.25));
    const knee = [hip[0]+dx*.5+dy*flex,hip[1]+dy*.5-dx*flex];
    const cloth = far ? '#20374c' : '#34516a';
    const sole = far ? '#afc9d1' : '#f2f9f8';
    line([hip,knee],ink,19);
    line([knee,[heel,ankle-2]],ink,15);
    line([hip,knee],cloth,16);
    line([knee,[heel,ankle-2]],cloth,12);
    c.save();
    c.translate(heel,ankle);
    c.rotate(.36*lift*moving*(1-1.45*swing));
    line([[-6,-4],[6,-4]],ink,3);
    shape('M-7 -1Q-3 2 3-2L9 2Q18 2 17 8H-7Q-9 4-7-1Z',sole,ink);
    shape('M-6 0L-1 1L1 4L-7 4Z','#eb8646');
    line([[-7,6],[16,6]],ink,1.2);
    c.restore();
  }
  function walker(x,y,k,phase,moving,mount) {
    c.save();
    c.translate(x,y);
    c.scale(k,k);
    const cycle = phase*tau;
    const bob = -2.6 + (1.45 + 1.7*Math.cos(2*cycle))*moving;
    const sway = Math.cos(cycle)*moving;
    oval(0,0,40,5,'#20466530');
    stride(true,phase,moving,bob);
    stride(false,phase,moving,bob);
    c.translate(0,bob);

    // Keep the harness span constant through both turns. Project its end
    // into the same local space as the hand before drawing the fingers.
    const anchor = [(mount[0]-x)/k,(mount[1]-y)/k-bob];
    const gripY = -99 + (anchor[1]+90)*.28;
    const gripX = anchor[0] - Math.sqrt(Math.max(0,74**2-(anchor[1]-gripY)**2));
    const bar = [[gripX,gripY],[gripX+14,gripY],anchor];
    line(bar,ink,5.5);
    line(bar,'#a5c3cb',2);
    line([[gripX-5,gripY],[gripX+10,gripY]],ink,8);
    const elbow = [17+sway,gripY-1];
    line([[10,-126],elbow,[gripX-7,gripY]],ink,17);
    line([[10,-126],elbow,[gripX-7,gripY]],'#106364',13);
    line([[gripX-9,gripY-5],[gripX-9,gripY+5]],'#064650',4);
    line([[gripX-4,gripY],[gripX+2,gripY-2]],'#a75537',11);
    line([[gripX-4,gripY-1],[gripX+2,gripY-2]],skin,9);

    // Daypack and a folded white cane secured to the side.
    shape('M-11 -131Q-32 -137-34 -122L-39 -98Q-41 -86-31 -85L-15 -84Z','#df733d',ink,2);
    shape('M-15 -129Q-28 -131-30 -122L-34 -101Q-36 -96-25 -95L-15 -96Z','#ffae58');
    line([[-31,-117],[-25,-116]],'#fff0ca',3);
    for (const dx of [-3,1]) {
      const shaft = [[-31+dx,-130],[-38+dx,-87]];
      line(shaft,ink,5);
      line(shaft,'#fcfcf6',3);
      line([[-37+dx,-95],[-38+dx,-87]],'#da4937',3);
    }
    line([[-39,-106],[-30,-105]],ink,5);

    // Hood, collar, windbreaker, shoulder strap.
    shape('M-5 -153L9 -150L10 -135L-7 -131Z','#cf815c',ink);
    shape('M-15 -139Q-28 -140-23 -126L-13 -117L10 -135Z','#53bfb0',ink,2);
    shape('M-8 -136Q9 -141 17 -130L22 -90L18 -80L-19 -80Q-24 -86-19 -98L-19 -117Q-19 -131-8 -136Z',coat,ink,2);
    shape('M-14 -128L-7 -125L-10 -94L2 -84L-18 -84Q-21 -89-16 -102Z','#0d6069');
    shape('M3 -137L13 -135L17 -108Z','#e4f3ed');
    line([[15,-127],[19,-88]],'#0f535c',2);
    line([[-17,-82],[17,-82]],ink,4);
    line([[-17,-128],[-7,-134],[1,-132],[8,-107]],ink,6);
    line([[0,-130],[5,-111]],'#436376',2);

    c.save();
    c.translate(4,-161);
    c.rotate(.025 + .025*sway);
    shape('M-15 -7Q-11 -20 9 -14Q18 -11 16 1L21 7Q22 9 17 10L15 17Q14 23 6 21L-7 15L-16 3Z',skin,ink,1.7);
    shape('M-12 11Q-23 5-20 -8Q-23 -14-15 -17Q-14 -25-4 -22Q1 -27 9 -23Q19 -23 18 -18Q24 -17 19 -11Q14 -6 6 -9L-1 -6L-3 4L-8 4L-9 12Z','#193246',ink);
    shape('M-17 -9Q-13 -19-3 -18Q2 -22 11 -19L4 -16Q-9 -16-17 -9Z','#3e5970');
    disc(-6,4,4.6,skin);
    line([[-7,3],[-5,5]],'#bf704e',1.6);
    line([[-3,0],[9,-1],[18,-1]],ink,2.8);
    shape('M5 -2Q11 -4 18 -2L17 4Q16 8 10 7Q5 6 5 -2Z','#102839',ink);
    line([[11,0],[9,3]],'#78bac4',1.6);
    line([[11,13],[14,13]],'#a45643',1.4);
    c.restore();

    // The free arm counter-swings with the near leg.
    const arm = [-11-12*sway,-104+3*sway*sway];
    const wrist = [-6-21*sway, -84+6*sway*sway-3*sway];

    const armPath = [[-7,-124],arm,wrist];
    line(armPath,ink,18);
    line(armPath,'#209b91',14);
    line([[-10,-126],[arm[0]-3,arm[1]-2]],'#51bbb0',3);
    line([[wrist[0],wrist[1]+2],[wrist[0]+1,wrist[1]+10]],ink,12);
    line([[wrist[0],wrist[1]+2],[wrist[0]+1,wrist[1]+10]],skin,9);
    line([[wrist[0]-6,wrist[1]],[wrist[0]+6,wrist[1]]],ink,5);
    c.restore();
  }

  const duration = 8800; // Includes a short hold at the destination.
  function paint(ms, context = hero) {
    c = context;
    const atFooter = context === footer;
    const theme = document.documentElement.dataset;
    const dark = theme.theme === 'dark';
    const teal = theme.contrast === 'more' ? (dark ? '#8dffff' : '#003779') : (dark ? '#56d8c9' : '#0b847f');
    c.setTransform(2,0,0,2,0,0);
    c.lineCap = c.lineJoin = 'round';
    c.clearRect(0,0,520,240);
    const progress = .17*ease(ms/1800) + .83*ease((ms-2760)/4890);
    const detour = atFooter ? .52 : ease((ms-1850)/830);
    const pathY = u => 187 - 49*u + detour*46*Math.sin(Math.PI*clamp((u-.17)/.83))**2;
    const x = 206 + 220*progress, y = pathY(progress);
    const scale = .585 - .11*progress;
    const moving = Math.min(1, progress*42, (1-progress)*42, Math.abs(progress-.17)*55);
    const phase = Math.log(.585/scale)*220/.11/88;
    const humanScale = .98-.195*progress;
    const hx = x-122+24*progress, hy = 203-49*progress + detour*47*Math.sin(Math.PI*clamp((progress-.26)/.74))**2;

    // A ground grid and a route that bends only when the ball is detected.
    c.save();
    c.translate(260,159);
    c.scale(1,.4);
    const fade = c.createRadialGradient(0,0,75,0,0,251);
    fade.addColorStop(0,teal+'50');
    fade.addColorStop(1,teal+'00');
    for (let i=-450;i<451;i+=55) {
      line([[i-220,-220],[i+220,220]],fade,1.6);
      line([[i-220,220],[i+220,-220]],fade,1.6);
    }
    c.restore();
    c.setLineDash([7,8]);
    line(Array.from({length:101},(_,i)=>[206+2.20*i,pathY(i/100)]),teal,3.5);
    c.setLineDash([]);
    const pin = 1 + .22*Math.sin(Math.PI*ease((ms-6900)/900));
    oval(426,138,22*pin,9*pin,teal+'42');
    oval(426,138,10,4,teal);
    const pinY = 138-75*ease((progress-.65)/.35);
    c.save();
    c.translate(426,pinY);
    c.scale(pin,pin);
    c.fillStyle = teal;
    c.fill(new Path2D('M0 0Q-16 -14 -16 -25A16 16 0 1 1 16 -25Q16 -14 0 0Z'));
    disc(0,-25,6,dark ? navy : 'white');
    c.restore();

    const roll = 1-(1-clamp((ms-250)/1860))**2;
    if (!atFooter && roll > 0) {
      c.save();
      const clear = ease((ms-3650)/2400);
      c.globalAlpha = clamp(roll*4)*(1-clear);
      c.translate(394-39*roll+16*clear,6+124*roll-77*clear);
      oval(0,17,19,6,'#27394c30');
      c.rotate((clear-roll)*tau);
      const gloss = c.createRadialGradient(-6,-8,3,0,0,18);
      gloss.addColorStop(0,'#ffcd75');
      gloss.addColorStop(1,'#d2571d');
      disc(0,0,18,gloss);
      c.strokeStyle = '#fff3da';
      c.lineWidth = 3;
      c.stroke(new Path2D('M-10 -13Q5 0 -10 13 M8 -14Q-4 0 8 14'));
      c.restore();
    }

    c.save();
    c.translate(x,y);
    c.scale(scale,scale);
    c.translate(-103,-130);
    const bob = moving*3*Math.sin(phase*2*tau);
    oval(102,125,106,15,'#21486229');
    leg(67,35+bob,phase+.5,true,moving);
    leg(183,35+bob,phase,true,moving);
    c.drawImage(shell,0,bob-4,230,78);
    leg(35,37+bob,phase,false,moving);
    leg(165,37+bob,phase+.5,false,moving);
    for (const joint of [35,165]) {
      disc(joint,37+bob,17,navy);
      disc(joint,37+bob,12,'#c5dce0');
      disc(joint,37+bob,8,navy);
      disc(joint,37+bob,4,'#47dcc2');
    }
    for (let i=0;i<3;i++) {
      c.beginPath();
      c.arc(211,29+bob,25+13*i,-.66,.55);
      c.strokeStyle = !atFooter && ms>1300 && ms<2760 ? '#d26b24' : teal;
      c.lineWidth = 3.5;
      c.globalAlpha = ms===0 || ms===duration ? 1-i*.16 : .65+.35*Math.cos(ms/180-i*1.3);
      c.stroke();
    }
    c.restore();
    const mount = [x-5*scale,y-(128-bob)*scale];
    // The ground covered per stride shrinks with perspective.
    const strides = Math.log(.98/humanScale)*244/.195*.56/46;
    walker(hx,hy,humanScale,strides,moving,mount);
  }

  let elapsed = 0, last, frame;
  function updateControl() {
    const playing = frame !== undefined;
    button.querySelector('span').textContent = playing ? 'Pause' :
      elapsed === duration ? 'Replay' : elapsed ? 'Resume' : 'Play';
    button.querySelector('path').setAttribute('d',playing ? 'M4 2H6V14H4Z M10 2H12V14H10Z' : 'M4 2 13 8 4 14Z');
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = undefined;
    updateControl();
  }
  function step(now) {
    elapsed = Math.min(duration, elapsed + Math.max(0,now-last));
    last = now;
    paint(elapsed);
    if (elapsed === duration) {
      pause();
      scene.classList.remove('walking');
      document.dispatchEvent(new Event('guide:arrived'));
    } else frame = requestAnimationFrame(step);
  }
  shell.decode().then(() => {
    function renderScenes() {
      if (footer) paint(1360, footer);
      paint(elapsed);
    }
    renderScenes();
    if (footer) {
      destination.hidden = false;
      destination.previousElementSibling.hidden = true;
    }
    scene.classList.add('ready');
    canvas.hidden = controls.hidden = false;
    button.addEventListener('click',() => {
      if (frame !== undefined) return pause();
      if (elapsed === duration) elapsed = 0;
      scene.classList.add('walking');
      last = performance.now();
      frame = requestAnimationFrame(step);
      updateControl();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        pause();
        scene.classList.remove('walking');
      } else if (elapsed > 0 && elapsed < duration) {
        scene.classList.add('walking');
      }
    }).observe(scene);
    new MutationObserver(renderScenes).observe(document.documentElement,
      {attributes:true,attributeFilter:['data-theme','data-contrast']});
  }).catch(() => { /* Keep the linked static illustration if either asset fails. */ });
})();
