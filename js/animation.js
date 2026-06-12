/* 
  Animation Script for Stackly
  Handles Canvas DNA double-helix, floating background particles, mouse parallax, scroll reveals, and statistic counters
*/

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. Canvas DNA Double Helix & Floating Particles
  // ==========================================================================
  const canvas = document.getElementById('hero-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = canvas.parentElement.clientWidth);
    let height = (canvas.height = canvas.parentElement.clientHeight);

    window.addEventListener('resize', () => {
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    });

    const dotsCount = 28;
    const helixRadius = Math.min(width * 0.15, 120);
    const waveLength = height * 0.8;
    let rotation = 0;

    // Mouse coords for interactive parallax
    let mouse = { x: width / 2, y: height / 2 };
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    // Background particles
    const particles = [];
    const particlesCount = 45;
    for (let i = 0; i < particlesCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.5 + 0.5,
        speedY: -(Math.random() * 0.4 + 0.1),
        speedX: (Math.random() * 0.3 - 0.15),
        alpha: Math.random() * 0.4 + 0.1
      });
    }

    function drawDNA() {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Background Particles
      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX;

        // Mouse influence (slight parallax shift)
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        let shiftX = 0;
        let shiftY = 0;
        if (dist < 200) {
          const force = (200 - dist) / 200;
          shiftX = (dx / dist) * force * 15;
          shiftY = (dy / dist) * force * 15;
        }

        if (p.y < 0) p.y = height;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x + shiftX, p.y + shiftY, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 229, 255, ${p.alpha})`;
        ctx.fill();
      });

      // 2. Draw 3D Double Helix
      const centerX = width * 0.75; // Align to the right-hand column area
      const stepY = waveLength / dotsCount;
      rotation += 0.008;

      const nodes = [];

      for (let i = 0; i < dotsCount; i++) {
        const y = (height - waveLength) / 2 + i * stepY;
        // Calculate Phase
        const angle = (i * 0.25) + rotation;

        // Strand 1
        const x1 = centerX + Math.sin(angle) * helixRadius;
        const z1 = Math.cos(angle) * helixRadius; // Depth coordinate [-radius, radius]

        // Strand 2 (180 deg shifted)
        const x2 = centerX + Math.sin(angle + Math.PI) * helixRadius;
        const z2 = Math.cos(angle + Math.PI) * helixRadius;

        nodes.push({
          y: y,
          x1: x1,
          z1: z1,
          x2: x2,
          z2: z2
        });
      }

      // Draw connecting rungs (hydrogen bonds) - background ones first, then foreground
      // Sort nodes by z coordinate to render properly (depth sorting)
      nodes.forEach((node) => {
        // Draw the connector rung
        // Alpha based on depth
        const averageZ = (node.z1 + node.z2) / 2;
        const alpha = ((averageZ + helixRadius) / (2 * helixRadius)) * 0.4 + 0.1;

        ctx.beginPath();
        ctx.moveTo(node.x1, node.y);
        ctx.lineTo(node.x2, node.y);

        const grad = ctx.createLinearGradient(node.x1, node.y, node.x2, node.y);
        grad.addColorStop(0, `rgba(0, 229, 255, ${alpha})`);
        grad.addColorStop(1, `rgba(0, 208, 132, ${alpha})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Draw the main strand points
      nodes.forEach((node) => {
        // Strand 1 (Cyan)
        const size1 = ((node.z1 + helixRadius) / (2 * helixRadius)) * 5 + 3;
        const alpha1 = ((node.z1 + helixRadius) / (2 * helixRadius)) * 0.6 + 0.4;

        ctx.beginPath();
        ctx.arc(node.x1, node.y, size1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 229, 255, ${alpha1})`;
        ctx.shadowColor = 'rgba(0, 229, 255, 0.8)';
        ctx.shadowBlur = node.z1 > 0 ? size1 * 1.5 : 0;
        ctx.fill();
        ctx.shadowBlur = 0; // reset shadow

        // Strand 2 (Emerald)
        const size2 = ((node.z2 + helixRadius) / (2 * helixRadius)) * 5 + 3;
        const alpha2 = ((node.z2 + helixRadius) / (2 * helixRadius)) * 0.6 + 0.4;

        ctx.beginPath();
        ctx.arc(node.x2, node.y, size2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 208, 132, ${alpha2})`;
        ctx.shadowColor = 'rgba(0, 208, 132, 0.8)';
        ctx.shadowBlur = node.z2 > 0 ? size2 * 1.5 : 0;
        ctx.fill();
        ctx.shadowBlur = 0; // reset shadow
      });

      requestAnimationFrame(drawDNA);
    }

    drawDNA();
  }

  // ==========================================================================
  // 2. Mouse Parallax Animation
  // ==========================================================================
  const parallaxElements = document.querySelectorAll('[data-parallax-speed]');
  if (parallaxElements.length > 0) {
    window.addEventListener('mousemove', (e) => {
      const mouseX = e.clientX - window.innerWidth / 2;
      const mouseY = e.clientY - window.innerHeight / 2;

      parallaxElements.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax-speed')) || 0.05;
        const xVal = mouseX * speed;
        const yVal = mouseY * speed;
        el.style.transform = `translate3d(${xVal}px, ${yVal}px, 0)`;
      });
    });
  }

  // ==========================================================================
  // 3. Scroll Reveal System (Fade, Zoom) & Counter Trigger
  // ==========================================================================
  const revealElements = document.querySelectorAll('.scroll-reveal');

  if (revealElements.length > 0) {
    const revealCallback = (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');

          // Trigger numerical counters if present inside the revealed section
          const counter = entry.target.querySelector('.counter-number');
          if (counter && !counter.classList.contains('counted')) {
            animateCounter(counter);
          }

          // Or if the intersecting element itself is a counter
          if (entry.target.classList.contains('counter-number') && !entry.target.classList.contains('counted')) {
            animateCounter(entry.target);
          }

          // Trigger timeline progression line on scroll reveal
          if (entry.target.classList.contains('timeline-item')) {
            entry.target.classList.add('active');
            updateTimelineProgress();
          }

          // Stop observing once animated into view (one-shot entrance)
          observer.unobserve(entry.target);
        }
      });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
      root: null,
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach((el) => {
      revealObserver.observe(el);
    });
  }

  // Statistics counter animate function
  function animateCounter(counterEl) {
    counterEl.classList.add('counted');
    const target = parseInt(counterEl.getAttribute('data-target')) || 0;
    const duration = 2000; // 2 seconds
    let startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);

      // Easing function (easeOutQuad)
      const easeVal = percentage * (2 - percentage);
      const currentVal = Math.floor(easeVal * target);

      // Append '+' or '%' if configured in source
      const suffix = counterEl.getAttribute('data-suffix') || '';
      counterEl.textContent = currentVal + suffix;

      if (progress < duration) {
        requestAnimationFrame(step);
      } else {
        counterEl.textContent = target + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  // Why Choose Us Timeline progress highlight
  function updateTimelineProgress() {
    const timeline = document.querySelector('.timeline-container');
    if (!timeline) return;

    const items = timeline.querySelectorAll('.timeline-item');
    const progressLine = timeline.querySelector('.timeline-progress');

    let activeCount = 0;
    items.forEach(item => {
      if (item.classList.contains('active')) {
        activeCount++;
      }
    });

    if (activeCount > 0 && progressLine) {
      const percentage = ((activeCount - 1) / (items.length - 1)) * 100;
      progressLine.style.height = `${percentage}%`;
    }
  }

  // ==========================================================================
  // 4. Text Reveal Entrance (Letter/Word Slide Up)
  // ==========================================================================
  const textReveals = document.querySelectorAll('.text-reveal-active');
  textReveals.forEach((el) => {
    // Break content into characters or words for clean reveal
    const text = el.textContent;
    el.innerHTML = '';

    // We wrap each word inside a clip span
    const words = text.split(' ');
    words.forEach((word, idx) => {
      const wordSpan = document.createElement('span');
      wordSpan.style.display = 'inline-block';
      wordSpan.style.overflow = 'hidden';
      wordSpan.style.verticalAlign = 'bottom';

      const innerSpan = document.createElement('span');
      innerSpan.textContent = word + (idx < words.length - 1 ? '\u00A0' : '');
      innerSpan.style.display = 'inline-block';
      innerSpan.style.transform = 'translateY(100%)';
      innerSpan.style.transition = 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
      innerSpan.style.transitionDelay = `${idx * 0.05}s`;

      wordSpan.appendChild(innerSpan);
      el.appendChild(wordSpan);

      // Trigger reveal immediately or let scroll reveal handle it
      setTimeout(() => {
        innerSpan.style.transform = 'translateY(0)';
      }, 300);
    });
  });
});
