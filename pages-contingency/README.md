# OrçaMaster — demo estático

Este demo estático é publicado em [GitHub Pages](https://shaksperio.github.io/OrcaMaster/). Ele é separado da aplicação principal e serve apenas para demonstração dos módulos básicos.

Os registros iniciais são fictícios. Alterações ficam somente no `localStorage` deste navegador e não são enviadas a servidores nem sincronizadas entre dispositivos. O usuário pode exportar seus próprios registros locais em JSON.

Esta publicação não contém dados do repositório privado e não oferece login real, API, pagamentos, envio de e-mail, backup em GitHub ou integração com o banco de produção. A aplicação principal do repositório continua intacta.

## Desenvolvimento

```sh
npm ci
npm run build
```

O workflow público verifica os marcadores de isolamento e publica somente `dist-pages/`.
