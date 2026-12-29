# Fiado Controlado

Organização de fiado para pequenos comércios: quem deve, quanto deve, o que venceu e quanto já entrou — sem caderninho, direto do celular.

Este repositório reúne dois módulos:

| Pasta | O que é | Para quem |
|-------|---------|-----------|
| [`fiado-controlado-app`](fiado-controlado-app) | App web de controle de fiado (cliente, saldo, vencimento, pagamentos e gráficos) | O lojista usa no dia a dia |
| [`fiado-controlado-site`](fiado-controlado-site) | Site institucional do serviço (organização de fiado, WhatsApp Business, planilhas e apps simples) | Quem contrata a organização |

## Começando

Não precisa instalar nada. Cada módulo é HTML/CSS/JS puro, sem frameworks e sem etapa de build.

### App de controle de fiado

```bash
cd fiado-controlado-app
# abra o index.html no navegador, ou sirva com um servidor simples:
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

Os dados são salvos apenas no seu navegador (`localStorage`), sem servidor e sem cadastro. Os dados iniciais são fictícios (demonstração de um mercadinho), com um selo "Demonstração — dados fictícios" na tela.

### Site institucional

```bash
cd fiado-controlado-site
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

Para publicar, basta hospedar os arquivos em qualquer serviço de site estático (GitHub Pages, Vercel, Netlify ou Cloudflare Pages).

## Estrutura do repositório

```
projetos-fiado-controlado/
├── README.md                 # este arquivo
├── fiado-controlado-app/     # app web de controle de fiado
│   ├── index.html            # painel, gráficos, lista de clientes e modal
│   ├── app.js                # regras: saldos, status, gráficos, formulários, demo
│   ├── style.css             # visual dark premium verde/lima, responsivo
│   └── README.md             # documentação detalhada do app
└── fiado-controlado-site/    # site institucional
    ├── index.html            # página institucional completa
    ├── script.js             # animações, contadores, FAQ e microinterações
    ├── style.css             # visual dark premium, responsivo
    └── README.md             # documentação detalhada do site
```

## O que cada módulo faz

**App**
- Painel de resumo: total a receber, vencidos e recebido no mês
- Gráfico de recebido por mês (barras em CSS) e status dos clientes (rosca em SVG)
- Lista de clientes com avatar, saldo, vencimento relativo ("vence em 4 dias") e barra de progresso do pagamento
- Busca por nome, filtro por status, registro de venda fiado e pagamento, cadastro de cliente
- Dados salvos no `localStorage` (chave `fiado-controlado-v2`) e escapados contra XSS

**Site institucional**
- Hero com mockup do painel feito só em CSS
- Seções: problema do caderninho, antes/depois, serviços, como funciona, preço, FAQ e CTA para o Instagram [`@fiadocontrolado`](https://www.instagram.com/fiadocontrolado/)
- Preço de começo: R$ 350, metade de entrada e metade na entrega, em 3 a 4 dias

## Próximos passos

- Lembrete de cobrança educado via WhatsApp
- Relatório mensal exportável (CSV/PDF)
- Sincronização em nuvem para usar em mais de um aparelho

## Licença

Uso livre para estudo e adaptação.

---

Feito com capricho, preço de começo.
