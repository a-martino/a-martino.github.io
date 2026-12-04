// Shared site interactions. HTML remains readable without JavaScript.
const nav = document.getElementById('nav');
if (nav) {
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 55);
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
}
document.documentElement.classList.add('js');
document.querySelectorAll('.abs-toggle').forEach(button => {
  const abstract = document.getElementById(button.getAttribute('aria-controls'));
  if (!abstract) return;
  abstract.classList.add('has-toggle');
  button.hidden = false;
  button.addEventListener('click', () => {
    const expanded = abstract.classList.toggle('expanded');
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? 'Abstract ↑' : 'Abstract ↓';
  });
});
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold:0.1});
  document.querySelectorAll('.rv').forEach(el => observer.observe(el));
}
// Original animated financial network (homepage only).
(function () {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let W, H, nodes, raf;

  let N    = 150;
  let DIST = 142;
  /* darker nodes so they show on the light background */
  const NAVY_RGB = [26,  31,  60];
  const GOLD_RGB = [168, 116, 32];

function resize() {

    const width  = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (!width || !height) return false;

    if (nodes && width === W && height === H)
        return false;

    W = canvas.width  = width;
    H = canvas.height = height;

    // Responsive network density
    if (W <= 900) {
        N = Math.max(25, Math.min(75,
            Math.round(150 * W * H / (1440 * 900))
        ));

        DIST = 95;
    } else {
        N = 150;
        DIST = 142;
    }

    spawnNodes();

    return true;
}

  function spawnNodes() {
    nodes = Array.from({ length: N }, () => ({
      x:    Math.random() * W,
      y:    Math.random() * H,
      vx:   (Math.random() - .5) * .3,
      vy:   (Math.random() - .5) * .3,
      r:    Math.random() * 1.8 + .7,
      gold: Math.random() > .35
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });

    /* edges */
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < DIST) {
          const a   = (1 - d / DIST) * .35;
          const rgb = nodes[i].gold ? GOLD_RGB : NAVY_RGB;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(${rgb},${a})`;
          ctx.lineWidth   = .7;
          ctx.stroke();
        }
      }
    }

    /* nodes */
    nodes.forEach(n => {
      const rgb = n.gold ? GOLD_RGB : NAVY_RGB;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},.65)`;
      ctx.fill();
    });

    raf = requestAnimationFrame(tick);
  }

function start() {
    if (!resize()) return;

    cancelAnimationFrame(raf);
    tick();
}

let resizeFrame = 0;

function scheduleStart() {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(start);
}

// Observe actual canvas dimensions
if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(scheduleStart);
    observer.observe(canvas);
}

// Handle viewport changes
window.addEventListener('resize', scheduleStart);
window.addEventListener('load', scheduleStart, { once: true });

// Initial rendering
scheduleStart();

})();

