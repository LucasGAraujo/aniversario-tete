# Aniversário da Tete

Página de aniversário com um hero, uma galeria de fotos locais e uma seção de cartinhas. Os visitantes podem deixar nome/apelido e recado; as mensagens aparecem publicamente na mesma página.

## Galeria

As fotos ficam em `imagem/` e suas legendas estão na seção `galeria` de `index.html`. Para trocar uma foto, altere o caminho do respectivo elemento `<img>`; para mudar a mensagem, edite o texto em `<figcaption>`. A galeria não depende de Firebase nem de serviços externos.

## Firebase

- A configuração do app Web em `../frella-confirma-presenca/js/config.js` identifica o projeto `confirmacao-presenca-847a3`.
- O navegador envia e lê recados pela rota `/api/messages`; o Firestore é acessado apenas com Firebase Admin no servidor.
- O mural usa a coleção `birthdayMessages` e guarda somente nome, mensagem e data. Os dados enviados são públicos e publicados imediatamente. O mural mostra todos os recados válidos, inclusive os sem data, que aparecem ao final.
- A API limita cada IP a 30 mensagens por hora. O IP é usado apenas para esse limite e armazenado como HMAC; não é guardado em cada cartinha.
- As regras deny-all em `frella-confirma-presenca/firestore.rules` não precisam ser alteradas. A chave privada da conta de serviço não está neste projeto e nunca deve ser adicionada ao código do navegador.

## Configurar e publicar

1. Copie `.env.example` para `.env.local` para testes locais e preencha `FIREBASE_SERVICE_ACCOUNT` com a chave JSON de uma conta de serviço dedicada ao Firestore. Configure também um `RATE_LIMIT_SECRET` aleatório de pelo menos 32 caracteres.
2. Crie um projeto Vercel para esta pasta e cadastre `FIREBASE_PROJECT_ID`, `FIREBASE_SERVICE_ACCOUNT`, `RATE_LIMIT_SECRET` e `PUBLIC_SITE_ORIGIN` nas variáveis de ambiente. A origem deve ser exata, sem barra no final (por exemplo, `https://aniversario-tete.vercel.app`).
3. Faça o deploy. A Vercel publica `api/messages.js` como função e serve o restante como página estática.

## Testar

- `npm test`: testa a validação dos recados.
- `npm run check`: verifica a sintaxe do JavaScript.
- Com `.env.local` configurado, `npx vercel dev` executa a página junto com a API local.
