"use strict";

/* Fiado Controlado — controle de fiado para pequenos comércios.
   HTML/CSS/JS puro, dados salvos no localStorage do navegador.
   Os dados iniciais são fictícios (demonstração de um mercadinho). */

const CHAVE_STORAGE = "fiado-controlado-v1";

// Data local no formato AAAA-MM-DD (toISOString usa UTC e vira o dia à noite no Brasil)
function isoLocal(d = new Date()) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function diasAtras(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return isoLocal(d);
}
const diasAFrente = (n) => diasAtras(-n);

function dadosDemo() {
  return {
    clientes: [
      { id: 1, nome: "Dona Maria (exemplo)", telefone: "(11) 90000-0001", vencimento: diasAtras(6) },
      { id: 2, nome: "Seu Carlos (exemplo)", telefone: "(11) 90000-0002", vencimento: diasAFrente(9) },
      { id: 3, nome: "Ana Paula (exemplo)", telefone: "(11) 90000-0003", vencimento: diasAtras(2) },
      { id: 4, nome: "Roberto (exemplo)", telefone: "(11) 90000-0004", vencimento: diasAFrente(15) },
      { id: 5, nome: "Juliana (exemplo)", telefone: "(11) 90000-0005", vencimento: diasAFrente(4) },
    ],
    movimentacoes: [
      { id: 1, clienteId: 1, tipo: "venda", valor: 86.5, descricao: "Compra do mês", data: diasAtras(20) },
      { id: 2, clienteId: 1, tipo: "venda", valor: 42.0, descricao: "Arroz, feijão e óleo", data: diasAtras(9) },
      { id: 3, clienteId: 2, tipo: "venda", valor: 130.0, descricao: "Churrasco do fim de semana", data: diasAtras(5) },
      { id: 4, clienteId: 3, tipo: "venda", valor: 57.9, descricao: "Produtos de limpeza", data: diasAtras(12) },
      { id: 5, clienteId: 3, tipo: "pagamento", valor: 30.0, descricao: "Pagamento parcial (Pix)", data: diasAtras(3) },
      { id: 6, clienteId: 4, tipo: "venda", valor: 210.0, descricao: "Compra grande", data: diasAtras(2) },
      { id: 7, clienteId: 4, tipo: "pagamento", valor: 210.0, descricao: "Quitou (Pix)", data: diasAtras(1) },
      { id: 8, clienteId: 5, tipo: "venda", valor: 38.75, descricao: "Leite, pão e ovos", data: diasAtras(1) },
      { id: 9, clienteId: 2, tipo: "pagamento", valor: 50.0, descricao: "Pagamento parcial", data: diasAtras(0) },
      // Meses anteriores (demonstração): venda e pagamento iguais, saldo não muda
      ...[180, 260, 210, 340, 295].flatMap((valor, i) => ["venda", "pagamento"].map((tipo, j) => ({
        id: 10 + i * 2 + j, clienteId: (i % 5) + 1, tipo, valor,
        descricao: tipo === "venda" ? "Compra (exemplo)" : "Pagamento (exemplo)",
        data: diasAtras((5 - i) * 30 + 5),
      }))),
    ],
    proximoClienteId: 6,
    proximaMovId: 20,
  };
}

let estado = carregar();

function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE_STORAGE);
    if (bruto) return JSON.parse(bruto);
  } catch (e) { /* localStorage indisponível: usa demo em memória */ }
  return dadosDemo();
}

function salvar() {
  try { localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado)); } catch (e) { /* ignora */ }
}

const fmtBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const fmtData = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");

function saldoCliente(clienteId) {
  return estado.movimentacoes
    .filter((m) => m.clienteId === clienteId)
    .reduce((soma, m) => soma + (m.tipo === "venda" ? m.valor : -m.valor), 0);
}

function statusCliente(cliente) {
  const saldo = saldoCliente(cliente.id);
  if (saldo <= 0.005) return "quitado";
  const hoje = isoLocal();
  return cliente.vencimento < hoje ? "vencido" : "em-dia";
}

function renderizar() {
  const hoje = new Date();
  const mesAtual = isoLocal(hoje).slice(0, 7);

  let totalReceber = 0, totalVencidos = 0, qtdVencidos = 0, comSaldo = 0;
  for (const cliente of estado.clientes) {
    const saldo = saldoCliente(cliente.id);
    if (saldo > 0.005) {
      totalReceber += saldo;
      comSaldo++;
      if (statusCliente(cliente) === "vencido") { totalVencidos += saldo; qtdVencidos++; }
    }
  }
  const pagamentosMes = estado.movimentacoes.filter(
    (m) => m.tipo === "pagamento" && m.data.startsWith(mesAtual)
  );
  const recebidoMes = pagamentosMes.reduce((s, m) => s + m.valor, 0);

  document.getElementById("totalReceber").textContent = fmtBRL.format(totalReceber);
  document.getElementById("totalClientes").textContent =
    comSaldo === 1 ? "1 cliente com saldo aberto" : `${comSaldo} clientes com saldo aberto`;
  document.getElementById("totalVencidos").textContent = fmtBRL.format(totalVencidos);
  document.getElementById("qtdVencidos").textContent =
    qtdVencidos === 0 ? "Ninguém atrasado 🎉" :
    qtdVencidos === 1 ? "1 cliente atrasado" : `${qtdVencidos} clientes atrasados`;
  document.getElementById("totalRecebidoMes").textContent = fmtBRL.format(recebidoMes);
  document.getElementById("qtdPagamentosMes").textContent =
    pagamentosMes.length === 1 ? "1 pagamento no mês" : `${pagamentosMes.length} pagamentos no mês`;

  desenharGraficos(hoje);

  const termo = document.getElementById("busca").value.trim().toLowerCase();
  const filtro = document.getElementById("filtroStatus").value;
  const clientes = estado.clientes
    .map((c) => ({ ...c, saldo: saldoCliente(c.id), status: statusCliente(c) }))
    .filter((c) => c.nome.toLowerCase().includes(termo))
    .filter((c) => filtro === "todos" || c.status === filtro)
    .sort((a, b) => b.saldo - a.saldo);

  const lista = document.getElementById("listaClientes");
  lista.innerHTML = "";
  document.getElementById("listaVazia").hidden = clientes.length > 0;

  const rotulos = { "vencido": "Vencido", "em-dia": "Em dia", "quitado": "Quitado" };
  for (const c of clientes) {
    const li = document.createElement("li");
    li.className = "cliente";
    li.innerHTML = `
      <div class="avatar" aria-hidden="true"></div>
      <div>
        <div class="cliente-nome"></div>
        <div class="cliente-detalhe"></div>
      </div>
      <div class="cliente-saldo">
        <strong>${fmtBRL.format(Math.max(c.saldo, 0))}</strong>
        <span class="status ${c.status}">${rotulos[c.status]}</span>
      </div>
      <div class="cliente-acoes">
        <button class="btn-mini" data-acao="venda" data-id="${c.id}">+ Venda</button>
        <button class="btn-mini" data-acao="pagamento" data-id="${c.id}">Receber</button>
      </div>`;
    li.querySelector(".cliente-nome").textContent = c.nome;
    li.querySelector(".cliente-detalhe").textContent =
      (c.telefone ? c.telefone + " · " : "") + "Vence em " + fmtData(c.vencimento);
    li.querySelector(".avatar").textContent = c.nome.replace(/\(.*\)/, "").trim()
      .split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
    lista.appendChild(li);
  }

  const movs = [...estado.movimentacoes]
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id)
    .slice(0, 10);
  const listaMov = document.getElementById("listaMovimentacoes");
  listaMov.innerHTML = "";
  for (const m of movs) {
    const cliente = estado.clientes.find((c) => c.id === m.clienteId);
    const li = document.createElement("li");
    const esquerda = document.createElement("span");
    esquerda.textContent = `${fmtData(m.data)} · ${cliente ? cliente.nome : "Cliente"} — ${m.descricao || (m.tipo === "venda" ? "Venda fiado" : "Pagamento")}`;
    const direita = document.createElement("span");
    direita.className = m.tipo === "venda" ? "mov-venda" : "mov-pagamento";
    direita.textContent = (m.tipo === "venda" ? "+ " : "− ") + fmtBRL.format(m.valor);
    li.append(esquerda, direita);
    listaMov.appendChild(li);
  }
}

function desenharGraficos(hoje) {
  const meses = [5, 4, 3, 2, 1, 0].map((n) => {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - n, 1);
    const chave = isoLocal(d).slice(0, 7);
    const total = estado.movimentacoes
      .filter((m) => m.tipo === "pagamento" && m.data.startsWith(chave))
      .reduce((s, m) => s + m.valor, 0);
    return { nome: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""), total };
  });
  const maior = Math.max(...meses.map((m) => m.total), 1);
  document.getElementById("graficoMeses").innerHTML = meses.map((m) =>
    `<div class="barra" title="${fmtBRL.format(m.total)}"><span>${Math.round(m.total)}</span><i style="height:${(m.total / maior) * 70}%"></i>${m.nome}</div>`
  ).join("");

  const total = estado.clientes.length;
  let inicio = 0;
  const fatias = [], legenda = [];
  for (const [status, nome, cor] of [["vencido", "Vencidos", "#b42318"], ["em-dia", "Em dia", "#12704f"], ["quitado", "Quitados", "#f2b134"]]) {
    const qtd = estado.clientes.filter((c) => statusCliente(c) === status).length;
    const fim = inicio + (qtd / (total || 1)) * 100;
    fatias.push(`${cor} ${inicio}% ${fim}%`);
    legenda.push(`<li style="--cor:${cor}">${nome}: <b>${qtd}</b></li>`);
    inicio = fim;
  }
  document.getElementById("rosca").style.background = total ? `conic-gradient(${fatias})` : "";
  document.getElementById("roscaTotal").textContent = total;
  document.getElementById("legenda").innerHTML = legenda.join("");
}

/* ---------- Modal genérico ---------- */
const modal = document.getElementById("modal");
const formModal = document.getElementById("formModal");
let aoSalvar = null;

function abrirModal(titulo, camposHTML, callback) {
  document.getElementById("modalTitulo").textContent = titulo;
  document.getElementById("modalCampos").innerHTML = camposHTML;
  aoSalvar = callback;
  modal.showModal();
  const primeiro = modal.querySelector("input, select");
  if (primeiro) primeiro.focus();
}

document.getElementById("btnCancelar").addEventListener("click", () => modal.close());
formModal.addEventListener("submit", (e) => {
  e.preventDefault();
  if (aoSalvar && aoSalvar(new FormData(formModal)) !== false) {
    salvar();
    renderizar();
    modal.close();
  }
});

function opcoesClientes(selecionadoId) {
  return estado.clientes
    .map((c) => `<option value="${c.id}" ${c.id === selecionadoId ? "selected" : ""}>${c.nome.replace(/</g, "&lt;")}</option>`)
    .join("");
}

function campoMovimentacao(tipo, clienteId) {
  const ehVenda = tipo === "venda";
  abrirModal(ehVenda ? "Registrar venda fiado" : "Registrar pagamento", `
    <div class="campo"><label for="f-cliente">Cliente</label>
      <select id="f-cliente" name="clienteId" required>${opcoesClientes(clienteId)}</select></div>
    <div class="campo"><label for="f-valor">Valor (R$)</label>
      <input id="f-valor" name="valor" type="number" min="0.01" step="0.01" required placeholder="0,00"></div>
    <div class="campo"><label for="f-desc">Descrição</label>
      <input id="f-desc" name="descricao" type="text" placeholder="${ehVenda ? "Ex.: compra do mês" : "Ex.: pagamento via Pix"}"></div>
    <div class="campo"><label for="f-data">Data</label>
      <input id="f-data" name="data" type="date" required value="${isoLocal()}"></div>
  `, (dados) => {
    const valor = parseFloat(dados.get("valor"));
    if (!(valor > 0)) { toast("Informe um valor maior que zero."); return false; }
    estado.movimentacoes.push({
      id: estado.proximaMovId++,
      clienteId: Number(dados.get("clienteId")),
      tipo,
      valor,
      descricao: String(dados.get("descricao") || "").trim(),
      data: String(dados.get("data")),
    });
    toast(ehVenda ? "Venda fiado registrada ✔" : "Pagamento registrado ✔");
  });
}

function novoCliente() {
  abrirModal("Novo cliente", `
    <div class="campo"><label for="f-nome">Nome</label>
      <input id="f-nome" name="nome" type="text" required placeholder="Nome do cliente"></div>
    <div class="campo"><label for="f-tel">Telefone / WhatsApp</label>
      <input id="f-tel" name="telefone" type="tel" placeholder="(11) 90000-0000"></div>
    <div class="campo"><label for="f-venc">Data de vencimento</label>
      <input id="f-venc" name="vencimento" type="date" required value="${diasAFrente(30)}"></div>
  `, (dados) => {
    const nome = String(dados.get("nome") || "").trim();
    if (!nome) { toast("Informe o nome do cliente."); return false; }
    estado.clientes.push({
      id: estado.proximoClienteId++,
      nome,
      telefone: String(dados.get("telefone") || "").trim(),
      vencimento: String(dados.get("vencimento")),
    });
    toast("Cliente adicionado ✔");
  });
}

let toastTimer;
function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("mostrar");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("mostrar"), 2600);
}

document.getElementById("btnNovaVenda").addEventListener("click", () => campoMovimentacao("venda"));
document.getElementById("btnNovoPagamento").addEventListener("click", () => campoMovimentacao("pagamento"));
document.getElementById("btnNovoCliente").addEventListener("click", novoCliente);
document.getElementById("busca").addEventListener("input", renderizar);
document.getElementById("filtroStatus").addEventListener("change", renderizar);
document.getElementById("listaClientes").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-acao]");
  if (btn) campoMovimentacao(btn.dataset.acao, Number(btn.dataset.id));
});
document.getElementById("btnRestaurar").addEventListener("click", () => {
  estado = dadosDemo();
  salvar();
  renderizar();
  toast("Dados de demonstração restaurados.");
});

renderizar();
