import { useEffect, useRef } from "react";

const LABELS = ["Attendance", "Marks", "Fees", "Timetable"];

export default function DashScene() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, mx = 0, my = 0, cx = 0, cy = 0;

    const N = 420;
    const dots = Array.from({ length: N }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      return [Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r];
    });
    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(), p: Math.random() * 6.28,
    }));

    const circle = (x, y, r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.2832);
      ctx.fill();
    };

    const draw = (time) => {
      cx += (mx - cx) * 0.05;
      cy += (my - cy) * 0.05;
      ctx.clearRect(0, 0, w, h);

      const narrow = w < 760;
      const R = narrow ? 70 : Math.min(120, h * 0.34);
      const ox = w * (narrow ? 0.8 : 0.72);
      const oy = h * 0.5;
      const tilt = 0.35 + cy * 0.6;

      const project = (x, y, z, spin) => {
        const x1 = x * Math.cos(spin) - z * Math.sin(spin);
        const z1 = x * Math.sin(spin) + z * Math.cos(spin);
        const y1 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
        const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
        const s = 5 / (5 + z2);
        return { x: ox + x1 * R * s, y: oy + y1 * R * s, z: z2, s };
      };

      stars.forEach((s) => {
        const a = 0.25 + 0.25 * Math.sin(time * 0.002 + s.p);
        circle(s.x * w, s.y * h, 1.2, "rgba(255,255,255," + a.toFixed(2) + ")");
      });

      const glow = ctx.createRadialGradient(ox, oy, 0, ox, oy, R * 2);
      glow.addColorStop(0, "rgba(34,211,238,0.45)");
      glow.addColorStop(1, "rgba(34,211,238,0)");
      circle(ox, oy, R * 2, glow);

      const spin = time * 0.00025 + cx * 2;
      dots.forEach((d, i) => {
        const q = project(d[0], d[1], d[2], spin);
        const alpha = q.z < 0 ? 0.95 : 0.2;
        const color = i % 7 === 0 ? "244,114,182" : "103,232,249";
        circle(q.x, q.y, 1.7 * q.s, "rgba(" + color + "," + alpha + ")");
      });

      const ringPoint = (k, a) => {
        const rad = 1.4 + k * 0.25;
        const lean = [0.35, -0.3, 0.12][k];
        const x = Math.cos(a) * rad;
        return project(x * Math.cos(lean), x * Math.sin(lean), Math.sin(a) * rad, cx);
      };

      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const q = ringPoint(k, (i / 64) * 6.2832);
          if (i === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.stroke();
      }

      LABELS.forEach((text, i) => {
        const q = ringPoint(i % 3, time * 0.0004 + i * 1.57);
        circle(q.x, q.y, 6 * q.s, "#f472b6");
        if (!narrow) {
          ctx.font = "600 12px Segoe UI, sans-serif";
          ctx.fillStyle = q.z < 0 ? "#ffffff" : "rgba(255,255,255,0.45)";
          ctx.fillText(text, q.x + 10, q.y + 4);
        }
      });
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const loop = (time) => {
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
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

  return <canvas ref={ref} className="v2-canvas" aria-hidden="true" />;
}
