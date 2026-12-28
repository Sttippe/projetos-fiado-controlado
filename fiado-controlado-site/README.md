# Fiado Controlado — Site institucional

Site estático do serviço **Fiado Controlado**: organização de fiado, WhatsApp Business,
planilhas de controle e apps simples para pequenos comércios, com atendimento online
para todo o Brasil.

<!-- Screenshot: adicione aqui uma captura de tela da página inicial -->
<!-- ![Site do Fiado Controlado](screenshot.png) -->

## Sobre o serviço

- Controle de fiado (clientes, saldos, vencimentos e atrasados)
- WhatsApp Business organizado (catálogo, respostas rápidas, etiquetas)
- Planilha de vendas, pagamentos e relatório do mês
- Apps simples para a loja (controle, catálogo online, agendamento, painel do dono)
- Preço de começo: **R$ 350**, metade de entrada e metade na entrega
- Entrega em 3 a 4 dias, com ensino de uso incluído

## Seções da página

- Hero com chamada para o Instagram [@fiadocontrolado](https://www.instagram.com/fiadocontrolado/)
- Problemas comuns do pequeno comércio (caderninho, WhatsApp sem catálogo, falta de controle)
- Serviços oferecidos
- Como funciona, em 3 passos
- Preço e condições
- Dúvidas frequentes

## Como rodar

Não precisa instalar nada. Clone o repositório e abra o `index.html` no navegador:

```bash
git clone <url-do-repositorio>
cd fiado-controlado-site
# abra o index.html no navegador, ou sirva com um servidor simples:
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

Para publicar, basta hospedar os arquivos em qualquer serviço de site estático
(GitHub Pages, Vercel, Netlify ou Cloudflare Pages).

## Stack

- HTML5 semântico com meta tags de SEO
- CSS puro (variáveis, grid/flexbox, responsivo, mobile-first)
- JavaScript puro, sem frameworks e sem etapa de build

## Estrutura

```
fiado-controlado-site/
├── index.html   # página institucional completa
├── style.css    # visual verde/branco, responsivo
├── script.js    # ano do rodapé e rolagem suave
└── README.md
```

## Licença

Uso livre para estudo e adaptação.
