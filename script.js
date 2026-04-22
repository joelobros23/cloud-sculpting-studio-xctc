document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCloudCanvas();
    initScrollAnimations();
    initPricingCalculator();
    initBookingForm();
});

function initNavigation() {
    const nav = document.querySelector('nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}

function initCloudCanvas() {
    const canvas = document.getElementById('cloud-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    const particleCount = 150;
    const droneRadius = 100;
    let mouse = { x: -1000, y: -1000 };

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = 400;
    }

    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 20 + 10;
            this.alpha = Math.random() * 0.4 + 0.1;
        }

        update() {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < droneRadius) {
                const angle = Math.atan2(dy, dx);
                this.vx += Math.cos(angle) * 0.2;
                this.vy += Math.sin(angle) * 0.2;
            }

            this.x += this.vx;
            this.y += this.vy;

            this.vx *= 0.98;
            this.vy *= 0.98;

            if (this.x < -50 || this.x > canvas.width + 50 || this.y < -50 || this.y > canvas.height + 50) {
                this.reset();
            }
        }

        draw() {
            ctx.beginPath();
            const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
            gradient.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = gradient;
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    canvas.addEventListener('mouseleave', () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }

    animate();
}

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                if (entry.target.classList.contains('stat-number')) {
                    animateNumber(entry.target);
                }
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-on-scroll, .stat-number').forEach(el => {
        observer.observe(el);
    });
}

function animateNumber(el) {
    const target = parseInt(el.getAttribute('data-target'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const update = () => {
        current += step;
        if (current < target) {
            el.innerText = Math.floor(current);
            requestAnimationFrame(update);
        } else {
            el.innerText = target;
        }
    };
    update();
}

function initPricingCalculator() {
    const complexityRange = document.getElementById('complexity');
    const durationRange = document.getElementById('duration');
    const priceDisplay = document.getElementById('estimated-price');

    if (!complexityRange || !durationRange || !priceDisplay) return;

    const calculate = () => {
        const baseRate = 5000;
        const complexityFactor = complexityRange.value * 1500;
        const durationFactor = durationRange.value * 2000;
        const total = baseRate + complexityFactor + durationFactor;
        
        priceDisplay.innerText = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(total);
    };

    complexityRange.addEventListener('input', calculate);
    durationRange.addEventListener('input', calculate);
    calculate();
}

function initBookingForm() {
    const form = document.getElementById('booking-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerText;
        
        submitBtn.disabled = true;
        submitBtn.innerText = 'Transmitting to Drone Fleet...';

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        setTimeout(() => {
            alert(`Thank you, ${data.name}. Our aerial architects will contact you shortly to review your custom cloud design.`);
            form.reset();
            submitBtn.disabled = false;
            submitBtn.innerText = originalText;
            if (typeof initPricingCalculator === 'function') initPricingCalculator();
        }, 1500);
    });
}

const presets = {
    wedding: { complexity: 2, duration: 1 },
    corporate: { complexity: 4, duration: 3 },
    proposal: { complexity: 1, duration: 1 }
};

window.applyPreset = function(type) {
    const config = presets[type];
    if (config) {
        document.getElementById('complexity').value = config.complexity;
        document.getElementById('duration').value = config.duration;
        const event = new Event('input');
        document.getElementById('complexity').dispatchEvent(event);
        document.getElementById('duration').dispatchEvent(event);
    }
};