"use strict";

/* Fiado Controlado — interações leves, sem dependências. */

const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Ano atual no rodapé */
const ano = document.getElementById("ano");
if (ano) ano.textContent = String(new Date().getFullYear());

/* Cabeçalho ganha fundo ao rolar */
const topo = document.getElementById("topo");
function atualizarTopo() {
  if (topo) topo.classList.toggle("topo--rolado", window.scrollY > 24);
}
atualizarTopo();
window.addEventListener("scroll", atualizarTopo, { passive: true });

/* Contadores animados (ex.: total do mockup e preço) */
function animarContador(elemento) {
  const alvo = Number(elemento.dataset.contador || "0");
  if (!Number.isFinite(alvo) || alvo <= 0) return;

  const formatar = (valor) => Math.round(valor).toLocaleString("pt-BR");

  if (movimentoReduzido) {
    elemento.textContent = formatar(alvo);
    return;
  }

  const duracao = 1500;
  const inicio = performance.now();

  function passo(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const suavizado = 1 - Math.pow(1 - progresso, 3); /* easeOutCubic */
    elemento.textContent = formatar(alvo * suavizado);
    if (progresso < 1) requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
}

/* Revelação ao rolar + gráfico e contadores quando aparecem */
const elementosReveal = document.querySelectorAll(".reveal");
const contadores = document.querySelectorAll("[data-contador]");

if ("IntersectionObserver" in window && !movimentoReduzido) {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("visivel");
        entrada.target
          .querySelectorAll("[data-contador]")
          .forEach((contador) => animarContador(contador));
        observador.unobserve(entrada.target);
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -6% 0px" }
  );
  elementosReveal.forEach((elemento) => observador.observe(elemento));

  /* Contadores fora de um bloco .reveal (segurança) */
  contadores.forEach((contador) => {
    if (!contador.closest(".reveal")) {
      const observadorContador = new IntersectionObserver(
        (entradas) => {
          entradas.forEach((entrada) => {
            if (entrada.isIntersecting) {
              animarContador(contador);
              observadorContador.disconnect();
            }
          });
        },
        { threshold: 0.4 }
      );
      observadorContador.observe(contador);
    }
  });
} else {
  elementosReveal.forEach((elemento) => elemento.classList.add("visivel"));
  contadores.forEach((contador) => animarContador(contador));
  document.querySelectorAll(".grafico").forEach((grafico) => grafico.classList.add("ativo"));
}

/* Brilho que segue o cursor nos cartões (só com mouse fino) */
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !movimentoReduzido) {
  document.querySelectorAll(".cartao, .servico").forEach((cartao) => {
    cartao.addEventListener("pointermove", (evento) => {
      const caixa = cartao.getBoundingClientRect();
      cartao.style.setProperty("--mx", `${((evento.clientX - caixa.left) / caixa.width) * 100}%`);
      cartao.style.setProperty("--my", `${((evento.clientY - caixa.top) / caixa.height) * 100}%`);
    });
  });

  /* Inclinação sutil do celular do hero */
  const visual = document.querySelector(".hero__visual");
  const celular = document.getElementById("celular");
  if (visual && celular) {
    visual.addEventListener("pointermove", (evento) => {
      const caixa = visual.getBoundingClientRect();
      const x = (evento.clientX - caixa.left) / caixa.width - 0.5;
      const y = (evento.clientY - caixa.top) / caixa.height - 0.5;
      celular.style.transform =
        `rotate(2.5deg) rotateY(${x * 9}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    });
    visual.addEventListener("pointerleave", () => {
      celular.style.transform = "";
    });
  }
}

/* FAQ: abrir uma pergunta fecha as outras */
const itensFaq = document.querySelectorAll(".faq__item");
itensFaq.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    itensFaq.forEach((outro) => {
      if (outro !== item) outro.open = false;
    });
  });
});
