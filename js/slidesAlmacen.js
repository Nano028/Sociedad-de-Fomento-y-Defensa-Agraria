document.querySelectorAll(".gallery-slider").forEach((slider) => {
  const slides = slider.querySelector(".slides");
  const images = slider.querySelectorAll("img");
  const prev = slider.querySelector(".prev");
  const next = slider.querySelector(".next");

  let index = 0;

  function update() {
    slides.style.transform = `translateX(-${index * 100}%)`;
  }

  next.addEventListener("click", () => {
    index = (index + 1) % images.length;
    update();
  });

  prev.addEventListener("click", () => {
    index = (index - 1 + images.length) % images.length;
    update();
  });
});

const heroSlider = document.querySelector(".hero-slider");

if (heroSlider) {
  const heroSlides = heroSlider.querySelectorAll(".hero-slide");
  const heroDots = heroSlider.querySelectorAll(".hero-dot");
  const previousButton = heroSlider.querySelector(".hero-prev");
  const nextButton = heroSlider.querySelector(".hero-next");

  let currentHeroSlide = 0;
  let heroInterval;

  function updateHeroSlideAccessibility() {
    heroSlides.forEach((slide, index) => {
      slide.tabIndex = index === currentHeroSlide ? 0 : -1;
      slide.setAttribute("role", "button");
      slide.setAttribute("aria-label", `Ampliar imagen ${index + 1}`);
      slide.setAttribute("aria-pressed", slide.classList.contains("zoomed") ? "true" : "false");
    });
  }

  function showHeroSlide(index) {
    heroSlides[currentHeroSlide].classList.remove("zoomed");
    document.body.classList.remove("hero-zoom-active");
    heroSlides[currentHeroSlide].classList.remove("active");
    heroDots[currentHeroSlide].classList.remove("active");

    currentHeroSlide = (index + heroSlides.length) % heroSlides.length;

    heroSlides[currentHeroSlide].classList.add("active");
    heroDots[currentHeroSlide].classList.add("active");
    updateHeroSlideAccessibility();
  }

  function startHeroSlider() {
    clearInterval(heroInterval);
    if (document.body.classList.contains("hero-zoom-active")) return;

    heroInterval = setInterval(() => {
      showHeroSlide(currentHeroSlide + 1);
    }, 4500);
  }

  function restartHeroSlider() {
    clearInterval(heroInterval);
    startHeroSlider();
  }

  previousButton.addEventListener("click", () => {
    showHeroSlide(currentHeroSlide - 1);
    restartHeroSlider();
  });

  nextButton.addEventListener("click", () => {
    showHeroSlide(currentHeroSlide + 1);
    restartHeroSlider();
  });

  heroDots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showHeroSlide(index);
      restartHeroSlider();
    });
  });

  function toggleHeroZoom(slide) {
    if (!slide.classList.contains("active")) return;

    const isZoomed = slide.classList.toggle("zoomed");
    document.body.classList.toggle("hero-zoom-active", isZoomed);
    slide.setAttribute("aria-pressed", isZoomed ? "true" : "false");

    if (isZoomed) {
      clearInterval(heroInterval);
    } else {
      startHeroSlider();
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
      toggleHeroZoom(heroSlides[currentHeroSlide]);
    }
  });

  heroSlider.addEventListener("mouseenter", () => {
    clearInterval(heroInterval);
  });

  heroSlider.addEventListener("mouseleave", startHeroSlider);

  updateHeroSlideAccessibility();
  startHeroSlider();
}
