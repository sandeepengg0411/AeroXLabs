// Change this URL to your deployed server URL (ngrok/Render/Railway)
const BOT_SERVER = 'http://localhost:3000';

// ==================== LOADER ====================
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
    }, 1800);

    // ==================== VISITOR TRACKING — Gmail Notification ====================
    try {
        fetch(BOT_SERVER + '/visitor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                page: document.title,
                referrer: document.referrer || 'Direct Visit',
                userAgent: navigator.userAgent,
                screenSize: window.innerWidth + 'x' + window.innerHeight,
                timestamp: new Date().toISOString()
            })
        }).catch(() => {}); // Silently fail if bot server is not running
    } catch(e) {}
});

// ==================== CURSOR GLOW ====================
const cursorGlow = document.getElementById('cursor-glow');
if (window.innerWidth > 768) {
    document.addEventListener('mousemove', (e) => {
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
    });
}

// ==================== NAVBAR ====================
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
const backToTop = document.getElementById('back-to-top');

window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    if (window.scrollY > 600) {
        backToTop.classList.add('visible');
    } else {
        backToTop.classList.remove('visible');
    }
});

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close mobile nav on link click
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// Back to top
backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ==================== ANIMATED COUNTERS ====================
const statNumbers = document.querySelectorAll('.stat-number');
let statsAnimated = false;

function animateCounters() {
    statNumbers.forEach(num => {
        const target = parseInt(num.getAttribute('data-target'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        const updateCounter = () => {
            current += step;
            if (current < target) {
                num.textContent = Math.floor(current).toLocaleString();
                requestAnimationFrame(updateCounter);
            } else {
                num.textContent = target.toLocaleString();
            }
        };
        updateCounter();
    });
}

// ==================== SCROLL ANIMATIONS ====================
const animatedElements = document.querySelectorAll('[data-animate]');

const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px'
};

const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const delay = entry.target.getAttribute('data-delay') || 0;
            setTimeout(() => {
                entry.target.classList.add('animated');
            }, parseInt(delay));
            scrollObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

animatedElements.forEach(el => scrollObserver.observe(el));

// Stats observer
const heroStats = document.getElementById('hero-stats');
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !statsAnimated) {
            statsAnimated = true;
            animateCounters();
            statsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

if (heroStats) statsObserver.observe(heroStats);

// ==================== COUNTDOWN TIMER ====================
function initCountdown() {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);
    endDate.setHours(23, 59, 59, 0);

    const savedEnd = localStorage.getItem('aerox_countdown_end');
    const targetDate = savedEnd ? new Date(savedEnd) : endDate;

    if (!savedEnd) {
        localStorage.setItem('aerox_countdown_end', endDate.toISOString());
    }

    function updateCountdown() {
        const now = new Date();
        const diff = targetDate - now;

        if (diff <= 0) {
            document.getElementById('ct-days').textContent = '00';
            document.getElementById('ct-hours').textContent = '00';
            document.getElementById('ct-mins').textContent = '00';
            document.getElementById('ct-secs').textContent = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('ct-days').textContent = String(days).padStart(2, '0');
        document.getElementById('ct-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('ct-mins').textContent = String(mins).padStart(2, '0');
        document.getElementById('ct-secs').textContent = String(secs).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
}

initCountdown();

// ==================== FORM HANDLING ====================
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const btn = document.getElementById('form-submit-btn');
    btn.innerHTML = '<span>Submitting...</span>';
    btn.disabled = true;

    // Send registration data to the backend
    const formData = {
        name: document.getElementById('form-name').value,
        phone: document.getElementById('form-phone').value,
        email: document.getElementById('form-email').value,
        college: document.getElementById('form-college').value,
        program: document.getElementById('form-program').value
    };

    // Send registration data to the backend silently
    fetch(BOT_SERVER + '/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
    }).catch(console.error);

    // Show success instantly without any simulated delay
    contactForm.style.display = 'none';
    formSuccess.style.display = 'block';
    formSuccess.style.animation = 'titleReveal 0.6s forwards';
});

// ==================== SMOOTH SCROLL FOR ANCHOR LINKS ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ==================== ACTIVE NAV LINK HIGHLIGHT ====================
const sections = document.querySelectorAll('section[id]');

function updateActiveNav() {
    const scrollPos = window.scrollY + 200;
    sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        const link = document.querySelector(`.nav-link[href="#${id}"]`);
        if (link) {
            if (scrollPos >= top && scrollPos < top + height) {
                link.style.color = '#00d4ff';
            } else {
                link.style.color = '';
            }
        }
    });
}

window.addEventListener('scroll', updateActiveNav);

// ==================== PARALLAX ON HERO ====================
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero-bg-img');
    if (hero && window.scrollY < window.innerHeight) {
        hero.style.transform = `scale(1.1) translateY(${window.scrollY * 0.15}px)`;
    }
});

// ==================== TILT EFFECT ON CARDS ====================
if (window.innerWidth > 1024) {
    document.querySelectorAll('.program-card, .highlight-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}
