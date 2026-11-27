document.addEventListener('DOMContentLoaded', () => {
    ensureBoxiconsStyles();
    initNavbar();
});

function ensureBoxiconsStyles() {
    const head = document.head;
    if (!head) return;
    if (head.querySelector('link[href*="/assets/css/boxicons"]')) return;

    // Charge la feuille locale (plus rapide qu'un CDN)
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = '/assets/css/boxicons.min.css';
    stylesheet.setAttribute('data-boxicons', 'true');
    head.appendChild(stylesheet);
}

function syncNavbarThemeIcons(root = document) {
    const isDark = document.documentElement.classList.contains('dark');
    root.querySelectorAll('#themeToggleDesktop i, #themeToggleMobile i').forEach(icon => {
        if (isDark) {
            icon.classList.remove('bx-sun');
            icon.classList.add('bx-moon');
        } else {
            icon.classList.remove('bx-moon');
            icon.classList.add('bx-sun');
        }
    });
}

function bindNavbarThemeToggle(root = document) {
    const buttons = root.querySelectorAll('#themeToggleDesktop, #themeToggleMobile');
    if (!buttons.length) return;

    // Si le gestionnaire global est dispo, on lui laisse la main (il attache déjà ses listeners)
    if (window.themeManager) {
        const theme = window.themeManager.getCurrentTheme
            ? window.themeManager.getCurrentTheme()
            : (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
        window.themeManager.updateTheme(theme, { updateIcons: true });
        if (typeof window.themeManager.ensureThemeToggleListener === 'function') {
            window.themeManager.ensureThemeToggleListener();
        }
        return;
    }

    const applyToggle = () => {
        if (window.themeManager?.toggleTheme) {
            window.themeManager.toggleTheme();
        } else {
            const isDark = document.documentElement.classList.contains('dark');
            const next = isDark ? 'light' : 'dark';
            if (typeof window.updateTheme === 'function') {
                window.updateTheme(next, { updateIcons: true });
            } else {
                document.documentElement.classList.toggle('dark', next === 'dark');
                syncNavbarThemeIcons(root);
                try { localStorage.setItem('theme', next); } catch (e) { }
            }
        }
        // Mise à jour des icônes immédiatement après bascule
        if (window.themeManager?.updateTheme) {
            const theme = window.themeManager.getCurrentTheme
                ? window.themeManager.getCurrentTheme()
                : (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
            window.themeManager.updateTheme(theme, { updateIcons: true });
        } else {
            syncNavbarThemeIcons(root);
        }
    };

    buttons.forEach(btn => {
        if (btn._navbarThemeBound) return;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            applyToggle();
        });
        // Marque comme déjà lié pour éviter délégation + double toggle
        btn._themeListenerAttached = true;
        btn._navbarThemeBound = true;
    });

    const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    if (window.themeManager?.updateTheme) {
        window.themeManager.updateTheme(theme, { updateIcons: true });
    } else if (typeof window.updateTheme === 'function') {
        window.updateTheme(theme, { updateIcons: true });
    } else {
        syncNavbarThemeIcons(root);
    }
}

function initNavbar() {
    const container = document.getElementById('navbar');
    if (!container) return;

    // Initialiser les interactions
    initNavbarInteractions();
    setActiveNavLinks();

    // Initialiser le thème
    const currentTheme = localStorage.getItem('theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    if (typeof window.updateTheme === 'function') {
        window.updateTheme(currentTheme, { updateIcons: true });
    } else {
        document.documentElement.classList.toggle('dark', currentTheme === 'dark');
    }

    if (typeof window.ensureThemeToggleListener === 'function') {
        window.ensureThemeToggleListener();
    }

    // Réaffecte les helpers globaux vers ceux de theme.js si disponibles
    if (window.themeManager) {
        window.updateTheme = window.themeManager.updateTheme;
        window.toggleTheme = window.themeManager.toggleTheme;
        window.ensureThemeToggleListener = window.themeManager.ensureThemeToggleListener;
    }

    bindNavbarThemeToggle(container);
}

function initNavbarInteractions() {
    // --- Menu burger ---
    const menuButton = document.getElementById('menuButton');
    const navMenu = document.getElementById('navMenu');
    if (menuButton && navMenu) {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-controls', 'navMenu');
        menuButton.addEventListener('click', () => {
            const isHidden = navMenu.classList.toggle('hidden');
            menuButton.setAttribute('aria-expanded', (!isHidden).toString());
        });
    }

    // --- Dropdowns ---
    const dropdownButtons = document.querySelectorAll('.nav-dropdown-btn');
    dropdownButtons.forEach(btn => {
        const menu = btn.nextElementSibling;
        const chevron = btn.querySelector('.nav-dropdown-chevron');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-haspopup', 'true');
        
        btn.addEventListener('click', () => {
            const isHidden = menu.classList.toggle('hidden');
            btn.setAttribute('aria-expanded', (!isHidden).toString());
            if (chevron) {
                chevron.classList.toggle('bx-chevron-down', isHidden);
                chevron.classList.toggle('bx-chevron-up', !isHidden);
            }
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!btn.contains(e.target) && !menu.contains(e.target)) {
                menu.classList.add('hidden');
                btn.setAttribute('aria-expanded', 'false');
                if (chevron) {
                    chevron.classList.add('bx-chevron-down');
                    chevron.classList.remove('bx-chevron-up');
                }
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !menu.classList.contains('hidden')) {
                menu.classList.add('hidden');
                btn.setAttribute('aria-expanded', 'false');
                if (chevron) {
                    chevron.classList.add('bx-chevron-down');
                    chevron.classList.remove('bx-chevron-up');
                }
                btn.focus();
            }
        });
    });
}

function setActiveNavLinks() {
    let currentPath = new URL(location.href).pathname.replace(/\/+$/, '');
    if (currentPath === '') currentPath = '/';

    document.querySelectorAll('#navMenu a, #footerNav a').forEach(link => {
        let href = link.getAttribute('href');
        if (!href) return;

        let linkPath;
        try {
            linkPath = new URL(href, location.origin).pathname.replace(/\/+$/, '');
            if (linkPath === '') linkPath = '/';
        } catch (err) {
            return;
        }

        if (linkPath === currentPath) {
            link.classList.add('font-semibold');
            if (link.closest('#footerNav')) {
                link.classList.add('text-brand-light');
            }
        }
    });
}

// ===== Scroll Animations =====
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.remove('opacity-0', 'translate-y-8');
                    entry.target.classList.add('opacity-100', 'translate-y-0', 'show');

                    // Trigger counter animation if element has counters
                    const counters = entry.target.querySelectorAll('[data-counter]');
                    counters.forEach(counter => animateCounter(counter));
                }, delay);

                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => observer.observe(el));
}

function animateCounter(element) {
    const target = parseInt(element.dataset.counter, 10);
    const suffix = element.dataset.suffix || '';
    const finalText = element.dataset.final || null; // e.g. "∞"
    const duration = 1400; // 1.4 seconds

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || isNaN(target)) {
        element.textContent = finalText !== null ? finalText : target + suffix;
        return;
    }

    const startTime = performance.now();
    element.textContent = '0';

    function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // easeOutExpo : décélération naturelle en fin de course
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = Math.floor(eased * target);

        if (progress >= 1) {
            element.textContent = finalText !== null ? finalText : target + suffix;
        } else {
            element.textContent = current;
            requestAnimationFrame(step);
        }
    }

    requestAnimationFrame(step);
}

// Initialize scroll animations when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollAnimations);
} else {
    initScrollAnimations();
}

// ===== RGAA 5 / WCAG Accessibility Enhancements (Zero Visual Change) =====
function initAccessibilityEnhancements() {
    // 1. Ensure <main> has id="main-content" and tabindex="-1" for skip link
    const main = document.querySelector('main');
    if (main) {
        if (!main.id) {
            main.id = 'main-content';
        }
        if (!main.hasAttribute('tabindex')) {
            main.setAttribute('tabindex', '-1');
        }
    }

    // 2. Ensure all external links target="_blank" inform screen readers
    document.querySelectorAll('a[target="_blank"]').forEach(link => {
        if (!link.getAttribute('rel')) {
            link.setAttribute('rel', 'noopener noreferrer');
        }
        if (!link.querySelector('.sr-only')) {
            const srSpan = document.createElement('span');
            srSpan.className = 'sr-only';
            srSpan.textContent = ' (ouvre un nouvel onglet)';
            link.appendChild(srSpan);
        }
    });

    // 3. Ensure decorative icons have aria-hidden="true" if they lack an accessible label
    document.querySelectorAll('i.bx').forEach(icon => {
        if (!icon.hasAttribute('aria-hidden') && !icon.hasAttribute('aria-label')) {
            icon.setAttribute('aria-hidden', 'true');
        }
    });
}
