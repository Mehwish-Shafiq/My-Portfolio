

(function () {
  const canvas = document.createElement('canvas');
  canvas.id = 'bg-canvas';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let w, h, particles, pulses = [];
  const COUNT = 65;          
  const MAX_DIST = 150;      
  const SPEED = 0.25;
  const MOUSE_RADIUS = 180;
  let time = 0;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  particles = Array.from({ length: COUNT }, () => ({
    x: rand(0, w),
    y: rand(0, h),
    vx: rand(-SPEED, SPEED),
    vy: rand(-SPEED, SPEED),
    r: rand(1.6, 3.2),
    phase: rand(0, Math.PI * 2),      
    twinkleSpeed: rand(0.01, 0.025)
  }));

  let mouse = { x: null, y: null };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  function isLight() {
    return document.body.classList.contains('light-theme');
  }

  function maybeSpawnPulse(edges) {
    if (edges.length && Math.random() < 0.035) {
      const edge = edges[Math.floor(Math.random() * edges.length)];
      pulses.push({ a: edge.a, b: edge.b, t: 0, speed: rand(0.006, 0.012) });
    }
  }

  function draw() {
    time++;
    ctx.clearRect(0, 0, w, h);

    const light = isLight();
    const dotColor = light ? '28,95,224' : '86,199,255';
    const lineColor = '47,125,255';
    const pulseColor = light ? '18,60,150' : '255,255,255';

    
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (mouse.x !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS) {
          p.x += dx * 0.0025;
          p.y += dy * 0.0025;
        }
      }

      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      const twinkle = 0.55 + Math.sin(time * p.twinkleSpeed + p.phase) * 0.45;
      const radius = p.r * (0.85 + twinkle * 0.3);

      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${dotColor},${0.55 + twinkle * 0.4})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = `rgba(${dotColor},0.9)`;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

   
    const edges = [];
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.4;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${lineColor},${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          edges.push({ a, b });
        }
      }
    }

  
    if (mouse.x !== null) {
      for (const p of particles) {
        const dx = mouse.x - p.x, dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS) {
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(${lineColor},${(1 - dist / MOUSE_RADIUS) * 0.5})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    maybeSpawnPulse(edges);
    pulses = pulses.filter((pulse) => pulse.t <= 1);
    for (const pulse of pulses) {
      pulse.t += pulse.speed;
      const x = pulse.a.x + (pulse.b.x - pulse.a.x) * pulse.t;
      const y = pulse.a.y + (pulse.b.y - pulse.a.y) * pulse.t;
      const fade = Math.sin(pulse.t * Math.PI); // fades in, peaks mid-line, fades out

      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pulseColor},${fade})`;
      ctx.shadowBlur = 12;
      ctx.shadowColor = `rgba(${pulseColor},${fade})`;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(draw);
  }

  draw();
})();


(function () {
  const groups = document.querySelectorAll('#Skills .skill-list');
  if (!groups.length) return;

  groups.forEach((group) => {
    [...group.children].forEach((el, i) => {
      el.style.setProperty('--i', i);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  groups.forEach((g) => observer.observe(g));
})();