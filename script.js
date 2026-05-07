const dynamicText = document.querySelector("#dynamicText");
const phrases = [
  "fast at every layer.",
  "secure by design.",
  "useful with real context.",
  "observable after launch."
];

let phraseIndex = 0;

function rotateDynamicText() {
  if (!dynamicText) return;

  dynamicText.classList.add("is-switching");
  window.setTimeout(() => {
    phraseIndex = (phraseIndex + 1) % phrases.length;
    dynamicText.textContent = phrases[phraseIndex];
    dynamicText.classList.remove("is-switching");
  }, 260);
}

window.setInterval(rotateDynamicText, 2400);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const counter = entry.target;
      const target = Number(counter.dataset.count || 0);
      const duration = 900;
      const start = performance.now();

      function frame(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(frame);
      }

      requestAnimationFrame(frame);
      counterObserver.unobserve(counter);
    });
  },
  { threshold: 0.35 }
);

document.querySelectorAll(".metric-number").forEach((counter) => counterObserver.observe(counter));

const canvas = document.querySelector("#stackCanvas");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas) {
  const ctx = canvas.getContext("2d");
  const state = {
    width: 0,
    height: 0,
    nodes: []
  };

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = rect.width;
    state.height = rect.height;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.nodes = Array.from({ length: Math.max(20, Math.floor(rect.width / 54)) }, (_, index) => ({
      x: (index * 91) % Math.max(rect.width, 1),
      y: 42 + ((index * 139) % Math.max(rect.height - 84, 1)),
      vx: ((index % 5) - 2) * 0.12,
      vy: (((index + 2) % 5) - 2) * 0.1,
      r: 2 + (index % 3)
    }));
  }

  function drawCanvas() {
    ctx.clearRect(0, 0, state.width, state.height);
    ctx.lineWidth = 1;

    for (let i = 0; i < state.nodes.length; i += 1) {
      const node = state.nodes[i];
      if (!reduceMotion) {
        node.x += node.vx;
        node.y += node.vy;
      }
      if (node.x < 0 || node.x > state.width) node.vx *= -1;
      if (node.y < 0 || node.y > state.height) node.vy *= -1;

      for (let j = i + 1; j < state.nodes.length; j += 1) {
        const other = state.nodes[j];
        const dx = node.x - other.x;
        const dy = node.y - other.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 170) {
          ctx.strokeStyle = `rgba(38, 229, 208, ${0.13 * (1 - distance / 170)})`;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(other.x, other.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = i % 4 === 0 ? "rgba(246, 206, 77, 0.7)" : "rgba(38, 229, 208, 0.76)";
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduceMotion) requestAnimationFrame(drawCanvas);
  }

  resizeCanvas();
  drawCanvas();
  window.addEventListener("resize", resizeCanvas);
}
