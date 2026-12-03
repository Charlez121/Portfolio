document.documentElement.classList.add('js');

// Scroll reveal
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach((el, i) => {
    // small stagger for cards that sit next to each other
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    observer.observe(el);
});

// Highlight the nav link of the section on screen
const navLinks = document.querySelectorAll('.nav-links a');
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            navLinks.forEach((link) => {
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
            });
        }
    });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('section[id]').forEach((s) => sectionObserver.observe(s));

// Copy email
const emailCard = document.getElementById('copy-email');
const emailNote = document.getElementById('email-note');

emailCard.addEventListener('click', () => {
    navigator.clipboard.writeText(emailCard.dataset.email).then(() => {
        emailNote.textContent = 'Copied to clipboard ✓';
        setTimeout(() => { emailNote.textContent = 'Click to copy'; }, 2000);
    });
});

// Dark mode toggle
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
});
