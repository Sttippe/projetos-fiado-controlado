# Fiado Controlado — App de controle de fiado

Aplicativo web para pequenos comércios controlarem o fiado sem caderninho:
quem deve, quanto deve, o que venceu e quanto já entrou no mês.
Visual dark premium em verde, pensado primeiro para o celular.

> Os dados iniciais são **fictícios**, de um mercadinho de demonstração
> (8 clientes de exemplo, com pagamentos espalhados pelos últimos
> 6 meses para os gráficos nascerem preenchidos). Na tela, um selo
> "Demonstração — dados fictícios" deixa isso claro.

<!-- Screenshot: adicione aqui uma captura de tela do painel -->
<!-- ![Painel do Fiado Controlado](screenshot.png) -->

## Funcionalidades

- **Painel de resumo** — total a receber, total vencido (com quantidade de clientes atrasados) e total recebido no mês, em números grandes
- **Gráfico de recebido por mês** — barras em CSS com os pagamentos dos últimos 6 meses, calculadas das movimentações
- **Gráfico de status dos clientes** — rosca em SVG com a proporção de vencidos, em dia e quitados, com legenda e percentuais
- **Lista de clientes** com avatar de iniciais, saldo, vencimento (com prazo relativo: "vence em 4 dias", "venceu há 6 dias"), status e **barra de progresso** do quanto do total já foi pago
- **Busca** por nome e **filtro** por status
- **Registrar venda fiado** e **registrar pagamento** (total ou parcial), direto da lista ou pelos botões principais, em modal
- **Adicionar cliente** com telefone/WhatsApp e vencimento
- **Movimentações recentes** — últimas vendas e pagamentos
- **Restaurar dados de demonstração** a qualquer momento, no rodapé
- Dados salvos no navegador com `localStorage` (chave `fiado-controlado-v2`), sem servidor e sem cadastro
- Nomes e descrições digitados pelo usuário são escapados antes de entrar na tela (sem XSS via `innerHTML`)
- Acessibilidade: contraste alto no tema escuro, foco visível, alvos de toque grandes, `prefers-reduced-motion` respeitado e gráficos com descrição para leitores de tela

## Como rodar

Não precisa instalar nada. Clone o repositório e abra o `index.html` no navegador:

```bash
git clone <url-do-repositorio>
cd fiado-controlado-app
# abra o index.html no navegador, ou sirva com um servidor simples:
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

As fontes (Sora e Inter) vêm do Google Fonts; sem internet, o app usa
as fontes do sistema e continua funcionando igual.

## Stack

- HTML5 semântico
- CSS puro (variáveis, grid/flexbox, glassmorphism leve, animações e responsivo)
- JavaScript puro (ES6+), sem frameworks e sem etapa de build
- Gráficos em CSS (barras) e SVG (rosca), sem biblioteca
- `localStorage` para persistência local

## Estrutura

```
fiado-controlado-app/
├── index.html   # estrutura da página, painel, gráficos e modal
├── style.css    # visual dark premium verde/lima, responsivo
├── app.js       # regras: saldos, status, gráficos, formulários, demo
└── README.md
```

## Próximos passos

- Lembrete de cobrança educado via WhatsApp
- Relatório mensal exportável (CSV/PDF)
- Sincronização em nuvem para usar em mais de um aparelho

## Licença

Uso livre para estudo e adaptação.
