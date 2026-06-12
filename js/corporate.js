document.addEventListener("DOMContentLoaded", function () {
  /* ==========================================================================
     Custom Select Dropdown Logic
     ========================================================================== */
  const customSelects = document.querySelectorAll(".custom-select");

  customSelects.forEach((select) => {
    const trigger = select.querySelector(".custom-select__trigger");
    const options = select.querySelectorAll(".custom-option");
    const hiddenInput = select.querySelector("input[type=hidden]");

    if (trigger) {
      trigger.addEventListener("click", function (e) {
        // Close other selects
        customSelects.forEach((otherSelect) => {
          if (otherSelect !== select) {
            otherSelect.classList.remove("open");
          }
        });
        
        select.classList.toggle("open");
        e.stopPropagation();
      });
    }

    options.forEach((option) => {
      option.addEventListener("click", function (e) {
        if (!option.classList.contains("selected")) {
          const value = option.getAttribute("data-value");
          const text = option.textContent;

          // Update trigger text
          select.querySelector(".custom-select__trigger span").textContent = text;
          
          // Update hidden input if exists
          if (hiddenInput) {
            hiddenInput.value = value;
          }

          // Update active class
          options.forEach((opt) => opt.classList.remove("selected"));
          option.classList.add("selected");
        }
        
        select.classList.remove("open");
        e.stopPropagation();
      });
    });
  });

  // Close selects when clicking outside
  document.addEventListener("click", function (e) {
    customSelects.forEach((select) => {
      if (!select.contains(e.target)) {
        select.classList.remove("open");
      }
    });
  });

  /* ==========================================================================
     Dashboard Email display from URL
     ========================================================================== */
  const urlParams = new URLSearchParams(window.location.search);
  const userEmail = urlParams.get('email');
  if (userEmail) {
    const userEmailElement = document.querySelector('.user-email');
    if (userEmailElement) {
      userEmailElement.textContent = userEmail;
    }
  }

  /* ==========================================================================
     Sidebar Navigation Logic & State Preservation
     ========================================================================== */
  const sidebarLinks = document.querySelectorAll('.sidebar-link');
  const currentSearch = window.location.search;
  
  sidebarLinks.forEach(link => {
    // Preserve URL parameters (like email) when navigating
    if (currentSearch && link.getAttribute('href') !== '#') {
      const href = link.getAttribute('href');
      if (!href.includes('?')) {
        link.setAttribute('href', href + currentSearch);
      }
    }
  });

  /* ==========================================================================
     Signup Form Toast & Redirect
     ========================================================================== */
  const signupForm = document.getElementById('signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', function(e) {
      e.preventDefault(); // Prevent standard redirect
      
      // Create toast element
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerHTML = '<i class="fa-solid fa-circle-check toast-icon"></i> <span>Account created successfully! Redirecting...</span>';
      document.body.appendChild(toast);
      
      // Show toast
      setTimeout(() => {
        toast.classList.add('show');
      }, 10);
      
      // Redirect after 3 seconds
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 3000);
    });
  }

  /* ==========================================================================
     Mobile Sidebar Toggle Logic
     ========================================================================== */
  const mobileToggleBtn = document.querySelector(".mobile-toggle");
  const sidebar = document.querySelector(".sidebar");
  const sidebarOverlay = document.querySelector(".sidebar-overlay");

  if (mobileToggleBtn && sidebar && sidebarOverlay) {
    mobileToggleBtn.addEventListener("click", function () {
      sidebar.classList.toggle("active");
      sidebarOverlay.classList.toggle("active");
    });

    sidebarOverlay.addEventListener("click", function () {
      sidebar.classList.remove("active");
      sidebarOverlay.classList.remove("active");
    });
  }
});
