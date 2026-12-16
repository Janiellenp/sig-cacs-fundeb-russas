    async function runLegalRadarAI() {
      const q = document.getElementById('ai-radar-query').value.trim();
      const out = document.getElementById('ai-radar-output');
      if (!q || !out) return;
      out.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Processando varredura legal (Lei nº 14.113/2020) e cruzamento de dados de Russas - CE...`;

      const t = getTotals();
      const latestSiope = appState.siopeBimestres[appState.siopeBimestres.length - 1];
      const latestIndicators = latestSiope.indicadores;
      const prompt = `Você é o Auditor Especialista do CACS-FUNDEB / CMER de Russas - CE (Lei nº 14.113/2020). Dados contábeis acumulados até ${MESES[(t.ultimoMes || getLatestAddedMonth()) - 1].nome}/2026: Receita Total ${formatBRL(t.receitaTotal)}, 70% Magistério ${formatBRL(t.ap70)}, 30% MDE ${formatBRL(t.ap30)}, Saldo ${formatBRL(t.saldoFinal)}. Pergunta do conselheiro: ${q}`;
      const aiReply = await callAuditAI(`${prompt}\nBase detalhada JSON: ${JSON.stringify(buildAIAuditDataset())}`, true);

      if (aiReply) {
        out.innerHTML = escapeHTML(aiReply).replace(/\n/g, '<br/>');
      } else {
        out.innerHTML = `
          <strong>Parecer Técnico do Auditor IA (Lei nº 14.113/2020 — Russas - CE):</strong><br/>
          • <strong>SIOPE ${latestSiope.bimestre}º Bimestre (${latestSiope.periodoLabel}, recibo ${latestSiope.recibo}):</strong> MDE ${latestIndicators.mde.apurado.toFixed(2)}% (mín. ${latestIndicators.mde.exigido.toFixed(2)}%), Magistério ${latestIndicators.magisterio70.apurado.toFixed(2)}% (mín. ${latestIndicators.magisterio70.exigido.toFixed(2)}%), Capital VAAT ${latestIndicators.capitalVaat15.apurado.toFixed(2)}% (mín. ${latestIndicators.capitalVaat15.exigido.toFixed(2)}%), Educação Infantil VAAT ${latestIndicators.infantilVaat50.apurado.toFixed(2)}% (mín. ${latestIndicators.infantilVaat50.exigido.toFixed(2)}%) e Fomento ETI ${latestIndicators.fomentoEti4.apurado.toFixed(2)}% (mín. ${latestIndicators.fomentoEti4.exigido.toFixed(2)}%).<br/>
          • <strong>Saldo em Conta:</strong> O saldo financeiro da Contadoria até ${MESES[(t.ultimoMes || 1) - 1].nome}/2026 é de <strong>${formatBRL(t.saldoFinal)}</strong>. Os indicadores percentuais do SIOPE são apresentados separadamente dos valores financeiros da Contadoria.
        `;
      }
      showToast('Consulta concluída pelo Auditor IA!');
    }

    function buildLocalBalanceteText() {
      const t = getTotals();
      const periodo = `JANEIRO A ${MESES[(t.ultimoMes || 1) - 1].nome.toUpperCase()}`;
      const ultimoDia = new Date(2026, (t.ultimoMes || 1), 0).getDate();
      const latestSiope = appState.siopeBimestres[appState.siopeBimestres.length - 1];
      const indicators = latestSiope.indicadores;
      const indicatorLine = (label, indicator) =>
        `   • ${label}: ${indicator.apurado.toFixed(2)}% (mín. ${indicator.exigido.toFixed(2)}%; ${indicator.cumpriu ? 'CUMPRIDO' : 'NÃO CUMPRIDO'})`;
      return [
        `BALANCETE CONSOLIDADO DE EXECUÇÃO FINANCEIRA DO FUNDEB — EXERCÍCIO 2026 (${periodo})`,
        `Ente: Prefeitura Municipal de Russas - CE • Órgão: SEMED / CMER / CACS-FUNDEB`,
        `----------------------------------------------------------------------------------------`,
        `1. RECEITAS CONSOLIDADAS (${periodo}/2026):`,
        `   • Transferências Ordinárias do FUNDEB (ICMS, FPM, FPE, IPVA, ITR, ITCMD, IPI-Exp): ${formatBRL(t.recFundeb)}`,
        `   • Complementação da União — VAAT: ${formatBRL(t.vaat)}`,
        `   • Complementação da União — VAAF: ${formatBRL(t.vaaf)}`,
        `   • Complementação da União — VAAR: ${formatBRL(t.vaar)}`,
        `   • Outras Receitas (FUNDEB-ETI Jan/2026 + Restituições Abr/2026): ${formatBRL(t.outras)}`,
        `   • Aplicações ¹ (Rendimentos de Depósitos Bancários Vinculados): ${formatBRL(t.aplic)}`,
        `   => TOTAL GERAL DAS RECEITAS DO PERÍODO: ${formatBRL(t.receitaTotal)}`,
        ``,
        `2. DESPESAS EXECUTADAS E SALDO FINANCEIRO:`,
        `   • Saldo Inicial em 31/12/2025: ${formatBRL(2334963.00)}`,
        `   • Despesas FUNDEB 70% (Remuneração Profissionais Educação Básica): ${formatBRL(t.ap70)}`,
        `   • Despesas FUNDEB 30% (Manutenção e Desenvolvimento do Ensino - MDE): ${formatBRL(t.ap30)}`,
        `   • Despesas Extraorçamentárias, Restos a Pagar e Estornos Conciliados: ${t.incompleteBreakdownMonths.length ? 'discriminação incompleta; não rateada' : formatBRL(t.despesas - t.ap70 - t.ap30)}`,
        `   => TOTAL DAS DESPESAS DO FUNDEB (${periodo}/2026): ${formatBRL(t.despesas)}`,
        `   => SALDO FINANCEIRO CONCILIADO EM ${String(ultimoDia).padStart(2, '0')}/${String(t.ultimoMes || 1).padStart(2, '0')}/2026: ${formatBRL(t.saldoFinal)}`,
        ...(t.incompleteBreakdownMonths.length
          ? [`   Observação: a Ata de Setembro/2026 informa a despesa total, mas não discrimina os percentuais 70% e 30%; esses acumulados são parciais.`
          ]
          : []),
        ``,
        `3. SITUAÇÃO SIOPE / FNDE (${latestSiope.periodoLabel.toUpperCase()} — RECIBO Nº ${latestSiope.recibo}):`,
        `   Fonte: ${latestSiope.arquivo} • Transmitido em ${latestSiope.dataTransmissao} • Validação FNDE: ${latestSiope.codigoValidacao}`,
        indicatorLine('MDE', indicators.mde),
        indicatorLine('Profissionais da Educação Básica / Magistério', indicators.magisterio70),
        indicatorLine('Despesas de Capital VAAT', indicators.capitalVaat15),
        indicatorLine('Educação Infantil VAAT', indicators.infantilVaat50),
        indicatorLine('Fomento ETI', indicators.fomentoEti4),
        `   Os percentuais SIOPE são indicadores distintos e não foram somados aos valores financeiros da Contadoria.`
      ].join('\n');
    }

    function buildLocalRreoComparisonText() {
      const rreo = (appState.rreoRelatorios || []).find(report => report.id === 'rreo-5-bimestre-2026');
      if (!rreo) return 'RELATÓRIO COMPARATIVO RREO × SIOPE × CACS-FUNDEB — sem RREO oficial cadastrado.';

      const siope = (appState.siopeBimestres || [])
        .slice()
        .sort((a, b) => Number(b.bimestre) - Number(a.bimestre))[0];
      const rreoIndicators = rreo.indicadoresEducacao || {};
      const siopeIndicators = siope?.indicadores || {};
      const formatPercent = value => `${Number(value).toFixed(2).replace('.', ',')}%`;
      const compareIndicator = (label, rreoIndicator, siopeIndicator) => {
        if (!rreoIndicator || !siopeIndicator) {
          return `• ${label}: comparação incompleta; falta indicador em uma das fontes.`;
        }
        const difference = Number(rreoIndicator.percentual) - Number(siopeIndicator.apurado);
        const signedDifference = `${difference > 0 ? '+' : ''}${difference.toFixed(2).replace('.', ',')} p.p.`;
        return `• ${label}: RREO ${formatPercent(rreoIndicator.percentual)} | SIOPE ${formatPercent(siopeIndicator.apurado)} | diferença RREO−SIOPE ${signedDifference}`;
      };

      const septemberAta = appState.atas?.[9];
      const octoberAccounting = (appState.anexosOficiais || []).find(report => Number(report.mes) === 10);
      const openingBalanceMatches = septemberAta && octoberAccounting &&
        Math.abs(Number(septemberAta.saldoAcumulado) - Number(octoberAccounting.saldoAnterior)) < 0.005;
      const octoberAtaCard = (appState.atasAnexadas || []).find(ata =>
        (ata.mesesCobertos || []).some(month => Number(month) === 10));
      const octoberAtaAttached = Boolean(appState.atas?.[10]) ||
        octoberAtaCard?.statusDocumento === 'attached' ||
        octoberAtaCard?.statusDocumento === 'processed';
      const lastAttachedAta = (appState.atasAnexadas || [])
        .filter(ata => Number(ata.paginas) > 0 || ata.statusDocumento === 'attached' || ata.statusDocumento === 'processed')
        .sort((a, b) => Number(b.mesesCobertos?.[0] || 0) - Number(a.mesesCobertos?.[0] || 0))[0];
      const indicators = [
        compareIndicator('MDE (mínimo RREO 25%)', rreoIndicators.mde, siopeIndicators.mde),
        compareIndicator('Remuneração dos profissionais da educação (70%)', rreoIndicators.magisterio70, siopeIndicators.magisterio70),
        compareIndicator('VAAT — Educação Infantil', rreoIndicators.infantilVaat50, siopeIndicators.infantilVaat50),
        compareIndicator('VAAT — Despesas de Capital', rreoIndicators.capitalVaat15, siopeIndicators.capitalVaat15)
      ];

      return [
        `RELATÓRIO COMPARATIVO RREO × SIOPE × CACS-FUNDEB — EXERCÍCIO 2026`,
        `Município: ${rreo.municipio} • Código IBGE: ${rreo.codigoMunicipio} • Pesquisa em ${rreo.dataPesquisa}`,
        ``,
        `1. FONTE OFICIAL MAIS RECENTE LOCALIZADA:`,
        `RREO do 5º Bimestre/2026, publicado em ${rreo.dataPublicacao}, com dados acumulados até ${rreo.dataReferencia}.`,
        `Transferências do FUNDEB realizadas: ${formatBRL(rreo.receitaTransferenciasFundeb.realizadaAteOBimestre)} de previsão atualizada de ${formatBRL(rreo.receitaTransferenciasFundeb.previsaoAtualizada)} (PDF, p. ${rreo.receitaTransferenciasFundeb.paginaPdf}).`,
        `Indicadores educacionais do RREO (PDF, p. ${rreo.indicadoresEducacao.paginaPdf}): MDE ${formatBRL(rreoIndicators.mde.valorApurado)} / ${formatPercent(rreoIndicators.mde.percentual)} (mín. ${formatPercent(rreoIndicators.mde.minimo)}); remuneração FUNDEB ${formatBRL(rreoIndicators.magisterio70.valorApurado)} / ${formatPercent(rreoIndicators.magisterio70.percentual)} (mín. ${formatPercent(rreoIndicators.magisterio70.minimo)}); VAAT Educação Infantil ${formatBRL(rreoIndicators.infantilVaat50.valorApurado)} / ${formatPercent(rreoIndicators.infantilVaat50.percentual)} (mín. ${formatPercent(rreoIndicators.infantilVaat50.minimo)}); VAAT Capital ${formatBRL(rreoIndicators.capitalVaat15.valorApurado)} / ${formatPercent(rreoIndicators.capitalVaat15.percentual)} (mín. ${formatPercent(rreoIndicators.capitalVaat15.minimo)}).`,
        ``,
        `2. COMPARAÇÃO COM O SIOPE DO 5º BIMESTRE:`,
        `SIOPE: recibo nº ${siope?.recibo || 'não cadastrado'}, transmitido em ${siope?.dataTransmissao || 'data não cadastrada'} (${siope?.periodoLabel || 'período não cadastrado'}).`,
        ...indicators,
        `O MDE e o percentual de remuneração apresentam diferenças entre as fontes; isso exige conferência da base, metodologia e versão dos demonstrativos e, isoladamente, não comprova erro ou irregularidade. VAAT Infantil e VAAT Capital coincidem nos percentuais informados. O SIOPE também registra Fomento ETI de ${siopeIndicators.fomentoEti4 ? formatPercent(siopeIndicators.fomentoEti4.apurado) : '—'}, sem indicador equivalente localizado no resumo do RREO.`,
        `Os limites publicados para VAAT Infantil diferem entre os demonstrativos (RREO ${formatPercent(rreoIndicators.infantilVaat50.minimo)}; SIOPE ${formatPercent(siopeIndicators.infantilVaat50?.exigido || 0)}); o percentual apurado de ${formatPercent(rreoIndicators.infantilVaat50.percentual)} supera ambos.`,
        ``,
        `3. CRUZAMENTO COM OS DOCUMENTOS APRESENTADOS AO CONSELHO:`,
        lastAttachedAta
          ? `Última Ata anexada considerada: ${lastAttachedAta.competenciaLabel || lastAttachedAta.arquivo} — reunião em ${lastAttachedAta.dataReuniao || 'data não informada'}.`
          : `Não há Ata anexada identificada para comparação.`,
        openingBalanceMatches
          ? `Conciliação direta: o saldo final de setembro registrado na Ata (${formatBRL(septemberAta.saldoAcumulado)}) coincide com o saldo anterior da prestação de contas de outubro (${formatBRL(octoberAccounting.saldoAnterior)}).`
          : `Conciliação setembro–outubro: não foi possível confirmar igualdade entre o saldo da Ata de setembro e o saldo anterior da prestação de contas de outubro.`,
        octoberAtaAttached
          ? `Ata de outubro consta anexada; verificar sua deliberação para confirmar a apreciação dos dados posteriores.`
          : `A Ata assinada de outubro não consta anexada. O RREO foi publicado em ${rreo.dataPublicacao} e o SIOPE foi transmitido após a reunião registrada na Ata de setembro; a base disponível não comprova que esses dois relatórios já foram apresentados ou aprovados pelo Conselho.`,
        ``,
        `4. LIMITES E ENCAMINHAMENTOS:`,
        `O RREO cobre execução acumulada até ${rreo.dataReferencia}; não é a prestação anual encerrada. A página municipal de Contas de Governo consultada não lista PCG do exercício de 2026: ${rreo.contasDeGovernoUrl}.`,
        `Tratar diferenças de percentual como ponto de conciliação, não como erro confirmado. Conferir os demonstrativos analíticos e as respectivas bases de cálculo; submeter o RREO e o recibo SIOPE do 5º bimestre ao Conselho e registrar a deliberação na Ata correspondente.`,
        `Fontes: ${rreo.url} | ${rreo.arquivoUrl} | recibo SIOPE nº ${siope?.recibo || 'não cadastrado'} (${siope?.arquivo || 'documento não cadastrado'}).`
      ].join('\n');
    }

    function buildLocalCrossAuditText() {
      const latestMonth = getLatestAddedMonth();
      const rows = MESES.filter(month => appState.contadoria[month.num] || appState.atas[month.num]).map(month => {
        const c = appState.contadoria[month.num];
        const a = appState.atas[month.num];
        if (!c || !a) {
          const side = c ? 'Contadoria cadastrada; Ata ainda não informada.' : 'Ata cadastrada; demonstrativo da Contadoria ainda não informado.';
          return `• ${month.nome}/2026: PENDÊNCIA DOCUMENTAL — ${side}`;
        }
        const receitaC = ['receitaFundeb','complementoVAAT','complementoVAAF','complementoVAAR','outrasReceitas','aplicacoes']
          .reduce((sum, key) => sum + Number(c[key] || 0), 0);
        const receitaA = ['receitaFundeb','complementoVAAT','complementoVAAF','complementoVAAR','outrasReceitas','aplicacoes']
          .reduce((sum, key) => sum + Number(a[key] || 0), 0);
        const differences = [
          Math.abs(Number(c.despesasMes || 0) - Number(a.despesasMes || 0)),
          Math.abs(Number(c.saldoAcumulado || 0) - Number(a.saldoAcumulado || 0)),
          Math.abs(receitaC - receitaA)
        ];
        const largestDifference = Math.max(...differences);
        return largestDifference > FINANCIAL_COMPARISON_TOLERANCE_BRL
          ? `• ${month.nome}/2026: DIVERGÊNCIA — Maior diferença entre receita, despesas e saldo: ${formatBRL(largestDifference)}. Recomenda-se conferir os documentos originais.`
          : `• ${month.nome}/2026: CONFORME — Receitas ${formatBRL(receitaC)} | Despesas ${formatBRL(c.despesasMes)} | Saldo ${formatBRL(c.saldoAcumulado)}.`;
      });
      return [
        `RELATÓRIO ANALÍTICO DE CRUZAMENTO E INCONSISTÊNCIAS — CONTADORIA × ATAS CACS-FUNDEB (JAN–${MESES[latestMonth - 1].sigla.toUpperCase()}/2026)`,
        ``,
        `1. ESCOPO DA AUDITORIA AUTOMATIZADA:`,
        `Dados incluídos até o último mês cadastrado: ${MESES[latestMonth - 1].nome}/2026. A comparação considera apenas os dados disponíveis na base local e não substitui a conferência dos documentos originais.`,
        ``,
        `2. RESULTADO DA PARIDADE MÊS A MÊS:`,
        ...rows,
        ``,
        `Última competência identificada na base: ${MESES[latestMonth - 1].nome}/2026.`
      ].join('\n');
    }

    function buildLocalAnnualParecerText() {
      const t = getTotals();
      const ultimoMes = getLatestAddedMonth();
      const ultimoMesContadoria = t.ultimoMes;
      const mesLabel = MESES[ultimoMes - 1].nome.toUpperCase();
      const saldoDate = ultimoMesContadoria
        ? `${String(new Date(2026, ultimoMesContadoria, 0).getDate()).padStart(2, '0')}/${String(ultimoMesContadoria).padStart(2, '0')}/2026`
        : 'não informado';
      return [
        `PARECER PRELIMINAR ANUAL DO CACS-FUNDEB — EXERCÍCIO 2026 (DADOS CONSOLIDADOS ATÉ ${mesLabel}/2026)`,
        `Município de Russas - CE • Conselho Municipal de Educação (CMER) • Câmara do FUNDEB`,
        ``,
        `1. FUNDAMENTAÇÃO LEGAL:`,
        `Em cumprimento ao disposto no art. 33 da Lei Federal nº 14.113, de 25 de dezembro de 2020, e no art. 212-A da Constituição Federal, a Câmara de Acompanhamento e Controle Social do FUNDEB (CACS-FUNDEB) de Russas - CE procedeu à análise sistemática dos demonstrativos contábeis, extratos bancários (DAF Banco do Brasil), recibos do SIOPE/FNDE (1º ao 5º Bimestre) e atas das reuniões ordinárias.`,
        ``,
        `2. SÍNTESE DA EXECUÇÃO FINANCEIRA (JAN–${MESES[ultimoMes - 1].sigla.toUpperCase()}/2026):`,
        `• Receita Total do FUNDEB: ${formatBRL(t.receitaTotal)}`,
        `• Aplicação na Remuneração dos Profissionais da Educação Básica (70%): ${formatBRL(t.ap70)}`,
        `• Aplicação em Demais Ações de Manutenção e Desenvolvimento do Ensino (30%): ${formatBRL(t.ap30)}`,
        `• Despesas Totais Executadas: ${formatBRL(t.despesas)}`,
        `• Saldo Financeiro da Contadoria até ${saldoDate}: ${formatBRL(t.saldoFinal)}`,
        ...(t.incompleteBreakdownMonths.length
          ? [`• Ressalva de completude: a Ata de Setembro/2026 não discrimina as despesas 70%/30%; os acumulados desses indicadores são parciais.`]
          : []),
        ``,
        `3. RECOMENDAÇÕES E CONCLUSÃO:`,
        `Recomenda-se conferir as divergências apontadas no relatório cruzado, completar a documentação faltante até ${mesLabel}/2026 e acompanhar o cumprimento dos indicadores legais com base nos recibos oficiais do SIOPE/FNDE. Este parecer consolida os dados cadastrados até ${mesLabel}/2026; a deliberação final depende da conferência dos documentos originais pelo Conselho.`
      ].join('\n');
    }

    async function generateBalanceteAndReportsAI() {
      showToast('Gerando Balancete Consolidado e Relatórios Cruzados via IA...');
      const previousBalancete = appState.balanceteIA;
      const previousCrossReport = appState.relatorioCruzadoIA;
      const previousAnnualParecer = appState.parecerAnual;
      const t = getTotals();
      const monthLabel = MESES[(t.ultimoMes || getLatestAddedMonth()) - 1].nome;
      const aiText = await callAuditAI(`Gere um Balancete Consolidado técnico e formal do FUNDEB de Russas - CE, com dados de Janeiro a ${monthLabel}/2026. Base JSON: ${JSON.stringify(buildAIAuditDataset())}. Apresente receita, complementos VAAT/VAAF/VAAR, despesas 70%, despesas 30%, saldo, indicadores legais e diagnóstico dos riscos documentais. Use somente os dados fornecidos.`);
      appState.balanceteIA = aiText || buildLocalBalanceteText();
      const crossText = await callAuditAI(`Elabore diagnóstico de auditoria cruzando Contadoria × Atas em Russas - CE, de Janeiro até ${MESES[getLatestAddedMonth() - 1].nome}/2026. Base JSON: ${JSON.stringify(buildAIAuditDataset())}. Identifique divergências, pendências, impacto financeiro, causa provável e providência recomendada.`);
      appState.relatorioCruzadoIA = crossText || buildLocalCrossAuditText();
      appState.parecerAnual = buildLocalAnnualParecerText();
      await Promise.all([
        prepareDocumentForPublication('balancete', previousBalancete, appState.balanceteIA),
        prepareDocumentForPublication('cruzado', previousCrossReport, appState.relatorioCruzadoIA),
        prepareDocumentForPublication('parecer_anual', previousAnnualParecer, appState.parecerAnual)
      ]);
      saveState();
      renderAll();
      openOfficialReport('balancete');
      showToast('Balancete Consolidado e Relatórios IA gerados e abertos no Papel Timbrado A4!');
    }

    async function generateCrossAuditReportAI() {
      showToast('Executando auditoria cruzada IA (Contadoria × Atas)...');
      const previousReport = appState.relatorioCruzadoIA;
      const aiText = await callAuditAI(`Elabore relatório formal de cruzamento Contadoria × Atas do CACS-FUNDEB de Russas - CE, de Janeiro até ${MESES[getLatestAddedMonth() - 1].nome}/2026. Base JSON: ${JSON.stringify(buildAIAuditDataset())}. Se houver diferença, calcule diferença absoluta, classifique como conformidade, erro material ou pendência documental e indique diligência necessária. Não alegue fatos fora da base.`);
      appState.relatorioCruzadoIA = aiText || buildLocalCrossAuditText();
      await prepareDocumentForPublication('cruzado', previousReport, appState.relatorioCruzadoIA);
      saveState();
      renderCruzamentoTab();
      showToast('Relatório Cruzado de Inconsistências atualizado!');
    }

    async function generateRreoComparisonAI() {
      showToast('Pesquisando fontes oficiais de 2026 e comparando RREO, SIOPE e documentos do CACS...');
      const previousReport = appState.rreoComparativoIA;
      const currentDate = new Date().toLocaleDateString('pt-BR');
      const prompt = `Você é auditor técnico do CACS-FUNDEB de Russas - CE. Data da consulta: ${currentDate}. Use a ferramenta Google Search para pesquisar atualizações do exercício de 2026 em fontes oficiais, priorizando russas.ce.gov.br, fnde.gov.br/siope, fnde.gov.br, demonstrativos.apps.bb.com.br e tce.ce.gov.br. Confirme o município por Russas-CE/código IBGE 231180 e descarte resultados de Nova Russas-CE/código 411800. Compare os documentos públicos localizados com o RREO, SIOPE, Contadoria e Atas incluídos na base JSON. Organize em: (1) dados oficiais mais recentes e período de referência; (2) comparação dos indicadores RREO × SIOPE, calculando diferenças em pontos percentuais; (3) confronto com valores e deliberações das Atas/Contadoria, separando pendências documentais de divergências verificadas; (4) encaminhamentos ao Conselho; (5) fontes com URL e data. Trate dados encontrados na web como evidência a conferir, não como aprovação do Conselho. Não declare irregularidade com base apenas em percentuais diferentes: verifique metodologia, denominador, competência e data de atualização. Não invente dados, não substitua os documentos cadastrados e identifique claramente informações não confirmadas. Base documental cadastrada: ${JSON.stringify(buildAIAuditDataset())}`;
      const selectedProvider = localStorage.getItem(AI_PROVIDER_STORAGE) || 'gemini';
      const aiText = selectedProvider === 'copilot' ? null : await callGeminiAPI(buildDocumentQualityPrompt(prompt), true);
      appState.rreoComparativoIA = aiText || buildLocalRreoComparisonText();
      appState.rreoComparativoVersion = RREO_COMPARISON_VERSION;
      appState.rreoComparativoManual = false;
      await prepareDocumentForPublication('rreo_comparativo', previousReport, appState.rreoComparativoIA);
      saveState();
      renderAll();
      const selector = document.getElementById('report-doc-selector');
      if (selector) {
        selector.value = 'rreo_comparativo';
        renderA4Preview();
      }
      if (aiText) {
        showToast('Pesquisa oficial e comparativo atualizados com o Gemini.');
      } else if (selectedProvider === 'copilot') {
        showToast('Comparativo local atualizado. Para pesquisar a web, selecione Gemini ou Dual.');
      } else {
        showToast('Comparativo local atualizado; a pesquisa web por IA não foi concluída.');
      }
    }

    async function generateMonthlyParecerAI() {
      const m = getLatestAddedMonth();
      setFormField(['parecer-mes-select'], String(m));
      const nomeMes = MESES[m - 1].nome;
      const c = appState.contadoria[m] || {};
      const a = appState.atas[m];
      if (!Object.keys(c).length && !a) {
        showToast('Ainda não há dados salvos para gerar o parecer mensal.');
        return;
      }
      showToast(`Gerando Parecer Mensal de ${nomeMes}/2026 com IA...`);
      const previousReport = appState.pareceresMensais[m];

      const aiText = await callAuditAI(`Redija parecer técnico mensal formal do CACS-FUNDEB / CMER de Russas - CE para a última competência cadastrada, ${nomeMes}/2026. Base JSON da competência: ${JSON.stringify({ contadoria: Object.keys(c).length ? c : null, ata: a || null, totais: getTotals() })}. Estruture fundamentação legal, análise financeira, resultado do cruzamento, diagnóstico, ressalvas e conclusão. Não invente documentos ou valores.`);
      if (aiText) {
        appState.pareceresMensais[m] = aiText;
      } else {
        appState.pareceresMensais[m] = buildLocalMonthlyParecerText(m);
      }
      await prepareDocumentForPublication(`parecer_mensal_${m}`, previousReport, appState.pareceresMensais[m]);
      saveState();
      loadMonthlyParecerEditor();
      showToast(`Parecer Mensal de ${nomeMes}/2026 gerado!`);
    }

    async function generateAnnualParecerAI() {
      showToast('Gerando Parecer Anual Preliminar com IA...');
      const previousReport = appState.parecerAnual;
      const t = getTotals();
      const aiText = await callAuditAI(`Redija um parecer anual PRELIMINAR do CACS-FUNDEB / CMER de Russas - CE para o exercício de 2026, com dados acumulados somente até ${MESES[getLatestAddedMonth() - 1].nome}/2026. Não trate o exercício como encerrado e não recomende aprovação final. Inclua fundamentação pertinente, síntese financeira, indicadores disponíveis, diagnóstico documental, recomendações e conclusão preliminar, explicitando o que ainda falta para deliberação final. Base JSON: ${JSON.stringify(buildAIAuditDataset())}.`);
      appState.parecerAnual = aiText || buildLocalAnnualParecerText();
      await prepareDocumentForPublication('parecer_anual', previousReport, appState.parecerAnual);
      saveState();
      const ed = document.getElementById('parecer-anual-editor');
      if (ed) ed.value = appState.parecerAnual;
      showToast('Parecer Anual Preliminar atualizado!');
    }
