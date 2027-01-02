(() => {
  const dialog = document.querySelector("[data-lightbox]");
  if (!dialog) return;

  const lightboxImage = dialog.querySelector("[data-lightbox-image]");
  const count = dialog.querySelector("[data-lightbox-count]");
  const closeButton = dialog.querySelector("[data-lightbox-close]");
  const previousButton = dialog.querySelector("[data-lightbox-previous]");
  const nextButton = dialog.querySelector("[data-lightbox-next]");
  const triggers = document.querySelectorAll(
    ".gallery-item img, .home-feature img, .zine-flipbook-page img, .misc-category img"
  );
  let activeSequence = null;
  let activeIndex = 0;
  let activeTrigger = null;

  const getSequence = (image) => {
    const flipbook = image.closest("[data-flipbook]");
    if (flipbook) {
      const pages = Array.from(
        flipbook.querySelectorAll("[data-flipbook-pages] li"),
        (page) => page.dataset.src
      ).filter(Boolean);
      const title = flipbook.dataset.zineTitle;
      const sourceIndex = pages.findIndex(
        (source) => new URL(source, document.baseURI).href === image.src
      );

      return {
        items: pages.map((source, index) => ({
          source,
          alt: index === 0
            ? `${title} zine cover`
            : `${title} zine spread ${String(index + 1).padStart(2, "0")}`,
        })),
        index: Math.max(sourceIndex, 0),
        onChange: (index) => {
          flipbook.dispatchEvent(
            new CustomEvent("lightbox:pagechange", { detail: { index } })
          );
        },
      };
    }

    const gallery = image.closest(".gallery");
    const miscCategories = image.closest(".misc-categories");
    const galleryImages = gallery
      ? Array.from(gallery.querySelectorAll(".gallery-item img"))
      : miscCategories
        ? Array.from(miscCategories.querySelectorAll(".misc-category img"))
        : [image];

    return {
      items: galleryImages.map((galleryImage) => ({
        source: galleryImage.src,
        alt: galleryImage.alt,
      })),
      index: Math.max(galleryImages.indexOf(image), 0),
      onChange: null,
    };
  };

  const showImage = (index, syncSequence = true) => {
    if (!activeSequence || index < 0 || index >= activeSequence.items.length) return;

    activeIndex = index;
    const item = activeSequence.items[activeIndex];
    lightboxImage.src = item.source;
    lightboxImage.alt = item.alt;
    count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(activeSequence.items.length).padStart(2, "0")}`;
    previousButton.disabled = activeIndex === 0;
    nextButton.disabled = activeIndex === activeSequence.items.length - 1;

    if (syncSequence && activeSequence.onChange) {
      activeSequence.onChange(activeIndex);
    }
  };

  const openLightbox = (image) => {
    activeTrigger = image;
    activeSequence = getSequence(image);
    showImage(activeSequence.index, false);
    dialog.showModal();
    closeButton.focus();
  };

  triggers.forEach((image) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-haspopup", "dialog");
    image.setAttribute("aria-label", `View full-screen: ${image.alt}`);

    image.addEventListener("click", () => {
      openLightbox(image);
    });

    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(image);
      }
    });
  });

  previousButton.addEventListener("click", () => {
    showImage(activeIndex - 1);
  });

  nextButton.addEventListener("click", () => {
    showImage(activeIndex + 1);
  });

  closeButton.addEventListener("click", () => {
    dialog.close();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", () => {
    if (activeTrigger?.isConnected) activeTrigger.focus({ preventScroll: true });
    activeTrigger = null;
    activeSequence = null;
  });

  document.addEventListener("keydown", (event) => {
    if (!dialog.open) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showImage(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showImage(activeIndex + 1);
    }
  });
})();
