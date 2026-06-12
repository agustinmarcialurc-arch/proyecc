/* ════════════════════════════════════════════════════════════════════
   CONFIGURACIÓN — EDITÁ SOLO ESTA SECCIÓN
════════════════════════════════════════════════════════════════════ */
const CONFIG = {
  // Número de WhatsApp con código de país, sin espacios ni guiones.
  // Ejemplo: "5492901123456" (54 = Argentina, 2901 = Ushuaia)
  whatsappNumber: "5492901XXXXXX",

  // Texto que aparece en el botón flotante de WhatsApp
  whatsappDefaultText: "Hola! Quería consultar por un turno de nutrición.",
};


/* ════════════════════════════════════════════════════════════════════
   HEADER: sombra al hacer scroll
════════════════════════════════════════════════════════════════════ */
(function initHeader() {
  const header = document.getElementById("header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 20);

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();


/* ════════════════════════════════════════════════════════════════════
   MENÚ HAMBURGUESA (mobile)
════════════════════════════════════════════════════════════════════ */
(function initHamburger() {
  const btn  = document.getElementById("hamburger");
  const nav  = document.querySelector(".nav");
  if (!btn || !nav) return;

  btn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    btn.classList.toggle("open", isOpen);
    btn.setAttribute("aria-expanded", String(isOpen));
  });

  // Cerrar al tocar un link del menú
  nav.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      btn.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
  });

  // Cerrar al hacer clic fuera del menú
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target) && !btn.contains(e.target)) {
      nav.classList.remove("open");
      btn.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }
  });
})();


/* ════════════════════════════════════════════════════════════════════
   SCROLL SUAVE (fallback para navegadores sin scroll-behavior CSS)
════════════════════════════════════════════════════════════════════ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const headerH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue("--header-h"),
        10
      ) || 72;

      const top =
        target.getBoundingClientRect().top + window.scrollY - headerH - 8;

      window.scrollTo({ top, behavior: "smooth" });
    });
  });
})();


/* ════════════════════════════════════════════════════════════════════
   ANIMACIÓN AL SCROLL (Intersection Observer)
════════════════════════════════════════════════════════════════════ */
(function initReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
})();


/* ════════════════════════════════════════════════════════════════════
   AÑO DINÁMICO EN EL FOOTER
════════════════════════════════════════════════════════════════════ */
(function setYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
})();


/* ════════════════════════════════════════════════════════════════════
   BOTÓN WHATSAPP FLOTANTE — número dinámico desde CONFIG
════════════════════════════════════════════════════════════════════ */
(function initWhatsappFloat() {
  const btn = document.getElementById("whatsappFloat");
  if (!btn) return;

  const url =
    "https://wa.me/" +
    CONFIG.whatsappNumber +
    "?text=" +
    encodeURIComponent(CONFIG.whatsappDefaultText);

  btn.setAttribute("href", url);
})();


/* ════════════════════════════════════════════════════════════════════
   FORMULARIO DE TURNOS → WhatsApp
════════════════════════════════════════════════════════════════════ */
(function initForm() {
  const form       = document.getElementById("turnoForm");
  const confirmBox = document.getElementById("formConfirm");
  if (!form || !confirmBox) return;

  /* ── Validación de un campo ── */
  function validateField(id, errorId, message) {
    const input = document.getElementById(id);
    const error = document.getElementById(errorId);
    if (!input || !error) return true;

    const value = input.value.trim();
    if (!value) {
      input.classList.add("error");
      error.textContent = message;
      return false;
    }
    input.classList.remove("error");
    error.textContent = "";
    return true;
  }

  /* ── Limpiar error al escribir ── */
  ["nombre", "telefono", "modalidad", "horario", "motivo"].forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener("input", () => {
      input.classList.remove("error");
      const errorEl = document.getElementById(id + "-error");
      if (errorEl) errorEl.textContent = "";
    });
  });

  /* ── Submit ── */
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const valid = [
      validateField("nombre",    "nombre-error",    "Ingresá tu nombre y apellido."),
      validateField("telefono",  "telefono-error",  "Ingresá un número de teléfono."),
      validateField("modalidad", "modalidad-error", "Seleccioná una modalidad."),
      validateField("horario",   "horario-error",   "Indicá un horario preferido."),
      validateField("motivo",    "motivo-error",    "Contanos el motivo de tu consulta."),
    ].every(Boolean);

    if (!valid) {
      // Foco en el primer campo con error
      const firstError = form.querySelector(".form__input.error");
      if (firstError) firstError.focus();
      return;
    }

    // Armar el mensaje
    const nombre   = document.getElementById("nombre").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const modalidad = document.getElementById("modalidad").value;
    const horario  = document.getElementById("horario").value.trim();
    const motivo   = document.getElementById("motivo").value.trim();

    const mensaje =
      `Hola! Quiero solicitar un turno de nutrición.\n\n` +
      `*Nombre:* ${nombre}\n` +
      `*Teléfono:* ${telefono}\n` +
      `*Modalidad:* ${modalidad}\n` +
      `*Horario preferido:* ${horario}\n` +
      `*Motivo:* ${motivo}`;

    const waUrl =
      "https://wa.me/" +
      CONFIG.whatsappNumber +
      "?text=" +
      encodeURIComponent(mensaje);

    // Abrir WhatsApp
    window.open(waUrl, "_blank", "noopener,noreferrer");

    // Mostrar confirmación
    form.hidden      = true;
    confirmBox.hidden = false;
    confirmBox.scrollIntoView({ behavior: "smooth", block: "center" });
  });
})();
