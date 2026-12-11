// ----- Mobile menu -----
const menuIcon = document.querySelector('#menu-icon');
const navLinks = document.querySelector('.nav-links');

function closeMenu() {
    navLinks.classList.remove('active');
    menuIcon.classList.replace('fa-xmark', 'fa-bars');
}

menuIcon.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('active');
    menuIcon.classList.replace(isOpen ? 'fa-bars' : 'fa-xmark', isOpen ? 'fa-xmark' : 'fa-bars');
});

// Close the menu after clicking a link
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

// ----- Contact form (opens the visitor's email app) -----
const EMAIL = 'errahiliaissa@gmail.com';
const form = document.querySelector('#contact-form');
const note = document.querySelector('#form-note');

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements['name'].value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    const body = `${message}\n\n— ${name}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    note.textContent = `Your email app should open now. If it doesn't, write to ${EMAIL}.`;
    form.reset();
});

// ----- Footer year -----
document.querySelector('#year').textContent = new Date().getFullYear();


// ----- Animated background: white line drawings that float and flee the pointer -----
(() => {
    const canvas = document.querySelector('#bg-canvas');
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const RADIUS = 170;
    const pointer = { x: -9999, y: -9999 };
    let w, h, lastW = 0, lastH = 0, items = [];

    // Each drawing is a path in a -1..1 box (engineering, AI, health)
    const draw = {
        heart(c) { c.moveTo(0, 0.8); c.bezierCurveTo(-1.3, -0.1, -0.7, -1, 0, -0.4); c.bezierCurveTo(0.7, -1, 1.3, -0.1, 0, 0.8); },
        pulse(c) { c.moveTo(-1, 0.1); c.lineTo(-0.45, 0.1); c.lineTo(-0.25, -0.6); c.lineTo(0.1, 0.7); c.lineTo(0.3, 0.1); c.lineTo(1, 0.1); },
        cross(c) {
            [[-.3,-1],[.3,-1],[.3,-.3],[1,-.3],[1,.3],[.3,.3],[.3,1],[-.3,1],[-.3,.3],[-1,.3],[-1,-.3],[-.3,-.3]]
                .forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
            c.closePath();
        },
        gear(c) {
            for (let i = 0; i < 8; i++) {
                const a = i * Math.PI / 4;
                [[-.17,.72],[-.11,1],[.11,1],[.17,.72]].forEach(([d, r], j) => {
                    const x = Math.cos(a + d) * r, y = Math.sin(a + d) * r;
                    (i || j) ? c.lineTo(x, y) : c.moveTo(x, y);
                });
            }
            c.closePath();
            c.moveTo(.35, 0); c.arc(0, 0, .35, 0, Math.PI * 2);
        },
        chip(c) {
            c.rect(-.5, -.5, 1, 1); c.rect(-.25, -.25, .5, .5);
            for (const k of [-.3, 0, .3]) {
                c.moveTo(k, -.5); c.lineTo(k, -.85); c.moveTo(k, .5); c.lineTo(k, .85);
                c.moveTo(-.5, k); c.lineTo(-.85, k); c.moveTo(.5, k); c.lineTo(.85, k);
            }
        },
        network(c) {
            const L = [[[-.8,-.5],[-.8,.5]], [[0,-.8],[0,0],[0,.8]], [[.8,0]]];
            for (let l = 0; l < 2; l++) for (const a of L[l]) for (const b of L[l + 1]) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
            for (const n of L.flat()) { c.moveTo(n[0] + .14, n[1]); c.arc(n[0], n[1], .14, 0, Math.PI * 2); }
        },
        dna(c) {
            for (const sign of [1, -1]) {
                for (let i = 0; i <= 40; i++) {
                    const t = i / 20 - 1, x = sign * Math.sin(t * Math.PI * 1.5) * .4;
                    i ? c.lineTo(x, t) : c.moveTo(x, t);
                }
            }
            for (let i = 1; i < 10; i++) {
                const t = i / 5 - 1, x = Math.sin(t * Math.PI * 1.5) * .4;
                c.moveTo(x, t); c.lineTo(-x, t);
            }
        },
        atom(c) {
            for (const a of [0, Math.PI / 3, 2 * Math.PI / 3]) { c.moveTo(Math.cos(a), Math.sin(a)); c.ellipse(0, 0, 1, .38, a, 0, Math.PI * 2); }
            c.moveTo(.12, 0); c.arc(0, 0, .12, 0, Math.PI * 2);
        },
        scan(c) {
            c.arc(0, 0, 1, 0, Math.PI * 2); c.moveTo(.55, 0); c.arc(0, 0, .55, 0, Math.PI * 2);
            for (let i = 0; i < 8; i++) {
                const a = i * Math.PI / 4;
                c.moveTo(Math.cos(a) * .55, Math.sin(a) * .55); c.lineTo(Math.cos(a) * .8, Math.sin(a) * .8);
            }
        },
        pill(c) { c.roundRect(-1, -.4, 2, .8, .4); c.moveTo(0, -.4); c.lineTo(0, .4); },
        code(c) {
            c.moveTo(-.3, -.6); c.lineTo(-.9, 0); c.lineTo(-.3, .6);
            c.moveTo(.3, -.6); c.lineTo(.9, 0); c.lineTo(.3, .6);
            c.moveTo(.15, -.7); c.lineTo(-.15, .7);
        },
        stethoscope(c) {
            c.moveTo(-.6, -.9); c.lineTo(-.6, -.1); c.arc(0, -.1, .6, Math.PI, 0, true); c.lineTo(.6, -.9);
            c.moveTo(0, .5); c.bezierCurveTo(0, .95, .8, .95, .8, .5);
            c.moveTo(.95, .35); c.arc(.8, .35, .15, 0, Math.PI * 2);
        },
        syringe(c) {
            c.rect(-.5, -.25, .9, .5);
            for (const x of [-.2, 0, .2]) { c.moveTo(x, -.25); c.lineTo(x, -.1); }
            c.moveTo(-.5, 0); c.lineTo(-.9, 0); c.moveTo(-.9, -.3); c.lineTo(-.9, .3);
            c.moveTo(.4, 0); c.lineTo(1, 0); c.moveTo(-.4, -.4); c.lineTo(-.4, .4);
        },
        microscope(c) {
            c.moveTo(-.2, -.9); c.lineTo(.1, -.8); c.lineTo(0, -.1); c.lineTo(-.3, -.2); c.closePath();
            c.moveTo(-.5, .35); c.lineTo(.1, .35);
            c.moveTo(.15, -.5); c.arc(.15, .1, .6, -Math.PI / 2, Math.PI / 2);
            c.moveTo(-.5, .9); c.lineTo(.6, .9);
        },
        chart(c) {
            c.moveTo(-.9, -.9); c.lineTo(-.9, .9); c.lineTo(.9, .9);
            c.rect(-.65, .2, .3, .7); c.rect(-.2, -.2, .3, 1.1); c.rect(.25, -.6, .3, 1.5);
        },
        magnifier(c) {
            c.moveTo(.4, -.2); c.arc(-.2, -.2, .6, 0, Math.PI * 2);
            c.moveTo(.22, .22); c.lineTo(.9, .9);
        },
        bolt(c) {
            [[.2,-1],[-.5,.15],[-.05,.15],[-.2,1],[.5,-.2],[.05,-.2]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
            c.closePath();
        },
        bulb(c) {
            c.moveTo(.55, -.25); c.arc(0, -.25, .55, 0, Math.PI * 2);
            c.moveTo(-.25, .4); c.lineTo(.25, .4); c.moveTo(-.2, .6); c.lineTo(.2, .6); c.moveTo(-.15, .8); c.lineTo(.15, .8);
            c.moveTo(-.2, .3); c.lineTo(-.2, -.1); c.lineTo(0, .1); c.lineTo(.2, -.1); c.lineTo(.2, .3);
        },
        database(c) {
            c.moveTo(.6, -.6); c.ellipse(0, -.6, .6, .2, 0, 0, Math.PI * 2);
            c.moveTo(-.6, -.6); c.lineTo(-.6, .6); c.moveTo(.6, -.6); c.lineTo(.6, .6);
            c.moveTo(-.6, 0); c.ellipse(0, 0, .6, .2, 0, Math.PI, 0, true);
            c.moveTo(-.6, .6); c.ellipse(0, .6, .6, .2, 0, Math.PI, 0, true);
        },
        cloud(c) {
            c.moveTo(-.55, .45); c.lineTo(.5, .45); c.arc(.5, .15, .3, Math.PI / 2, -Math.PI / 2, true);
            c.arc(.1, -.15, .4, 0, Math.PI, true); c.arc(-.3, .15, .3, -Math.PI / 2, Math.PI / 2, true); c.closePath();
        },
        wifi(c) {
            for (const r of [.35, .7, 1.05]) {
                c.moveTo(Math.cos(-.75 * Math.PI) * r, .6 + Math.sin(-.75 * Math.PI) * r);
                c.arc(0, .6, r, -.75 * Math.PI, -.25 * Math.PI);
            }
            c.moveTo(.08, .6); c.arc(0, .6, .08, 0, Math.PI * 2);
        },
        shield(c) {
            c.moveTo(0, -.95); c.lineTo(.8, -.6); c.lineTo(.8, .1); c.bezierCurveTo(.8, .6, .4, .85, 0, .98);
            c.bezierCurveTo(-.4, .85, -.8, .6, -.8, .1); c.lineTo(-.8, -.6); c.closePath();
            c.moveTo(-.3, 0); c.lineTo(-.05, .3); c.lineTo(.35, -.2);
        },
        tube(c) {
            c.moveTo(-.25, -.9); c.lineTo(-.25, .4); c.arc(0, .4, .25, Math.PI, 0, true); c.lineTo(.25, -.9);
            c.moveTo(-.4, -.9); c.lineTo(.4, -.9); c.moveTo(-.25, 0); c.lineTo(.25, 0);
        },
        bone(c) {
            c.moveTo(-.55, -.15); c.lineTo(.55, -.15); c.moveTo(-.55, .15); c.lineTo(.55, .15);
            for (const [x, y] of [[-.75, -.2], [-.75, .2], [.75, -.2], [.75, .2]]) { c.moveTo(x + .22, y); c.arc(x, y, .22, 0, Math.PI * 2); }
        },
        molecule(c) {
            const v = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * .55, Math.sin(i * Math.PI / 3) * .55]);
            v.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
            for (const [x, y] of v) { c.moveTo(x + .12, y); c.arc(x, y, .12, 0, Math.PI * 2); }
            for (const i of [1, 4]) { const [x, y] = v[i]; c.moveTo(x, y); c.lineTo(x * 1.7, y * 1.7); c.moveTo(x * 1.7 + .12, y * 1.7); c.arc(x * 1.7, y * 1.7, .12, 0, Math.PI * 2); }
        },
        eye(c) {
            c.moveTo(-1, 0); c.quadraticCurveTo(0, -.9, 1, 0); c.quadraticCurveTo(0, .9, -1, 0);
            c.moveTo(.35, 0); c.arc(0, 0, .35, 0, Math.PI * 2); c.moveTo(.12, 0); c.arc(0, 0, .12, 0, Math.PI * 2);
        },
        thermo(c) {
            c.moveTo(-.15, .35); c.lineTo(-.15, -.7); c.arc(0, -.7, .15, Math.PI, 0); c.lineTo(.15, .35);
            c.moveTo(.3, .55); c.arc(0, .55, .3, 0, Math.PI * 2);
            for (const y of [-.5, -.25, 0]) { c.moveTo(.15, y); c.lineTo(.4, y); }
        }
    };
    const types = Object.keys(draw);
    const paths = {};   // each drawing is built once, then reused every frame
    for (const k of types) { const p = new Path2D(); draw[k](p); paths[k] = p; }

    function makeItem(i, x, y) {
        return {
            type: types[Math.floor(Math.random() * types.length)],
            x, y,
            s: 12 + Math.random() * 14,
            rot: Math.random() * Math.PI * 2,
            vr: (Math.random() - 0.5) * 0.006,
            dx: (Math.random() - 0.5) * 0.5,
            dy: (Math.random() - 0.5) * 0.5,
            px: 0, py: 0, spin: 0
        };
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth; h = window.innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Rebuild only on real size changes (not when a mobile address bar moves)
        if (items.length && Math.abs(w - lastW) < 2 && Math.abs(h - lastH) < 120) { if (reduceMotion) render(); return; }
        lastW = w; lastH = h;
        // Jittered grid: drawings fill the whole page evenly
        const count = Math.max(60, Math.min(260, Math.round(w * h / 6500)));
        const cols = Math.max(1, Math.round(Math.sqrt(count * w / h))), rows = Math.ceil(count / cols);
        items = [];
        for (let r = 0; r < rows; r++)
            for (let c = 0; c < cols; c++)
                items.push(makeItem(items.length, (c + Math.random()) * w / cols, (r + Math.random()) * h / rows));
        if (reduceMotion) render();
    }

    function step() {
        const m = 60;
        for (const it of items) {
            const ddx = it.x - pointer.x, ddy = it.y - pointer.y;
            const d = Math.hypot(ddx, ddy), R = RADIUS + it.s;
            if (d < R && d > 0.1) {
                const f = 1 - d / R;
                it.px += (ddx / d) * f * 1.6;
                it.py += (ddy / d) * f * 1.6;
                it.spin += (ddx > 0 ? 1 : -1) * f * 0.004;
            }
            it.px *= 0.93; it.py *= 0.93; it.spin *= 0.96;
            it.x += it.dx + it.px; it.y += it.dy + it.py;
            it.rot += it.vr + it.spin;
            if (it.x < -m) it.x = w + m; else if (it.x > w + m) it.x = -m;
            if (it.y < -m) it.y = h + m; else if (it.y > h + m) it.y = -m;
        }
    }

    function render() {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        for (const it of items) {
            ctx.save();
            ctx.translate(it.x, it.y); ctx.rotate(it.rot); ctx.scale(it.s, it.s);
            ctx.lineWidth = 1.6 / it.s;
            ctx.stroke(paths[it.type]);
            ctx.restore();
        }
    }

    function loop() { step(); render(); requestAnimationFrame(loop); }

    const setPointer = (x, y) => { pointer.x = x; pointer.y = y; };
    const clearPointer = () => setPointer(-9999, -9999);
    window.addEventListener('mousemove', e => setPointer(e.clientX, e.clientY));
    document.addEventListener('mouseleave', clearPointer);
    window.addEventListener('touchstart', e => setPointer(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    window.addEventListener('touchmove', e => setPointer(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    window.addEventListener('touchend', clearPointer);
    window.addEventListener('resize', resize);

    resize();
    if (!reduceMotion) requestAnimationFrame(loop);
})();

// ----- Dust-like dissolve of the content at the top (under the menu) and bottom edges -----
(() => {
    const scroller = document.querySelector('#scroller');
    const header = document.querySelector('.header');

    function buildFade() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const fz = 60, W = 600, cell = 3 * dpr;
        scroller.style.setProperty('--ft', Math.round(header.getBoundingClientRect().bottom + 2) + 'px');
        scroller.style.setProperty('--fz', fz + 'px');

        const top = document.createElement('canvas');
        top.width = W * dpr; top.height = fz * dpr;
        const t = top.getContext('2d');
        const rows = top.height / cell;
        for (let r = 0; r < rows; r++) {
            const keep = Math.pow((r + 0.5) / rows, 1.4);   // 0 at the edge, 1 inside
            for (let x = 0; x < top.width; x += cell)
                if (Math.random() < keep) t.fillRect(x, r * cell, cell, cell);
        }
        const bottom = document.createElement('canvas');
        bottom.width = top.width; bottom.height = top.height;
        const b = bottom.getContext('2d');
        b.translate(0, bottom.height); b.scale(1, -1); b.drawImage(top, 0, 0);

        scroller.style.setProperty('--grain-top', `url(${top.toDataURL()})`);
        scroller.style.setProperty('--grain-bottom', `url(${bottom.toDataURL()})`);
    }

    buildFade();
    window.addEventListener('load', buildFade);
    let timer;
    window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(buildFade, 200); });
})();

// ----- Menu underline follows the section currently on screen -----
(() => {
    const scroller = document.querySelector('#scroller');
    const links = [...document.querySelectorAll('.nav-links a')];
    const sections = document.querySelectorAll('#scroller > section');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
        });
    }, { root: scroller, rootMargin: '-45% 0px -45% 0px' });   // the section crossing the middle of the screen

    sections.forEach(s => observer.observe(s));
})();
