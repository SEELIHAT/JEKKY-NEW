(() => {
  "use strict";

  const STORAGE_KEY = "jekky_shared_basket_v2";
  const WHATSAPP_NUMBER = "79146209617";
  const MAX_MODEL = 150;
  const $ = id => document.getElementById(id);

  function pageKey() {
    const file = (location.pathname.split("/").pop() || "jekky")
      .replace(/\.html?$/i, "").replace(/-(choose|catalog)$/i, "");
    return file || "jekky";
  }

  function pageTitle() {
    const h1 = document.querySelector("h1");
    return (h1?.textContent || document.title || pageKey()).trim();
  }

  function priceFor(model) {
    if (model <= 55) return 1350;
    if (model <= 78) return 1550;
    if (model <= 100) return 1800;
    if (model <= 120) return 2000;
    return 2200;
  }

  function validModel(value) {
    const n = Number(value);
    return Number.isInteger(n) && n >= 1 && n <= MAX_MODEL ? n : null;
  }

  function modelFromAlt(alt) {
    const match = String(alt || "").match(/модель\s*№?\s*(\d+)/i) ||
                  String(alt || "").match(/model\s*#?\s*(\d+)/i);
    return match ? validModel(match[1]) : null;
  }

  function modelFromElement(element, fallback) {
    if (!element) return validModel(fallback);
    return validModel(element.dataset?.model) ||
           validModel(element.dataset?.basketModel) ||
           modelFromAlt(element.getAttribute?.("alt")) ||
           validModel(fallback);
  }

  let basket = [];
  try {
    let rawSaved = localStorage.getItem(STORAGE_KEY);
    if (!rawSaved) {
      const legacy = JSON.parse(localStorage.getItem("jekky_womens_sunglasses_basket_v1") || "[]");
      if (Array.isArray(legacy) && legacy.length) {
        rawSaved = JSON.stringify(legacy.map(x => ({
          key: `womans-polarized:${Number(x.model)}`,
          model: Number(x.model), qty: Number(x.qty) || 1,
          category: "Женские поляризованные очки",
          image: `./image/womanspolar (${Number(x.model)}).png`,
          alt: `Женские поляризованные очки — модель ${Number(x.model)}`
        })));
      }
    }
    const saved = JSON.parse(rawSaved || "[]");
    if (Array.isArray(saved)) basket = saved.filter(x =>
      x && validModel(x.model) && Number.isInteger(Number(x.qty)) && Number(x.qty) >= 1
    ).map(x => ({
      key: String(x.key || `${x.category || "jekky"}:${Number(x.model)}`),
      model: Number(x.model), qty: Math.min(20, Number(x.qty)),
      category: String(x.category || "Jekky"),
      image: String(x.image || ""), alt: String(x.alt || ""),
      diopter: Number.isFinite(Number(x.diopter)) && Number(x.diopter) !== 0 ? Number(x.diopter) : null
    }));
  } catch (_) { basket = []; }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(basket)); } catch (_) {}
  }
  function totalCount() { return basket.reduce((n, x) => n + x.qty, 0); }
  function totalPrice() { return basket.reduce((n, x) => n + priceFor(x.model) * x.qty, 0); }
  function formatPrice(n) { return Number(n).toLocaleString("ru-RU") + " руб."; }

  function setStatus(message, type = "") {
    const el = $("basket-status");
    if (!el) return;
    el.textContent = message;
    el.className = `basket-status ${type}`;
  }

  function showBasketEntry() {
    const iconLink = $("meme");
    if (iconLink) {
      iconLink.classList.add("visible");
      iconLink.setAttribute("aria-label", "Открыть корзину");
    }
    const toggle = $("basket-toggle");
    if (toggle) toggle.classList.add("basket-has-items");
  }

  function openBasket() {
    const panel = $("basket-panel");
    const toggle = $("basket-toggle");
    if (!panel || !toggle) return;
    panel.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  }

  function closeBasket() {
    const panel = $("basket-panel");
    const toggle = $("basket-toggle");
    if (!panel || !toggle) return;
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }

  function render() {
    const count = $("basket-count");
    const list = $("basket-items");
    const total = $("basket-total");
    if (count) count.textContent = String(totalCount());
    if (total) total.textContent = formatPrice(totalPrice());
    if (!list) return;
    list.replaceChildren();
    if (!basket.length) {
      const empty = document.createElement("p");
      empty.className = "basket-empty";
      empty.textContent = "Корзина пока пуста. Выберите понравившиеся очки.";
      list.append(empty);
      return;
    }
    basket.forEach(item => {
      const row = document.createElement("div");
      row.className = "basket-item";
      const img = document.createElement("img");
      if (item.image) img.src = item.image;
      img.alt = item.alt || `Модель ${item.model}`;
      img.loading = "lazy";
      const info = document.createElement("div");
      info.className = "basket-item-info";
      const name = document.createElement("strong");
      name.textContent = `${item.category} — модель ${item.model}` +
        (item.diopter ? ` — диоптрия ${item.diopter > 0 ? "+" : ""}${item.diopter}` : "");
      const price = document.createElement("span");
      const unit = priceFor(item.model);
      price.textContent = `${formatPrice(unit)} × ${item.qty} = ${formatPrice(unit * item.qty)}`;
      info.append(name, price);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "basket-remove";
      remove.textContent = "Удалить";
      remove.addEventListener("click", () => {
        basket = basket.filter(x => x.key !== item.key);
        save(); render(); setStatus("Товар удалён из корзины.", "success");
      });
      row.append(img, info, remove);
      list.append(row);
    });
  }

  function addItem(model, image, alt, category = pageTitle(), diopter = null) {
    model = validModel(model);
    if (!model) {
      setStatus("Номер модели должен быть от 1 до 150.", "error");
      openBasket();
      return false;
    }
    const selectedDiopter = Number.isFinite(Number(diopter)) && Number(diopter) !== 0 ? Number(diopter) : null;
    const key = `${pageKey()}:${model}:d${selectedDiopter === null ? "none" : selectedDiopter}`;
    const existing = basket.find(x => x.key === key);
    if (existing) existing.qty = Math.min(20, existing.qty + 1);
    else basket.push({
      key, model, qty: 1, category, image: image || "",
      alt: alt || `Модель ${model}`, diopter: selectedDiopter
    });
    save();
    render();
    setStatus(`Модель ${model} добавлена в корзину.`, "success");
    showBasketEntry();
    const feedback = $("choose-feedback");
    if (feedback) {
      feedback.textContent = `✓ Модель ${model} добавлена в корзину`;
      feedback.classList.add("is-visible");
    }
    return true;
  }

  function currentFaceProduct() {
    const images = Array.from(document.querySelectorAll("#image-container .carousel-image"));
    if (!images.length) return null;
    const slide = Number(window.currentSlide) || 1;
    const index = Math.max(0, Math.min(images.length - 1, slide - 1));
    const img = images[index];
    const model = modelFromElement(img, index + 1);
    return { model, image: img.currentSrc || img.src, alt: img.alt || `Модель ${model}` };
  }

  function setupFaceChooser() {
    const carousel = $("carousel-container");
    const imageContainer = $("image-container");
    if (!carousel || !imageContainer) return;
    const imgs = Array.from(imageContainer.querySelectorAll(".carousel-image"));
    imgs.forEach((img, i) => {
      const model = modelFromElement(img, i + 1);
      img.dataset.model = String(model);
      if (!img.alt) img.alt = `${pageTitle()} — модель ${model}`;
    });

    let area = carousel.querySelector(".choose-product-area");
    if (!area) {
      area = document.createElement("div");
      area.className = "choose-product-area";
      const button = document.createElement("button");
      button.type = "button";
      button.id = "choose-current-button";
      button.className = "choose-current-button";
      button.textContent = "Выбрать эти очки";
      const viewButton = document.createElement("button");
      viewButton.type = "button";
      viewButton.className = "open-basket face-open-basket";
      viewButton.textContent = "Посмотреть корзину";
      viewButton.hidden = true;
      const feedback = document.createElement("span");
      feedback.id = "choose-feedback";
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      area.append(button, viewButton, feedback);
      carousel.append(area);
    }
    const chooseButton = $("choose-current-button");
    if (chooseButton && !chooseButton.dataset.basketBound) {
      chooseButton.dataset.basketBound = "1";
      chooseButton.addEventListener("click", () => {
        const product = currentFaceProduct();
        const diopter = window.JekkyDiopter?.readForFace();
        if (diopter === null || diopter === undefined) return;
        if (product && addItem(product.model, product.image, product.alt, pageTitle(), diopter)) {
          const viewButton = area.querySelector(".face-open-basket");
          if (viewButton) viewButton.hidden = false;
        }
      });
    }
  }

  function setupCatalogButtons() {
    const buttons = Array.from(document.querySelectorAll("button.buttt"));
    buttons.forEach((button, index) => {
      if (button.dataset.basketBound) return;
      const card = button.closest(".photobar > div") ||
                   button.closest(".gat")?.parentElement ||
                   button.parentElement?.parentElement || button.parentElement;
      const img = card?.querySelector("img") || button.parentElement?.querySelector("img");
      const model = modelFromElement(button, null) || modelFromElement(img, index + 1);
      button.dataset.model = String(model);
      if (img && !img.dataset.model) img.dataset.model = String(model);
      if (img && !img.alt) img.alt = `${pageTitle()} — модель ${model}`;
      button.removeAttribute("onclick");
      button.dataset.basketBound = "1";
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const productImage = card?.querySelector("img") || img;
        const image = productImage?.currentSrc || productImage?.src || "";
        const alt = productImage?.getAttribute("alt") || `Модель ${model}`;
        const diopter = window.JekkyDiopter?.readForCatalogButton(button);
        if (diopter === null || diopter === undefined) return;
        if (!addItem(model, image, alt, pageTitle(), diopter)) return;
        const viewButton = card?.querySelector(".open-basket");
        if (viewButton) viewButton.classList.add("visible");
        const oldText = button.textContent;
        button.textContent = "✓ Добавлено";
        button.classList.add("basket-added");
        window.setTimeout(() => {
          button.textContent = oldText;
          button.classList.remove("basket-added");
        }, 1400);
      });
    });
  }

  function orderText() {
    const lines = basket.map(item => {
      const unit = priceFor(item.model);
      const prescription = item.diopter ? ` — диоптрия ${item.diopter > 0 ? "+" : ""}${item.diopter}` : "";
      return `${item.category}: модель ${item.model}${prescription} — ${item.qty} шт. × ${unit} руб. = ${unit * item.qty} руб.`;
    });
    return `Здравствуйте! Хочу оформить заказ в Jekky.\n\n${lines.join("\n")}\n\nИтого: ${totalPrice()} руб.\nИмя: ${$("customer-name")?.value.trim() || "Не указано"}\nКонтакт: ${$("customer-contact")?.value.trim() || "Не указан"}`;
  }

  document.addEventListener("DOMContentLoaded", () => {
    render();
    setupFaceChooser();
    setupCatalogButtons();

    $("basket-toggle")?.addEventListener("click", () => {
      const panel = $("basket-panel");
      if (panel?.hidden) openBasket(); else closeBasket();
    });
    $("basket-close")?.addEventListener("click", closeBasket);

    $("meme")?.addEventListener("click", event => {
      event.preventDefault();
      openBasket();
    });

    document.querySelectorAll(".open-basket").forEach(button => {
      if (button.dataset.openBasketBound) return;
      button.dataset.openBasketBound = "1";
      button.addEventListener("click", event => {
        event.preventDefault();
        openBasket();
      });
    });

    $("send-whatsapp")?.addEventListener("click", () => {
      if (!basket.length) { setStatus("Сначала добавьте очки в корзину.", "error"); return; }
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText())}`;
      window.open(url, "_blank", "noopener");
    });

    $("basket-order-form")?.addEventListener("submit", async event => {
      event.preventDefault();
      if (!basket.length) { setStatus("Корзина пуста.", "error"); return; }
      const name = $("customer-name")?.value.trim() || "";
      const contact = $("customer-contact")?.value.trim() || "";
      if (!name || !contact) { setStatus("Пожалуйста, укажите имя и телефон или email для связи.", "error"); return; }
      const button = $("send-email");
      if (button) { button.disabled = true; button.textContent = "Отправляем..."; }
      setStatus("Отправка заказа на электронную почту…");
      try {
        const response = await fetch(new URL("send-order.php", location.href), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name, contact,
            items: basket.map(x => ({
              model: x.model, qty: x.qty,
              category: x.category + (x.diopter ? ` — диоптрия ${x.diopter > 0 ? "+" : ""}${x.diopter}` : ""),
              diopter: x.diopter,
              // Keep the prescription in category too for older send-order.php templates.
              order_label: `${x.category} — модель ${x.model}` +
                (x.diopter ? ` — диоптрия ${x.diopter > 0 ? "+" : ""}${x.diopter}` : "")
            }))
          })
        });
        const result = await response.json();
        if (!response.ok || !result.ok) throw new Error(result.message || "Не удалось отправить заказ.");
        setStatus("Заказ успешно отправлен на электронную почту. Спасибо!", "success");
        basket = []; save(); render();
      } catch (error) {
        setStatus(error.message || "Ошибка отправки. Проверьте настройки PHP/SMTP.", "error");
      } finally {
        if (button) { button.disabled = false; button.textContent = "Отправить на email"; }
      }
    });

    document.addEventListener("keydown", event => { if (event.key === "Escape") closeBasket(); });
    if (basket.length) showBasketEntry();
  });

  window.addToBasket = (model, image) => addItem(Number(model), image || "", `Модель ${model}`);
  window.sendBasketToWhatsApp = () => {
    if (!basket.length) { openBasket(); setStatus("Сначала добавьте очки в корзину.", "error"); return; }
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText())}`, "_blank", "noopener");
  };
})();
let choosa = document.querySelector('.choose-current-button');
let hosa = document.getElementById('carousel-container');
choosa.addEventListener('click', () =>{
  hosa.classList.add('hover-enabled');
});
