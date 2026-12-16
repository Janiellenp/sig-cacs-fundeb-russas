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
        out.innerHTML = aiReply.replace(/\n/g, '<br/>');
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
        return largestDifference > 0.05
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
        `PARECER CONCLUSIVO ANUAL DO CACS-FUNDEB — EXERCÍCIO 2026 (DADOS CONSOLIDADOS ATÉ ${mesLabel}/2026)`,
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
      const t = getTotals();
      const monthLabel = MESES[(t.ultimoMes || getLatestAddedMonth()) - 1].nome;
      const aiText = await callAuditAI(`Gere um Balancete Consolidado técnico e formal do FUNDEB de Russas - CE, com dados de Janeiro a ${monthLabel}/2026. Base JSON: ${JSON.stringify(buildAIAuditDataset())}. Apresente receita, complementos VAAT/VAAF/VAAR, despesas 70%, despesas 30%, saldo, indicadores legais e diagnóstico dos riscos documentais. Use somente os dados fornecidos.`);
      appState.balanceteIA = aiText || buildLocalBalanceteText();
      const crossText = await callAuditAI(`Elabore diagnóstico de auditoria cruzando Contadoria × Atas em Russas - CE, de Janeiro até ${MESES[getLatestAddedMonth() - 1].nome}/2026. Base JSON: ${JSON.stringify(buildAIAuditDataset())}. Identifique divergências, pendências, impacto financeiro, causa provável e providência recomendada.`);
      appState.relatorioCruzadoIA = crossText || buildLocalCrossAuditText();
      appState.parecerAnual = buildLocalAnnualParecerText();
      saveState();
      renderAll();
      openOfficialReport('balancete');
      showToast('Balancete Consolidado e Relatórios IA gerados e abertos no Papel Timbrado A4!');
    }

    async function generateCrossAuditReportAI() {
      showToast('Executando auditoria cruzada IA (Contadoria × Atas)...');
      const aiText = await callAuditAI(`Elabore relatório formal de cruzamento Contadoria × Atas do CACS-FUNDEB de Russas - CE, de Janeiro até ${MESES[getLatestAddedMonth() - 1].nome}/2026. Base JSON: ${JSON.stringify(buildAIAuditDataset())}. Se houver diferença, calcule diferença absoluta, classifique como conformidade, erro material ou pendência documental e indique diligência necessária. Não alegue fatos fora da base.`);
      appState.relatorioCruzadoIA = aiText || buildLocalCrossAuditText();
      saveState();
      renderCruzamentoTab();
      showToast('Relatório Cruzado de Inconsistências atualizado!');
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

      const aiText = await callAuditAI(`Redija parecer técnico mensal formal do CACS-FUNDEB / CMER de Russas - CE para a última competência cadastrada, ${nomeMes}/2026. Base JSON da competência: ${JSON.stringify({ contadoria: Object.keys(c).length ? c : null, ata: a || null, totais: getTotals() })}. Estruture fundamentação legal, análise financeira, resultado do cruzamento, diagnóstico, ressalvas e conclusão. Não invente documentos ou valores.`);
      if (aiText) {
        appState.pareceresMensais[m] = aiText;
      } else {
        appState.pareceresMensais[m] = buildLocalMonthlyParecerText(m);
      }
      saveState();
      loadMonthlyParecerEditor();
      showToast(`Parecer Mensal de ${nomeMes}/2026 gerado!`);
    }

    async function generateAnnualParecerAI() {
      showToast('Gerando Parecer Conclusivo Anual com IA...');
      const t = getTotals();
      const aiText = await callAuditAI(`Redija o Parecer Conclusivo Anual do CACS-FUNDEB / CMER de Russas - CE (2026), consolidado até ${MESES[getLatestAddedMonth() - 1].nome}/2026. Base JSON: ${JSON.stringify(buildAIAuditDataset())}. Inclua fundamentação, síntese financeira, cumprimento dos 70%/30% e demais indicadores disponíveis, diagnóstico documental, recomendações e conclusão aprovar/aprovar com ressalvas/irregularidade, justificando apenas com os dados fornecidos.`);
      appState.parecerAnual = aiText || buildLocalAnnualParecerText();
      saveState();
      const ed = document.getElementById('parecer-anual-editor');
      if (ed) ed.value = appState.parecerAnual;
      showToast('Parecer Conclusivo Anual atualizado!');
    }

    const uploadedFileContext = {
      contadoria: null,
      atas: null,
      siope: null
    };

    const MAX_UPLOADED_TEXT_PREVIEW_CHARS = 24000;
    const MAX_STRUCTURED_EXTRACTION_TEXT_CHARS = 22000;
    const FORM_FIELD_HIGHLIGHT_DURATION_MS = 2200;
    const MONTH_PATTERNS = [
        { num: 9, rx: /\bSETEMBRO\b|\/09\/2026|\b09\.2026\b|\bSET\/2026\b/ },
        { num: 10, rx: /\bOUTUBRO\b|\/10\/2026|\b10\.2026\b|\bOUT\/2026\b/ },
        { num: 11, rx: /\bNOVEMBRO\b|\/11\/2026|\b11\.2026\b|\bNOV\/2026\b/ },
        { num: 12, rx: /\bDEZEMBRO\b|\/12\/2026|\b12\.2026\b|\bDEZ\/2026\b/ },
        { num: 8, rx: /\bAGOSTO\b|\/08\/2026|\b08\.2026\b/ },
        { num: 7, rx: /\bJULHO\b|\/07\/2026|\b07\.2026\b/ },
        { num: 6, rx: /\bJUNHO\b|\/06\/2026|\b06\.2026\b/ },
        { num: 5, rx: /\bMAIO\b|\/05\/2026|\b05\.2026\b/ },
        { num: 4, rx: /\bABRIL\b|\/04\/2026|\b04\.2026\b/ },
        { num: 3, rx: /\bMAR[ÇC]O\b|\/03\/2026|\b03\.2026\b/ },
        { num: 2, rx: /\bFEVEREIRO\b|\/02\/2026|\b02\.2026\b/ },
        { num: 1, rx: /\bJANEIRO\b|\/01\/2026|\b01\.2026\b/ }
    ];

    function findMonthsInText(text) {
      const source = (text || '').toUpperCase();
      return MONTH_PATTERNS.filter(pattern => pattern.rx.test(source)).map(pattern => pattern.num);
    }

    function detectMonthsFromFilename(filename) {
      return findMonthsInText(filename).sort((a, b) => a - b);
    }

    function detectMonthFromTextOrFilename(filename, text) {
      const combined = `${filename || ''} ${(text || '').slice(0, 3500)}`;
      return findMonthsInText(combined)[0] || null;
    }

    async function callCopilotStructuredExtraction(targetType, rawText, fileCtx) {
      const token = localStorage.getItem(COPILOT_KEY_STORAGE) || '';
      if (!token) return null;

      if (targetType === 'siope' &&
        (fileCtx?.mimeType === 'application/pdf' || fileCtx?.mimeType?.startsWith('image/')) &&
        !rawText.trim()) return null;

      const instruction = targetType === 'contadoria'
        ? `Extraia o demonstrativo contábil em JSON. Campos obrigatórios: mes (1 a 12), receitaFundeb, complementoVAAT, complementoVAAF, complementoVAAR, outrasReceitas, aplicacoes, saldoMes, despesasMes, saldoAcumulado, aplicacao30, aplicacao70. Todos os números devem ser números decimais em reais, sem texto, pontos de milhares ou símbolos. Use 0 quando o documento não informar.`
        : targetType === 'siope'
          ? `Extraia um recibo ou relatório oficial SIOPE/FNDE em JSON. Retorne bimestre (1 a 6), periodoLabel, municipio, cnpj, recibo, dataTransmissao, versaoSiope, codigoValidacao, observacao e indicadores com mde, magisterio70, capitalVaat15, infantilVaat50 e fomentoEti4. Cada indicador deve conter exigido e apurado como números percentuais, sem o sinal %. Leia o documento visualmente quando for digitalizado; não use os dados do aplicativo nem invente ou complete códigos, datas ou percentuais ausentes.`
        : `Extraia a Ata em JSON no formato {"registros":[...]}, com um registro por mês de competência (1 a 12) cujos dados financeiros estejam discriminados. Cada registro deve conter mes, receitaFundeb, complementoVAAT, complementoVAAF, complementoVAAR, outrasReceitas, aplicacoes, saldoMes, despesasMes, saldoAcumulado, aplicacao30, aplicacao70, dataReuniao, presidenta, deliberacao e observacoes. Extraia o nome da presidenta quando constar no documento; se ausente, deixe o campo vazio. Use números decimais em reais; não misture nem repita totais consolidados em competências distintas. O mês da reunião não é o mês de competência. Não invente valores e use 0 apenas quando o documento não informar o indicador.`;

      try {
        const res = await fetch('https://models.inference.ai.azure.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            temperature: 0,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: 'Você é extrator contábil. Retorne exclusivamente um objeto JSON válido. Não invente dados ausentes.' },
              { role: 'user', content: `${instruction}\nNome do arquivo: ${fileCtx?.fileName || 'texto_colado'}\nTipo: ${fileCtx?.mimeType || 'text/plain'}\n\nDocumento:\n${(rawText || '').slice(0, 30000)}` }
            ]
          })
        });
        if (!res.ok) return null;
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content || '';
        const clean = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
        return JSON.parse(clean);
      } catch (err) {
        console.warn('Copilot structured extraction:', err);
        return null;
      }
    }

    async function callStructuredExtraction(targetType, rawText, fileCtx) {
      const provider = localStorage.getItem(AI_PROVIDER_STORAGE) || 'gemini';
      if (provider === 'copilot') {
        const copilot = await callCopilotStructuredExtraction(targetType, rawText, fileCtx);
        return copilot ? { data: copilot, engine: 'GitHub Copilot / Models' } : null;
      }
      if (provider === 'dual') {
        const [gemini, copilot] = await Promise.all([
          callGeminiStructuredExtraction(targetType, rawText, fileCtx),
          callCopilotStructuredExtraction(targetType, rawText, fileCtx)
        ]);
        if (gemini && copilot) {
          if (targetType === 'siope') {
            const reconciled = { ...gemini, indicadores: { ...(gemini.indicadores || {}) } };
            const indicatorKeys = ['mde', 'magisterio70', 'capitalVaat15', 'infantilVaat50', 'fomentoEti4'];
            let conflictCount = 0;
            indicatorKeys.forEach(key => {
              const fromGemini = gemini.indicadores?.[key] || {};
              const fromCopilot = copilot.indicadores?.[key] || {};
              const indicator = { ...fromGemini };
              ['exigido', 'apurado'].forEach(field => {
                const first = Number(fromGemini[field]);
                const second = Number(fromCopilot[field]);
                if (Number.isFinite(first) && Number.isFinite(second) && Math.abs(first - second) >= 0.01) {
                  indicator[`_${field}_conflito`] = { gemini: first, copilot: second };
                  conflictCount += 1;
                }
              });
              reconciled.indicadores[key] = indicator;
            });
            return {
              data: { ...reconciled, _conflitos: conflictCount },
              engine: 'Duplo: Gemini + Copilot (valores Gemini para conferência)'
            };
          }
          if (targetType === 'atas') {
            const geminiRecords = Array.isArray(gemini.registros) ? gemini.registros : [gemini];
            const copilotRecords = Array.isArray(copilot.registros) ? copilot.registros : [copilot];
            const copilotByMonth = new Map(copilotRecords.map(record => [Number(record.mes), record]));
            const numericFields = ['receitaFundeb','complementoVAAT','complementoVAAF','complementoVAAR','outrasReceitas','aplicacoes','saldoMes','despesasMes','saldoAcumulado','aplicacao30','aplicacao70'];
            let conflictCount = 0;
            const registros = geminiRecords.map(record => {
              const copilotRecord = copilotByMonth.get(Number(record.mes));
              if (!copilotRecord) return record;
              const reconciledRecord = { ...record };
              numericFields.forEach(field => {
                const geminiValue = Number(record[field] || 0);
                const copilotValue = Number(copilotRecord[field] || 0);
                if (Math.abs(geminiValue - copilotValue) >= 0.01) {
                  reconciledRecord[`_${field}_conflito`] = { gemini: geminiValue, copilot: copilotValue };
                  conflictCount += 1;
                }
              });
              return reconciledRecord;
            });
            return {
              data: { registros, _conflitos: conflictCount },
              engine: 'Duplo: Gemini + Copilot (valores conciliados)'
            };
          }

          const reconciled = { ...gemini };
          const numericFields = ['mes','receitaFundeb','complementoVAAT','complementoVAAF','complementoVAAR','outrasReceitas','aplicacoes','saldoMes','despesasMes','saldoAcumulado','aplicacao30','aplicacao70'];
          numericFields.forEach(field => {
            const a = Number(gemini[field] || 0);
            const b = Number(copilot[field] || 0);
            reconciled[field] = Math.abs(a - b) < 0.01 ? a : a;
            if (Math.abs(a - b) >= 0.01) reconciled[`_${field}_conflito`] = { gemini: a, copilot: b };
          });
          reconciled._conflitos = numericFields.filter(field => reconciled[`_${field}_conflito`]).length;
          return { data: reconciled, engine: 'Duplo: Gemini + Copilot (valores conciliados)' };
        }
        if (gemini) return { data: gemini, engine: 'Gemini 4 Hydrogen' };
        if (copilot) return { data: copilot, engine: 'GitHub Copilot / Models' };
        return null;
      }
      const gemini = await callGeminiStructuredExtraction(targetType, rawText, fileCtx);
      return gemini ? { data: gemini, engine: 'Gemini 4 Hydrogen' } : null;
    }

    function setExtractorStatus(targetType, htmlMsg) {
      if (targetType === 'siope') {
        const status = document.getElementById('siope-extract-status');
        if (status) status.innerHTML = htmlMsg;
        return;
      }
      const el = document.getElementById(targetType === 'contadoria' ? 'cont-extract-status' : 'ata-extract-status');
      if (!el) return;
      const checkboxId = targetType === 'contadoria' ? 'cont-auto-sync' : 'ata-auto-sync';
      const checkedAttr = document.getElementById(checkboxId)?.checked !== false ? 'checked' : '';
      const labelText = 'Atualizar aplicativo com os dados extra\u00eddos';
      el.innerHTML = `
        <span>${htmlMsg}</span>
        <label style="display:inline-flex; align-items:center; gap:5px; font-weight:700; cursor:pointer;">
          <input type="checkbox" id="${checkboxId}" ${checkedAttr} />
          <span>${labelText}</span>
        </label>
      `;
    }

    function readFileAsBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const base64 = result.includes(',') ? result.split(',')[1] : result;
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    async function extractTextFromPDFBuffer(arrayBuffer) {
      try {
        if (typeof pdfjsLib === 'undefined') return '';
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, disableWorker: true });
        const pdf = await loadingTask.promise;
        let fullText = '';
        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          // Agrupa itens por linha (coordenada Y) para preservar "Descrição ... R$ Valor"
          const linesMap = {};
          content.items.forEach(it => {
            const y = Math.round((it.transform?.[5] || 0) / 4) * 4;
            if (!linesMap[y]) linesMap[y] = [];
            linesMap[y].push({ x: it.transform?.[4] || 0, str: it.str });
          });
          const sortedYs = Object.keys(linesMap).map(Number).sort((a, b) => b - a);
          const pageLines = sortedYs.map(y =>
            linesMap[y].sort((a, b) => a.x - b.x).map(item => item.str).join(' ')
          );
          fullText += `\n[Página ${p}]\n${pageLines.join('\n')}`;
        }
        return fullText.trim();
      } catch (err) {
        console.warn('PDF.js fallback:', err);
        return '';
      }
    }

    async function extractTextFromDOCXBuffer(arrayBuffer) {
      if (typeof JSZip === 'undefined') return '';
      try {
        const zip = await JSZip.loadAsync(arrayBuffer);
        const documentXml = await zip.file('word/document.xml')?.async('text');
        if (!documentXml) return '';
        const parser = new DOMParser();
        const xml = parser.parseFromString(documentXml, 'application/xml');
        const paragraphs = Array.from(xml.getElementsByTagName('w:p'));
        return paragraphs.map(p =>
          Array.from(p.getElementsByTagName('w:t')).map(t => t.textContent || '').join('')
        ).filter(Boolean).join('\n');
      } catch (err) {
        console.warn('DOCX text extraction:', err);
        return '';
      }
    }

    function extractTextFromSpreadsheetBuffer(arrayBuffer) {
      if (typeof XLSX === 'undefined') return '';
      try {
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        return workbook.SheetNames.map(sheetName => {
          const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, raw: false, defval: '' });
          return `[Planilha: ${sheetName}]\n${rows.map(row => row.join('\t')).join('\n')}`;
        }).join('\n\n');
      } catch (err) {
        console.warn('Spreadsheet text extraction:', err);
        return '';
      }
    }

    async function handleFileUploadExtract(event, targetType) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const isCont = targetType === 'contadoria';
      const isSiope = targetType === 'siope';
      const textBox = document.getElementById(isSiope ? 'siope-raw-text' : (isCont ? 'cont-raw-text' : 'ata-raw-text'));
      const safeFileName = typeof escapeHTML === 'function' ? escapeHTML(file.name) : file.name;
      setExtractorStatus(targetType, `<i class="fa-solid fa-spinner fa-spin"></i> Lendo arquivo <strong>${safeFileName}</strong> ${isSiope ? 'e extraindo indicadores SIOPE com IA...' : 'e extraindo os 11 indicadores com IA...'}`);

      try {
        const base64Data = await readFileAsBase64(file);
        const mimeType = file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'text/plain');
        const lowerName = file.name.toLowerCase();
        let extractedText = '';
        let pageCount = 0;

        if (lowerName.endsWith('.pdf') || mimeType === 'application/pdf') {
          const arrayBuffer = await file.arrayBuffer();
          extractedText = await extractTextFromPDFBuffer(arrayBuffer);
          pageCount = (extractedText.match(/^\[Página \d+\]$/gm) || []).length;
        } else if (lowerName.endsWith('.docx') || lowerName.endsWith('.doc')) {
          const arrayBuffer = await file.arrayBuffer();
          extractedText = await extractTextFromDOCXBuffer(arrayBuffer);
          if (!extractedText) extractedText = `[Documento Word anexado: ${file.name}. Use a leitura IA para inspecionar o conteúdo.]`;
        } else if (/\.(xlsx|xls)$/.test(lowerName)) {
          const arrayBuffer = await file.arrayBuffer();
          extractedText = extractTextFromSpreadsheetBuffer(arrayBuffer);
        } else if (!mimeType.startsWith('image/')) {
          extractedText = await file.text();
        }

        uploadedFileContext[targetType] = {
          fileName: file.name,
          mimeType,
          base64Data,
          pageCount,
          extractedText
        };
        if (isSiope) {
          uploadedFileContext.siope.reportId = registerSiopeUpload(uploadedFileContext.siope);
        }

        if (textBox) {
          textBox.value = extractedText
            ? extractedText.slice(0, MAX_UPLOADED_TEXT_PREVIEW_CHARS)
            : `[Arquivo PDF/Imagem anexado: ${file.name} — Leitura multimodal direta via IA Gemini]`;
        }

        if (lowerName.endsWith('.pdf')) {
          setExtractorStatus(targetType, extractedText
            ? `<i class="fa-solid fa-circle-check" style="color:var(--success);"></i> PDF carregado: <strong>${file.name}</strong> — ${extractedText.length.toLocaleString('pt-BR')} caracteres extraídos. Pronto para leitura pela IA.`
            : `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> PDF carregado, mas o texto não pôde ser extraído localmente. Se estiver escaneado, configure uma IA com suporte multimodal e envie novamente.`);
        }

        const detectedMonth = isSiope ? null : detectMonthFromTextOrFilename(file.name, extractedText);
        if (detectedMonth) {
          setFormField([isCont ? 'cont-mes' : 'ata-mes'], String(detectedMonth));
        }

        if (!isCont && !isSiope) {
          const monthForCard = detectedMonth || Number(getFormField(['ata-mes'], '8'));
          registerAtaUploadCard(monthForCard, uploadedFileContext.atas);
        }

        await extractDataWithAI(targetType, true);
      } catch (err) {
        console.error(err);
        setExtractorStatus(targetType, `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> Falha ao ler "${file.name}". Verifique o arquivo.`);
        showToast('Erro ao processar o arquivo enviado.');
      } finally {
        event.target.value = '';
      }
    }

    async function callGeminiStructuredExtraction(targetType, rawText, fileCtx) {
      const apiKey = localStorage.getItem(API_KEY_STORAGE) || '';
      if (!apiKey) return null;
      if (targetType === 'siope' && fileCtx?.mimeType?.startsWith('image/') && !fileCtx.base64Data) return null;
      const instruction = targetType === 'contadoria'
        ? `Você é o auditor e extrator contábil oficial do CACS-FUNDEB de Russas - CE (Lei nº 14.113/2020). Analise o documento da Prestação de Contas / Relatório do FUNDEB (e DAF Banco do Brasil, se houver) e extraia com precisão numérica exata (em reais, ponto decimal) os 11 indicadores obrigatórios e o mês de competência (1 a 12, sendo Janeiro=1 ... Agosto=8, Setembro=9, Outubro=10, Novembro=11, Dezembro=12):
1. receitaFundeb: Transferências de Recurso do FUNDEB (código 001.7.5.1.50 ou equivalente).
2. complementoVAAT: Transferências de Complementação da União ao FUNDEB VAAT (001.7.1.5.50).
3. complementoVAAF: Transferências de Complementação da União ao FUNDEB VAAF (001.7.1.5.51).
4. complementoVAAR: Transferências de Complementação da União ao FUNDEB VAAR (001.7.1.5.52).
5. outrasReceitas: Outras Receitas / Restituições / FUNDEB-ETI (001.9.2.2.99, 001.7.1.5.53, etc.).
6. aplicacoes: Aplicações ¹ / Rendimentos de Depósitos Bancários Vinculados ao FUNDEB (001.3.2.1.01).
7. saldoMes: Resultado financeiro líquido do mês (Total das Receitas do FUNDEB menos Total das Despesas do FUNDEB no mês; pode ser negativo se despesas superarem receitas).
8. despesasMes: Total das Despesas do FUNDEB no mês (70% + 30% + Extraorçamentárias + Restos a Pagar - Estornos, conforme linha "Total das Despesas do FUNDEB").
9. saldoAcumulado: Saldo final da conta FUNDEB no último dia do mês vigente (ex.: "Saldo em 30/09/2026" ou "Saldo em 31/08/2026").
10. aplicacao30: Total de Despesas FUNDEB 30% (MDE).
11. aplicacao70: Total de Despesas FUNDEB 70% (Remuneração Profissionais da Educação).
Retorne APENAS JSON válido conforme o schema.`
        : targetType === 'siope'
          ? `Você é um extrator documental do SIOPE/FNDE. Leia o recibo oficial ou relatório anexado, inclusive texto, tabelas, imagens e páginas digitalizadas, e retorne somente um JSON válido conforme o schema. Extraia o número do bimestre do exercício 2026 (1–6), descrição do período, município, CNPJ, número do recibo, data e horário de transmissão, versão SIOPE, código de validação e observação/parecer. Para cada indicador (MDE, Magistério 70%, Capital VAAT 15%, Educação Infantil VAAT e Fomento ETI), extraia os percentuais exigido e apurado como números, sem o símbolo %. Leia os valores do arquivo anexado, não use dados externos ou valores de outros bimestres. Não invente nem infira campos que não estejam legíveis; quando não conseguir confirmar qualquer indicador ou o número do recibo/código, use null para o campo ausente.`
        : `Você é o extrator oficial de Atas do CACS-FUNDEB / CMER de Russas - CE. Analise o documento inteiro e retorne um objeto JSON com "registros", contendo um registro para cada mês de competência (1 a 12) que tenha valores financeiros discriminados. Extraia os 11 indicadores financeiros, a data da reunião, o nome da presidenta quando informado, a deliberação e as observações. Em atas consolidadas, separe os valores de cada mês em seu próprio registro, sem somar, dividir ou repetir valores entre meses. A competência é o mês analisado, não a data da reunião (por exemplo, uma reunião em abril pode deliberar sobre janeiro e fevereiro). Não invente dados; use 0 para indicador não informado e retorne registros vazio se não houver competência financeira identificável.`;

      const input = [{
type: 'text',
text: `${instruction}\n\nNome do arquivo: ${fileCtx?.fileName || 'texto_colado'}\n\nTexto extraído:\n${(rawText || '').slice(0, MAX_STRUCTURED_EXTRACTION_TEXT_CHARS)}`
      }];
      if (fileCtx?.base64Data && typeof fileCtx.mimeType === 'string') {
if (fileCtx.mimeType === 'application/pdf') {
  input.push({ type: 'document', data: fileCtx.base64Data, mime_type: fileCtx.mimeType });
} else if (fileCtx.mimeType.startsWith('image/')) {
  input.push({ type: 'image', data: fileCtx.base64Data, mime_type: fileCtx.mimeType });
}
      }

      const ataRecordSchema = {
type: 'object',
        properties: {
  mes: { type: 'integer' },
  receitaFundeb: { type: 'number' },
  complementoVAAT: { type: 'number' },
  complementoVAAF: { type: 'number' },
  complementoVAAR: { type: 'number' },
  outrasReceitas: { type: 'number' },
  aplicacoes: { type: 'number' },
  saldoMes: { type: 'number' },
  despesasMes: { type: 'number' },
  saldoAcumulado: { type: 'number' },
  aplicacao30: { type: 'number' },
  aplicacao70: { type: 'number' },
  dataReuniao: { type: 'string' },
  presidenta: { type: 'string' },
  deliberacao: { type: 'string' },
  observacoes: { type: 'string' }
        },
        required: ['mes', 'receitaFundeb', 'complementoVAAT', 'complementoVAAF', 'complementoVAAR', 'outrasReceitas', 'aplicacoes', 'saldoMes', 'despesasMes', 'saldoAcumulado', 'aplicacao30', 'aplicacao70']
      };
      const siopeIndicatorSchema = {
        type: 'object',
        properties: {
          exigido: { type: 'number' },
          apurado: { type: 'number' }
        },
      };
      const siopeResponseSchema = {
        type: 'object',
        properties: {
          bimestre: { type: 'integer' },
          periodoLabel: { type: 'string' },
          municipio: { type: 'string' },
          cnpj: { type: 'string' },
          recibo: { type: 'string' },
          dataTransmissao: { type: 'string' },
          versaoSiope: { type: 'string' },
          codigoValidacao: { type: 'string' },
          observacao: { type: 'string' },
          indicadores: {
            type: 'object',
            properties: {
              mde: siopeIndicatorSchema,
              magisterio70: siopeIndicatorSchema,
              capitalVaat15: siopeIndicatorSchema,
              infantilVaat50: siopeIndicatorSchema,
              fomentoEti4: siopeIndicatorSchema
            },
          }
        }
      };
      const responseSchema = targetType === 'siope'
        ? siopeResponseSchema
        : targetType === 'atas'
        ? {
    type: 'object',
            properties: {
      registros: { type: 'array', items: ataRecordSchema }
            },
            required: ['registros']
          }
        : ataRecordSchema;

      const payload = {
model: 'gemini-4-hydrogen',
input,
store: false,
response_format: {
  type: 'text',
  mime_type: 'application/json',
  schema: responseSchema
}
      };

      const url = 'https://generativelanguage.googleapis.com/v1/interactions';
      for (let attempt = 0; attempt <= AI_RETRY_DELAYS_MS.length; attempt++) {
try {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
      'Api-Revision': '2026-05-20'
    },
    body: JSON.stringify(payload)
  });
  if (res.ok) {
    const result = await res.json();
    const jsonText = getGeminiInteractionText(result);
    if (jsonText) return JSON.parse(jsonText);
  }
  if (res.status !== 429 && res.status < 500) break;
} catch (e) {
  // Tenta novamente em erros transitórios.
}
if (attempt < AI_RETRY_DELAYS_MS.length) {
  await new Promise(r => setTimeout(r, AI_RETRY_DELAYS_MS[attempt]));
        }
      }
      return null;
    }

    function parseLocal11Fields(rawText, targetType, fallbackMonth) {
      // Remove códigos contábeis estruturados (ex: 001.7.5.1.50.0.1.00.00.00 ou 3.1.90.04.00) para não confundir com valores em R$
      const sanitized = (rawText || '')
        .replace(/\b\d{3}\.\d\.\d\.\d{2}\.\d\.\d\.\d{2}\.\d{2}\.\d{2}\b/g, ' ')
        .replace(/\b\d\.\d\.\d{2}\.\d{2}\.\d{2}\b/g, ' ');

      const BRL_NUM = '(\\d{1,3}(?:\\.\\d{3})*,\\d{2})';
      const findVal = (regexList) => {
        for (const rx of regexList) {
          const m = sanitized.match(rx);
          if (m && m[1]) {
            const parsed = parseCurrencyInput(m[1]);
            if (parsed > 0) return parsed;
          }
        }
        return 0;
      };

      const detectedMes = detectMonthFromTextOrFilename('', rawText) || fallbackMonth;

      const receitaFundeb = findVal([
        new RegExp(`Transfer[êe]ncias de Recurso do FUNDEB[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`${BRL_NUM}[^\\d\\n]{0,30}Transfer[êe]ncias de Recurso do FUNDEB`, 'i'),
        new RegExp(`RECEITA DO FUNDEB[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i')
      ]);
      const complementoVAAT = findVal([
        new RegExp(`Complementa[çc][ãa]o da Uni[ãa]o ao FUNDEB VAAT[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`${BRL_NUM}[^\\d\\n]{0,30}Complementa[çc][ãa]o da Uni[ãa]o ao FUNDEB VAAT`, 'i'),
        new RegExp(`COMPLEMENTA[ÇC][ÃA]O?\\s*(?:FUNDEB[\\s-]*)?VAAT[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i'),
        new RegExp(`COMPL\\s+VAAT[^\\d\\n]{0,30}${BRL_NUM}`, 'i')
      ]);
      const complementoVAAF = findVal([
        new RegExp(`Complementa[çc][ãa]o da Uni[ãa]o ao FUNDEB VAAF[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`${BRL_NUM}[^\\d\\n]{0,30}Complementa[çc][ãa]o da Uni[ãa]o ao FUNDEB VAAF`, 'i'),
        new RegExp(`COMPLEMENTA[ÇC][ÃA]O?\\s*(?:FUNDEB[\\s-]*)?VAAF[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i'),
        new RegExp(`COMPL\\s+VAAF[^\\d\\n]{0,30}${BRL_NUM}`, 'i')
      ]);
      const complementoVAAR = findVal([
        new RegExp(`Complementa[çc][ãa]o da Uni[ãa]o ao FUNDEB VAAR[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`COMPLEMENTA[ÇC][ÃA]O?\\s*(?:FUNDEB[\\s-]*)?VAAR[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i')
      ]);
      const outrasReceitas = findVal([
        new RegExp(`Outras Restitui[çc][õo]es[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`FUNDEB\\s*ETI[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`OUTRAS RECEITAS[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i')
      ]);
      const aplicacoes = findVal([
        new RegExp(`Rem\\.\\s*de\\s*Dep\\.\\s*Banc\\.[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`${BRL_NUM}[^\\d\\n]{0,30}Rem\\.\\s*de\\s*Dep\\.\\s*Banc\\.`, 'i'),
        new RegExp(`RENDIMENTOS\\s*(?:DA\\s*APLICA[ÇC][ÃA]O|FINANCEIROS)?[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i')
      ]);
      const despesasMes = findVal([
        new RegExp(`Total das Despesas do FUNDEB[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`${BRL_NUM}[^\\d\\n]{0,30}Total das Despesas do FUNDEB`, 'i'),
        new RegExp(`DESPESAS GERAIS(?:\\s+DE\\s+[A-ZÇÃÕ]+)?[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i'),
        new RegExp(`TOTAL DAS DESPESAS FUNDEB[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i')
      ]);
      const aplicacao70 = findVal([
        new RegExp(`Total de Despesas FUNDEB 70%[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`${BRL_NUM}[^\\d\\n]{0,30}Total de Despesas FUNDEB 70%`, 'i'),
        new RegExp(`APLICA[ÇC][ÃA]O\\s*(?:DOS\\s*)?70%[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i')
      ]);
      const aplicacao30 = findVal([
        new RegExp(`Total de Despesas FUNDEB 30%[^\\d\\n]{0,40}${BRL_NUM}`, 'i'),
        new RegExp(`${BRL_NUM}[^\\d\\n]{0,30}Total de Despesas FUNDEB 30%`, 'i'),
        new RegExp(`APLICA[ÇC][ÃA]O\\s*(?:DOS\\s*)?30%[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i')
      ]);

      // Captura o último "Saldo em DD/MM/2026" (saldo final até o mês vigente)
      let saldoAcumulado = 0;
      const saldoMatches = [...sanitized.matchAll(new RegExp(`Saldo em \\d{2}\\/\\d{2}\\/\\d{4}[^\\d\\n]{0,40}${BRL_NUM}`, 'gi'))];
      if (saldoMatches.length > 0) {
        saldoAcumulado = parseCurrencyInput(saldoMatches[saldoMatches.length - 1][1]);
      } else {
        saldoAcumulado = findVal([
          new RegExp(`SALDO FINAL[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i'),
          new RegExp(`SALDO AT[ÉE] O M[ÊE]S[:\\s-]*R?\\$?\\s*${BRL_NUM}`, 'i')
        ]);
      }

      const totalRec = receitaFundeb + complementoVAAT + complementoVAAF + complementoVAAR + outrasReceitas + aplicacoes;
      const saldoMes = Number((totalRec - despesasMes).toFixed(2));

      return {
        mes: detectedMes,
        receitaFundeb,
        complementoVAAT,
        complementoVAAF,
        complementoVAAR,
        outrasReceitas,
        aplicacoes,
        saldoMes,
        despesasMes,
        saldoAcumulado,
        aplicacao30,
        aplicacao70,
        dataReuniao: '',
        deliberacao: targetType === 'atas' ? `Aprovada em Ata (${MESES[detectedMes - 1].nome}/2026)` : '',
        observacoes: ''
      };
    }

    function highlightPopulatedFormFields(prefix) {
      const suffixes = ['mes', 'receita-fundeb', 'vaat', 'vaaf', 'vaar', 'outras', 'aplicacoes', 'saldo-mes', 'despesas-mes', 'saldo-acumulado', '30', '70'];
      suffixes.forEach(suf => {
        const el = document.getElementById(`${prefix}-${suf}`);
        if (!el) return;
        el.style.transition = 'background-color 0.35s ease, border-color 0.35s ease';
        el.style.backgroundColor = '#FEF9C3';
        el.style.borderColor = '#F97316';
        setTimeout(() => {
          el.style.backgroundColor = '#FFFFFF';
          el.style.borderColor = '#CBD5E1';
        }, FORM_FIELD_HIGHLIGHT_DURATION_MS);
      });
    }

    function hasAtaFinancialData(record) {
      return ['receitaFundeb','complementoVAAT','complementoVAAF','complementoVAAR','outrasReceitas','aplicacoes','saldoMes','despesasMes','saldoAcumulado','aplicacao30','aplicacao70']
        .some(field => Number(record[field] || 0) !== 0);
    }

    function syncMultipleAtaRecords(records, fileName, extractionEngine, rawText, fileCtx) {
      const monthNumbers = records.map(record => Number(record.mes)).sort((a, b) => a - b);
      const monthNames = monthNumbers.map(month => MESES[month - 1].nome);

      records.forEach(record => {
        const month = Number(record.mes);
        const monthName = MESES[month - 1].nome;
        const recordPayload = {
          receitaFundeb: Number(record.receitaFundeb || 0),
          complementoVAAT: Number(record.complementoVAAT || 0),
          complementoVAAF: Number(record.complementoVAAF || 0),
          complementoVAAR: Number(record.complementoVAAR || 0),
          outrasReceitas: Number(record.outrasReceitas || 0),
          aplicacoes: Number(record.aplicacoes || 0),
          saldoMes: Number(record.saldoMes || 0),
          despesasMes: Number(record.despesasMes || 0),
          saldoAcumulado: Number(record.saldoAcumulado || 0),
          aplicacao30: Number(record.aplicacao30 || 0),
          aplicacao70: Number(record.aplicacao70 || 0)
        };
        const totalRevenue = recordPayload.receitaFundeb + recordPayload.complementoVAAT + recordPayload.complementoVAAF +
          recordPayload.complementoVAAR + recordPayload.outrasReceitas + recordPayload.aplicacoes;
        const deliberacao = record.deliberacao || `Aprovada em Ata (${fileName})`;

        appState.atas[month] = {
          ...recordPayload,
          dataReuniao: record.dataReuniao || `Sessão Ordinária — ${monthName}/2026`,
          deliberacao,
          observacoes: record.observacoes || `Extraída via ${extractionEngine} a partir de "${fileName}".`
        };

        const accounting = appState.contadoria[month] || recordPayload;
        const ata = appState.atas[month];
        const percentage70 = totalRevenue > 0
          ? ((accounting.aplicacao70 / totalRevenue) * 100).toFixed(2).replace('.', ',')
          : '0,00';
        const difference = Math.abs((accounting.despesasMes || 0) - (ata.despesasMes || 0));
        const comparison = difference > 0.05
          ? `RESSALVA: Diferença de ${formatBRL(difference)} identificada entre Contadoria e Ata.`
          : 'PARIDADE: 100% de conformidade numérica entre Contadoria e Ata.';

        appState.pareceresMensais[month] = `PARECER TÉCNICO MENSAL Nº ${String(month).padStart(2, '0')}/2026 — CACS-FUNDEB / CMER DE RUSSAS - CE\n\nCompetência Analisada: ${monthName} de 2026\n\n1. ANÁLISE FINANCEIRA E CONFORMIDADE LEGAL (LEI Nº 14.113/2020):\nNo mês de ${monthName}/2026, o Município de Russas - CE registrou Receita Total do FUNDEB de ${formatBRL(totalRevenue)}, aplicação de ${formatBRL(accounting.aplicacao70)} (${percentage70}%) na remuneração dos profissionais da educação básica (70%), ${formatBRL(accounting.aplicacao30)} nas demais ações de MDE (30%), Despesas Totais de ${formatBRL(accounting.despesasMes)} e Saldo Acumulado conciliado de ${formatBRL(accounting.saldoAcumulado)}.\n\n2. RESULTADO DO CRUZAMENTO (CONTADORIA × ATA):\n${comparison}\n\n3. CONCLUSÃO DO PARECER:\nOpina-se pela APROVAÇÃO REGULAR da prestação de contas de ${monthName} de 2026, assinada eletronicamente pelo Administrador responsável.`;
      });

      const sameCoverage = ata => {
        const coveredMonths = (ata.mesesCobertos || []).slice().sort((a, b) => a - b);
        return coveredMonths.length === monthNumbers.length &&
          coveredMonths.every((month, index) => month === monthNumbers[index]);
      };
      const existingIndex = appState.atasAnexadas.findIndex(ata => ata.arquivo === fileName || sameCoverage(ata));
      const existing = existingIndex >= 0 ? appState.atasAnexadas[existingIndex] : {};
      const divergences = records.map(record => {
        const month = Number(record.mes);
        const accounting = appState.contadoria[month];
        if (!accounting) return null;
        const difference = Math.abs((accounting.despesasMes || 0) - Number(record.despesasMes || 0));
        return difference > 0.05
          ? `${MESES[month - 1].nome}: diferença de ${formatBRL(difference)} entre Contadoria e Ata`
          : null;
      }).filter(Boolean);
      const hasAllComparisons = records.every(record => Boolean(appState.contadoria[Number(record.mes)]));
      const statusAuditoria = divergences.length
        ? `DIVERGÊNCIA DETECTADA (${divergences.length})`
        : hasAllComparisons
          ? 'CONFORME (100% Paridade com Contadoria)'
          : 'AGUARDANDO CONFRONTO COM CONTADORIA';
      const previousDeliberacoes = existing.statusDocumento === 'attached' || Number(existing.paginas) === 0
        ? []
        : (existing.deliberacoes || []);
      const deliberacoes = [...new Set([
        ...previousDeliberacoes,
        ...records.map(record => appState.atas[Number(record.mes)].deliberacao).filter(Boolean)
      ])];
      const ataAttachment = {
        ...existing,
        id: `ata-${monthNumbers.join('-')}-2026`,
        mesesCobertos: monthNumbers,
        competenciaLabel: `${monthNames.join(' e ')} / 2026`,
        arquivo: fileName,
        paginas: Number(fileCtx?.pageCount) || Number(existing.paginas) || 0,
        statusDocumento: 'processed',
        dataReuniao: records.map(record => record.dataReuniao).find(Boolean) || existing.dataReuniao || '',
        localReuniao: existing.localReuniao || 'Sede do CMER — Rua Dr. José Ramalho, nº 1472, Centro, Russas - CE',
        presidenta: records.map(record => record.presidenta).find(Boolean) || existing.presidenta || appState.instituicao.presidente,
        contador: existing.contador || 'Francisco Hélio Barbosa da Silva',
        redacao: existing.redacao || `${appState.instituicao.adminNome} (${appState.instituicao.adminCargo})`,
        conselheirosPresentes: existing.conselheirosPresentes || [
          'Francisca Celma Rodrigues Pereira (Presidenta)',
          `${appState.instituicao.adminNome} (Secretário CMER)`
        ],
        deliberacoes,
        statusAuditoria,
        divergenciaDetectada: divergences.length ? divergences.join('; ') : null,
        transcricaoResumo: (rawText || existing.transcricaoResumo || '').slice(0, 600)
      };
      if (existingIndex >= 0) appState.atasAnexadas[existingIndex] = ataAttachment;
      else appState.atasAnexadas.push(ataAttachment);
      const coveredMonths = new Set(monthNumbers);
      appState.atasAnexadas = appState.atasAnexadas.filter(ata =>
        ata.id === ataAttachment.id ||
        !((ata.statusDocumento === 'attached' || (!ata.statusDocumento && Number(ata.paginas) === 0)) &&
          (ata.mesesCobertos || []).length > 0 &&
          ata.mesesCobertos.every(month => coveredMonths.has(Number(month)))));
      appState.atasAnexadas.sort((a, b) => (a.mesesCobertos[0] || 0) - (b.mesesCobertos[0] || 0));

      appState.balanceteIA = buildLocalBalanceteText();
      appState.relatorioCruzadoIA = buildLocalCrossAuditText();
      appState.parecerAnual = buildLocalAnnualParecerText();
      saveState();
      renderAll();
      setFormField(['ata-mes'], String(monthNumbers[0]));
      loadAtaIntoForm(monthNumbers[0], true);
      setExtractorStatus('atas',
        `<i class="fa-solid fa-circle-check" style="color:var(--success);"></i> <strong>${monthNames.join(' e ')} / 2026 (${records.length} competências)</strong> extraídas via ${extractionEngine}; 11 campos por mês salvos, integrados aos Pareceres e Relatórios A4.`);
      showToast(`${records.length} competências de Ata preenchidas pela IA: ${monthNames.join(' e ')}.`);
    }

    async function extractSiopeReportWithAI(rawText, fileCtx) {
      if (!fileCtx?.fileName || !Number.isInteger(Number(fileCtx.reportId))) {
        setExtractorStatus('siope', 'Selecione um recibo ou relatório SIOPE antes de iniciar a extração.');
        return;
      }

      const provider = localStorage.getItem(AI_PROVIDER_STORAGE) || 'gemini';
      const hasGemini = Boolean(localStorage.getItem(API_KEY_STORAGE));
      const hasCopilot = Boolean(localStorage.getItem(COPILOT_KEY_STORAGE));
      const missingCredentials = (provider === 'gemini' && !hasGemini) ||
        (provider === 'copilot' && !hasCopilot) ||
        (provider === 'dual' && (!hasGemini || !hasCopilot));
      const updateReport = changes => {
        const report = appState.siopeRelatorios.find(item => Number(item.id) === Number(fileCtx.reportId));
        if (!report) return null;
        Object.assign(report, changes);
        saveState();
        renderSiopeAttachments();
        return report;
      };

      if (missingCredentials) {
        updateReport({
          status: 'error',
          mensagem: 'Configure o motor IA nas configurações do aplicativo e anexe o documento novamente.'
        });
        setExtractorStatus('siope', 'Motor IA não configurado. Abra “Motor IA” na barra lateral, configure Gemini ou GitHub Models e anexe o relatório novamente.');
        return;
      }

      setExtractorStatus('siope', `<i class="fa-solid fa-spinner fa-spin"></i> Analisando <strong>${escapeHTML(fileCtx.fileName)}</strong> com o motor IA. Os dados oficiais ainda não serão alterados.`);
      const result = await callStructuredExtraction('siope', rawText, fileCtx);
      const data = result?.data;
      const indicatorKeys = ['mde', 'magisterio70', 'capitalVaat15', 'infantilVaat50', 'fomentoEti4'];
      const indicatorsValid = indicatorKeys.every(key =>
        Number.isFinite(data?.indicadores?.[key]?.exigido) &&
        data.indicadores[key].exigido >= 0 && data.indicadores[key].exigido <= 100 &&
        Number.isFinite(data?.indicadores?.[key]?.apurado) &&
        data.indicadores[key].apurado >= -100 && data.indicadores[key].apurado <= 100);
      const valid = Number.isInteger(data?.bimestre) && data.bimestre >= 1 && data.bimestre <= 6 &&
        typeof data.recibo === 'string' && data.recibo.trim() &&
        typeof data.codigoValidacao === 'string' && data.codigoValidacao.trim() &&
        indicatorsValid;

      if (!valid) {
        updateReport({
          status: 'error',
          engine: result?.engine || '',
          mensagem: 'A IA não confirmou o bimestre, recibo, código de validação e os cinco indicadores. Nenhum dado foi integrado.'
        });
        setExtractorStatus('siope', 'Não foi possível confirmar os campos essenciais do recibo (bimestre, número, código e indicadores). Nenhum dado oficial foi alterado; confira a legibilidade do arquivo e tente novamente.');
        showToast('Extração SIOPE incompleta; os dados oficiais não foram alterados.');
        return;
      }

      const normalizedIndicators = Object.fromEntries(indicatorKeys.map(key => {
        const exigido = data.indicadores[key].exigido;
        const apurado = data.indicadores[key].apurado;
        return [key, { exigido, apurado, cumpriu: apurado >= exigido }];
      }));
      const bimestre = data.bimestre;
      const candidate = {
        bimestre,
        periodoLabel: String(data.periodoLabel || `2026 • ${bimestre}º Bimestre`),
        municipio: String(data.municipio || ''),
        cnpj: String(data.cnpj || ''),
        recibo: data.recibo.trim(),
        dataTransmissao: String(data.dataTransmissao || ''),
        versaoSiope: String(data.versaoSiope || ''),
        codigoValidacao: data.codigoValidacao.trim(),
        indicadores: normalizedIndicators,
        observacao: String(data.observacao || '')
      };
      const report = updateReport({
        status: 'review',
        engine: result.engine,
        dadosExtraidos: candidate,
        mensagem: ''
      });
      if (!report) {
        setExtractorStatus('siope', 'O documento foi lido, mas o registro local do anexo não foi encontrado.');
        return;
      }

      const conflictCount = Number(data._conflitos || 0);
      const reviewMessage = conflictCount
        ? `Leitura concluída por ${result.engine}; ${conflictCount} divergência(s) entre motores. Confira os percentuais antes de integrar.`
        : `Leitura concluída por ${result.engine}. Confira o ${bimestre}º bimestre, recibo ${candidate.recibo} e os indicadores abaixo antes de integrar.`;
      setExtractorStatus('siope', escapeHTML(reviewMessage));
      showToast('Relatório SIOPE lido. Confira os dados e use “Conferir e integrar” para atualizar os documentos.');
    }

    async function extractDataWithAI(targetType, autoSyncFromUpload = false) {
      const isCont = targetType === 'contadoria';
      const fileCtx = uploadedFileContext[targetType];
      const rawText = targetType === 'siope'
        ? (fileCtx?.extractedText || '')
        : getFormField([isCont ? 'cont-raw-text' : 'ata-raw-text'], '');

      if (targetType === 'siope') {
        await extractSiopeReportWithAI(rawText, fileCtx);
        return;
      }

      if (!rawText.trim() && !fileCtx) {
        showToast('Suba um arquivo (.pdf, .csv, .txt, .json) ou cole o texto antes de extrair.');
        return;
      }

      const fallbackMonth = Number(getFormField([isCont ? 'cont-mes' : 'ata-mes'], '9'));
      const expectedMonths = isCont ? [] : detectMonthsFromFilename(fileCtx?.fileName);

      const provider = localStorage.getItem(AI_PROVIDER_STORAGE) || 'gemini';
      const hasGemini = Boolean(localStorage.getItem(API_KEY_STORAGE));
      const hasCopilot = Boolean(localStorage.getItem(COPILOT_KEY_STORAGE));
      const missingCredentials =
        (provider === 'gemini' && !hasGemini) ||
        (provider === 'copilot' && !hasCopilot) ||
        (provider === 'dual' && (!hasGemini || !hasCopilot));

      if (missingCredentials) {
        setExtractorStatus(targetType,
          `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> <strong>Motor IA não configurado.</strong> Clique em "Motor IA" na barra lateral, informe a chave Gemini ou o token GitHub Models. O analisador local não lê documentos por si só.`);
        showToast('Configure uma chave IA antes da extração documental.');
        return;
      }

      setExtractorStatus(targetType, `<i class="fa-solid fa-robot fa-bounce"></i> Lendo documento e extraindo os <strong>11 Indicadores</strong> com o motor IA configurado...`);

      let extractionEngine = 'Analisador Contábil Local';
      let extractedResult = await callStructuredExtraction(targetType, rawText, fileCtx);
      if (!extractedResult) {
        if (!isCont && expectedMonths.length > 1) {
          setExtractorStatus(targetType,
            `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> A IA não retornou os registros mensais desta Ata consolidada. Nenhum dado foi alterado; verifique a chave/conexão e tente novamente.`);
          showToast('A extração da Ata consolidada falhou; nenhum mês foi alterado.');
          return;
        }
        extractionEngine = 'Analisador Contábil Local';
        extractedResult = { data: parseLocal11Fields(rawText, targetType, fallbackMonth), engine: extractionEngine };
      }

      extractionEngine = extractedResult.engine;
      const extractionData = extractedResult.data;
      const rawRecords = !isCont && Array.isArray(extractionData?.registros)
        ? extractionData.registros
        : [extractionData];
      if (!rawRecords.length || rawRecords.some(record => !record || typeof record !== 'object')) {
        setExtractorStatus(targetType,
          `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> A IA não identificou competências com dados financeiros. Nenhum dado foi alterado; confira o documento e tente novamente.`);
        showToast('A IA não identificou registros mensais válidos na Ata.');
        return;
      }

      const records = rawRecords.map(record => {
        const month = Number(record.mes);
        const validMonth = Number.isInteger(month) && month >= 1 && month <= MESES.length;
        return { ...record, mes: validMonth ? month : (rawRecords.length === 1 ? fallbackMonth : null) };
      });
      if (records.some(record => !record.mes)) {
        setExtractorStatus(targetType,
          `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> A IA retornou um registro sem competência válida. Nenhum dado foi alterado; revise o documento e tente novamente.`);
        showToast('Não foi possível confirmar a competência de todos os registros da Ata.');
        return;
      }

      records.sort((a, b) => a.mes - b.mes);
      if (records.some((record, index) => index > 0 && record.mes === records[index - 1].mes)) {
        setExtractorStatus(targetType,
          `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> A IA retornou competências repetidas. Nenhum dado foi alterado; revise a Ata e tente novamente.`);
        showToast('A extração retornou meses duplicados; nenhum dado foi salvo.');
        return;
      }
      const extractedMonths = records.map(record => record.mes);
      const missingExpectedMonths = expectedMonths.filter(month => !extractedMonths.includes(month));
      if (missingExpectedMonths.length) {
        const expectedNames = expectedMonths.map(month => MESES[month - 1].nome).join(' e ');
        const returnedNames = records.map(record => MESES[record.mes - 1].nome).join(' e ') || 'nenhuma';
        setExtractorStatus(targetType,
          `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> O arquivo indica ${expectedNames}, mas a IA retornou ${returnedNames}. Nenhum dado foi alterado; confira a leitura antes de tentar novamente.`);
        showToast('A IA não extraiu todas as competências indicadas no arquivo.');
        return;
      }

      const extracted = records[0];
      const mesNum = extracted.mes;
      const nomeMes = MESES[mesNum - 1].nome;
      const prefix = isCont ? 'cont' : 'ata';

      setFormField([`${prefix}-mes`], String(mesNum));
      setFormField([`${prefix}-receita-fundeb`], Number(extracted.receitaFundeb || 0).toFixed(2));
      setFormField([`${prefix}-vaat`], Number(extracted.complementoVAAT || 0).toFixed(2));
      setFormField([`${prefix}-vaaf`], Number(extracted.complementoVAAF || 0).toFixed(2));
      setFormField([`${prefix}-vaar`], Number(extracted.complementoVAAR || 0).toFixed(2));
      setFormField([`${prefix}-outras`], Number(extracted.outrasReceitas || 0).toFixed(2));
      setFormField([`${prefix}-aplicacoes`], Number(extracted.aplicacoes || 0).toFixed(2));
      setFormField([`${prefix}-saldo-mes`], Number(extracted.saldoMes || 0).toFixed(2));
      setFormField([`${prefix}-despesas-mes`], Number(extracted.despesasMes || 0).toFixed(2));
      setFormField([`${prefix}-saldo-acumulado`], Number(extracted.saldoAcumulado || 0).toFixed(2));
      setFormField([`${prefix}-30`], Number(extracted.aplicacao30 || 0).toFixed(2));
      setFormField([`${prefix}-70`], Number(extracted.aplicacao70 || 0).toFixed(2));

      if (!isCont) {
        if (extracted.dataReuniao) setFormField(['ata-data-reuniao'], extracted.dataReuniao);
        if (extracted.deliberacao) setFormField(['ata-deliberacao'], extracted.deliberacao);
        if (extracted.observacoes) setFormField(['ata-observacoes'], extracted.observacoes);
      }

      highlightPopulatedFormFields(prefix);

      const conflictCount = Number(extractionData?._conflitos || 0);
      if (conflictCount > 0) {
        setExtractorStatus(targetType,
          `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> <strong>${conflictCount} divergência(s)</strong> entre Gemini e Copilot. Valores Gemini prevalecem para conferência humana.`);
      } else if (records.length > 1) {
        const monthNames = records.map(record => MESES[record.mes - 1].nome).join(' e ');
        setExtractorStatus(targetType,
          `<i class="fa-solid fa-circle-check" style="color:var(--success);"></i> <strong>${records.length} competências (${monthNames}/2026)</strong> extraídas por ${extractionEngine}, com 11 campos por mês.`);
      } else {
        setExtractorStatus(targetType,
          `<i class="fa-solid fa-circle-check" style="color:var(--success);"></i> Dados extraídos por <strong>${extractionEngine}</strong> e convertidos em 11 campos.`);
      }

      const shouldAutoSync = autoSyncFromUpload && (document.getElementById(isCont ? 'cont-auto-sync' : 'ata-auto-sync')?.checked !== false);
      const totalRec = Number(extracted.receitaFundeb || 0) + Number(extracted.complementoVAAT || 0) + Number(extracted.complementoVAAF || 0) + Number(extracted.complementoVAAR || 0) + Number(extracted.outrasReceitas || 0) + Number(extracted.aplicacoes || 0);

      if (isCont) {
        const banner = document.getElementById('cont-ai-fill-banner');
        if (banner) {
          banner.style.display = 'block';
          banner.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong><i class="fa-solid fa-wand-magic-sparkles"></i> 11 Indicadores de ${nomeMes}/2026 preenchidos (${extractionEngine})</strong>
              <span class="badge badge-ok">Receita Total: ${formatBRL(totalRec)}</span>
            </div>
            <div style="margin-top:4px; font-size:11.5px;">
              70% Magistério: <strong>${formatBRL(extracted.aplicacao70)}</strong> • 30% MDE: <strong>${formatBRL(extracted.aplicacao30)}</strong> • Despesas: <strong>${formatBRL(extracted.despesasMes)}</strong> • Saldo Acumulado: <strong>${formatBRL(extracted.saldoAcumulado)}</strong>
            </div>
          `;
        }
        const formCard = document.getElementById('cont-form-card');
        if (formCard) formCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      if (!isCont && records.length > 1) {
        const monthNames = records.map(record => MESES[record.mes - 1].nome);
        if (shouldAutoSync) {
          if (records.some(record => !hasAtaFinancialData(record))) {
            setExtractorStatus(targetType,
              `<i class="fa-solid fa-triangle-exclamation" style="color:var(--danger);"></i> A IA não encontrou valores financeiros para todas as competências (${monthNames.join(' e ')}). Nenhum mês foi salvo; revise a Ata antes de atualizar o aplicativo.`);
            showToast('A Ata consolidada contém registros incompletos; nenhum mês foi salvo.');
            return;
          }
          const matchingAttachment = appState.atasAnexadas.find(ata =>
            ata.statusDocumento === 'attached' &&
            (ata.mesesCobertos || []).some(month => records.some(record => Number(record.mes) === Number(month))));
          const fileName = fileCtx?.fileName || matchingAttachment?.arquivo ||
            `ATA CACS-FUNDEB ${monthNames.join(' E ').toUpperCase()} 2026.pdf`;
          syncMultipleAtaRecords(records, fileName, extractionEngine, rawText, fileCtx);
        } else {
          setExtractorStatus(targetType,
            `<i class="fa-solid fa-circle-check" style="color:var(--success);"></i> ${records.length} competências identificadas (${monthNames.join(' e ')}/2026). O formulário mostra ${nomeMes}; marque "Atualizar aplicativo com os dados extraídos" para salvar todos os meses em conjunto.`);
          showToast(`Ata consolidada lida: ${records.length} competências encontradas.`);
        }
        return;
      }

      if (shouldAutoSync && (totalRec > 0 || Number(extracted.despesasMes || 0) > 0 || Number(extracted.saldoAcumulado || 0) > 0)) {
        const recordPayload = {
          receitaFundeb: Number(extracted.receitaFundeb || 0),
          complementoVAAT: Number(extracted.complementoVAAT || 0),
          complementoVAAF: Number(extracted.complementoVAAF || 0),
          complementoVAAR: Number(extracted.complementoVAAR || 0),
          outrasReceitas: Number(extracted.outrasReceitas || 0),
          aplicacoes: Number(extracted.aplicacoes || 0),
          saldoMes: Number(extracted.saldoMes || 0),
          despesasMes: Number(extracted.despesasMes || 0),
          saldoAcumulado: Number(extracted.saldoAcumulado || 0),
          aplicacao30: Number(extracted.aplicacao30 || 0),
          aplicacao70: Number(extracted.aplicacao70 || 0)
        };

        if (isCont) {
          appState.contadoria[mesNum] = recordPayload;
          const fileName = fileCtx?.fileName || `PRESTAÇÃO DE CONTAS ${nomeMes.toUpperCase()} 2026.pdf`;
          const existingIdx = appState.anexosOficiais.findIndex(x => x.mes === mesNum);
          const anexoObj = {
            mes: mesNum,
            mesNome: `${nomeMes}/2026`,
            arquivo: fileName,
            paginas: Number(fileCtx?.pageCount) || 0,
            status: fileCtx ? 'registered' : 'pending',
            dataProtocolo: `${new Date().toLocaleDateString('pt-BR')} (Extrator IA)`,
            receitasDetalhe: [
              { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: recordPayload.aplicacoes },
              { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: recordPayload.complementoVAAT },
              { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: recordPayload.complementoVAAF },
              { codigo: '001.7.1.5.52.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAR', valor: recordPayload.complementoVAAR },
              { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: recordPayload.receitaFundeb }
            ],
            totalReceitas: totalRec,
            despesas70: recordPayload.aplicacao70,
            despesas30: recordPayload.aplicacao30,
            extraOrcamentarias: Math.max(0, recordPayload.despesasMes - recordPayload.aplicacao70 - recordPayload.aplicacao30),
            restosAPagar: 0,
            estornoOrcamentario: 0,
            totalDespesas: recordPayload.despesasMes,
            saldoAnterior: appState.contadoria[mesNum - 1]?.saldoAcumulado || 0,
            saldoFinal: recordPayload.saldoAcumulado,
            dafCredito: totalRec - recordPayload.aplicacoes,
            observacaoTecnica: `Extraído automaticamente via ${extractionEngine} a partir de "${fileName}".`
          };
          if (existingIdx >= 0) appState.anexosOficiais[existingIdx] = anexoObj;
          else appState.anexosOficiais.push(anexoObj);
          appState.anexosOficiais.sort((a, b) => a.mes - b.mes);
        } else {
          const existingAtaIdx = appState.atasAnexadas.findIndex(a => a.mesesCobertos.includes(mesNum));
          const existingAta = existingAtaIdx >= 0 ? appState.atasAnexadas[existingAtaIdx] : null;
          const replaceExistingAta = existingAta?.mesesCobertos?.length === 1;
          const fileName = fileCtx?.fileName || (replaceExistingAta ? existingAta.arquivo : '') ||
            `ATA CACS-FUNDEB ${nomeMes.toUpperCase()} 2026.pdf`;
          appState.atas[mesNum] = {
            ...recordPayload,
            dataReuniao: extracted.dataReuniao || `Sessão Ordinária — ${nomeMes}/2026`,
            deliberacao: extracted.deliberacao || `Aprovada em Ata (${fileName})`,
            observacoes: extracted.observacoes || `Extraída via ${extractionEngine} a partir de "${fileName}".`
          };
          const ataId = `ata-${mesNum}-2026`;
          const cRef = appState.contadoria[mesNum];
          const diffDesp = cRef ? Math.abs((cRef.despesasMes || 0) - recordPayload.despesasMes) : 0;
          const ataObj = {
            id: ataId,
            mesesCobertos: [mesNum],
            competenciaLabel: `${nomeMes} / 2026`,
            arquivo: fileName,
            paginas: Number(fileCtx?.pageCount) || Number(replaceExistingAta ? existingAta.paginas : 0) || 0,
            statusDocumento: 'processed',
            dataReuniao: appState.atas[mesNum].dataReuniao,
            localReuniao: 'Sede do CMER — Rua Dr. José Ramalho, nº 1472, Centro, Russas - CE',
            presidenta: extracted.presidenta || (replaceExistingAta && existingAta.presidenta) || appState.instituicao.presidente,
            contador: 'Francisco Hélio Barbosa da Silva',
            redacao: `${appState.instituicao.adminNome} (${appState.instituicao.adminCargo})`,
            conselheirosPresentes: ['Francisca Celma Rodrigues Pereira (Presidenta)', `${appState.instituicao.adminNome} (Secretário CMER)`],
            deliberacoes: [appState.atas[mesNum].deliberacao],
            statusAuditoria: diffDesp > 0.05 ? `DIVERGÊNCIA DETECTADA (${formatBRL(diffDesp)})` : 'CONFORME (100% Paridade com Contadoria)',
            divergenciaDetectada: diffDesp > 0.05 ? `Diferença de ${formatBRL(diffDesp)} entre Despesas da Contadoria (${formatBRL(cRef.despesasMes)}) e Ata (${formatBRL(recordPayload.despesasMes)}).` : null,
            transcricaoResumo: (rawText || '').slice(0, 600)
          };
          if (replaceExistingAta) {
            appState.atasAnexadas[existingAtaIdx] = ataObj;
          } else {
            appState.atasAnexadas.push(ataObj);
          }
        }

        // Atualiza automaticamente Parecer Mensal, Balancete, Cruzamento e Parecer Anual
        const cFinal = appState.contadoria[mesNum] || recordPayload;
        const aFinal = appState.atas[mesNum];
        const pct70 = totalRec > 0 ? ((cFinal.aplicacao70 / totalRec) * 100).toFixed(2).replace('.', ',') : '0,00';
        const diffMsg = (cFinal && aFinal && Math.abs(cFinal.despesasMes - aFinal.despesasMes) > 0.05)
          ? `RESSALVA: Diferença de ${formatBRL(Math.abs(cFinal.despesasMes - aFinal.despesasMes))} identificada entre Contadoria e Ata.`
          : `PARIDADE: 100% de conformidade numérica entre Contadoria e Ata.`;

        appState.pareceresMensais[mesNum] = `PARECER TÉCNICO MENSAL Nº ${String(mesNum).padStart(2, '0')}/2026 — CACS-FUNDEB / CMER DE RUSSAS - CE\n\nCompetência Analisada: ${nomeMes} de 2026\n\n1. ANÁLISE FINANCEIRA E CONFORMIDADE LEGAL (LEI Nº 14.113/2020):\nNo mês de ${nomeMes}/2026, o Município de Russas - CE registrou Receita Total do FUNDEB de ${formatBRL(totalRec)}, aplicação de ${formatBRL(cFinal.aplicacao70)} (${pct70}%) na remuneração dos profissionais da educação básica (70%), ${formatBRL(cFinal.aplicacao30)} nas demais ações de MDE (30%), Despesas Totais de ${formatBRL(cFinal.despesasMes)} e Saldo Acumulado conciliado de ${formatBRL(cFinal.saldoAcumulado)}.\n\n2. RESULTADO DO CRUZAMENTO (CONTADORIA × ATA):\n${diffMsg}\n\n3. CONCLUSÃO DO PARECER:\nOpina-se pela APROVAÇÃO REGULAR da prestação de contas de ${nomeMes} de 2026, assinada eletronicamente pelo Administrador responsável.`;

        appState.balanceteIA = buildLocalBalanceteText();
        appState.relatorioCruzadoIA = buildLocalCrossAuditText();
        appState.parecerAnual = buildLocalAnnualParecerText();

        saveState();
        renderAll();
        setFormField([`${prefix}-mes`], String(mesNum));
        if (isCont) loadContadoriaIntoForm(mesNum, true);
        else loadAtaIntoForm(mesNum, true);

        setExtractorStatus(targetType, `<i class="fa-solid fa-circle-check" style="color:var(--success);"></i> <strong>${nomeMes}/2026 extraído (11 campos)</strong> via ${extractionEngine}, salvo e integrado aos Pareceres e Relatórios A4!`);
        showToast(`${nomeMes}/2026 lido com IA e os 11 campos foram preenchidos!`);
      } else {
        setExtractorStatus(targetType, `<i class="fa-solid fa-circle-check" style="color:var(--success);"></i> 11 campos de <strong>${nomeMes}/2026</strong> preenchidos no formulário via ${extractionEngine}. Revise e clique em Salvar.`);
        showToast(`11 campos de ${nomeMes}/2026 preenchidos no formulário!`);
      }
    }

    /* ===================================================================== */
    /* CRUZAMENTO DE DADOS, PARECERES E PAPEL TIMBRADO A4 COM QR CODE        */
    /* ===================================================================== */
