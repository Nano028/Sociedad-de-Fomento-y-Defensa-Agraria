function initializeHistorySlider() {
  const AUTOPLAY_INTERVAL_MS = 5000;
  const slider = document.querySelector(".featured-images .slider");

  if (!slider) return;

  const track = slider.querySelector(".slides");
  const slides = slider.querySelectorAll(".slide");
  const dots = slider.querySelectorAll(".dot");
  const previousButton = slider.querySelector(".prev");
  const nextButton = slider.querySelector(".next");

  if (!track || !slides.length || !previousButton || !nextButton) return;

  let currentSlide = 0;

  function showSlide(slideIndex) {
    currentSlide = (slideIndex + slides.length) % slides.length;

    slides.forEach((slide, index) => {
      slide.classList.toggle("active", index === currentSlide);
    });

    dots.forEach((dot, index) => {
      const isCurrent = index === currentSlide;

      dot.classList.toggle("active", isCurrent);
      if (isCurrent) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    track.style.transform = `translateX(-${currentSlide * 100}%)`;
  }

  function showNextSlide() {
    showSlide(currentSlide + 1);
  }

  nextButton.addEventListener("click", showNextSlide);
  previousButton.addEventListener("click", () => showSlide(currentSlide - 1));

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => showSlide(index));
  });

  showSlide(0);

  // El carrusel avanza automáticamente sin impedir la navegación manual.
  setInterval(showNextSlide, AUTOPLAY_INTERVAL_MS);
}

document.addEventListener("DOMContentLoaded", initializeHistorySlider);
