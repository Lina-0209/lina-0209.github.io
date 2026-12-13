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
  const avatar = new Image(), shell = new Image();
  avatar.src = 'assets/nan-li-avatar-sprite.png';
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
  function walker(x,y,k,phase,moving) {
    c.save();
    c.translate(x,y);
    c.scale(k,k);
    oval(0,0,51,8,'#20466526');
    const bob = 3*Math.sin(phase*2*tau)*moving;
    // Composite the original avatar with separately pivoted trouser legs.
    const draw = () => c.drawImage(avatar,37.5,13,627,627,-175,-338,350,350);
    for (const side of [-1,1]) {
      c.save();
      c.translate(side*16,-73+bob);
      c.rotate(side*.155*Math.sin(phase*tau)*moving);
      c.translate(-side*16,73);
      c.beginPath();
      c.rect(side < 0 ? -49 : 0,-75,49,82);
      c.clip();
      draw();
      c.restore();
    }
    c.translate(0,bob);
    c.beginPath();
    c.rect(-110,-338,220,274);
    c.clip();
    draw();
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
    const scale = .69 - .14*progress;
    const moving = Math.min(1, progress*42, (1-progress)*42, Math.abs(progress-.17)*55);
    const phase = progress*5.1;
    const humanScale = .56-.11*progress;
    const hx = x-138+24*progress, hy = 203-49*progress + detour*47*Math.sin(Math.PI*clamp((progress-.26)/.74))**2;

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
      c.strokeStyle = ms>1300 && ms<2760 ? '#d26b24' : teal;
      c.lineWidth = 3.5;
      c.globalAlpha = ms===0 || ms===duration ? 1-i*.16 : .65+.35*Math.cos(ms/180-i*1.3);
      c.stroke();
    }
    c.restore();
    // The two ends of the handle follow the mounted joint and the hand.
    if (atFooter && document.querySelector('.avatar-companion').hidden) return;
    const hand = [hx+49*humanScale,hy-77*humanScale];
    const mount = [x-5*scale,y-(128-bob)*scale];
    const bend = [mount[0]-30,mount[1]-12];
    line([mount,bend,[hand[0]+13,hand[1]-2],hand],navy,5);
    line([mount,bend,[hand[0]+13,hand[1]-2]],'#86a7b3',1.7);
    line([hand,[hand[0]+12,hand[1]-2]],navy,8);
    if (!atFooter) walker(hx,hy,humanScale,phase*.86,moving);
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
  Promise.all([avatar.decode(),shell.decode()]).then(() => {
    function renderScenes() {
      if (footer) paint(960, footer);
      paint(elapsed);
    }
    renderScenes();
    if (footer) {
      const companion = document.querySelector('.avatar-companion');
      new MutationObserver(() => paint(960,footer)).observe(companion,{attributeFilter:['hidden']});
      destination.hidden = false;
      destination.previousElementSibling.hidden = true;
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
          document.body.classList.toggle('at-destination',entry.intersectionRatio >= .25);
        }, {threshold:.25}).observe(destination);
      }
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
