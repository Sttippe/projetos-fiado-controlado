"use strict";

// Ano atual no rodapé
document.getElementById("ano").textContent = new Date().getFullYear();

// Entrada suave das seções (sem JS, tudo continua visível)
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const observador = new IntersectionObserver((itens) => {
    itens.forEach((item) => {
      if (!item.isIntersecting) return;
      item.target.classList.add("visivel");
      observador.unobserve(item.target);
    });
  }, { rootMargin: "0px 0px -60px" });
  document.querySelectorAll(".secao").forEach((s) => observador.observe(s));
}
