# SIG-CACS FUNDEB IA — Russas / SEMED / CMER

Aplicativo web estático para acompanhamento, cruzamento e emissão de relatórios do CACS-FUNDEB. Não há servidor de aplicação: os dados operacionais são mantidos no armazenamento local do navegador.

## Estrutura

- `index.html` — interface e formulários.
- `styles.css` — estilos, responsividade, impressão e layout dos modais.
- `data.js` — meses, dados oficiais de referência e utilitários compartilhados de modal/foco.
- `app.js` — inicialização, navegação e funções compartilhadas.
- `ai-document-quality.js` — política, histórico, revisão independente e validação humana.
- `ai.js` — pesquisa e geração de relatórios assistida por IA.
- `ai-extraction.js` — leitura, extração, validação e sincronização de documentos anexados.
- `reports.js` — cruzamentos, pareceres, certificados e modais relacionados.
- `sw.js` — cache offline do PWA.
- `DOCUMENT_QUALITY_POLICY.md` — política compartilhada de qualidade, auditoria, status e limites atuais.

## Executar e testar

Sirva a pasta por HTTP/HTTPS para habilitar o service worker. Para executar os testes de regressão, abra `tests.html` no mesmo servidor. O teste cobre extração mensal, cards da Contadoria e das Atas até dezembro, anexação e consolidação de Atas, validação de propostas de IA, política documental, status humano e invalidação após mudança de dados, preservação de versões, todos os modais e foco por teclado, navegação e limites dos atalhos superiores, layout móvel/desktop, papel timbrado oficial, painel global de margens superior/inferior/esquerda/direita, QR do certificado e geração do HTML offline; os dados locais são restaurados ao final.

## Publicação e dados

O fluxo do GitHub Pages publica os arquivos estáticos a partir da branch `main`. O aplicativo é público e não oferece controle de acesso. O conjunto de dados de referência e o código-fonte ficam visíveis no repositório; não use a publicação para armazenar informações sigilosas. Chaves de IA informadas no aplicativo ficam no navegador do usuário, não no repositório.

Relatórios e pareceres exibem status de conferência; a política global e suas limitações estão documentadas em `DOCUMENT_QUALITY_POLICY.md`. O histórico, as revisões e os status ficam somente no armazenamento local do navegador.
