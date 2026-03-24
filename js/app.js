/* ========================================
   MCP & Transformer Explainer — App Logic
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    initParticleCanvas();
    initScrollReveal();
    initNavbar();
    initAttentionDemo();
    initProbBars();
    initStepAnimations();
    initScenarioAnimations();
    initSmoothScroll();
    initTemperatureDemo();
    initNavHighlight();
});

/* ==================
   Particle Canvas
   ================== */
function initParticleCanvas() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;
    const PARTICLE_COUNT = 80;
    const CONNECTION_DIST = 150;
    let mouse = { x: -1000, y: -1000 };

    function resize() {
        canvas.width = canvas.offsetWidth * devicePixelRatio;
        canvas.height = canvas.offsetHeight * devicePixelRatio;
        ctx.scale(devicePixelRatio, devicePixelRatio);
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('mousemove', e => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.offsetWidth;
            this.y = Math.random() * canvas.offsetHeight;
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            this.radius = Math.random() * 2 + 1;
            this.baseAlpha = Math.random() * 0.35 + 0.1;
            this.alpha = this.baseAlpha;
            const colors = ['99,102,241', '139,92,246', '14,165,233', '196,181,253'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        update() {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 200) {
                this.alpha = Math.min(1, this.baseAlpha + (200 - dist) / 200 * 0.5);
                this.vx += dx * 0.00005;
                this.vy += dy * 0.00005;
            } else {
                this.alpha += (this.baseAlpha - this.alpha) * 0.05;
            }
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < -10 || this.x > canvas.offsetWidth + 10 ||
                this.y < -10 || this.y > canvas.offsetHeight + 10) {
                this.reset();
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${this.alpha})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < CONNECTION_DIST) {
                    const alpha = (1 - dist / CONNECTION_DIST) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }
        animId = requestAnimationFrame(animate);
    }
    animate();

    const heroSection = document.getElementById('hero');
    const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
            if (!animId) animate();
        } else {
            cancelAnimationFrame(animId);
            animId = null;
        }
    }, { threshold: 0.1 });
    observer.observe(heroSection);
}

/* ==================
   Scroll Reveal
   ================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    reveals.forEach(el => observer.observe(el));
}

/* ==================
   Navbar Scroll
   ================== */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        navbar.classList.toggle('scrolled', scrollY > 50);
        lastScroll = scrollY;
    });
}

/* ==================
   Attention Demo
   ================== */
function initAttentionDemo() {
    const tokens = document.querySelectorAll('.attn-token');
    const hint = document.querySelector('.attn-hint');
    if (!tokens.length) return;

    const weights = [
        [0.35, 0.15, 0.15, 0.10, 0.15, 0.10],
        [0.10, 0.40, 0.20, 0.05, 0.10, 0.15],
        [0.05, 0.25, 0.35, 0.15, 0.10, 0.10],
        [0.08, 0.12, 0.20, 0.30, 0.15, 0.15],
        [0.30, 0.05, 0.10, 0.10, 0.35, 0.10],
        [0.05, 0.10, 0.15, 0.15, 0.15, 0.40],
    ];

    tokens.forEach((token, idx) => {
        token.addEventListener('mouseenter', () => {
            tokens.forEach(t => t.classList.remove('active'));
            token.classList.add('active');
            if (hint) hint.textContent = `Attention from "${token.textContent}" to all other tokens`;

            tokens.forEach((t, j) => {
                const w = weights[idx][j];
                t.style.opacity = 0.3 + w * 1.5;
                t.style.transform = `scale(${0.9 + w * 0.3})`;
                t.style.boxShadow = j === idx
                    ? `0 0 ${w * 20}px rgba(245, 158, 11, ${w})`
                    : `0 0 ${w * 15}px rgba(99, 102, 241, ${w * 0.7})`;
            });
        });

        token.addEventListener('mouseleave', () => {
            tokens.forEach(t => {
                t.classList.remove('active');
                t.style.opacity = '';
                t.style.transform = '';
                t.style.boxShadow = '';
            });
            if (hint) hint.textContent = 'Hover over a token to see attention weights';
        });
    });
}

/* ==================
   Probability Bars
   ================== */
function initProbBars() {
    const probSection = document.getElementById('arch-output');
    if (!probSection) return;

    const fills = probSection.querySelectorAll('.prob-fill');

    const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
            fills.forEach(fill => fill.classList.add('animated'));
            observer.unobserve(entry.target);
        }
    }, { threshold: 0.3 });

    observer.observe(probSection);
}

/* ==================
   Step Animations
   ================== */
function initStepAnimations() {
    const steps = document.querySelectorAll('.step-item');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, i * 150);
            }
        });
    }, { threshold: 0.2 });

    steps.forEach(s => observer.observe(s));
}

/* ==================
   Scenario Steps
   ================== */
function initScenarioAnimations() {
    const steps = document.querySelectorAll('.scenario-step');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const stepNum = entry.target.dataset.step;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, (stepNum - 1) * 200);
            }
        });
    }, { threshold: 0.3 });

    steps.forEach(s => observer.observe(s));
}

/* ==================
   Smooth Scroll
   ================== */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

/* ==================
   Temperature Demo
   ================== */
function initTemperatureDemo() {
    const slider = document.getElementById('temp-slider');
    const valueDisplay = document.getElementById('temp-value');
    const explanation = document.getElementById('temp-explanation');
    if (!slider) return;

    const rawLogits = [3.2, 1.8, 1.2, 0.6, 0.1];
    const words = ['"work"', '"function"', '"learn"', '"think"', '"dream"'];

    function softmax(logits, temperature) {
        const scaled = logits.map(l => l / temperature);
        const maxVal = Math.max(...scaled);
        const exps = scaled.map(s => Math.exp(s - maxVal));
        const sum = exps.reduce((a, b) => a + b, 0);
        return exps.map(e => e / sum);
    }

    function update() {
        const temp = parseFloat(slider.value);
        valueDisplay.textContent = temp.toFixed(1);

        const probs = softmax(rawLogits, temp);
        for (let i = 0; i < 5; i++) {
            const bar = document.getElementById('tb' + i);
            const pct = document.getElementById('tp' + i);
            if (bar && pct) {
                const p = Math.round(probs[i] * 100);
                bar.style.width = p + '%';
                pct.textContent = p + '%';
            }
        }

        if (temp < 0.5) {
            explanation.innerHTML = 'At <strong>temperature ' + temp.toFixed(1) +
                '</strong>, the distribution is very sharp. The model is highly <strong>deterministic</strong> — it almost always picks the top prediction "work". Good for factual tasks.';
        } else if (temp <= 1.2) {
            explanation.innerHTML = 'At <strong>temperature ' + temp.toFixed(1) +
                '</strong>, the model uses a balanced distribution. There\'s a clear preference for likely tokens but some diversity remains. This is the <strong>default behavior</strong>.';
        } else {
            explanation.innerHTML = 'At <strong>temperature ' + temp.toFixed(1) +
                '</strong>, the distribution is flattened. Less likely tokens get a meaningful chance. The model becomes more <strong>creative and unpredictable</strong> — good for brainstorming.';
        }
    }

    slider.addEventListener('input', update);
    update();
}

/* ==================
   Nav Highlight
   ================== */
function initNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.toggle('active',
                        link.getAttribute('href') === '#' + id);
                });
            }
        });
    }, { threshold: 0.3, rootMargin: '-80px 0px -50% 0px' });

    sections.forEach(s => observer.observe(s));
}
