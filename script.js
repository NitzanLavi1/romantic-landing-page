/* ========================================
   ROMANTIC LANDING PAGE – JAVASCRIPT
   Floating hearts, button reveal, sparkles
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
    initFloatingHearts();
    initRevealButton();
});

// ── Floating Glass Hearts ──────────────────────
function initFloatingHearts() {
    const container = document.getElementById('hearts-container');
    const HEART_COUNT = 15;

    function createHeart() {
        const heart = document.createElement('div');
        heart.classList.add('glass-heart');
        const size = 20 + Math.random() * 40;
        const left = Math.random() * 100;
        const duration = 8 + Math.random() * 12;
        const delay = Math.random() * 6;
        const hue = 320 + Math.random() * 30; // pink range

        heart.style.left = `${left}%`;
        heart.style.animationDuration = `${duration}s`;
        heart.style.animationDelay = `${delay}s`;

        heart.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
        <defs>
          <linearGradient id="hg-${Date.now()}-${Math.random()}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="hsla(${hue}, 100%, 85%, 0.6)" />
            <stop offset="100%" stop-color="hsla(${hue}, 100%, 70%, 0.35)" />
          </linearGradient>
        </defs>
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5
                 C2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09
                 C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5
                 c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill="url(#hg-${Date.now()}-${Math.random()})"
              stroke="rgba(255,255,255,0.4)" stroke-width="0.5"/>
      </svg>`;

        container.appendChild(heart);

        // Remove after animation completes
        setTimeout(() => {
            heart.remove();
        }, (duration + delay) * 1000);
    }

    // Initial burst
    for (let i = 0; i < HEART_COUNT; i++) {
        setTimeout(() => createHeart(), i * 400);
    }

    // Continuous spawning
    setInterval(createHeart, 1800);
}

// ── Reveal Button ──────────────────────────────
function initRevealButton() {
    const btn = document.getElementById('open-btn');
    const hero = document.getElementById('hero');
    const reveal = document.getElementById('reveal');

    btn.addEventListener('click', () => {
        // Fade out hero
        hero.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        hero.style.opacity = '0';
        hero.style.transform = 'scale(0.9)';

        setTimeout(() => {
            hero.style.display = 'none';
            reveal.classList.remove('hidden');
            initSparkles();

            // Try to play video
            const video = document.getElementById('reveal-video');
            if (video) {
                video.play().catch(() => { }); // Ignore autoplay errors
            }
        }, 600);
    });
}

// ── Sparkle Particle System ────────────────────
function initSparkles() {
    const canvas = document.getElementById('sparkle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Sparkle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = 1 + Math.random() * 3;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = -0.2 - Math.random() * 0.5;
            this.opacity = 0;
            this.maxOpacity = 0.4 + Math.random() * 0.6;
            this.fadeIn = true;
            this.life = 0;
            this.maxLife = 120 + Math.random() * 180;
            this.twinkleSpeed = 0.02 + Math.random() * 0.04;
            this.angle = Math.random() * Math.PI * 2;
            // Golden or white sparkle
            const isGold = Math.random() > 0.5;
            this.color = isGold
                ? `rgba(240, 213, 140, `
                : `rgba(255, 255, 255, `;
        }

        update() {
            this.life++;
            this.x += this.speedX + Math.sin(this.angle) * 0.15;
            this.y += this.speedY;
            this.angle += this.twinkleSpeed;

            if (this.life < this.maxLife * 0.2) {
                this.opacity = (this.life / (this.maxLife * 0.2)) * this.maxOpacity;
            } else if (this.life > this.maxLife * 0.7) {
                this.opacity = ((this.maxLife - this.life) / (this.maxLife * 0.3)) * this.maxOpacity;
            } else {
                // Twinkle
                this.opacity = this.maxOpacity * (0.6 + 0.4 * Math.sin(this.life * 0.1));
            }

            if (this.life >= this.maxLife) {
                this.reset();
            }
        }

        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color + '1)';

            // Star shape
            ctx.beginPath();
            const spikes = 4;
            const outerR = this.size;
            const innerR = this.size * 0.4;

            for (let i = 0; i < spikes * 2; i++) {
                const r = i % 2 === 0 ? outerR : innerR;
                const a = (Math.PI * i) / spikes - Math.PI / 2;
                const px = this.x + Math.cos(a) * r;
                const py = this.y + Math.sin(a) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();

            // Glow
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color + '0.6)';
            ctx.fill();

            ctx.restore();
        }
    }

    // Create particles
    const SPARKLE_COUNT = 60;
    for (let i = 0; i < SPARKLE_COUNT; i++) {
        const s = new Sparkle();
        s.life = Math.random() * s.maxLife; // stagger
        particles.push(s);
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        animationId = requestAnimationFrame(animate);
    }

    animate();
}
