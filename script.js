/**
 * Sonricenter Landing Page - Optimized JavaScript
 * Performance-focused implementation with minimal DOM queries and efficient event handling
 */

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Throttle function - Limits execution to once per specified time
 * Perfect for scroll events (maintains consistent frame rate)
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Debounce function - Delays execution until after specified time of inactivity
 * Perfect for resize events
 */
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

/**
 * Animate number counter with requestAnimationFrame
 */
function animateValue(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        element.textContent = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// ============================================================================
// DOM CACHE - Query once, use many times
// ============================================================================

const DOM = {
    // Navigation
    navbar: document.getElementById('navbar'),
    mobileToggle: document.getElementById('mobileToggle'),
    navLinks: document.getElementById('navLinks'),
    navItems: document.querySelectorAll('.nav-links a'),
    
    // Sections
    sections: document.querySelectorAll('section[id]'),
    statsSection: document.querySelector('.stats'),
    
    // FAQ
    faqContainer: document.querySelector('.faq-container'),
    
    // Animations
    fadeInElements: document.querySelectorAll('.fade-in'),
    serviceCards: document.querySelectorAll('.service-card'),
    statNumbers: document.querySelectorAll('.stat-number')
};

// Cache section data to avoid layout recalculation
let sectionData = [];
let lastKnownScrollPosition = 0;
let ticking = false;

// ============================================================================
// MOBILE NAVIGATION
// ============================================================================

if (DOM.mobileToggle && DOM.navLinks) {
    // Toggle mobile menu
    DOM.mobileToggle.addEventListener('click', () => {
        DOM.mobileToggle.classList.toggle('active');
        DOM.navLinks.classList.toggle('active');
    });

    // Close menu when clicking links - Event Delegation
    DOM.navLinks.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') {
            DOM.mobileToggle.classList.remove('active');
            DOM.navLinks.classList.remove('active');
        }
    });
}

// ============================================================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// ============================================================================

document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    
    e.preventDefault();
    const targetId = anchor.getAttribute('href');
    const target = document.querySelector(targetId);
    
    if (target) {
        const offsetTop = target.offsetTop - 80;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}, { passive: false }); // Not passive because we preventDefault

// ============================================================================
// CONSOLIDATED SCROLL HANDLER - Single optimized handler
// ============================================================================

function handleScroll() {
    const scrollY = window.pageYOffset;
    
    // 1. Navbar scroll effect
    if (DOM.navbar) {
        if (scrollY > 100) {
            DOM.navbar.classList.add('scrolled');
        } else {
            DOM.navbar.classList.remove('scrolled');
        }
    }
    
    // 2. Active navigation highlighting
    if (sectionData.length > 0) {
        let currentSection = '';
        
        for (let i = sectionData.length - 1; i >= 0; i--) {
            if (scrollY >= sectionData[i].top - 200) {
                currentSection = sectionData[i].id;
                break;
            }
        }
        
        if (currentSection) {
            DOM.navItems.forEach(item => {
                const isActive = item.getAttribute('href') === `#${currentSection}`;
                item.classList.toggle('active', isActive);
            });
        }
    }
}

// Throttled scroll handler - 60fps (16ms)
const throttledScroll = throttle(handleScroll, 16);

// Single scroll event listener with passive option
window.addEventListener('scroll', () => {
    lastKnownScrollPosition = window.pageYOffset;
    
    if (!ticking) {
        window.requestAnimationFrame(() => {
            throttledScroll();
            ticking = false;
        });
        ticking = true;
    }
}, { passive: true });

// ============================================================================
// INTERSECTION OBSERVER - Unified observer for all animations
// ============================================================================

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

let statsAnimated = false;

const universalObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        
        const target = entry.target;
        
        // Fade-in animations
        if (target.classList.contains('fade-in')) {
            target.classList.add('visible');
            universalObserver.unobserve(target);
        }
        
        // Service cards animation
        if (target.classList.contains('service-card')) {
            target.style.opacity = '1';
            target.style.transform = 'translateY(0)';
            universalObserver.unobserve(target);
        }
        
        // Stats counter animation (only once)
        if (target.classList.contains('stats') && !statsAnimated) {
            statsAnimated = true;
            animateStats();
            universalObserver.unobserve(target);
        }
    });
}, observerOptions);

// Observe all elements
DOM.fadeInElements.forEach(el => universalObserver.observe(el));
DOM.serviceCards.forEach(card => universalObserver.observe(card));
if (DOM.statsSection) {
    universalObserver.observe(DOM.statsSection);
}

// ============================================================================
// STATISTICS COUNTER
// ============================================================================

function animateStats() {
    DOM.statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
        if (!isNaN(target)) {
            animateValue(stat, 0, target, 2000);
        }
    });
}

// ============================================================================
// FAQ ACCORDION - Event Delegation
// ============================================================================

if (DOM.faqContainer) {
    DOM.faqContainer.addEventListener('click', (e) => {
        const question = e.target.closest('.faq-question');
        if (!question) return;
        
        const item = question.closest('.faq-item');
        if (!item) return;
        
        const wasActive = item.classList.contains('active');
        
        // Close all other items
        DOM.faqContainer.querySelectorAll('.faq-item.active').forEach(activeItem => {
            if (activeItem !== item) {
                activeItem.classList.remove('active');
            }
        });
        
        // Toggle current item
        item.classList.toggle('active', !wasActive);
    });
}

// ============================================================================
// INITIALIZATION
// ============================================================================

function init() {
    // Cache section positions (recalculate on resize)
    function cacheSectionData() {
        sectionData = Array.from(DOM.sections).map(section => ({
            element: section,
            id: section.getAttribute('id'),
            top: section.offsetTop,
            height: section.clientHeight
        }));
    }
    
    cacheSectionData();
    
    // Recalculate on resize (debounced)
    window.addEventListener('resize', debounce(() => {
        cacheSectionData();
    }, 250), { passive: true });
    
    // Initial scroll check
    handleScroll();
    
    // Mark page as loaded
    document.body.classList.add('loaded');
    
    console.log('🦷✨ Sonricenter loaded - Optimized & Ready!');
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
