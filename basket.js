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
    if (model <= 150) return 2200;
    return 2800;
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
      x && Number.isInteger(Number(x.model)) && Number(x.model) >= 1 &&
      Number(x.model) <= MAX_MODEL && Number.isInteger(Number(x.qty)) &&
      Number(x.qty) >= 1
    ).map(x => ({
      key: String(x.key || `${x.category || "jekky"}:${Number(x.model)}`),
      model: Number(x.model),
      qty: Math.min(20, Number(x.qty)),
      category: String(x.category || "Jekky"),
      image: String(x.image || ""),
      alt: String(x.alt || "")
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
      name.textContent = `${item.category} — модель ${item.model}`;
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

  function addItem(model, image, alt, category = pageTitle()) {
    model = Number(model);
    if (!Number.isInteger(model) || model < 1 || model > MAX_MODEL) {
      setStatus("Номер модели должен быть от 1 до 150.", "error");
      openBasket();
      return;
    }
    const key = `${pageKey()}:${model}`;
    const existing = basket.find(x => x.key === key);
    if (existing) existing.qty = Math.min(20, existing.qty + 1);
    else basket.push({
      key, model, qty: 1, category,
      image: image || "",
      alt: alt || `Модель ${model}`
    });
    save(); render();
    setStatus(`Модель ${model} добавлена в корзину.`, "success");
    const toggle = $("basket-toggle");
    const pepe = document.getElementById('meme');
    if (toggle) toggle.classList.add("basket-has-items");
    const feedback = $("choose-feedback");

    if (feedback) {
      feedback.textContent = `✓ Модель ${model} добавлена в корзину`;
      feedback.classList.add("is-visible");
      pepe.style.display = "block";
    }
  }

  function currentFaceProduct() {
    const images = Array.from(document.querySelectorAll("#image-container .carousel-image"));
    if (!images.length) return null;
    const index = Math.max(0, Math.min(images.length - 1, (Number(window.currentSlide) || 1) - 1));
    const img = images[index];
    return { model: Number(img.dataset.model), image: img.src, alt: img.alt };
  }

  function setupFaceChooser() {
    const carousel = $("carousel-container");
    const imageContainer = $("image-container");
    if (!carousel || !imageContainer) return;
    const imgs = Array.from(imageContainer.querySelectorAll(".carousel-image"));
    imgs.forEach((img, i) => {
      const model = i + 1;
      img.dataset.model = String(model);
      const baseAlt = (img.getAttribute("alt") || "").replace(/\s*[—-]\s*модель\s*\d+\s*$/i, "").trim();
      img.alt = `${baseAlt || pageTitle()} — модель ${model}`;
      img.removeAttribute("onclick");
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
      const feedback = document.createElement("span");
      feedback.id = "choose-feedback";
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      area.append(button, feedback);
      carousel.append(area);
    }
    const chooseButton = $("choose-current-button");
    if (chooseButton && !chooseButton.dataset.basketBound) {
      chooseButton.dataset.basketBound = "1";
      chooseButton.addEventListener("click", () => {
        const product = currentFaceProduct();
        if (product) addItem(product.model, product.image, product.alt);
      });
    }
  }

  function setupCatalogButtons() {
    const buttons = Array.from(document.querySelectorAll("button.buttt"));
    buttons.forEach((button, index) => {
      const model = index + 1;
      button.dataset.basketModel = String(model);
      button.removeAttribute("onclick");
      const card = button.closest(".photobar > div") ||
                   button.closest(".gat")?.parentElement ||
                   button.parentElement?.parentElement ||
                   button.parentElement;
      const img = card?.querySelector("img") || button.parentElement?.querySelector("img");
      if (img) {
        img.dataset.model = String(model);
        const oldAlt = (img.getAttribute("alt") || "").trim();
        if (!/модель\s+\d+/i.test(oldAlt)) img.alt = `${oldAlt ? oldAlt + " — " : ""}модель ${model}`;
      }
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const productImage = card?.querySelector("img") || img;
        const image = productImage?.src || "";
        const alt = productImage?.getAttribute("alt") || `Модель ${model}`;
        addItem(model, image, alt);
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
      return `${item.category}: модель ${item.model} — ${item.qty} шт. × ${unit} руб. = ${unit * item.qty} руб.`;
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
          body: JSON.stringify({ name, contact, items: basket.map(x => ({
            model: x.model, qty: x.qty, category: x.category
          })) })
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
  });

  window.addToBasket = (model, image) => addItem(Number(model), image || "", `Модель ${model}`);
  window.sendBasketToWhatsApp = () => {
    if (!basket.length) { openBasket(); setStatus("Сначала добавьте очки в корзину.", "error"); return; }
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText())}`, "_blank", "noopener");
  };
})();
document.addEventListener("DOMContentLoaded", function () {

    const korzina = document.getElementById("korzina");

    document.querySelectorAll(".buttt").forEach(button => {

        button.addEventListener("click", function () {
            korzina.classList.add("visible");
        });

    });

});