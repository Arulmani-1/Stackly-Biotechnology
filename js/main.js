/* 
  Main UI Interactions and Logic for Stackly
  Handles mobile menus, sticky headers, auto-sliding testimonials, form validation, and passwords
*/

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. Sticky Header Navbar
  // ==========================================================================
  const header = document.querySelector('.header');

  if (header) {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Check immediately on load
  }

  // ==========================================================================
  // 2. Mobile Drawer Navigation
  // ==========================================================================
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (hamburger && navMenu) {
    // Toggle menu
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');

      // Prevent body scroll when menu is active on mobile
      if (navMenu.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Close menu when clicking outside of it
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !hamburger.contains(e.target) && navMenu.classList.contains('active')) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // ==========================================================================
  // 3. Testimonial Auto-Slider Carousel
  // ==========================================================================
  const sliderTrack = document.querySelector('.slider-track');
  const slides = document.querySelectorAll('.slide');
  const dotsContainer = document.querySelector('.slider-dots');
  const prevArrow = document.querySelector('.slider-arrow-prev');
  const nextArrow = document.querySelector('.slider-arrow-next');

  if (sliderTrack && slides.length > 0) {
    let currentIndex = 0;
    const totalSlides = slides.length;
    let slideInterval;
    const intervalTime = 5000; // 5 seconds

    // Dynamic Dot Creation
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('button');
        dot.classList.add('slider-dot');
        if (i === 0) dot.classList.add('active');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dotsContainer.appendChild(dot);
      }
    }

    const dots = document.querySelectorAll('.slider-dot');

    function updateSlider() {
      // Shift track
      sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;

      // Update dots
      dots.forEach((dot, index) => {
        if (index === currentIndex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    }

    function nextSlide() {
      currentIndex = (currentIndex + 1) % totalSlides;
      updateSlider();
    }

    function prevSlide() {
      currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
      updateSlider();
    }

    // Start auto slide
    function startAutoSlide() {
      slideInterval = setInterval(nextSlide, intervalTime);
    }

    // Stop auto slide
    function stopAutoSlide() {
      clearInterval(slideInterval);
    }

    // Initial trigger
    startAutoSlide();

    // Event listeners for controls
    if (nextArrow) {
      nextArrow.addEventListener('click', () => {
        stopAutoSlide();
        nextSlide();
        startAutoSlide();
      });
    }

    if (prevArrow) {
      prevArrow.addEventListener('click', () => {
        stopAutoSlide();
        prevSlide();
        startAutoSlide();
      });
    }

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        stopAutoSlide();
        currentIndex = index;
        updateSlider();
        startAutoSlide();
      });
    });

    // Pause on Hover
    const sliderContainer = document.querySelector('.slider-container');
    if (sliderContainer) {
      sliderContainer.addEventListener('mouseenter', stopAutoSlide);
      sliderContainer.addEventListener('mouseleave', startAutoSlide);
    }
  }

  // ==========================================================================
  // 4. Form Validations (Contact Form)
  // ==========================================================================
  const contactForm = document.getElementById('stackly-contact-form');
  const overlay = document.querySelector('.popup-overlay');
  const successPopup = document.querySelector('.success-popup');
  const closePopupBtn = document.querySelector('.success-popup-close');

  if (contactForm) {
    const inputs = contactForm.querySelectorAll('.form-input, .form-textarea');

    // Simple helpers
    const showError = (input, msg) => {
      input.classList.remove('valid');
      input.classList.add('invalid');

      // Remove any existing error message
      const existingError = input.parentElement.querySelector('.error-msg');
      if (existingError) existingError.remove();

      // Append new error message
      const errorSpan = document.createElement('span');
      errorSpan.classList.add('error-msg');
      errorSpan.textContent = msg;
      input.parentElement.appendChild(errorSpan);
    };

    const showValid = (input) => {
      input.classList.remove('invalid');
      input.classList.add('valid');
      const existingError = input.parentElement.querySelector('.error-msg');
      if (existingError) existingError.remove();
    };

    const validateEmail = (email) => {
      const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return re.test(String(email).toLowerCase());
    };

    const validatePhone = (phone) => {
      // Allow spaces, hyphens, plus sign, parentheses and numbers (min 7 digits)
      const re = /^[+]?[0-9\s\-()]{7,20}$/;
      return re.test(String(phone));
    };

    const validateField = (input) => {
      const value = input.value.trim();
      const id = input.id;

      if (!value) {
        showError(input, 'This field is required.');
        return false;
      }

      if (id === 'email' && !validateEmail(value)) {
        showError(input, 'Please enter a valid email address.');
        return false;
      }

      if (id === 'phone' && !validatePhone(value)) {
        showError(input, 'Please enter a valid phone number.');
        return false;
      }

      showValid(input);
      return true;
    };

    // Realtime input validations
    inputs.forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.classList.contains('invalid')) {
          validateField(input);
        }
      });
    });

    // Form Submit
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isFormValid = true;
      inputs.forEach(input => {
        const valRes = validateField(input);
        if (!valRes) isFormValid = false;
      });

      if (isFormValid) {
        // Show success popup
        if (overlay && successPopup) {
          overlay.classList.add('show');
          successPopup.classList.add('show');
          document.body.style.overflow = 'hidden';
        }

        // Reset form
        contactForm.reset();
        inputs.forEach(input => {
          input.classList.remove('valid');
          input.classList.remove('invalid');
          const err = input.parentElement.querySelector('.error-msg');
          if (err) err.remove();
        });
      }
    });

    // Close Popup Actions
    if (closePopupBtn && overlay && successPopup) {
      const closePopup = () => {
        overlay.classList.remove('show');
        successPopup.classList.remove('show');
        document.body.style.overflow = '';
      };

      closePopupBtn.addEventListener('click', closePopup);
      overlay.addEventListener('click', closePopup);
    }
  }


  // ==========================================================================
  // 6. Login Page Password Toggle
  // ==========================================================================
  const passwordInput = document.getElementById('login-password');
  const passwordToggle = document.querySelector('.password-toggle');

  if (passwordInput && passwordToggle) {
    passwordToggle.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);

      // Toggle eye icon
      const icon = passwordToggle.querySelector('i');
      if (icon) {
        if (type === 'text') {
          icon.className = 'fas fa-eye-slash';
        } else {
          icon.className = 'fas fa-eye';
        }
      }
    });
  }

  // ==========================================================================
  // 7. Back To Top Scroll
  // ==========================================================================
  const backToTopBtn = document.querySelector('.back-to-top');

  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }


  // ==========================================================================
  // 9. Cursor Glow Tracking
  // ==========================================================================
  const cursorGlow = document.querySelector('.cursor-glow');
  if (cursorGlow) {
    window.addEventListener('mousemove', (e) => {
      requestAnimationFrame(() => {
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      });
    });
  }
});
