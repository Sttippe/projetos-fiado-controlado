"use strict";

/* Fiado Controlado — controle de fiado para pequenos comércios.
   HTML/CSS/JS puro, dados salvos no localStorage do navegador.
   Os dados iniciais são fictícios (demonstração de um mercadinho),
   com pagamentos espalhados pelos últimos 6 meses para o gráfico
   de recebido por mês nascer preenchido. */

const CHAVE_STORAGE = "fiado-controlado-v2";

/* ---------- Datas (sempre no fuso local, formato AAAA-MM-DD) ---------- */
function isoLocal(d) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function hojeISO() {
  return isoLocal(new Date());
}
function diasAtras(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return isoLocal(d);
}
function diasAFrente(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return isoLocal(d);
}
/* Dia `dia` do mês de `meses` meses atrás (sem passar de hoje). */
function mesesAtras(meses, dia) {
  const hoje = new Date();
  const d = new Date(hoje.getFullYear(), hoje.getMonth() - meses, 1);
  const ultimoDia = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(dia, ultimoDia));
  return isoLocal(d > hoje ? hoje : d);
}
/* Dia do mês atual, limitado ao dia de hoje (garante "neste mês"). */
function nesteMes(dia) {
  return mesesAtras(0, dia);
}

/* ---------- Dados de demonstração (fictícios) ---------- */
function dadosDemo() {
  const movimentacoes = [];
  let movId = 1;
  const mov = (clienteId, tipo, valor, descricao, data) =>
    movimentacoes.push({ id: movId++, clienteId, tipo, valor, descricao, data });

  /* Histórico quitado dos últimos meses: venda + pagamento do mesmo
     valor (saldo não muda), só para o gráfico de 6 meses ter vida. */
  const historico = [
    // [cliente, valor, meses atrás, dia da venda, dia do pagamento, descrição]
    [1, 110.0, 5, 3, 10, "Compra do mês"],
    [2, 75.0, 5, 6, 15, "Material de limpeza"],
    [3, 92.0, 4, 4, 12, "Compra da semana"],
    [6, 148.0, 4, 8, 18, "Compra do mês"],
    [4, 138.0, 3, 5, 14, "Churrasco em família"],
    [5, 77.0, 3, 9, 20, "Mercearia"],
    [7, 180.0, 2, 3, 11, "Compra grande"],
    [1, 96.0, 2, 7, 19, "Arroz, feijão e óleo"],
    [8, 54.0, 2, 15, 22, "Produtos de higiene"],
    [2, 165.0, 1, 4, 13, "Compra do mês"],
    [6, 130.0, 1, 8, 17, "Mercearia e limpeza"],
    [3, 100.0, 1, 12, 24, "Compra da semana"],
  ];
  for (const [clienteId, valor, meses, diaVenda, diaPag, descricao] of historico) {
    mov(clienteId, "venda", valor, descricao, mesesAtras(meses, diaVenda));
    mov(clienteId, "pagamento", valor, "Pagamento (Pix)", mesesAtras(meses, diaPag));
  }

  /* Saldos atuais em aberto / quitados recentes */
  mov(1, "venda", 86.5, "Compra do mês", diasAtras(20));
  mov(1, "venda", 42.0, "Arroz, feijão e óleo", diasAtras(9));
  mov(2, "venda", 130.0, "Churrasco do fim de semana", diasAtras(5));
  mov(2, "pagamento", 50.0, "Pagamento parcial", hojeISO());
  mov(3, "venda", 57.9, "Produtos de limpeza", diasAtras(12));
  mov(3, "pagamento", 30.0, "Pagamento parcial (Pix)", nesteMes(new Date().getDate()));
  mov(4, "venda", 210.0, "Compra grande", diasAtras(2));
  mov(4, "pagamento", 210.0, "Quitou (Pix)", nesteMes(new Date().getDate()));
  mov(5, "venda", 38.75, "Leite, pão e ovos", diasAtras(1));
  mov(6, "venda", 96.0, "Compra da semana", diasAtras(14));
  mov(6, "pagamento", 40.0, "Pagamento parcial", nesteMes(new Date().getDate()));
  mov(7, "venda", 174.0, "Compra do mês", diasAtras(8));
  mov(7, "pagamento", 90.0, "Pagamento parcial (Pix)", nesteMes(new Date().getDate()));
  mov(8, "venda", 64.9, "Mercearia", diasAtras(6));
  mov(8, "pagamento", 64.9, "Quitou (Pix)", nesteMes(new Date().getDate()));

  return {
    clientes: [
      { id: 1, nome: "Dona Maria (exemplo)", telefone: "(11) 90000-0001", vencimento: diasAtras(6) },
      { id: 2, nome: "Seu Carlos (exemplo)", telefone: "(11) 90000-0002", vencimento: diasAFrente(9) },
      { id: 3, nome: "Ana Paula (exemplo)", telefone: "(11) 90000-0003", vencimento: diasAtras(2) },
      { id: 4, nome: "Roberto (exemplo)", telefone: "(11) 90000-0004", vencimento: diasAFrente(15) },
      { id: 5, nome: "Juliana (exemplo)", telefone: "(11) 90000-0005", vencimento: diasAFrente(4) },
      { id: 6, nome: "Dona Fátima (exemplo)", telefone: "(11) 90000-0006", vencimento: diasAtras(11) },
      { id: 7, nome: "Marcos Silva (exemplo)", telefone: "(11) 90000-0007", vencimento: diasAFrente(12) },
      { id: 8, nome: "Cleusa Santos (exemplo)", telefone: "(11) 90000-0008", vencimento: diasAFrente(20) },
    ],
    movimentacoes,
    proximoClienteId: 9,
    proximaMovId: movId,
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

/* ---------- Formatação e segurança ---------- */
const fmtBRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const fmtBRLCurto = new Intl.NumberFormat("pt-BR", {
  style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1,
});
const fmtData = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR");

/* Escapa texto livre do usuário antes de ir para innerHTML (anti-XSS). */
function escapeHTML(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Iniciais para o avatar: "Dona Maria (exemplo)" -> "DM". */
function iniciais(nome) {
  const palavras = String(nome || "")
    .replace(/\([^)]*\)/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (palavras.length === 0) return "?";
  const primeira = palavras[0][0];
  const segunda = palavras.length > 1 ? palavras[palavras.length - 1][0] : "";
  return (primeira + segunda).toUpperCase();
}

/* Tom do avatar derivado do nome, sempre na faixa verde/verde-azulado. */
function tomAvatar(nome) {
  let soma = 0;
  for (const ch of String(nome || "")) soma += ch.charCodeAt(0);
  return 95 + (soma % 75); /* 95–169 */
}

/* ---------- Regras ---------- */
function totaisCliente(clienteId) {
  let vendas = 0, pagamentos = 0;
  for (const m of estado.movimentacoes) {
    if (m.clienteId !== clienteId) continue;
    if (m.tipo === "venda") vendas += m.valor;
    else pagamentos += m.valor;
  }
  return { vendas, pagamentos, saldo: vendas - pagamentos };
}

function saldoCliente(clienteId) {
  return totaisCliente(clienteId).saldo;
}

function statusCliente(cliente) {
  const saldo = saldoCliente(cliente.id);
  if (saldo <= 0.005) return "quitado";
  return cliente.vencimento < hojeISO() ? "vencido" : "em-dia";
}

function textoVencimento(cliente, status) {
  const data = fmtData(cliente.vencimento);
  if (status === "quitado") return `Sem saldo aberto · vencimento ${data}`;
  const hoje = new Date(hojeISO() + "T12:00:00");
  const venc = new Date(cliente.vencimento + "T12:00:00");
  const dias = Math.round((venc - hoje) / 86400000);
  if (dias === 0) return `Vence hoje (${data})`;
  if (dias === 1) return `Vence amanhã (${data})`;
  if (dias > 1) return `Vence em ${dias} dias (${data})`;
  if (dias === -1) return `Venceu ontem (${data})`;
  return `Venceu há ${-dias} dias (${data})`;
}

/* ---------- Renderização ---------- */
const ROTULOS_STATUS = { "vencido": "Vencido", "em-dia": "Em dia", "quitado": "Quitado" };
const CORES_STATUS = { "vencido": "#ff7a7a", "em-dia": "#ffd166", "quitado": "#b6f09c" };

function renderizar() {
  renderizarPainel();
  renderizarGraficoMeses();
  renderizarGraficoStatus();
  renderizarClientes();
  renderizarMovimentacoes();
}

function renderizarPainel() {
  const mesAtual = hojeISO().slice(0, 7);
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
    qtdVencidos === 0 ? "Ninguém atrasado" :
    qtdVencidos === 1 ? "1 cliente atrasado" : `${qtdVencidos} clientes atrasados`;
  document.getElementById("totalRecebidoMes").textContent = fmtBRL.format(recebidoMes);
  document.getElementById("qtdPagamentosMes").textContent =
    pagamentosMes.length === 1 ? "1 pagamento no mês" : `${pagamentosMes.length} pagamentos no mês`;
}

/* Barras: total de pagamentos em cada um dos últimos 6 meses. */
function renderizarGraficoMeses() {
  const hoje = new Date();
  const meses = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    const chave = isoLocal(d).slice(0, 7);
    const total = estado.movimentacoes
      .filter((m) => m.tipo === "pagamento" && m.data.startsWith(chave))
      .reduce((s, m) => s + m.valor, 0);
    const rotulo = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
    meses.push({ chave, total, rotulo, atual: i === 0 });
  }
  const maior = Math.max(...meses.map((m) => m.total), 1);
  const soma6 = meses.reduce((s, m) => s + m.total, 0);

  document.getElementById("graficoMesesResumo").textContent = fmtBRL.format(soma6);
  const grafico = document.getElementById("graficoMeses");
  grafico.setAttribute(
    "aria-label",
    "Recebido por mês: " + meses.map((m) => `${m.rotulo} ${fmtBRL.format(m.total)}`).join(", ")
  );
  grafico.innerHTML = meses.map((m, i) => {
    const altura = m.total > 0 ? Math.max(6, Math.round((m.total / maior) * 100)) : 3;
    return `
      <div class="coluna${m.atual ? " mes-atual" : ""}" title="${escapeHTML(m.rotulo)}: ${escapeHTML(fmtBRL.format(m.total))}">
        <span class="barra-valor">${escapeHTML(fmtBRLCurto.format(m.total))}</span>
        <div class="barra-trilho">
          <div class="barra" style="--h:${altura}%; animation-delay:${i * 70}ms"></div>
        </div>
        <span class="barra-mes">${escapeHTML(m.rotulo)}</span>
      </div>`;
  }).join("");
}

/* Rosca SVG: proporção de clientes vencidos / em dia / quitados. */
function renderizarGraficoStatus() {
  const contagem = { "vencido": 0, "em-dia": 0, "quitado": 0 };
  for (const cliente of estado.clientes) contagem[statusCliente(cliente)]++;
  const total = estado.clientes.length;

  const raio = 56;
  const circunferencia = 2 * Math.PI * raio;
  let acumulado = 0;
  const segmentos = ["vencido", "em-dia", "quitado"].map((status) => {
    const fracao = total > 0 ? contagem[status] / total : 0;
    const comprimento = fracao * circunferencia;
    const visivel = comprimento > 3 ? comprimento - 3 : comprimento; /* respiro entre fatias */
    const segmento = `
      <circle class="rosca-segmento" cx="74" cy="74" r="${raio}"
        stroke="${CORES_STATUS[status]}"
        stroke-dasharray="${visivel.toFixed(2)} ${(circunferencia - visivel).toFixed(2)}"
        stroke-dashoffset="${(-acumulado).toFixed(2)}"
        transform="rotate(-90 74 74)"></circle>`;
    acumulado += comprimento;
    return segmento;
  }).join("");

  const grafico = document.getElementById("graficoStatus");
  grafico.setAttribute(
    "aria-label",
    total === 0
      ? "Nenhum cliente cadastrado"
      : `Clientes por status: ${contagem.vencido} vencidos, ${contagem["em-dia"]} em dia, ${contagem.quitado} quitados, de ${total} no total`
  );
  grafico.innerHTML = `
    <svg viewBox="0 0 148 148" aria-hidden="true">
      <circle class="rosca-fundo" cx="74" cy="74" r="${raio}"></circle>
      ${segmentos}
    </svg>
    <div class="rosca-centro">
      <strong>${total}</strong>
      <span>${total === 1 ? "cliente" : "clientes"}</span>
    </div>`;

  document.getElementById("legendaStatus").innerHTML =
    ["vencido", "em-dia", "quitado"].map((status) => {
      const pct = total > 0 ? Math.round((contagem[status] / total) * 100) : 0;
      return `
        <li>
          <span class="legenda-ponto" style="background:${CORES_STATUS[status]}" aria-hidden="true"></span>
          ${ROTULOS_STATUS[status]}
          <strong>${contagem[status]}</strong>
          <span class="legenda-pct">${pct}%</span>
        </li>`;
    }).join("");
}

function renderizarClientes() {
  const termo = document.getElementById("busca").value.trim().toLowerCase();
  const filtro = document.getElementById("filtroStatus").value;
  const clientes = estado.clientes
    .map((c) => ({ ...c, ...totaisCliente(c.id), status: statusCliente(c) }))
    .filter((c) => c.nome.toLowerCase().includes(termo))
    .filter((c) => filtro === "todos" || c.status === filtro)
    .sort((a, b) => b.saldo - a.saldo);

  document.getElementById("qtdClientesLista").textContent =
    clientes.length === estado.clientes.length
      ? `${estado.clientes.length} ${estado.clientes.length === 1 ? "cliente" : "clientes"}`
      : `${clientes.length} de ${estado.clientes.length} clientes`;

  const lista = document.getElementById("listaClientes");
  document.getElementById("listaVazia").hidden = clientes.length > 0;

  lista.innerHTML = clientes.map((c, i) => {
    const pctPago = c.vendas > 0
      ? Math.min(100, Math.round((c.pagamentos / c.vendas) * 100))
      : 100;
    const detalhe = `${c.telefone ? escapeHTML(c.telefone) + " · " : ""}${escapeHTML(textoVencimento(c, c.status))}`;
    return `
    <li class="cliente ${c.status}" style="animation-delay:${Math.min(i, 8) * 45}ms">
      <span class="avatar" style="--avatar-h:${tomAvatar(c.nome)}" aria-hidden="true">${escapeHTML(iniciais(c.nome))}</span>
      <div class="cliente-info">
        <div class="cliente-nome">${escapeHTML(c.nome)}</div>
        <div class="cliente-detalhe">${detalhe}</div>
      </div>
      <div class="cliente-saldo">
        <strong>${escapeHTML(fmtBRL.format(Math.max(c.saldo, 0)))}</strong>
        <span class="status ${c.status}">${ROTULOS_STATUS[c.status]}</span>
      </div>
      <div class="cliente-progresso">
        <div class="progresso-trilho" role="img" aria-label="${pctPago}% do total comprado já foi pago">
          <div class="progresso-barra" style="--pct:${pctPago}%"></div>
        </div>
        <span class="progresso-rotulo">${pctPago}% do total já pago</span>
      </div>
      <div class="cliente-acoes">
        <button class="btn-mini" data-acao="venda" data-id="${c.id}">+ Venda</button>
        <button class="btn-mini receber" data-acao="pagamento" data-id="${c.id}">Receber</button>
      </div>
    </li>`;
  }).join("");
}

function renderizarMovimentacoes() {
  const movs = [...estado.movimentacoes]
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id)
    .slice(0, 10);
  const listaMov = document.getElementById("listaMovimentacoes");

  if (movs.length === 0) {
    listaMov.innerHTML = `<li class="vazio">Nenhuma movimentação ainda. Registre a primeira venda fiado.</li>`;
    return;
  }

  listaMov.innerHTML = movs.map((m, i) => {
    const cliente = estado.clientes.find((c) => c.id === m.clienteId);
    const nome = cliente ? cliente.nome : "Cliente";
    const descricao = m.descricao || (m.tipo === "venda" ? "Venda fiado" : "Pagamento");
    const sinal = m.tipo === "venda" ? "+ " : "− ";
    return `
    <li style="animation-delay:${Math.min(i, 8) * 40}ms">
      <span class="mov-icone ${m.tipo}" aria-hidden="true">${m.tipo === "venda" ? "+" : "✓"}</span>
      <span class="mov-texto">
        <span class="mov-titulo">${escapeHTML(nome)} — ${escapeHTML(descricao)}</span><br>
        <span class="mov-detalhe">${escapeHTML(fmtData(m.data))} · ${m.tipo === "venda" ? "Venda fiado" : "Pagamento"}</span>
      </span>
      <span class="mov-valor ${m.tipo === "venda" ? "mov-venda" : "mov-pagamento"}">${sinal}${escapeHTML(fmtBRL.format(m.valor))}</span>
    </li>`;
  }).join("");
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
    .map((c) => `<option value="${c.id}" ${c.id === selecionadoId ? "selected" : ""}>${escapeHTML(c.nome)}</option>`)
    .join("");
}

function campoMovimentacao(tipo, clienteId) {
  const ehVenda = tipo === "venda";
  abrirModal(ehVenda ? "Registrar venda fiado" : "Registrar pagamento", `
    <div class="campo"><label for="f-cliente">Cliente</label>
      <select id="f-cliente" name="clienteId" required>${opcoesClientes(clienteId)}</select></div>
    <div class="campo"><label for="f-valor">Valor (R$)</label>
      <input id="f-valor" name="valor" type="number" min="0.01" step="0.01" required placeholder="0,00" inputmode="decimal"></div>
    <div class="campo"><label for="f-desc">Descrição</label>
      <input id="f-desc" name="descricao" type="text" placeholder="${ehVenda ? "Ex.: compra do mês" : "Ex.: pagamento via Pix"}"></div>
    <div class="campo"><label for="f-data">Data</label>
      <input id="f-data" name="data" type="date" required value="${hojeISO()}"></div>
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
    toast(ehVenda ? "Venda fiado registrada" : "Pagamento registrado");
  });
}

function novoCliente() {
  abrirModal("Novo cliente", `
    <div class="campo"><label for="f-nome">Nome</label>
      <input id="f-nome" name="nome" type="text" required placeholder="Nome do cliente" autocomplete="name"></div>
    <div class="campo"><label for="f-tel">Telefone / WhatsApp</label>
      <input id="f-tel" name="telefone" type="tel" placeholder="(11) 90000-0000" autocomplete="tel"></div>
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
    toast("Cliente adicionado");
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
