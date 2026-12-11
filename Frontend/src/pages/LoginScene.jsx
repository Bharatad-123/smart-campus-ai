import { useEffect, useRef } from "react";

export default function LoginScene() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, f = 800, raf = 0;
    let angle = 0.6, curX = 0.5, curY = 0.5;
    const mouse = { nx: 0.5, ny: 0.5 };

    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const makeWindows = (b, cols, rows) => {
      b.cols = cols;
      b.rows = rows;
      b.win = [];
      for (let s = 0; s < 4; s++)
        for (let c = 0; c < cols; c++)
          for (let r = 0; r < rows; r++)
            if (rnd() < 0.42) b.win.push({ s, c, r });
    };

    const buildings = [];
    for (let i = -4; i <= 4; i++) {
      for (let j = -4; j <= 4; j++) {
        if (Math.abs(i) < 1 && Math.abs(j) < 1) continue;
        if (rnd() < 0.3) continue;
        const d = Math.sqrt(i * i + j * j);
        const b = {
          x: i * 1.5 + (rnd() - 0.5) * 0.3,
          z: j * 1.5 + (rnd() - 0.5) * 0.3,
          w: 0.55 + rnd() * 0.35,
          h: 0.5 + rnd() * 1.6 + (d < 2.6 ? 0.8 : 0),
          hue: rnd() < 0.12 ? 32 : 215,
          sat: 45,
          top: 38,
        };
        makeWindows(b, 2, Math.max(1, Math.floor(b.h * 2.2)));
        buildings.push(b);
      }
    }
    const tower = { x: 0, z: 0, w: 0.95, h: 3.6, hue: 36, sat: 75, top: 58 };
    makeWindows(tower, 3, 9);
    buildings.push(tower);

    const nodes = Array.from({ length: 30 }, () => ({
      x: (rnd() - 0.5) * 12,
      y: 4 + rnd() * 2.6,
      z: (rnd() - 0.5) * 12,
      p: rnd() * 6.28,
    }));
    const links = [];
    for (let a = 0; a < nodes.length; a++)
      for (let b = a + 1; b < nodes.length; b++) {
        const dx = nodes[a].x - nodes[b].x;
        const dy = nodes[a].y - nodes[b].y;
        const dz = nodes[a].z - nodes[b].z;
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 3.4) links.push([a, b]);
      }

    const NORMALS = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
    const LIGHT = [-0.5, 0.8, -0.35];
    let ry = 0, rx = 0.5;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      f = Math.max(w * 0.9, 800);
    };

    const project = (x, y, z) => {
      const x1 = x * Math.cos(ry) - z * Math.sin(ry);
      const z1 = x * Math.sin(ry) + z * Math.cos(ry);
      const y2 = y * Math.cos(rx) + z1 * Math.sin(rx);
      const z2 = z1 * Math.cos(rx) - y * Math.sin(rx);
      const s = f / (z2 + 14);
      return { x: w / 2 + x1 * s, y: h * 0.62 - y2 * s, s, z: z2 };
    };

    const rotN = (nx, ny, nz) => {
      const x1 = nx * Math.cos(ry) - nz * Math.sin(ry);
      const z1 = nx * Math.sin(ry) + nz * Math.cos(ry);
      const y2 = ny * Math.cos(rx) + z1 * Math.sin(rx);
      const z2 = z1 * Math.cos(rx) - ny * Math.sin(rx);
      return [x1, y2, z2];
    };

    const quad = (pts, fill, stroke) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const line = (p, q, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    };

    const lerp = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });

    const drawBuilding = (b) => {
      const hw = b.w / 2;
      const ring = [
        [b.x - hw, b.z - hw], [b.x + hw, b.z - hw],
        [b.x + hw, b.z + hw], [b.x - hw, b.z + hw],
      ];
      const bp = ring.map((c) => project(c[0], 0, c[1]));
      const tp = ring.map((c) => project(c[0], b.h, c[1]));

      for (let s = 0; s < 4; s++) {
        const n = rotN(NORMALS[s][0], NORMALS[s][1], NORMALS[s][2]);
        if (n[2] >= 0) continue;
        const k = (s + 1) % 4;
        const light = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
        quad(
          [bp[s], bp[k], tp[k], tp[s]],
          "hsl(" + b.hue + "," + b.sat + "%," + (13 + light * 27) + "%)",
          "rgba(255,255,255,0.08)"
        );
        for (let i = 0; i < b.win.length; i++) {
          const wd = b.win[i];
          if (wd.s !== s) continue;
          const u0 = (wd.c + 0.22) / b.cols, u1 = (wd.c + 0.78) / b.cols;
          const v0 = (wd.r + 0.25) / b.rows, v1 = (wd.r + 0.7) / b.rows;
          const at = (u, v) => lerp(lerp(bp[s], bp[k], u), lerp(tp[s], tp[k], u), v);
          quad([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], "rgba(255,206,100,0.85)");
        }
      }
      const nt = rotN(0, 1, 0);
      if (nt[2] < 0) {
        quad(tp, "hsl(" + b.hue + "," + b.sat + "%," + b.top + "%)", "rgba(255,255,255,0.18)");
      }
    };

    const draw = (time) => {
      curX += (mouse.nx - curX) * 0.05;
      curY += (mouse.ny - curY) * 0.05;
      ry = angle + (curX - 0.5) * 1.2;
      rx = 0.5 + (curY - 0.5) * 0.3;

      ctx.clearRect(0, 0, w, h);

      // ground
      quad(
        [project(-8, 0, -8), project(8, 0, -8), project(8, 0, 8), project(-8, 0, 8)],
        "rgba(8,18,34,0.88)",
        "rgba(240,162,2,0.25)"
      );
      for (let k = -5; k <= 5; k++) {
        const g = k * 1.5;
        line(project(-8, 0, g), project(8, 0, g), "rgba(240,162,2,0.10)", 1);
        line(project(g, 0, -8), project(g, 0, 8), "rgba(240,162,2,0.10)", 1);
      }

      // ripple from the tower
      for (let r = 0; r < 3; r++) {
        const t = ((time * 0.0003 + r / 3) % 1);
        const rad = 0.8 + t * 6.5;
        ctx.strokeStyle = "rgba(240,162,2," + (0.5 * (1 - t)).toFixed(3) + ")";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * 6.2832;
          const p = project(Math.cos(a) * rad, 0, Math.sin(a) * rad);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // buildings, far to near
      const order = buildings
        .map((b) => ({ b, z: project(b.x, b.h / 2, b.z).z }))
        .sort((a, c) => c.z - a.z);
      order.forEach((o) => drawBuilding(o.b));

      // tower glow
      const tt = project(0, 3.6, 0);
      const gr = ctx.createRadialGradient(tt.x, tt.y, 0, tt.x, tt.y, tt.s * 2.2);
      gr.addColorStop(0, "rgba(240,162,2,0.55)");
      gr.addColorStop(1, "rgba(240,162,2,0)");
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(tt.x, tt.y, tt.s * 2.2, 0, 6.2832);
      ctx.fill();

      // halo ring around the tower
      for (let i = 0; i < 28; i++) {
        const a = time * 0.0006 + (i / 28) * 6.2832;
        const p = project(Math.cos(a) * 1.7, 4.4 + Math.sin(a * 2) * 0.1, Math.sin(a) * 1.7);
        ctx.fillStyle = i % 4 === 0 ? "#f0a202" : "rgba(255,255,255,0.8)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.2, p.s * 0.03), 0, 6.2832);
        ctx.fill();
      }

      // AI network
      const pts = nodes.map((n) =>
        project(n.x, n.y + Math.sin(time * 0.001 + n.p) * 0.2, n.z)
      );
      links.forEach((l, i) => {
        const p = pts[l[0]], q = pts[l[1]];
        line(p, q, "rgba(255,255,255,0.16)", 1);
        if (i % 3 === 0) {
          const t = (time * 0.0004 + i * 0.17) % 1;
          const m = lerp(p, q, t);
          ctx.fillStyle = "#f0a202";
          ctx.beginPath();
          ctx.arc(m.x, m.y, 2.2, 0, 6.2832);
          ctx.fill();
        }
      });
      pts.forEach((p, i) => {
        ctx.fillStyle = i % 4 === 0 ? "#f0a202" : "rgba(255,255,255,0.9)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.5, p.s * 0.04), 0, 6.2832);
        ctx.fill();
      });
    };

    const loop = (time) => {
      angle += 0.0022;
      draw(time);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      mouse.nx = Math.min(1, Math.max(0, e.clientX / window.innerWidth));
      mouse.ny = Math.min(1, Math.max(0, e.clientY / window.innerHeight));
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

  return <canvas ref={ref} className="login-scene" aria-hidden="true" />;
}
