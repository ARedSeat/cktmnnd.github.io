const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

// Mark the page as script-enabled so CSS can animate without hiding static content.
document.documentElement.classList.add("has-js");

// Keep the mobile menu's visual and accessibility state in sync.
menuButton?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

const revealElements = document.querySelectorAll(".reveal");

// Reveal sections as they enter view; show them immediately if the API is unavailable.
if (typeof window.IntersectionObserver === "function") {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

document.querySelector("#year").textContent = new Date().getFullYear();
