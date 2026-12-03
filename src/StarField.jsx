import { useEffect, useRef } from 'react';

export function StarField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;
    let seed = 1723;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const stars = Array.from({ length: 116 }, () => ({
      x: random(),
      y: random(),
      radius: 0.35 + random() ** 3 * 1.05,
      intensity: 0.09 + random() * 0.39,
      speed: 0.62 + random() * 1.20,
      offset: random() * Math.PI * 2,
    }));
    let width = 1;
    let height = 1;
    let frame = 0;

    function measure() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.setTransform(scale, 0, 0, scale, 0, 0);
    }

    function draw(now) {
      context.clearRect(0, 0, width, height);
      const elapsed = now * 0.001;
      for (const star of stars) {
        const x = star.x * width;
        const y = star.y * height;
        const alpha = star.intensity * (0.25 + 0.75 * (0.5 + 0.5 * Math.sin(elapsed * star.speed + star.offset)) ** 1.6);
        if (star.radius > 1.12) {
          const radius = star.radius * 3.45;
          const halo = context.createRadialGradient(x, y, 0, x, y, radius);
          halo.addColorStop(0, 'rgba(200,220,255,' + alpha * 0.47 + ')');
          halo.addColorStop(1, 'rgba(200,220,255,0)');
          context.fillStyle = halo;
          context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
        }
        context.fillStyle = 'rgba(232,240,255,' + alpha + ')';
        context.beginPath();
        context.arc(x, y, star.radius, 0, Math.PI * 2);
        context.fill();
      }
      frame = requestAnimationFrame(draw);
    }

    const resize = new ResizeObserver(measure);
    resize.observe(canvas);
    measure();
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="portfolio-stars" aria-hidden="true" />;
}
