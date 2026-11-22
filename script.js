const CONTACT_CONFIG = {
  whatsappNumber: "22667600074",
  facebookUrl: "https://www.facebook.com/share/1c5vJA2J1D/",
  tiktokUrl: "https://www.tiktok.com/@jeune_scalper?_r=1&_t=ZS-9BcBW8Bxivo",
  snapchatUrl: "https://www.snapchat.com/add/htindanahire?share_id=ka2di_EqJo8&locale=fr-BF"
};

const generalWhatsAppMessage =
  "Bonjour, je souhaite avoir plus d'informations concernant vos formations et votre stratégie de trading.";

function buildWhatsAppUrl(message) {
  const number = CONTACT_CONFIG.whatsappNumber.replace(/[^0-9]/g, "");
  if (!number) return "#";
  const base = `https://wa.me/${number}`;
  return `${base}?text=${encodeURIComponent(message)}`;
}

function setOptionalLink(id, url) {
  const element = document.getElementById(id);
  if (!element) return;
  element.href = url || "#";
  if (!url) {
    element.setAttribute("aria-disabled", "true");
    element.addEventListener("click", (event) => event.preventDefault());
  }
}

setOptionalLink("facebook-link", CONTACT_CONFIG.facebookUrl);
setOptionalLink("tiktok-link", CONTACT_CONFIG.tiktokUrl);
setOptionalLink("snapchat-link", CONTACT_CONFIG.snapchatUrl);

const whatsappLink = document.getElementById("whatsapp-link");
whatsappLink.href = buildWhatsAppUrl(generalWhatsAppMessage);
whatsappLink.target = "_blank";
whatsappLink.rel = "noopener noreferrer";

document.querySelectorAll(".whatsapp-offer").forEach((button) => {
  const offer = button.dataset.offer;
  const message =
    offer === "formation complète à 100 $"
      ? "Bonjour, je souhaite avoir plus d'informations sur votre formation complète à 100 $."
      : offer === "accompagnement stratégique à 55 $"
        ? "Bonjour, je suis intéressé par votre accompagnement stratégique à 55 $."
        : "Bonjour, je souhaite obtenir des informations sur l'accès à votre stratégie à 35 $.";
  button.href = buildWhatsAppUrl(message);
  button.target = "_blank";
  button.rel = "noopener noreferrer";
});

const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");

function closeMenu() {
  navToggle.classList.remove("open");
  navMenu.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Ouvrir le menu");
}

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.classList.toggle("open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
});

navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("click", (event) => {
  if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
    closeMenu();
  }
});

const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...navMenu.querySelectorAll("a")];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxClose = document.querySelector(".lightbox-close");

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    lightboxImage.src = item.dataset.src;
    lightboxImage.alt = item.dataset.alt;
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
  });
});

function closeLightbox() {
  if (typeof lightbox.close === "function") {
    lightbox.close();
  } else {
    lightbox.removeAttribute("open");
  }
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
