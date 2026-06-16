$(function () {
    'use strict';



    // Loader
    $('.fakeLoader').fakeLoader({
        timeToHide: 1200,
        zIndex: "999",
        spinner: "spinner3",
        bgColor: "#212121"
    });

    // Smooth Scroll
    $("a").on("click", function (event) {
        if (this.hash !== "") {
            event.preventDefault();
            const hash = this.hash;
            $("html, body").animate({
                scrollTop: $(hash).offset().top - 50
            }, 850);
        }
    });

    // Hide navbar on mobile after click
    $('.navbar-nav a').on('click', function () {
        $('.navbar-collapse').collapse('hide');
    });

    // Resume Carousel
    const $resumeCarousel = $('.resume .owl-carousel');
    $resumeCarousel.owlCarousel({
        items: 1,
        margin: 10
    });

    // Resume — interactive motion: animate timeline + progress bars
    // when a slide becomes active.
    const $progressBars = $('.resume .progress-bar');
    $progressBars.each(function () {
        const $b = $(this);
        const target = ($b.attr('aria-valuenow') || '0') + '%';
        $b.data('target-width', target);
        $b.css('width', '0%');
    });

    function animateActiveResumeSlide() {
        $('.resume .content').removeClass('is-active');
        $progressBars.css('width', '0%');

        const $active = $('.resume .owl-item.active');
        $active.find('.content').addClass('is-active');

        // Re-trigger timeline stagger animation by reflowing
        $active.find('.timeline > li').each(function () {
            const el = this;
            el.style.animation = 'none';
            // force reflow
            void el.offsetWidth;
            el.style.animation = '';
        });

        // Re-trigger stat-card stagger reveal animation
        $active.find('.stat-card').each(function () {
            const el = this;
            el.style.animation = 'none';
            void el.offsetWidth;
            el.style.animation = '';
        });

        // Animate stat counters from 0 → target (after cards reveal)
        $active.find('.counter').each(function (i) {
            const el = this;
            setTimeout(function () { animateCounter(el); }, 250 + i * 130);
        });

        // Fill progress bars on the active slide
        setTimeout(function () {
            $active.find('.progress-bar').each(function () {
                const $b = $(this);
                $b.css('width', $b.data('target-width'));
            });
        }, 200);
    }

    // Animated number count-up with easing + decimal support
    function animateCounter(el) {
        const target   = parseFloat(el.getAttribute('data-target')) || 0;
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const suffix   = el.getAttribute('data-suffix') || '';
        const duration = 1600; // ms
        const startTs  = performance.now();

        // mark as counting (triggers numberPop bounce)
        const card = el.closest('.stat-card');
        if (card) {
            card.classList.remove('is-counting');
            void card.offsetWidth;
            card.classList.add('is-counting');
        }

        function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }

        function tick(now) {
            const elapsed = now - startTs;
            const t = Math.min(elapsed / duration, 1);
            const value = target * easeOutQuart(t);
            el.textContent = value.toFixed(decimals) + (t === 1 ? suffix : '');
            if (t < 1) {
                requestAnimationFrame(tick);
            } else {
                el.textContent = target.toFixed(decimals) + suffix;
            }
        }
        requestAnimationFrame(tick);
    }

    $resumeCarousel.on('translated.owl.carousel changed.owl.carousel', function () {
        // small delay so owl finishes adding `.active` to items
        setTimeout(animateActiveResumeSlide, 30);
    });

    // Initial trigger after carousel renders
    setTimeout(animateActiveResumeSlide, 350);

    // Resume Timelines — both Experience & Education are collapsible.
    // Education starts EXPANDED by default; Experience starts COLLAPSED
    // (only the role is shown until the user clicks).
    $('.resume .timeline-collapsible.is-default-open > li').addClass('expanded');

    // Click any entry to toggle expand/collapse
    $(document).on('click', '.resume .timeline-collapsible > li', function () {
        $(this).toggleClass('expanded');
    });

    // Portfolio Filterizr
    $('.filtr-container').imagesLoaded(function() {
        $('.filtr-container').filterizr();
    });

    // Portfolio Filter
    $('.portfolio-filter-menu li').on('click', function() {
        $('.portfolio-filter-menu li').removeClass('active');
        $(this).addClass('active');
    });

    // Portfolio Popup
    $('.portfolio').magnificPopup({
        delegate: '.portfolio-popup',
        type: 'image',
        gallery: {
            enabled: true
        }
    });

    // Navbar Scroll Effect
    $(window).on("scroll", function() {
        const vScroll = $(this).scrollTop();
        $(".navbar").toggleClass("fix", vScroll > 100);
    });

    // Typing Animation
    const roles = [
        { text: "Software Engineer", color: "#00c6ff" },
        { text: "Aspiring Product Manager", color: "#24FE41" },
        { text: "Graphic Designer", color: "#FF8C42" },
        { text: "Photographer", color: "#FF2E63" }
    ];

    const typedText = document.querySelector(".typed-text");
    const cursor = document.querySelector(".cursor");
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function updateCursorPosition() {
        const textWidth = typedText.offsetWidth;
        cursor.style.left = `${textWidth}px`; // Direct pixel positioning
    }

    function type() {
        const currentRole = roles[roleIndex];
        const currentText = currentRole.text;

        if (!isDeleting) {
            // Typing phase
            typedText.textContent = currentText.slice(0, charIndex + 1);
            typedText.style.color = currentRole.color;
            cursor.style.backgroundColor = currentRole.color;
            typedText.style.transition = 'color 0.3s ease';
    cursor.style.transition = 'background-color 0.3s ease';
            charIndex++;

            updateCursorPosition();

            if (charIndex === currentText.length) {
                isDeleting = true;
                setTimeout(type, 2000);
            } else {
                setTimeout(type, 100);
            }
        } else {
            // Backspacing phase
            typedText.textContent = currentText.slice(0, charIndex - 1);
            charIndex--;

            updateCursorPosition();

            if (charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                setTimeout(type, 500);
            } else {
                setTimeout(type, 50);
            }
        }
    }

    // Initialize cursor position
    updateCursorPosition();
    type();

    // Contact Form Scroll
    window.scrollToContact = function() {
        const contactSection = document.getElementById('contact');
        const navbar = document.querySelector('.navbar');

        if (contactSection && navbar) {
            const navbarHeight = navbar.offsetHeight;
            const offsetPosition = contactSection.offsetTop - navbarHeight;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };
});
