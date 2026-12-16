# Política global de qualidade documental

Esta política orienta a geração e a conferência de relatórios, pareceres e análises do SIG-CACS-FUNDEB. A implementação compartilhada está em `ai.js` (`buildDocumentQualityPrompt`); novas rotinas de produção documental devem passar por essa função ou por `callAuditAI`, que já a aplica.

## Regras obrigatórias

- Priorizar documentos oficiais anexados, bases e sistemas oficiais, legislação/publicações oficiais e documentos institucionais identificados. Fontes secundárias são complementares.
- Não inventar dados, datas, citações, normas, causas ou deliberações. Separar fato, cálculo, interpretação, hipótese e recomendação.
- Identificar fonte, competência, data e página/localização quando disponíveis. Declarar dados ausentes, informação não confirmada e divergências em vez de preencher lacunas.
- Comparar apenas períodos, unidades e bases compatíveis; explicar denominadores, cálculos, indicadores e limites da análise.
- Usar linguagem acessível e, conforme a finalidade, apresentar resumo executivo, explicação dos resultados e fundamentação técnica com evidências e limitações.
- Recomendações devem decorrer das evidências e não podem ser apresentadas como determinações legais sem fundamento.
- Revisar cálculos, coerência entre dados e conclusões, fontes e limitações. A concordância entre motores não comprova exatidão.

## Auditoria e status

Os documentos gerados ou editados começam como **PENDENTE DE CONFERÊNCIA**. Quando houver uma segunda credencial configurada, o aplicativo pode executar uma revisão por um motor diferente daquele selecionado para a geração. A revisão é registrada como achados, não como validação final. Sem segundo motor disponível, o aplicativo informa essa limitação.

O status **VALIDADO**, **VALIDADO COM RESSALVAS**, **PENDENTE DE CONFERÊNCIA** ou **NÃO VALIDADO** só é registrado após a confirmação explícita da revisão humana na interface. Alterações na base documental invalidam o status humano anterior; edições manuais ou novas gerações retornam o documento a pendente.

Ao reprocessar ou editar documentos contemplados pelos fluxos de geração, a versão anterior é preservada no histórico local do navegador. Os relatórios já existentes não são reprocessados automaticamente; podem ser conferidos pela ação “Auditar documento com segundo motor” e regenerados pelo fluxo correspondente.

## Limites atuais do aplicativo

O SIG-CACS-FUNDEB é uma aplicação estática, sem backend. Histórico, resultados da revisão e status ficam no `localStorage` do navegador e não são sincronizados entre usuários ou dispositivos. A camada de política orienta e integra os fluxos existentes, mas não constitui controle administrativo ou garantia técnica para módulos que a contornem.

Os motores atualmente integrados são Gemini e GitHub Models/Copilot. A revisão independente só ocorre quando há credencial de um provedor diferente e este não participou da geração; os demais provedores mencionados na política ainda não estão conectados. A pesquisa de legislação e dados oficiais depende dos recursos disponíveis e das fontes efetivamente retornadas; o status do aplicativo não substitui a conferência do documento original, a análise jurídica ou a deliberação do Conselho.
