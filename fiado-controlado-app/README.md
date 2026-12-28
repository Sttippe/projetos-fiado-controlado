# Fiado Controlado — App de controle de fiado

Aplicativo web simples para pequenos comércios controlarem o fiado sem caderninho:
quem deve, quanto deve, o que venceu e quanto já entrou no mês.

> Os dados iniciais são **fictícios**, de um mercadinho de demonstração.

<!-- Screenshot: adicione aqui uma captura de tela do painel -->
<!-- ![Painel do Fiado Controlado](screenshot.png) -->

## Funcionalidades

- **Painel de resumo** — total a receber, total vencido (com quantidade de clientes atrasados) e total recebido no mês
- **Lista de clientes** com saldo, data de vencimento e status (em dia, vencido ou quitado)
- **Busca** por nome e **filtro** por status
- **Registrar venda fiado** e **registrar pagamento** (total ou parcial), direto da lista ou pelos botões principais
- **Adicionar cliente** com telefone/WhatsApp e vencimento
- **Movimentações recentes** — últimas vendas e pagamentos
- Dados salvos no navegador com `localStorage`, sem servidor e sem cadastro
- Layout responsivo, pensado primeiro para o celular

## Como rodar

Não precisa instalar nada. Clone o repositório e abra o `index.html` no navegador:

```bash
git clone <url-do-repositorio>
cd fiado-controlado-app
# abra o index.html no navegador, ou sirva com um servidor simples:
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

## Stack

- HTML5 semântico
- CSS puro (variáveis, grid/flexbox, responsivo)
- JavaScript puro (ES6+), sem frameworks e sem etapa de build
- `localStorage` para persistência local

## Estrutura

```
fiado-controlado-app/
├── index.html   # estrutura da página e modal
├── style.css    # visual verde/branco, responsivo
├── app.js       # regras: saldos, status, painel, formulários
└── README.md
```

## Próximos passos

- Lembrete de cobrança educado via WhatsApp
- Relatório mensal exportável (CSV/PDF)
- Sincronização em nuvem para usar em mais de um aparelho

## Licença

Uso livre para estudo e adaptação.
