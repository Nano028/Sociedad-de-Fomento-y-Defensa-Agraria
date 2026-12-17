function initializeStoreSliders() {
  const AUTOPLAY_INTERVAL_MS = 4500;

  function getWrappedIndex(index, length) {
    return (index + length) % length;
  }

  // Galería de fotografías del almacén.
  document.querySelectorAll(".gallery-slider").forEach((slider) => {
    const track = slider.querySelector(".slides");
    const images = slider.querySelectorAll("img");
    const previousButton = slider.querySelector(".prev");
    const nextButton = slider.querySelector(".next");

    if (!track || !images.length || !previousButton || !nextButton) return;

    let currentImage = 0;

    function showImage(index) {
      currentImage = getWrappedIndex(index, images.length);
      track.style.transform = `translateX(-${currentImage * 100}%)`;
    }

    nextButton.addEventListener("click", () => showImage(currentImage + 1));
    previousButton.addEventListener("click", () => showImage(currentImage - 1));
  });

  // Carrusel principal con ampliación de imágenes y navegación por teclado.
  const heroSlider = document.querySelector(".hero-slider");
  if (!heroSlider) return;

  const heroSlides = heroSlider.querySelectorAll(".hero-slide");
  const heroDots = heroSlider.querySelectorAll(".hero-dot");
  const previousButton = heroSlider.querySelector(".hero-prev");
  const nextButton = heroSlider.querySelector(".hero-next");

  if (!heroSlides.length || heroSlides.length !== heroDots.length || !previousButton || !nextButton) return;

  let currentSlide = 0;
  let autoplayTimer;

  function updateSlideAccessibility() {
    heroSlides.forEach((slide, index) => {
      const isCurrent = index === currentSlide;

      slide.tabIndex = isCurrent ? 0 : -1;
      slide.setAttribute("role", "button");
      slide.setAttribute("aria-label", `Ampliar imagen ${index + 1}`);
      slide.setAttribute("aria-pressed", String(slide.classList.contains("zoomed")));

      const dot = heroDots[index];
      if (isCurrent) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  function showHeroSlide(index) {
    const previousSlide = heroSlides[currentSlide];

    previousSlide.classList.remove("zoomed", "active");
    heroDots[currentSlide].classList.remove("active");
    document.body.classList.remove("hero-zoom-active");

    currentSlide = getWrappedIndex(index, heroSlides.length);

    heroSlides[currentSlide].classList.add("active");
    heroDots[currentSlide].classList.add("active");
    updateSlideAccessibility();
  }

  function startAutoplay() {
    clearInterval(autoplayTimer);
    if (document.body.classList.contains("hero-zoom-active")) return;

    autoplayTimer = setInterval(() => {
      showHeroSlide(currentSlide + 1);
    }, AUTOPLAY_INTERVAL_MS);
  }

  function navigateToSlide(index) {
    showHeroSlide(index);
    startAutoplay();
  }

  previousButton.addEventListener("click", () => navigateToSlide(currentSlide - 1));
  nextButton.addEventListener("click", () => navigateToSlide(currentSlide + 1));

  heroDots.forEach((dot, index) => {
    dot.addEventListener("click", () => navigateToSlide(index));
  });

  function toggleHeroZoom(slide) {
    if (!slide.classList.contains("active")) return;

    const isZoomed = slide.classList.toggle("zoomed");

    document.body.classList.toggle("hero-zoom-active", isZoomed);
    slide.setAttribute("aria-pressed", String(isZoomed));

    // Pausar el avance mientras el usuario examina una imagen ampliada.
    if (isZoomed) {
      clearInterval(autoplayTimer);
    } else {
      startAutoplay();
    }
  }

  heroSlides.forEach((slide) => {
    slide.addEventListener("click", () => toggleHeroZoom(slide));
    slide.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleHeroZoom(slide);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("hero-zoom-active")) {
      toggleHeroZoom(heroSlides[currentSlide]);
    }
  });

  heroSlider.addEventListener("mouseenter", () => clearInterval(autoplayTimer));
  heroSlider.addEventListener("mouseleave", startAutoplay);

  updateSlideAccessibility();
  startAutoplay();
}

document.addEventListener("DOMContentLoaded", initializeStoreSliders);
