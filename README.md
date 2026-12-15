# SIG-CACS FUNDEB IA — Russas / SEMED / CMER

Aplicativo web estático para acompanhamento, cruzamento e emissão de relatórios do CACS-FUNDEB. Não há servidor de aplicação: os dados operacionais são mantidos no armazenamento local do navegador.

## Estrutura

- `index.html` — interface e formulários.
- `styles.css` — estilos, responsividade, impressão e layout dos modais.
- `data.js` — dados oficiais de referência.
- `app.js` — inicialização, navegação e funções compartilhadas.
- `ai.js` — leitura de documentos e geração assistida por IA.
- `reports.js` — cruzamentos, pareceres, certificados e modais relacionados.
- `sw.js` — cache offline do PWA.

## Executar e testar

Sirva a pasta por HTTP/HTTPS para habilitar o service worker. Para executar os testes de regressão, abra `tests.html` no mesmo servidor. O teste cobre validação de propostas de IA, modais e foco por teclado, atalhos acessíveis, layout móvel/desktop, área do QR no certificado e geração do HTML offline; os dados locais são restaurados ao final.

## Publicação e dados

O fluxo do GitHub Pages publica os arquivos estáticos a partir da branch `main`. O aplicativo é público e não oferece controle de acesso. O conjunto de dados de referência e o código-fonte ficam visíveis no repositório; não use a publicação para armazenar informações sigilosas. Chaves de IA informadas no aplicativo ficam no navegador do usuário, não no repositório.
