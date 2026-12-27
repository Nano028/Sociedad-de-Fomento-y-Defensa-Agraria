const newsImageDialog = document.querySelector(".news-image-dialog");

if (newsImageDialog instanceof HTMLDialogElement) {
  const dialogImage = newsImageDialog.querySelector(".news-image-dialog-image");
  const closeButton = newsImageDialog.querySelector(".news-image-dialog-close");

  if (!(dialogImage instanceof HTMLImageElement) || !(closeButton instanceof HTMLButtonElement)) {
    throw new Error("Faltan elementos requeridos para ampliar imágenes de novedades.");
  }

  function openImageDialog(image) {
    dialogImage.src = image.currentSrc || image.src;
    dialogImage.alt = image.alt;
    newsImageDialog.showModal();
  }

  function handleImageKeydown(event, image) {
    if (event.key !== "Enter" && event.key !== " ") return;

    event.preventDefault();
    openImageDialog(image);
  }

  function handleDialogKeydown(event) {
    if (event.key !== "Escape") return;

    event.preventDefault();
    newsImageDialog.close();
  }

  document.querySelectorAll(".news-projects .card-image img").forEach((image) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `Ampliar imagen: ${image.alt}`);
    image.setAttribute("aria-haspopup", "dialog");
    image.setAttribute("aria-controls", newsImageDialog.id);

    image.addEventListener("click", () => openImageDialog(image));
    image.addEventListener("keydown", (event) => handleImageKeydown(event, image));
  });

  closeButton.addEventListener("click", () => newsImageDialog.close());
  newsImageDialog.addEventListener("keydown", handleDialogKeydown);
  newsImageDialog.addEventListener("click", (event) => {
    if (event.target === newsImageDialog) newsImageDialog.close();
  });
}
