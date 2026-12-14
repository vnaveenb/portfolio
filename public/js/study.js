/* Parametric line studies. Each strand follows a projected 3D curve with
   a small phase-dependent offset. All geometry is in a 620 × 520 space. */
(() => {
    const stage = document.querySelector('.study');
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { sin, cos, PI } = Math;
    const curves = [
        {
            name: 'Neural loop', scale: 70, offset: 294, twist: 1, angle: -.15, phase: 1.86,
            point: t => [sin(t) + 2*sin(2*t), cos(t) - 2*cos(2*t), -sin(3*t)],
        },
        {
            name: 'Vector field', scale: 73, offset: 260, twist: -2, angle: -.44, phase: .8,
            point: t => [2.84*sin(t), 1.48*sin(2*t), 1.2*cos(t)],
        },
        {
            name: 'Signal weave', scale: 62, offset: 260, twist: 3, angle: -.37, phase: .45,
            point: t => [2.37*cos(t) + .7*cos(5*t), 2.37*sin(t) + .7*sin(5*t), sin(4*t)],
        },
    ];
    const samples = 360;
    const strands = 39;
    const caption = stage.querySelector('.caption');
    const playback = stage.querySelector('.playback');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !reduced.matches;
    let visible = true;
    let selected = 0;
    let elapsed = 0;
    let last = 0;
    let frame;
    let ratio;
    let ink, accent;

    function draw() {
        const curve = curves[selected];
        const pitch = -.31 + .19 * sin(elapsed * .28);
        const roll = curve.angle + .15 * sin(elapsed * .21);
        const phase = curve.phase + .34 * sin(elapsed * .33);
        const ca = cos(roll), sa = sin(roll), cp = cos(pitch), sp = sin(pitch);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0,0,620,520);
        ctx.save();
        ctx.translate(310, curve.offset);
        ctx.scale(curve.scale,curve.scale);
        ctx.lineWidth = 1.22 / curve.scale;
        ctx.strokeStyle = ink;
        const path = Array.from({length: samples}, (_,i) => {
            const t = i*2*PI/samples;
            const [x,y,z] = curve.point(t);
            const v = y*cp - z*sp;
            return [x*ca - v*sa, x*sa + v*ca, cos(curve.twist*t+phase), sin(curve.twist*t+phase)];
        });
        for (let i=0; i<strands; i++) {
            const f = 2*i/(strands-1)-1;
            ctx.beginPath();
            for (let j=0; j<samples; j++) {
                const [x,y,dx,dy] = path[j];
                ctx.lineTo(x + f*dx,y + f*dy);
            }
            ctx.closePath();
            ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.translate(310,262);
        ctx.rotate(-.53);
        ctx.strokeStyle = ink;
        ctx.globalAlpha = .6;
        ctx.lineWidth = 1.15;
        ctx.setLineDash([4,5]);
        ctx.beginPath();
        ctx.ellipse(0,0,322,105,0,0,2*PI);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = accent;
        for (const [start,r] of [[-.44,11],[2.66,8],[1.06,5]]) {
            const t = start + elapsed * .105;
            ctx.beginPath();
            ctx.arc(322*cos(t),105*sin(t),r,0,2*PI);
            ctx.fill();
        }
        ctx.restore();
    }

    function resize() {
        ratio = Math.min(2.5, canvas.clientWidth * Math.max(2,devicePixelRatio) / 620);
        canvas.width = 620 * ratio;
        canvas.height = 520 * ratio;
        const colors = getComputedStyle(stage);
        ink = colors.getPropertyValue('--ink').trim();
        accent = colors.getPropertyValue('--accent').trim();
        draw();
    }

    function animate(now) {
        if (now - last >= 1000/30 - 1) {
            if (last) elapsed += Math.min(now - last, 80)/1000;
            last = now;
            draw();
        }
        frame = requestAnimationFrame(animate);
    }

    function sync() {
        cancelAnimationFrame(frame);
        last = 0;
        playback.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
        playback.classList.toggle('paused', !playing);
        if (playing && visible && !document.hidden) frame = requestAnimationFrame(animate);
    }

    stage.querySelectorAll('[data-step]').forEach(button => {
        button.addEventListener('click', () => {
            selected = (selected + Number(button.dataset.step) + curves.length) % curves.length;
            caption.firstElementChild.textContent = 'Fig. 0' + (selected+1);
            caption.lastChild.textContent = ' ' + curves[selected].name;
            elapsed = 0;
            draw();
        });
    });
    playback.addEventListener('click', () => { playing = !playing; sync(); });
    reduced.addEventListener('change', () => { playing = !reduced.matches; sync(); });
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(resize).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(stage);
    new ResizeObserver(resize).observe(stage);
    canvas.hidden = false;
    resize();
    stage.querySelector('figcaption').hidden = false;
    sync();
})();
