import { useEffect, useRef } from 'react';

/**
 * An interactive double helix made of particles. Every dot is tied to its place on the
 * helix by a spring, so the pointer can scatter it and it floats back.
 */
export default function DnaField({ className = '' }) {
    const ref = useRef(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas.getContext('2d');
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const pointer = { x: -9999, y: -9999 };
        let w = 0, h = 0, pairs = [], letters = [], colors = [], frame = 0, raf = 0, visible = true;

        const readColors = () => {
            const css = getComputedStyle(document.documentElement);
            colors = ['--base-a', '--base-t', '--base-g', '--base-c', '--accent'].map((n) => css.getPropertyValue(n).trim() || '#0d9488');
        };
        const dot = () => ({ x: null, y: null, vx: 0, vy: 0, z: 0 });

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            ({ width: w, height: h } = canvas.getBoundingClientRect());
            canvas.width = w * ratio;
            canvas.height = h * ratio;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            const count = w > 900 ? Math.round(h / 22) : Math.round(w / 20);
            pairs = Array.from({ length: count }, (_, i) => ({ a: dot(), b: dot(), type: (i * 7) % 4 }));
            letters = Array.from({ length: w < 640 ? 18 : 42 }, (_, i) => ({ ...dot(), hx: Math.random() * w, hy: Math.random() * h, c: 'ATGC'[i % 4], s: 10 + Math.random() * 9 }));
        };

        const spring = (p, tx, ty) => {
            if (p.x === null) { p.x = tx; p.y = ty; }
            const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy);
            if (d < 130 && d > 0.1) {
                const push = (1 - d / 130) * 3.2;
                p.vx += (dx / d) * push;
                p.vy += (dy / d) * push;
            }
            p.vx = (p.vx + (tx - p.x) * 0.018) * 0.88;
            p.vy = (p.vy + (ty - p.y) * 0.018) * 0.88;
            p.x += p.vx;
            p.y += p.vy;
        };

        const draw = () => {
            frame += 1;
            ctx.clearRect(0, 0, w, h);
            const tall = w > 900;
            const time = still ? 0.6 : frame * 0.012;
            const radius = tall ? Math.min(w * 0.11, 150) : Math.min(h * 0.11, 70);

            letters.forEach((l, i) => {
                l.hy -= 0.15;
                if (l.hy < -20) l.hy = h + 20;
                if (l.y < -10 && l.hy > h) l.y = l.hy;
                spring(l, l.hx + Math.sin(time + i) * 14, l.hy);
                ctx.globalAlpha = 0.28;
                ctx.fillStyle = colors['ATGC'.indexOf(l.c)];
                ctx.font = `600 ${l.s}px ui-monospace, monospace`;
                ctx.fillText(l.c, l.x, l.y);
            });

            // place every base first, so the backbones can be drawn underneath
            pairs.forEach((pair, i) => {
                const t = i / (pairs.length - 1);
                const angle = t * Math.PI * (tall ? 4.4 : 3.4) + time;
                const off = Math.cos(angle) * radius;
                pair.a.z = Math.sin(angle);
                pair.b.z = -pair.a.z;
                if (tall) {
                    const cx = w * (document.documentElement.dir === 'rtl' ? 0.24 : 0.76) + (t - 0.5) * w * 0.08, cy = t * h * 1.08 - h * 0.04;
                    spring(pair.a, cx + off, cy + pair.a.z * 10);
                    spring(pair.b, cx - off, cy + pair.b.z * 10);
                } else {
                    const cx = t * w * 1.08 - w * 0.04, cy = h - radius - 24;
                    spring(pair.a, cx + pair.a.z * 8, cy + off);
                    spring(pair.b, cx + pair.b.z * 8, cy - off);
                }
            });

            ctx.strokeStyle = colors[4];
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ['a', 'b'].forEach((side) => {
                ctx.globalAlpha = 0.45;
                ctx.beginPath();
                pairs.forEach(({ [side]: p }, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
                ctx.stroke();
            });

            pairs.forEach((pair) => {
                const mx = (pair.a.x + pair.b.x) / 2, my = (pair.a.y + pair.b.y) / 2;
                ctx.globalAlpha = 0.55;
                ctx.lineWidth = 2.5;
                [[pair.a, pair.type], [pair.b, pair.type ^ 1]].forEach(([p, c]) => {
                    ctx.strokeStyle = colors[c];
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mx, my);
                    ctx.stroke();
                });
                [pair.a, pair.b].forEach((p) => {
                    ctx.globalAlpha = 0.55 + (p.z + 1) * 0.22;
                    ctx.fillStyle = colors[4];
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 4 + (p.z + 1) * 2.2, 0, Math.PI * 2);
                    ctx.fill();
                });
            });
            ctx.globalAlpha = 1;
            if (visible && !still) raf = requestAnimationFrame(draw);
        };

        const point = (e) => {
            const box = canvas.getBoundingClientRect();
            pointer.x = e.clientX - box.left;
            pointer.y = e.clientY - box.top;
        };
        const away = () => { pointer.x = -9999; pointer.y = -9999; };
        const burst = (e) => {
            point(e);
            [...letters, ...pairs.flatMap((p) => [p.a, p.b])].forEach((p) => {
                const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy) || 1;
                if (d < 260) { p.vx += (dx / d) * (260 - d) * 0.07; p.vy += (dy / d) * (260 - d) * 0.07; }
            });
        };

        const theme = new MutationObserver(() => { readColors(); if (still) draw(); });
        theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        const seen = new IntersectionObserver(([entry]) => {
            const was = visible;
            visible = entry.isIntersecting;
            if (visible && !was) raf = requestAnimationFrame(draw);
        });

        readColors();
        resize();
        draw();
        seen.observe(canvas);
        window.addEventListener('resize', resize);
        window.addEventListener('pointermove', point, { passive: true });
        window.addEventListener('pointerdown', burst, { passive: true });
        window.addEventListener('pointerup', away);
        window.addEventListener('pointercancel', away);
        document.addEventListener('pointerleave', away);

        return () => {
            visible = false;
            cancelAnimationFrame(raf);
            theme.disconnect();
            seen.disconnect();
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', point);
            window.removeEventListener('pointerdown', burst);
            window.removeEventListener('pointerup', away);
            window.removeEventListener('pointercancel', away);
            document.removeEventListener('pointerleave', away);
        };
    }, []);

    return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
