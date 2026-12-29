// Carousel and photo-background controls for the Jekky try-on page.
(() => {
  "use strict";
  let backgroundX = 0, backgroundY = 0, backgroundScale = 1;
  window.currentSlide = 1;

  function slides() { return Array.from(document.querySelectorAll("#image-container .carousel-image")); }

  window.showSlide = function(number) {
    const all = slides();
    if (!all.length) return;
    window.currentSlide = ((number - 1 + all.length) % all.length) + 1;
    const container = document.getElementById("image-container");
    if (container) container.style.transform = `translateX(-${(window.currentSlide - 1) * 100}%)`;
    const feedback = document.getElementById("choose-feedback");
    if (feedback) { feedback.textContent = ""; feedback.classList.remove("is-visible"); }
  };

  window.changeSlide = function(step) { window.showSlide(window.currentSlide + step); };

  window.uploadBackground = function() {
    const input = document.getElementById("background-input");
    if (!input || !input.files || !input.files[0]) return;
    let layer = document.getElementById("background-container");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "background-container";
      const carousel = document.getElementById("carousel-container");
      carousel.insertBefore(layer, document.getElementById("image-container"));
    }
    const reader = new FileReader();
    reader.onload = event => {
      layer.style.backgroundImage = `url("${event.target.result}")`;
      layer.style.backgroundSize = "cover";
      layer.style.backgroundPosition = "center";
      layer.style.transform = "translate(0, 0) scale(1)";
      backgroundX = 0; backgroundY = 0; backgroundScale = 1;
    };
    reader.readAsDataURL(input.files[0]);
  };

  window.moveBackground = function(direction) {
    const layer = document.getElementById("background-container");
    if (!layer) return;
    const step = 8;
    if (direction === "up") backgroundY -= step;
    if (direction === "down") backgroundY += step;
    if (direction === "left") backgroundX -= step;
    if (direction === "right") backgroundX += step;
    if (direction === "more") backgroundScale = Math.min(3, backgroundScale + 0.05);
    if (direction === "less") backgroundScale = Math.max(0.3, backgroundScale - 0.05);
    layer.style.transform = `translate(${backgroundX}px, ${backgroundY}px) scale(${backgroundScale})`;
  };

 window.changeDisplay = function() {
  const text = document.getElementById("myDiv");
  const button = document.getElementById("button-maton");
  let photoT = document.getElementById('photoText');
  if (!text || !button) return;

  const isHidden = window.getComputedStyle(text).display === "none";

  if (isHidden) {
    text.style.display = "grid";
    button.textContent = "Закрыть текст";
    button.style.marginLeft = "10px";
    photoT.style.display = "none";
    photoT.style.textAlign = "center";
    
  } else {
    text.style.display = "none";
    button.textContent = "Открыть текст";
  }
};

  document.addEventListener("DOMContentLoaded", () => {
    window.showSlide(1);
  });
})();


(() => {
    document.querySelectorAll('.jn-example-gallery').forEach(gallery => {
        const track = gallery.querySelector('.jn-example-gallery-track');
        const next = gallery.querySelector('.jn-example-gallery-next');
        const prev = gallery.querySelector('.jn-example-gallery-prev');

        const moveGallery = direction => {
            const card = track.querySelector('.jn-example-gallery-card');
            if (!card) return;

            const gap = parseFloat(getComputedStyle(track).gap) || 0;
            const distance = card.getBoundingClientRect().width + gap;

            track.scrollBy({
                left: direction * distance,
                behavior: 'smooth'
            });
        };

        next.addEventListener('click', () => moveGallery(1));
        prev.addEventListener('click', () => moveGallery(-1));
    });
})();


document.querySelectorAll('.dropdown').forEach(menu => {

  const button = menu.querySelector('.mane');
  const submenus = menu.querySelectorAll('.submenu');

  // Open and close main menu
  button.addEventListener('click', () => {

    menu.classList.toggle('open');

    button.setAttribute(
      'aria-expanded',
      menu.classList.contains('open')
    );

  });

  // Open and close submenu
  submenus.forEach(submenu => {

    const title = submenu.querySelector('.submenu-title');

    title.addEventListener('click', event => {

      event.preventDefault();

      submenu.classList.toggle('open');

    });

  });

  // Close menu when clicking outside
  document.addEventListener('click', event => {

    if (!menu.contains(event.target)) {

      menu.classList.remove('open');

      button.setAttribute('aria-expanded', 'false');

      submenus.forEach(submenu => {
        submenu.classList.remove('open');
      });

    }

  });

});


document.querySelectorAll(".nevercontent").forEach(function (menu) {

    const image = menu.querySelector("img");

    image.addEventListener("click", function (event) {
        event.stopPropagation();

        // Close other menus
        document.querySelectorAll(".nevercontent.active").forEach(function (other) {
            if (other !== menu) {
                other.classList.remove("active");
            }
        });

        // Open or close clicked menu
        menu.classList.toggle("active");
    });

});

// Close menu when clicking outside
document.addEventListener("click", function (event) {
    if (!event.target.closest(".nevercontent")) {
        document.querySelectorAll(".nevercontent.active").forEach(function (menu) {
            menu.classList.remove("active");
        });
    }
});
