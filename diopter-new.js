(() => {
  "use strict";

  const warningText = "Пожалуйста, выберите диоптрию перед добавлением товара в корзину.";

  function showWarning(select) {
    if (!select) return;
    select.classList.add("diopter-invalid");
    select.setAttribute("aria-invalid", "true");
    let warning = select.parentElement?.querySelector(".diopter-warning");
    if (!warning) {
      warning = document.createElement("span");
      warning.className = "diopter-warning";
      warning.setAttribute("role", "alert");
      select.insertAdjacentElement("afterend", warning);
    }
    warning.textContent = warningText;
  }

  function clearWarning(select) {
    if (!select) return;
    select.classList.remove("diopter-invalid");
    select.removeAttribute("aria-invalid");
    select.parentElement?.querySelector(".diopter-warning")?.remove();
  }

  function read(select) {
    if (!select || select.value === "0" || select.value === "") {
      showWarning(select);
      select?.focus();
      return null;
    }
    clearWarning(select);
    const value = Number(select.value);
    return Number.isFinite(value) && value >= -6 && value <= 6 ? value : null;
  }

  document.addEventListener("change", event => {
    if (event.target.matches(".number-selected")) clearWarning(event.target);
  });

  window.JekkyDiopter = {
    readForCatalogButton(button) {
      const card = button.closest(".gat") ||
                   button.closest(".photobar > div") ||
                   button.parentElement?.parentElement;
      return read(card?.querySelector(".number-selected"));
    },
    readForFace() {
      return read(document.querySelector("#carousel-container ~ .custom-tables .number-selected") ||
                  document.querySelector(".facec .number-selected"));
    }
  };
})();
