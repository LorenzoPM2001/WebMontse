/* =============================================
   Montse Fitness — Main JavaScript
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

    // =============================================
    // BACKGROUND PARTICLES
    // =============================================
    const particlesContainer = document.getElementById('bgParticles');
    const particleCount = 25;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        const size = Math.random() * 6 + 2;
        const left = Math.random() * 100;
        const duration = Math.random() * 15 + 15;
        const delay = Math.random() * 20;

        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${left}%`;
        particle.style.animationDuration = `${duration}s`;
        particle.style.animationDelay = `${delay}s`;
        particlesContainer.appendChild(particle);
    }

    // =============================================
    // HEADER SCROLL EFFECT
    // =============================================
    const header = document.getElementById('header');
    const tickerBar = document.getElementById('tickerBar');
    let lastScrollY = 0;

    function handleScroll() {
        const scrollY = window.scrollY;

        // Add/remove scrolled class
        if (scrollY > 60) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        lastScrollY = scrollY;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    // =============================================
    // ACTIVE NAV LINK ON SCROLL
    // =============================================
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        const scrollY = window.scrollY + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('data-section') === sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });

    // =============================================
    // MOBILE MENU
    // =============================================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('nav');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        nav.classList.toggle('open');
        document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
    });

    // Close menu on link click
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            nav.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // =============================================
    // ANIMATED STAT COUNTERS
    // =============================================
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    let statsAnimated = false;

    function animateCounters() {
        if (statsAnimated) return;

        const statsSection = document.querySelector('.hero-stats');
        if (!statsSection) return;

        const rect = statsSection.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
            statsAnimated = true;

            statNumbers.forEach(stat => {
                const target = parseInt(stat.getAttribute('data-target'));
                const duration = 2000;
                const startTime = performance.now();

                function update(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);

                    // Ease out cubic
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.floor(eased * target);

                    stat.textContent = current;

                    if (progress < 1) {
                        requestAnimationFrame(update);
                    } else {
                        stat.textContent = target;
                    }
                }

                requestAnimationFrame(update);
            });
        }
    }

    window.addEventListener('scroll', animateCounters, { passive: true });
    animateCounters(); // Run on load too

    // =============================================
    // CAROUSEL
    // =============================================
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dots = document.querySelectorAll('.dot');
    const progressBar = document.getElementById('progressBar');
    const slides = document.querySelectorAll('.carousel-slide');
    const totalSlides = slides.length;

    let currentSlide = 0;
    let autoPlayInterval = null;
    let progressInterval = null;
    const autoPlayDelay = 5000; // 5 seconds per slide
    const progressStep = 50; // update every 50ms

    function goToSlide(index) {
        currentSlide = ((index % totalSlides) + totalSlides) % totalSlides;
        track.style.transform = `translateX(-${currentSlide * 100}%)`;

        // Update dots
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });

        // Reset progress
        resetProgress();
    }

    function nextSlide() {
        goToSlide(currentSlide + 1);
    }

    function prevSlide() {
        goToSlide(currentSlide - 1);
    }

    // Progress bar animation
    function resetProgress() {
        let elapsed = 0;
        progressBar.style.width = '0%';

        clearInterval(progressInterval);
        progressInterval = setInterval(() => {
            elapsed += progressStep;
            const pct = (elapsed / autoPlayDelay) * 100;
            progressBar.style.width = `${pct}%`;

            if (elapsed >= autoPlayDelay) {
                clearInterval(progressInterval);
            }
        }, progressStep);
    }

    // Auto-play
    function startAutoPlay() {
        stopAutoPlay();
        resetProgress();
        autoPlayInterval = setInterval(nextSlide, autoPlayDelay);
    }

    function stopAutoPlay() {
        clearInterval(autoPlayInterval);
        clearInterval(progressInterval);
    }

    // Event listeners
    prevBtn.addEventListener('click', () => {
        prevSlide();
        startAutoPlay(); // Reset timer on manual interaction
    });

    nextBtn.addEventListener('click', () => {
        nextSlide();
        startAutoPlay();
    });

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'));
            goToSlide(index);
            startAutoPlay();
        });
    });

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    const carouselViewport = document.querySelector('.carousel-viewport');

    carouselViewport.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carouselViewport.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > 50) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            startAutoPlay();
        }
    }, { passive: true });

    // Pause on hover
    const carouselContainer = document.getElementById('carouselContainer');

    carouselContainer.addEventListener('mouseenter', () => {
        stopAutoPlay();
        progressBar.style.width = progressBar.style.width; // Freeze
    });

    carouselContainer.addEventListener('mouseleave', () => {
        startAutoPlay();
    });

    // Start auto-play
    startAutoPlay();

    // =============================================
    // SCROLL REVEAL ANIMATIONS
    // =============================================

    // Add reveal classes to elements
    const sectionHeaders = document.querySelectorAll('.section-header');
    sectionHeaders.forEach(el => el.classList.add('reveal'));

    const videoContainer = document.getElementById('videoContainer');
    if (videoContainer) videoContainer.classList.add('reveal-left');

    if (carouselContainer) carouselContainer.classList.add('reveal-right');

    const contactInner = document.querySelectorAll('.contact-inner');
    contactInner.forEach(el => el.classList.add('reveal'));

    // Service cards — staggered
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach((card, i) => {
        card.classList.add('reveal-stagger');
        card.style.transitionDelay = `${i * 0.15}s`;
    });

    // Testimonial cards — staggered
    const testimonialCards = document.querySelectorAll('.testimonial-card');
    testimonialCards.forEach((card, i) => {
        card.classList.add('reveal-stagger');
        card.style.transitionDelay = `${i * 0.15}s`;
    });

    // Footer elements
    const footerMotivation = document.querySelector('.footer-motivation');
    if (footerMotivation) footerMotivation.classList.add('reveal');

    const footerContact = document.getElementById('footerContact');
    if (footerContact) footerContact.classList.add('reveal');

    // Intersection Observer for reveals
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-stagger');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // =============================================
    // SMOOTH SCROLL FOR NAV LINKS
    // =============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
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

    // =============================================
    // KEYBOARD NAVIGATION FOR CAROUSEL
    // =============================================
    document.addEventListener('keydown', (e) => {
        // Only if carousel is in view
        const carouselRect = carouselContainer.getBoundingClientRect();
        const isInView = carouselRect.top < window.innerHeight && carouselRect.bottom > 0;

        if (isInView) {
            if (e.key === 'ArrowLeft') {
                prevSlide();
                startAutoPlay();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
                startAutoPlay();
            }
        }
    });

});
