(function initializeDemo() {
  "use strict";

  // El catálogo de demostración no representa el inventario real de SFDA.
  const PRODUCTS = [
    {
      id: "SEM-001",
      name: "Semillas de lechuga",
      category: "Semillas",
      description: "Semillas hortícolas para almácigos y huertas.",
      unit: "Sobre de 5 g",
      price: 120,
      imagePositionX: 0,
      imagePositionY: 0,
    },
    {
      id: "FER-001",
      name: "Fertilizante granulado",
      category: "Fertilizantes",
      description: "Nutrición para cultivos y preparación de suelos.",
      unit: "Bolsa de 25 kg",
      price: 1490,
      imagePositionX: 50,
      imagePositionY: 0,
    },
    {
      id: "HER-001",
      name: "Tijera de poda",
      category: "Herramientas",
      description: "Tijera manual para mantenimiento y poda de plantas.",
      unit: "Unidad",
      price: 890,
      imagePositionX: 100,
      imagePositionY: 0,
    },
    {
      id: "RIE-001",
      name: "Cinta de riego por goteo",
      category: "Riego",
      description: "Para sistemas de riego localizado en huertas y cultivos.",
      unit: "Rollo de 100 m",
      price: 1250,
      imagePositionX: 0,
      imagePositionY: 100,
    },
    {
      id: "SEM-002",
      name: "Bandeja de almácigo",
      category: "Semillas",
      description: "Bandeja reutilizable para la germinación de plantines.",
      unit: "Bandeja de 72 celdas",
      price: 260,
      imagePositionX: 50,
      imagePositionY: 100,
    },
    {
      id: "EQU-001",
      name: "Botas de goma",
      category: "Indumentaria",
      description: "Calzado impermeable para el trabajo rural.",
      unit: "Par",
      price: 1180,
      imagePositionX: 100,
      imagePositionY: 100,
    },
  ];

  const ALL_CATEGORIES = "Todas";
  const CART_STORAGE_KEY = "sfda-demo-cart-v1";
  const MAX_QUANTITY = 99;
  const TOAST_DURATION_MS = 2400;
  const SFDA_WHATSAPP_NUMBER = "59891054794";

  const getElement = (id) => document.getElementById(id);
  const isStore = document.body.dataset.mode === "store";
  const currencyFormatter = new Intl.NumberFormat("es-UY", {
    style: "currency",
    currency: "UYU",
    maximumFractionDigits: 0,
  });
  const categories = [ALL_CATEGORIES, ...new Set(PRODUCTS.map((product) => product.category))];

  let selectedCategory = ALL_CATEGORIES;
  let searchTerm = "";
  let showPrices = true;
  let toastTimer;
  const cart = isStore ? restoreCart() : {};

  function formatPrice(value) {
    return currencyFormatter.format(value);
  }

  function normalizeText(value) {
    return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  // La búsqueda es compartida por el catálogo y la tienda.
  function getFilteredProducts() {
    const normalizedSearch = normalizeText(searchTerm.trim());

    return PRODUCTS.filter((product) => {
      const matchesCategory = selectedCategory === ALL_CATEGORIES || product.category === selectedCategory;
      const searchableText = [
        product.name,
        product.category,
        product.description,
        product.unit,
        product.id,
      ].join(" ");

      return matchesCategory && normalizeText(searchableText).includes(normalizedSearch);
    });
  }

  function renderCategories() {
    getElement("categories").innerHTML = categories
      .map(
        (category) => `
          <button type="button" class="category" data-category="${category}" aria-pressed="${category === selectedCategory}">
            ${category}
          </button>
        `,
      )
      .join("");
  }

  function renderProductCard(product) {
    const price = showPrices ? `<div class="price">${formatPrice(product.price)}</div>` : "";
    const storeActions = isStore
      ? `
        ${price}
        <button
          type="button"
          class="button primary add-button"
          data-add="${product.id}"
          aria-label="Agregar ${product.name} al pedido"
        >+ Agregar al pedido</button>
      `
      : "";

    return `
      <article class="product-card">
        <div
          class="product-image"
          role="img"
          aria-label="Imagen ilustrativa de ${product.name}"
          style="--sprite-x: ${product.imagePositionX}%; --sprite-y: ${product.imagePositionY}%"
        ></div>
        <div class="product-body">
          <span class="product-category">${product.category}</span>
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="presentation"><strong>Presentación:</strong> ${product.unit}</div>
          ${storeActions}
        </div>
      </article>
    `;
  }

  function renderProducts() {
    const filteredProducts = getFilteredProducts();

    getElement("result-count").textContent = `${filteredProducts.length} de ${PRODUCTS.length} productos`;
    getElement("clear-filters").hidden = selectedCategory === ALL_CATEGORIES && !searchTerm;
    getElement("products").innerHTML = filteredProducts.length
      ? filteredProducts.map(renderProductCard).join("")
      : '<div class="empty">No hay productos que coincidan con tu búsqueda.</div>';
  }

  getElement("categories").addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    selectedCategory = button.dataset.category;
    renderCategories();
    renderProducts();

    [...getElement("categories").children]
      .find((categoryButton) => categoryButton.dataset.category === selectedCategory)
      ?.focus();
  });

  getElement("search").addEventListener("input", (event) => {
    searchTerm = event.target.value;
    renderProducts();
  });

  getElement("clear-filters").addEventListener("click", () => {
    searchTerm = "";
    selectedCategory = ALL_CATEGORIES;
    getElement("search").value = "";

    renderCategories();
    renderProducts();
    getElement("search").focus();
  });

  renderCategories();
  renderProducts();

  if (!isStore) return;

  // El pedido se conserva localmente entre visitas, sin enviar datos por sí solo.
  function restoreCart() {
    const restoredCart = {};

    try {
      const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "{}");

      if (savedCart && typeof savedCart === "object") {
        PRODUCTS.forEach((product) => {
          const quantity = savedCart[product.id];

          if (Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY) {
            restoredCart[product.id] = quantity;
          }
        });
      }
    } catch {
      // Si el navegador impide el almacenamiento, se comienza con un pedido vacío.
    }

    return restoredCart;
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // El pedido sigue disponible durante la sesión aunque no pueda guardarse.
    }
  }

  function getCartProducts() {
    return PRODUCTS.filter((product) => cart[product.id] > 0);
  }

  function getCartTotal() {
    return getCartProducts().reduce((total, product) => total + product.price * cart[product.id], 0);
  }

  function getCartCount() {
    return getCartProducts().reduce((count, product) => count + cart[product.id], 0);
  }

  function renderOrderPreview() {
    const orderLines = getCartProducts().map((product) => {
      const quantity = cart[product.id];
      const subtotal = showPrices ? ` — ${formatPrice(product.price * quantity)}` : "";

      return `${quantity} × ${product.name} — ${product.unit}${subtotal}`;
    });

    const messageParts = ["DEMO — Solicitud de pedido SFDA", "", ...orderLines];

    if (showPrices) {
      messageParts.push("", `Total estimado: ${formatPrice(getCartTotal())} UYU`);
    }

    const customerName = getElement("customer-name").value.trim();
    const orderNote = getElement("order-note").value.trim();

    if (customerName) messageParts.push("", `Nombre: ${customerName}`);
    if (orderNote) messageParts.push(`Observaciones: ${orderNote}`);

    messageParts.push("", "Productos y precios ilustrativos. Pedido de prueba, sin validez comercial.");

    const message = messageParts.join("\n");
    const encodedMessage = encodeURIComponent(message);
    const emailSubject = encodeURIComponent("DEMO — Pedido Almacén Rural SFDA");

    getElement("order-preview").textContent = message;
    getElement("wa-link").href = `https://wa.me/${SFDA_WHATSAPP_NUMBER}?text=${encodedMessage}`;
    getElement("mail-link").href = `mailto:?subject=${emailSubject}&body=${encodedMessage}`;
  }

  function renderCartLine(product) {
    const quantity = cart[product.id];
    const subtotal = showPrices
      ? `<span class="line-price">${formatPrice(product.price * quantity)}</span>`
      : "";

    return `
      <div class="cart-line">
        <div>
          <h3>${product.name}</h3>
          <p>${product.unit}</p>
        </div>
        <div class="quantity">
          <button type="button" data-change="-1" data-id="${product.id}" aria-label="Restar una unidad de ${product.name}">−</button>
          <span>${quantity}</span>
          <button type="button" data-change="1" data-id="${product.id}" aria-label="Sumar una unidad de ${product.name}" ${quantity >= MAX_QUANTITY ? "disabled" : ""}>+</button>
        </div>
        <button type="button" class="text-button remove-button" data-change="remove" data-id="${product.id}">Quitar</button>
        ${subtotal}
      </div>
    `;
  }

  function renderCart() {
    const itemCount = getCartCount();
    const cartProducts = getCartProducts();
    const quantityLabel = itemCount === 1 ? "unidad" : "unidades";

    getElement("cart-count").textContent = itemCount;
    getElement("cart-lines").innerHTML = itemCount
      ? cartProducts.map(renderCartLine).join("")
      : '<p class="empty">Tu pedido está vacío. Agregá productos para comenzar.</p>';
    getElement("cart-total").innerHTML = itemCount
      ? `<span>${itemCount} ${quantityLabel}</span>${showPrices ? `<strong>${formatPrice(getCartTotal())}</strong>` : ""}`
      : "";
    getElement("checkout").hidden = !itemCount;
    getElement("copy-status").textContent = "";

    if (itemCount) renderOrderPreview();
  }

  function updateQuantity(productId, change) {
    const currentQuantity = cart[productId] || 0;
    const nextQuantity = change === "remove"
      ? 0
      : Math.min(MAX_QUANTITY, Math.max(0, currentQuantity + change));

    if (nextQuantity) {
      cart[productId] = nextQuantity;
    } else {
      delete cart[productId];
    }

    saveCart();
    renderCart();
  }

  function showToast(message) {
    const toast = getElement("toast");
    toast.textContent = message;
    toast.hidden = false;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, TOAST_DURATION_MS);
  }

  // Los eventos delegados permiten reconstruir las tarjetas sin perder sus controles.
  getElement("products").addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (!button) return;

    const product = PRODUCTS.find((item) => item.id === button.dataset.add);
    if (!product) return;

    const isFull = (cart[product.id] || 0) >= MAX_QUANTITY;

    updateQuantity(product.id, 1);
    showToast(
      isFull
        ? `Máximo de ${MAX_QUANTITY} unidades por producto.`
        : `${product.name} agregado al pedido`,
    );
  });

  getElement("cart-lines").addEventListener("click", (event) => {
    const button = event.target.closest("[data-change]");
    if (!button) return;

    const { id: productId, change } = button.dataset;
    updateQuantity(productId, change === "remove" ? change : Number(change));

    const nextButton = [...getElement("cart-lines").querySelectorAll("[data-change]")].find(
      (control) => control.dataset.id === productId && control.dataset.change === change && !control.disabled,
    );

    (nextButton || getElement("close-cart")).focus();
  });

  const cartDialog = getElement("cart-dialog");

  getElement("open-cart").addEventListener("click", () => {
    cartDialog.showModal();
    renderCart();
  });

  getElement("close-cart").addEventListener("click", () => cartDialog.close());

  cartDialog.addEventListener("click", (event) => {
    if (event.target === cartDialog) cartDialog.close();
  });

  getElement("show-prices").addEventListener("change", (event) => {
    showPrices = event.target.checked;
    renderProducts();
    renderCart();
  });

  getElement("customer-name").addEventListener("input", renderOrderPreview);
  getElement("order-note").addEventListener("input", renderOrderPreview);

  getElement("copy-order").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(getElement("order-preview").textContent);
      getElement("copy-status").textContent = "Pedido copiado.";
    } catch {
      getElement("copy-status").textContent = "Seleccioná y copiá el resumen de arriba.";
    }
  });

  renderCart();
})();
