// FTC Game Tools - Home Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Mobile Navigation Toggle
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    navToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        });
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Visitor count analytics
    const visitorCountElement = document.getElementById('total-visitor-count');
    const visitorStatusElement = document.getElementById('visitor-count-status');
    if (visitorCountElement && visitorStatusElement) {
        fetchAndRenderVisitorCount(visitorCountElement, visitorStatusElement);
    }

    // Add scroll effect to navbar
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 30px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        }
    });

    // Add animation classes on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.feature-card, .quick-start-content').forEach(el => {
        observer.observe(el);
    });

    // Add click handlers for disabled buttons
    document.querySelectorAll('.btn:disabled, .nav-link.disabled').forEach(element => {
        element.addEventListener('click', function(e) {
            e.preventDefault();
            showComingSoonNotification();
        });
    });

    // Feature card hover effects
    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Hero card animation
    const heroCard = document.querySelector('.hero-card');
    if (heroCard) {
        setInterval(() => {
            const redScore = Math.floor(Math.random() * 30) + 15;
            const blueScore = Math.floor(Math.random() * 30) + 10;
            
            document.querySelector('.red-score').textContent = redScore;
            document.querySelector('.blue-score').textContent = blueScore;
            
            // Add pulse effect
            heroCard.style.transform = 'scale(1.05)';
            setTimeout(() => {
                heroCard.style.transform = 'scale(1)';
            }, 200);
        }, 3000);
    }

    // Add loading animation for buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            if (!this.disabled && !this.classList.contains('disabled')) {
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = 'scale(1)';
                }, 150);
            }
        });
    });
});

// Coming Soon Notification
function showComingSoonNotification() {
    const notification = document.createElement('div');
    notification.className = 'coming-soon-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">🚧</span>
            <span class="notification-text">Coming Soon!</span>
        </div>
    `;
    
    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        background: 'linear-gradient(135deg, #f39c12, #e67e22)',
        color: 'white',
        padding: '15px 20px',
        borderRadius: '10px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
        zIndex: '10000',
        fontFamily: 'Inter, sans-serif',
        fontWeight: '600',
        fontSize: '0.9rem',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        animation: 'slideInRight 0.3s ease-out',
        maxWidth: '250px',
        cursor: 'pointer'
    });

    // Add to page
    document.body.appendChild(notification);

    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);

    // Click to dismiss
    notification.addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .coming-soon-notification {
        backdrop-filter: blur(10px);
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .notification-icon {
        font-size: 1.2rem;
    }
    
    .notification-text {
        font-weight: 600;
    }
`;
document.head.appendChild(style);

// Utility function for future features
function addFeatureCard(title, description, icon, status = 'coming-soon') {
    const featuresGrid = document.querySelector('.features-grid');
    if (featuresGrid) {
        const card = document.createElement('div');
        card.className = `feature-card ${status === 'available' ? 'active' : ''}`;
        card.innerHTML = `
            <div class="feature-icon">${icon}</div>
            <h3>${title}</h3>
            <p>${description}</p>
            <div class="feature-status">
                <span class="status-badge ${status}">${status === 'available' ? 'Available' : 'Coming Soon'}</span>
            </div>
            <button class="btn ${status === 'available' ? 'btn-primary' : 'btn-secondary'}" 
                    ${status === 'coming-soon' ? 'disabled' : ''}>
                ${status === 'available' ? 'Open Tool' : 'Coming Soon'}
            </button>
        `;
        featuresGrid.appendChild(card);
    }
}

// Export functions for global use
window.showComingSoonNotification = showComingSoonNotification;
window.addFeatureCard = addFeatureCard;

// Visitor analytics helpers
const COUNT_API_PROVIDERS = [
    // Direct providers
    'https://api.countapi.xyz',
    'https://countapi.xyz',
    // CORS-friendly read-through proxy fallbacks
    // Note: These fetch the same URLs via a proxy that sets permissive CORS headers
    'https://r.jina.ai/http://api.countapi.xyz',
    'https://r.jina.ai/http://countapi.xyz'
];
const COUNT_NAMESPACE = 'decode-scorer-ftcgame';
const COUNT_KEY = 'total-visitors';
const VISITOR_STORAGE_KEY = 'ftcgame_visitor_recorded_v1';

function fetchAndRenderVisitorCount(countElement, statusElement) {
    const { hasVisitedBefore, storageAvailable } = getVisitorStorageState();
    const preferredEndpoint = hasVisitedBefore ? 'get' : 'hit';

    statusElement.textContent = 'Fetching latest data…';

    // Try providers with fallback and also fallback get→hit when needed
    tryProvidersInOrder(COUNT_API_PROVIDERS, preferredEndpoint)
        .then(value => {
            countElement.textContent = value.toLocaleString();
            statusElement.textContent = 'Updated just now';

            if (!hasVisitedBefore && storageAvailable) {
                try { localStorage.setItem(VISITOR_STORAGE_KEY, 'true'); } catch (_) {}
            }
        })
        .catch(() => {
            // As a last resort, show an image badge-based counter (CORS-safe)
            fallbackToBadge(countElement, statusElement);
        });
}

function getVisitorStorageState() {
    try {
        const testKey = '__ftc_local_storage_test__';
        localStorage.setItem(testKey, '1');
        localStorage.removeItem(testKey);

        const hasVisitedBefore = localStorage.getItem(VISITOR_STORAGE_KEY) === 'true';

        return {
            hasVisitedBefore,
            storageAvailable: true
        };
    } catch (_) {
        return {
            hasVisitedBefore: false,
            storageAvailable: false
        };
    }
}

function tryProvidersInOrder(providers, endpoint) {
    // Attempt each provider with timeout and endpoint fallback
    let lastError;
    const attempts = [];
    providers.forEach(base => {
        attempts.push(() => fetchCountWithTimeout(base, endpoint));
        // If initial endpoint was 'get', also try 'hit' on same base in case key not yet created
        if (endpoint === 'get') {
            attempts.push(() => fetchCountWithTimeout(base, 'hit'));
        }
    });

    return attempts.reduce((promise, attempt) => {
        return promise.catch(() => attempt());
    }, Promise.reject(lastError)).catch(() => {
        // Kick off with first attempt if chain started with rejection
        return attempts[0]();
    });
}

function fetchCountWithTimeout(base, endpoint) {
    const url = `${base}/${endpoint}/${COUNT_NAMESPACE}/${COUNT_KEY}`;
    const timeoutMs = 5000;
    return promiseWithTimeout(timeoutMs, fetch(url)).then(resp => {
        if (!resp.ok) throw new Error('network');
        return resp.json();
    }).then(data => {
        const value = typeof data.value === 'number' ? data.value : Number(data.value);
        if (!Number.isFinite(value)) throw new Error('shape');
        return value;
    });
}

function promiseWithTimeout(ms, promise) {
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('timeout')), ms);
    });
    return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
}

function fallbackToBadge(countElement, statusElement) {
    try {
        const parent = countElement.parentElement || document.querySelector('.visitor-metric');
        if (!parent) throw new Error('no parent');

        // Hide numeric field
        countElement.style.display = 'none';

        // Always use canonical domain so counts aggregate in prod, not localhost
        const siteUrl = 'https://ftcgame.org';
        const encoded = encodeURIComponent(siteUrl);
        const badgeUrls = [
            `https://hits.seeyoufarm.com/api/count/incr/badge.svg?url=${encoded}&title=visits&edge_flat=true`,
            `https://api.visitorbadge.io/api/combined?path=${encoded}&label=Total%20visitors&countColor=%232b7489&style=flat-square`
        ];

        let img = parent.querySelector('img.visitor-badge');
        if (!img) {
            img = document.createElement('img');
            img.className = 'visitor-badge';
            img.alt = 'Total visitors';
            parent.appendChild(img);
        }
        // Try first badge; if it fails, try the second
        let attempt = 0;
        function tryNext() {
            if (attempt >= badgeUrls.length) {
                img.style.display = 'none';
                countElement.textContent = '—';
                statusElement.textContent = 'Unable to load visitor count';
                return;
            }
            img.src = badgeUrls[attempt++];
        }

        img.onerror = () => tryNext();
        tryNext();
        img.style.display = 'block';

        statusElement.textContent = '';
    } catch (_) {
        countElement.textContent = '—';
        statusElement.textContent = 'Unable to load visitor count';
    }
}