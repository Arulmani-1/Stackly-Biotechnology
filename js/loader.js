/* 
  Loader Script for Stackly
  Handles page loading bar (2.5s) on initial load
*/

document.addEventListener('DOMContentLoaded', () => {
  const loader = document.querySelector('.page-loader');
  const percentageText = document.querySelector('.loader-percentage');
  const circle = document.querySelector('.progress-ring-circle');

  // Set initial overflow hidden on body while loading
  document.body.style.overflow = 'hidden';

  let circumference = 408; // fallback
  if (circle) {
    const radius = circle.r.baseVal.value || 65;
    circumference = 2 * Math.PI * radius;
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = circumference;
  }

  // Animation helper
  function runLoader(duration, onComplete) {
    let startTime = null;

    function animateLoader(currentTime) {
      if (!startTime) startTime = currentTime;
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      const percentage = Math.floor(progress * 100);

      // Update text
      if (percentageText) {
        percentageText.textContent = `${percentage}%`;
      }

      // Update progress ring stroke-dashoffset
      if (circle) {
        const offset = circumference - progress * circumference;
        circle.style.strokeDashoffset = offset;
      }

      if (progress < 1) {
        requestAnimationFrame(animateLoader);
      } else {
        if (onComplete) {
          onComplete();
        }
      }
    }

    requestAnimationFrame(animateLoader);
  }

  // Initial load animation (2.5 seconds)
  if (loader) {
    runLoader(2500, () => {
      setTimeout(() => {
        loader.classList.add('loader-hidden');
        document.body.style.overflow = '';
      }, 100);
    });
  } else {
    document.body.style.overflow = '';
  }


});
