function initializeAccordion() {
  const items = document.querySelectorAll(".organs .accordion-item");

  function setExpanded(item, isExpanded) {
    const header = item.querySelector(".accordion-header");
    const content = item.querySelector(".accordion-content");

    item.classList.toggle("active", isExpanded);
    header?.setAttribute("aria-expanded", String(isExpanded));
    content?.setAttribute("aria-hidden", String(!isExpanded));
  }

  items.forEach((item) => {
    const header = item.querySelector(".accordion-header");
    if (!header) return;

    setExpanded(item, item.classList.contains("active"));

    // Mantener abierto un solo panel al mismo tiempo.
    header.addEventListener("click", () => {
      const shouldExpand = !item.classList.contains("active");

      items.forEach((accordionItem) => {
        setExpanded(accordionItem, accordionItem === item && shouldExpand);
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", initializeAccordion);
