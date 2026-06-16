/* ============================================
   VENKATESH K — Portfolio JS
   ============================================ */
(function() {
    'use strict';

    // ---- Loader ----
    window.addEventListener('load', () => {
        setTimeout(() => {
            document.getElementById('loader').classList.add('done');
        }, 1200);
    });

    // ---- Custom Cursor ----
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        dot.style.left = mouseX + 'px';
        dot.style.top = mouseY + 'px';
    });

    function animateRing() {
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;
        ring.style.left = ringX + 'px';
        ring.style.top = ringY + 'px';
        requestAnimationFrame(animateRing);
    }
    animateRing();

    // ---- Navigation ----
    const nav = document.getElementById('nav');
    const toggle = document.getElementById('navToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 50);
        updateActiveLink();
    });

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        mobileMenu.classList.toggle('open');
        document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile menu on link click
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            mobileMenu.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // Active link highlighting
    function updateActiveLink() {
        const sections = document.querySelectorAll('.section, .hero');
        const navLinks = document.querySelectorAll('.nav-link');
        let current = '';
        sections.forEach(s => {
            if (window.scrollY >= s.offsetTop - 200) {
                current = s.getAttribute('id');
            }
        });
        navLinks.forEach(l => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + current);
        });
    }

    // Smooth scroll for all anchor links
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            e.preventDefault();
            const target = document.querySelector(a.getAttribute('href'));
            if (target) {
                const offset = 80;
                window.scrollTo({
                    top: target.offsetTop - offset,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ---- Typing Animation ----
    const roles = ['Product Manager', 'Problem Solver', 'UX Thinker', 'Data-Driven PM'];
    const typingEl = document.getElementById('typingText');
    let roleIdx = 0, charIdx = 0, deleting = false;

    function typeLoop() {
        const current = roles[roleIdx];
        if (!deleting) {
            typingEl.textContent = current.slice(0, charIdx + 1);
            charIdx++;
            if (charIdx === current.length) {
                deleting = true;
                setTimeout(typeLoop, 2200);
                return;
            }
            setTimeout(typeLoop, 80 + Math.random() * 40);
        } else {
            typingEl.textContent = current.slice(0, charIdx - 1);
            charIdx--;
            if (charIdx === 0) {
                deleting = false;
                roleIdx = (roleIdx + 1) % roles.length;
                setTimeout(typeLoop, 400);
                return;
            }
            setTimeout(typeLoop, 40);
        }
    }
    setTimeout(typeLoop, 1800);

    // ---- Scroll Reveal ----
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Animate stat counters when visible
                if (entry.target.querySelector('.stat-number')) {
                    entry.target.querySelectorAll('.stat-number').forEach(animateCounter);
                }
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // ---- Counter Animation ----
    function animateCounter(el) {
        if (el.dataset.animated) return;
        el.dataset.animated = '1';
        const target = parseInt(el.dataset.target);
        const duration = 1500;
        const start = performance.now();

        function tick(now) {
            const t = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - t, 4);
            el.textContent = Math.round(target * ease);
            if (t < 1) requestAnimationFrame(tick);
            else el.textContent = target;
        }
        requestAnimationFrame(tick);
    }

    // ---- Creative Filters ----
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            document.querySelectorAll('.creative-item').forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.classList.remove('hidden');
                    item.style.animation = 'fadeIn 0.4s ease forwards';
                } else {
                    item.classList.add('hidden');
                }
            });
        });
    });

    // ---- Lightbox ----
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    let activeImageIdx = -1;

    function getVisibleCreativeItems() {
        return Array.from(document.querySelectorAll('.creative-item:not(.hidden)'));
    }

    document.querySelectorAll('.creative-item').forEach((item) => {
        item.addEventListener('click', () => {
            const visibleItems = getVisibleCreativeItems();
            activeImageIdx = visibleItems.indexOf(item);
            if (activeImageIdx !== -1) {
                openLightboxAtIdx(activeImageIdx);
            }
        });
    });

    function openLightboxAtIdx(idx) {
        const visibleItems = getVisibleCreativeItems();
        if (idx < 0 || idx >= visibleItems.length) return;
        const img = visibleItems[idx].querySelector('img');
        
        // Add a smooth fade-in transition
        const content = lightbox.querySelector('.lightbox-content');
        if (content) {
            content.style.opacity = '0';
            content.style.transform = 'scale(0.95)';
            setTimeout(() => {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                content.style.opacity = '1';
                content.style.transform = 'scale(1)';
            }, 120);
        } else {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
        }
        
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    lightboxPrev.addEventListener('click', e => {
        e.stopPropagation();
        const visibleItems = getVisibleCreativeItems();
        activeImageIdx = (activeImageIdx - 1 + visibleItems.length) % visibleItems.length;
        openLightboxAtIdx(activeImageIdx);
    });

    lightboxNext.addEventListener('click', e => {
        e.stopPropagation();
        const visibleItems = getVisibleCreativeItems();
        activeImageIdx = (activeImageIdx + 1) % visibleItems.length;
        openLightboxAtIdx(activeImageIdx);
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => { if (e.target === lightbox || e.target.classList.contains('lightbox-content')) closeLightbox(); });
    
    document.addEventListener('keydown', e => { 
        if (e.key === 'Escape') closeLightbox();
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'ArrowLeft') lightboxPrev.click();
        if (e.key === 'ArrowRight') lightboxNext.click();
    });

    function closeLightbox() {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
    }

    // ---- Stagger reveal for creative items ----
    const creativeObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, i * 60);
                creativeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.creative-item').forEach(item => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        creativeObserver.observe(item);
    });

    // ==========================================================================
    // UI/UX IMPROVISATIONS (THEME SWITCHER, SCROLL PROGRESS & 3D TILT CARDS)
    // ==========================================================================

    // 1. Theme Switcher Logic
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    
    if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
    }

    themeToggle.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    });

    // 2. Scroll Progress Bar Logic
    const progressEl = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalHeight > 0) {
            const progress = (window.scrollY / totalHeight) * 100;
            progressEl.style.width = progress + '%';
        }
    });

    // 3. 3D Card Tilt & Cursor Glow Effect
    const cards = document.querySelectorAll('.project-card, .timeline-card, .edu-card, .arcade-card, .skill-category');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Update CSS custom properties for radial gradient light reflection
            card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
            card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
            
            // Calculate tilt angle rotation (max 7 degrees)
            const offsetX = (x - rect.width / 2) / (rect.width / 2);
            const offsetY = (y - rect.height / 2) / (rect.height / 2);
            const maxRot = 7;
            const rx = -offsetY * maxRot;
            const ry = offsetX * maxRot;
            
            card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

})();

