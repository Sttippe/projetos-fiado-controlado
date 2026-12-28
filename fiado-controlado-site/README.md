# Fiado Controlado — Site institucional

Site estático do serviço **Fiado Controlado**: organização de fiado, WhatsApp Business,
planilhas de controle e apps simples para pequenos comércios, com atendimento online
para todo o Brasil.

Visual dark premium (verde profundo + acento lima), tipografia Sora/Inter, mockup do
painel feito só com CSS, animações ao rolar e layout responsivo — HTML/CSS/JS puro,
sem frameworks e sem etapa de build.

## Sobre o serviço

- Controle de fiado (clientes, saldos, vencimentos e atrasados)
- WhatsApp Business organizado (catálogo, respostas rápidas, etiquetas)
- Planilha de vendas, pagamentos e relatório do mês
- Apps simples para a loja (controle, catálogo online, agendamento, painel do dono)
- Preço de começo: **R$ 350**, metade de entrada e metade na entrega
- Entrega em 3 a 4 dias, com ensino de uso incluído

## Seções da página

- Hero com mockup do painel em CSS e chamada para o Instagram [@fiadocontrolado](https://www.instagram.com/fiadocontrolado/)
- O problema do caderninho (dúvida de pagamento, WhatsApp sem catálogo, fim de mês no escuro)
- Antes/depois visual: caderno bagunçado × controle organizado
- Serviços oferecidos (4 cartões numerados)
- Como funciona, em 3 passos
- Preço em destaque, com selo “preço de começo” e divisão entrada/entrega
- Dúvidas frequentes (accordion)
- CTA final: comentar **QUERO** ou chamar na DM

> Todos os valores e clientes exibidos no mockup e no antes/depois são **exemplos
> ilustrativos**, marcados como exemplo na página. Não há depoimentos.

## Como rodar

Não precisa instalar nada. Abra o `index.html` no navegador ou sirva a pasta:

```bash
cd fiado-controlado-site
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

Para publicar, basta hospedar os arquivos em qualquer serviço de site estático
(GitHub Pages, Vercel, Netlify ou Cloudflare Pages).

## Stack

- HTML5 semântico com meta tags de SEO/Open Graph e link “pular para o conteúdo”
- CSS puro (variáveis, grid/flexbox, glassmorphism leve, gradientes radiais,
  responsivo, `prefers-reduced-motion`, foco visível)
- JavaScript puro: IntersectionObserver (revelação ao rolar, gráfico e contadores),
  FAQ exclusivo, brilho que segue o cursor e inclinação sutil do mockup
- Fontes via Google Fonts (Sora + Inter), com fallback para fontes do sistema

## Estrutura

```
fiado-controlado-site/
├── index.html   # página institucional completa
├── style.css    # visual dark premium verde/lima, responsivo
├── script.js    # animações, contadores, FAQ e microinterações
└── README.md
```

## Licença

Uso livre para estudo e adaptação.
