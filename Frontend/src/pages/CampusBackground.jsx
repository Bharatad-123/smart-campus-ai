import { useEffect, useRef } from "react";

const BOX_EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

export default function CampusBackground() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, f = 600, raf = 0;
    let angle = 0.5, curX = 0.5, curY = 0.5;
    const mouse = { nx: 0.5, ny: 0.5 };

    // Campus buildings on a ground grid
    const buildings = [];
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        if (Math.random() < 0.35) continue;
        buildings.push({
          x: i * 1.6,
          z: j * 1.6,
          w: 0.5 + Math.random() * 0.3,
          h: 0.5 + Math.random() * 1.9,
        });
      }
    }

    // AI network nodes floating above the campus
    const nodes = Array.from({ length: 38 }, () => ({
      x: (Math.random() - 0.5) * 10,
      y: 1.8 + Math.random() * 1.8,
      z: (Math.random() - 0.5) * 10,
      p: Math.random() * 6.28,
    }));
    const pairs = [];
    for (let a = 0; a < nodes.length; a++) {
      for (let b = a + 1; b < nodes.length; b++) {
        const dx = nodes[a].x - nodes[b].x;
        const dy = nodes[a].y - nodes[b].y;
        const dz = nodes[a].z - nodes[b].z;
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 3) pairs.push([a, b]);
      }
    }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      f = Math.max(w * 0.6, 600);
    };

    const project = (x, y, z, ry, rx) => {
      const x1 = x * Math.cos(ry) - z * Math.sin(ry);
      const z1 = x * Math.sin(ry) + z * Math.cos(ry);
      const y2 = y * Math.cos(rx) + z1 * Math.sin(rx);
      const z2 = z1 * Math.cos(rx) - y * Math.sin(rx);
      const s = f / (z2 + 14);
      return { x: w / 2 + x1 * s, y: h * 0.8 - y2 * s, s };
    };

    const line = (p, q, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    };

    const draw = (time) => {
      curX += (mouse.nx - curX) * 0.05;
      curY += (mouse.ny - curY) * 0.05;
      const ry = angle + (curX - 0.5) * 1.4;
      const rx = 0.45 + (curY - 0.5) * 0.25;

      ctx.clearRect(0, 0, w, h);

      // ground grid
      for (let k = -4; k <= 4; k++) {
        const g = k * 1.6;
        line(project(-6.4, 0, g, ry, rx), project(6.4, 0, g, ry, rx), "rgba(255,255,255,0.08)", 1);
        line(project(g, 0, -6.4, ry, rx), project(g, 0, 6.4, ry, rx), "rgba(255,255,255,0.08)", 1);
      }

      // buildings (wireframe)
      buildings.forEach((b) => {
        const hw = b.w / 2;
        const c = [
          [b.x - hw, 0, b.z - hw], [b.x + hw, 0, b.z - hw],
          [b.x + hw, 0, b.z + hw], [b.x - hw, 0, b.z + hw],
          [b.x - hw, b.h, b.z - hw], [b.x + hw, b.h, b.z - hw],
          [b.x + hw, b.h, b.z + hw], [b.x - hw, b.h, b.z + hw],
        ].map((v) => project(v[0], v[1], v[2], ry, rx));
        BOX_EDGES.forEach((e) => line(c[e[0]], c[e[1]], "rgba(240,162,2,0.45)", 1));
      });

      // AI network: connections
      const pts = nodes.map((n) =>
        project(n.x, n.y + Math.sin(time * 0.001 + n.p) * 0.15, n.z, ry, rx)
      );
      pairs.forEach((pr, i) => {
        const p = pts[pr[0]];
        const q = pts[pr[1]];
        line(p, q, "rgba(255,255,255,0.18)", 1);
        if (i % 3 === 0) {
          const t = (time * 0.0004 + i * 0.13) % 1;
          ctx.fillStyle = "#f0a202";
          ctx.beginPath();
          ctx.arc(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, 2, 0, 6.28);
          ctx.fill();
        }
      });

      // AI network: nodes
      pts.forEach((p, i) => {
        ctx.fillStyle = i % 4 === 0 ? "#f0a202" : "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.5, p.s * 0.035), 0, 6.28);
        ctx.fill();
      });
    };

    const loop = (time) => {
      angle += 0.0025;
      draw(time);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      const r = parent.getBoundingClientRect();
      mouse.nx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      mouse.ny = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });
    ro.observe(parent);

    if (still) {
      draw(0);
    } else {
      window.addEventListener("mousemove", onMove);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="campus-bg" aria-hidden="true" />;
}
