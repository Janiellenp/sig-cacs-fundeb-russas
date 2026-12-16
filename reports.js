    const A4_AUDIT_FINDINGS_CHAR_LIMIT = 12000;

    function renderCruzamentoTab() {
      const tbody = document.getElementById('cruzamento-table-body');
      let mesesCruzados = 0;
      let totalDiv = 0;
      let pendencias = 0;

      if (tbody) {
        let html = '';
        MESES.forEach(m => {
          const c = appState.contadoria[m.num];
          const a = appState.atas[m.num];
          if (!c && !a) return;
          mesesCruzados++;
          if (!c || !a) {
            pendencias++;
            const pendingStatus = `<span class="badge badge-warn"><i class="fa-solid fa-clock"></i> Pendente de documento</span>`;
            html += `
              <tr>
                <td><strong>${m.nome}/2026</strong></td>
                <td class="text-right">${c ? formatBRL(c.despesasMes) : '—'}</td>
                <td class="text-right">${a ? formatBRL(a.despesasMes) : '—'}</td>
                <td class="text-right">—</td>
                <td class="text-right">${c ? formatBRL(c.saldoAcumulado) : '—'}</td>
                <td class="text-right">${a ? formatBRL(a.saldoAcumulado) : '—'}</td>
                <td class="text-center">${pendingStatus}</td>
              </tr>
            `;
            return;
          }
          const despC = c ? Number(c.despesasMes || 0) : 0;
          const despA = a ? Number(a.despesasMes || 0) : 0;
          const diff = despC - despA;
          const saldoC = c ? Number(c.saldoAcumulado || 0) : 0;
          const saldoA = a ? Number(a.saldoAcumulado || 0) : 0;
          const deliberationText = (a.deliberacao || '').toLocaleLowerCase('pt-BR');
          const isPendingAta = deliberationText.includes('aguardando') ||
            deliberationText.includes('não identificada') ||
            deliberationText.includes('nao identificada');

          if (Math.abs(diff) > FINANCIAL_COMPARISON_TOLERANCE_BRL) totalDiv++;
          if (isPendingAta) pendencias++;

          let statusBadge = `<span class="badge badge-ok"><i class="fa-solid fa-check"></i> Despesas comparadas em paridade</span>`;
          if (Math.abs(diff) > FINANCIAL_COMPARISON_TOLERANCE_BRL) {
            statusBadge = `<span class="badge badge-err"><i class="fa-solid fa-triangle-exclamation"></i> Divergência (${formatBRL(Math.abs(diff))})</span>`;
          } else if (isPendingAta) {
            statusBadge = `<span class="badge badge-warn"><i class="fa-solid fa-clock"></i> Ata Pendente PDF</span>`;
          }

          html += `
            <tr>
              <td><strong>${m.nome}/2026</strong></td>
              <td class="text-right">${formatBRL(despC)}</td>
              <td class="text-right">${formatBRL(despA)}</td>
              <td class="text-right" style="font-weight:800; color:${Math.abs(diff) > FINANCIAL_COMPARISON_TOLERANCE_BRL ? 'var(--danger)' : 'var(--success)'};">${formatBRL(diff)}</td>
              <td class="text-right">${formatBRL(saldoC)}</td>
              <td class="text-right">${formatBRL(saldoA)}</td>
              <td class="text-center">${statusBadge}</td>
            </tr>
          `;
        });
        tbody.innerHTML = html;
      }

      const elMeses = document.getElementById('cruz-total-meses');
      const elDiv = document.getElementById('cruz-total-div');
      const elPend = document.getElementById('cruz-pendencias');
      if (elMeses) elMeses.textContent = `${mesesCruzados} Meses`;
      if (elDiv) elDiv.textContent = `${totalDiv} ${totalDiv === 1 ? 'Divergência' : 'Divergências'}`;
      if (elPend) elPend.textContent = `${pendencias} ${pendencias === 1 ? 'Pendência' : 'Pendências'}`;

      const edCruz = document.getElementById('relatorio-cruzado-editor');
      if (edCruz) edCruz.value = appState.relatorioCruzadoIA || '';

      renderDetailed11FieldsComparison();
    }

    function renderDetailed11FieldsComparison() {
      const m = Number(getFormField(['cruzamento-mes-detalhe'], '4'));
      const c = appState.contadoria[m] || {};
      const a = appState.atas[m] || {};
      const tbody = document.getElementById('cruzamento-11-body');
      if (!tbody) return;

      const fields = [
        { label: '1. Receita do FUNDEB', key: 'receitaFundeb' },
        { label: '2. Complemento VAAT', key: 'complementoVAAT' },
        { label: '3. Complemento VAAF', key: 'complementoVAAF' },
        { label: '4. Complemento VAAR', key: 'complementoVAAR' },
        { label: '5. Outras Receitas', key: 'outrasReceitas' },
        { label: '6. Aplicações ¹ (Rendimentos)', key: 'aplicacoes' },
        { label: '7. Saldo do Mês', key: 'saldoMes' },
        { label: '8. Despesas do Mês', key: 'despesasMes' },
        { label: '9. Saldo até o Mês Vigente', key: 'saldoAcumulado' },
        { label: '10. Aplicação dos 30% (MDE)', key: 'aplicacao30' },
        { label: '11. Aplicação dos 70% (Magistério)', key: 'aplicacao70' }
      ];

      tbody.innerHTML = fields.map(f => {
        const hasCValue = c[f.key] !== null && c[f.key] !== undefined && c[f.key] !== '';
        const hasAValue = a[f.key] !== null && a[f.key] !== undefined && a[f.key] !== '';
        const vC = hasCValue ? Number(c[f.key]) : null;
        const vA = hasAValue ? Number(a[f.key]) : null;
        const hasValues = Number.isFinite(vC) && Number.isFinite(vA);
        const diff = hasValues ? vC - vA : null;
        const hasDiff = diff !== null && Math.abs(diff) > FINANCIAL_COMPARISON_TOLERANCE_BRL;
        return `
          <tr style="${hasDiff ? 'background:#FEF2F2;' : ''}">
            <td><strong>${f.label}</strong></td>
            <td class="text-right">${vC === null || !Number.isFinite(vC) ? '—' : formatBRL(vC)}</td>
            <td class="text-right">${vA === null || !Number.isFinite(vA) ? '—' : formatBRL(vA)}</td>
            <td class="text-right" style="font-weight:800; color:${hasDiff ? 'var(--danger)' : 'var(--success)'};">${diff === null ? '—' : formatBRL(diff)}</td>
          </tr>
        `;
      }).join('');
    }

    function buildLocalMonthlyParecerText(month) {
      const m = Number(month);
      const c = appState.contadoria[m] || {};
      const a = appState.atas[m] || {};
      const hasContadoria = Object.keys(c).length > 0;
      const hasAta = Object.keys(a).length > 0;
      const revenueFields = ['receitaFundeb','complementoVAAT','complementoVAAF','complementoVAAR','outrasReceitas','aplicacoes'];
      const cRevenue = revenueFields.reduce((sum, key) => sum + Number(c[key] || 0), 0);
      const aRevenue = revenueFields.reduce((sum, key) => sum + Number(a[key] || 0), 0);
      const hasDifference = hasContadoria && hasAta && [
        Math.abs(cRevenue - aRevenue),
        Math.abs(Number(c.despesasMes || 0) - Number(a.despesasMes || 0)),
        Math.abs(Number(c.saldoAcumulado || 0) - Number(a.saldoAcumulado || 0))
      ].some(diff => diff > FINANCIAL_COMPARISON_TOLERANCE_BRL);
      const conclusion = !hasContadoria || !hasAta
        ? 'PENDENTE DE CONFERÊNCIA: falta um dos registros de Contadoria ou Ata.'
        : hasDifference
          ? 'RESSALVA: há diferença entre os dados cadastrados; conferir os documentos originais.'
          : 'PARIDADE NUMÉRICA: os valores cadastrados conferem entre Contadoria e Ata.';
      return [
        `PARECER TÉCNICO MENSAL Nº ${String(m).padStart(2, '0')}/2026 — CACS-FUNDEB / CMER DE RUSSAS - CE`,
        ``,
        `Competência analisada: ${MESES[m - 1].nome}/2026.`,
        `Contadoria: ${hasContadoria ? `receitas ${formatBRL(cRevenue)}, despesas ${formatBRL(c.despesasMes)}, saldo ${formatBRL(c.saldoAcumulado)}` : 'não cadastrada'}.`,
        `Ata: ${hasAta ? `receitas ${formatBRL(aRevenue)}, despesas ${formatBRL(a.despesasMes)}, saldo ${formatBRL(a.saldoAcumulado)}` : 'não cadastrada'}.`,
        ``,
        `Resultado preliminar: ${conclusion}`,
        ``,
        `Resumo automático dos dados cadastrados. A deliberação final depende da conferência dos documentos originais e do Conselho.`
      ].join('\n');
    }

    function loadMonthlyParecerEditor() {
      const m = Number(getFormField(['parecer-mes-select'], String(getLatestAddedMonth())));
      const ed = document.getElementById('parecer-mensal-editor');
      if (!ed) return;
      if (!appState.pareceresMensais[m]) {
        appState.pareceresMensais[m] = buildLocalMonthlyParecerText(m);
        saveState();
      }
      ed.value = appState.pareceresMensais[m];
      renderDocumentQualityControls();
    }

    function saveMonthlyParecerManual() {
      const m = Number(getFormField(['parecer-mes-select'], '8'));
      const ed = document.getElementById('parecer-mensal-editor');
      if (!ed) return;
      markDocumentEdited(`parecer_mensal_${m}`);
      appState.pareceresMensais[m] = ed.value;
      saveState();
    }

    function openOfficialReport(docType) {
      switchTab('timbrado');
      if (docType === 'parecer_mensal') {
        setFormField(['parecer-mes-select'], String(getLatestAddedMonth()));
        loadMonthlyParecerEditor();
      }
      const sel = document.getElementById('report-doc-selector');
      if (sel && docType) {
        const optionExists = Array.from(sel.options).some(o => o.value === docType);
        if (optionExists) sel.value = docType;
      }
      renderA4Preview();
      const printArea = document.getElementById('a4-print-area');
      if (printArea) printArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function computeProtocolHash(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
    }

    function renderQRFailure(container) {
      container.replaceChildren();
      container.classList.add('a4-qr-fallback');
      container.removeAttribute('aria-label');
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      container.textContent = 'QR indisponível. Valide o documento pelo protocolo impresso acima.';
    }

    const REPORT_MARGINS_STORAGE = 'sig_cacs_report_margins_mm';
    const REPORT_ORIENTATION_STORAGE = 'sig_cacs_report_orientation';
    const REPORT_MARGINS_VERSION_STORAGE = 'sig_cacs_report_margins_version';
    const REPORT_MARGINS_VERSION = '3';
    let pendingAppAIProposal = null;

    function getReportMargins() {
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(REPORT_MARGINS_STORAGE) || '{}');
      } catch (error) {
        console.warn('Configuração de margens inválida; usando os valores padrão.', error);
      }
      const normalized = {};
      Object.keys(REPORT_MARGIN_DEFAULTS).forEach(side => {
        const value = Number(saved[side]);
        const limits = REPORT_MARGIN_LIMITS[side];
        normalized[side] = Number.isFinite(value)
          ? Math.min(limits.max, Math.max(limits.min, value))
          : REPORT_MARGIN_DEFAULTS[side];
      });
      if (localStorage.getItem(REPORT_MARGINS_VERSION_STORAGE) !== REPORT_MARGINS_VERSION) {
        normalized.top = REPORT_MARGIN_DEFAULTS.top;
        normalized.bottom = REPORT_MARGIN_DEFAULTS.bottom;
        localStorage.setItem(REPORT_MARGINS_STORAGE, JSON.stringify(normalized));
        localStorage.setItem(REPORT_MARGINS_VERSION_STORAGE, REPORT_MARGINS_VERSION);
      }
      return normalized;
    }

    function updateReportMargins() {
      const margins = {
        top: document.getElementById('pdf-margin-top')?.value,
        bottom: document.getElementById('pdf-margin-bottom')?.value,
        left: document.getElementById('pdf-margin-left')?.value,
        right: document.getElementById('pdf-margin-right')?.value
      };
      Object.keys(REPORT_MARGIN_DEFAULTS).forEach(side => {
        const value = Number(margins[side]);
        const limits = REPORT_MARGIN_LIMITS[side];
        margins[side] = Number.isFinite(value)
          ? Math.min(limits.max, Math.max(limits.min, value))
          : REPORT_MARGIN_DEFAULTS[side];
      });
      localStorage.setItem(REPORT_MARGINS_STORAGE, JSON.stringify(margins));
      localStorage.setItem(REPORT_MARGINS_VERSION_STORAGE, REPORT_MARGINS_VERSION);
      renderA4Preview();
      showToast('Margens aplicadas a todos os documentos PDF.');
    }

    function openMarginSettings() {
      switchTab('timbrado');
      const panel = document.getElementById('pdf-margin-settings');
      if (panel) {
        panel.open = true;
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      document.getElementById('pdf-margin-top')?.focus({ preventScroll: true });
    }

    function syncReportMarginInput(side, rawValue) {
      const limits = REPORT_MARGIN_LIMITS[side];
      const value = Number(rawValue);
      if (!limits || !Number.isFinite(value)) return;
      const normalized = Math.min(limits.max, Math.max(limits.min, value));
      const numberInput = document.getElementById(`pdf-margin-${side}`);
      const rangeInput = document.getElementById(`pdf-margin-${side}-range`);
      if (numberInput) numberInput.value = String(normalized);
      if (rangeInput) rangeInput.value = String(normalized);
      updateReportMargins();
    }

    function saveReportOrientation() {
      const value = document.getElementById('report-orientation-select')?.value || 'auto';
      localStorage.setItem(REPORT_ORIENTATION_STORAGE, ['auto', 'portrait', 'landscape'].includes(value) ? value : 'auto');
      renderA4Preview();
    }

    function openAppAIAssistant() {
      const request = document.getElementById('app-ai-request');
      const proposal = document.getElementById('app-ai-proposal');
      const status = document.getElementById('app-ai-status');
      const applyButton = document.getElementById('app-ai-apply-btn');
      pendingAppAIProposal = null;
      if (proposal) proposal.style.display = 'none';
      if (status) status.textContent = '';
      if (applyButton) applyButton.disabled = true;
      openModal('app-ai-assistant-modal');
      request?.focus();
    }

    function closeAppAIAssistant() {
      closeModal('app-ai-assistant-modal');
    }

    function parseAppAIProposal(responseText) {
      const start = responseText.indexOf('{');
      const end = responseText.lastIndexOf('}');
      if (start < 0 || end < start) throw new Error('A IA não retornou uma proposta JSON válida.');
      const raw = JSON.parse(responseText.slice(start, end + 1));
      const allowedKeys = ['margins', 'orientation', 'documentType', 'summary'];
      if (Object.keys(raw).some(key => !allowedKeys.includes(key))) {
        throw new Error('A proposta contém configurações fora da lista permitida.');
      }

      const patch = {};
      if (raw.margins !== undefined) {
        if (!raw.margins || typeof raw.margins !== 'object' || Array.isArray(raw.margins)) {
          throw new Error('Margens inválidas na proposta da IA.');
        }
        const margins = {};
        Object.entries(raw.margins).forEach(([side, value]) => {
          const limits = REPORT_MARGIN_LIMITS[side];
          if (!limits || typeof value !== 'number' ||
              !Number.isFinite(value) || value < limits.min || value > limits.max) {
            throw new Error('Margem inválida. Superior/inferior: 20–80 mm; esquerda/direita: 10–50 mm.');
          }
          margins[side] = value;
        });
        if (!Object.keys(margins).length) throw new Error('A proposta não contém margens para alterar.');
        patch.margins = margins;
      }
      if (raw.orientation !== undefined) {
        if (!['auto', 'portrait', 'landscape'].includes(raw.orientation)) {
          throw new Error('Orientação inválida na proposta da IA.');
        }
        patch.orientation = raw.orientation;
      }
      if (raw.documentType !== undefined) {
        const select = document.getElementById('report-doc-selector');
        if (!select || !Array.from(select.options).some(option => option.value === raw.documentType)) {
          throw new Error('Tipo de relatório não permitido na proposta da IA.');
        }
        patch.documentType = raw.documentType;
      }
      if (typeof raw.summary === 'string') patch.summary = raw.summary.slice(0, 500);
      if (!patch.margins && !patch.orientation && !patch.documentType) {
        throw new Error('A IA não propôs nenhum ajuste compatível.');
      }
      return patch;
    }

    function stableAppPatch(patch) {
      const normalized = {};
      ['margins', 'orientation', 'documentType'].forEach(key => {
        if (patch[key] !== undefined) {
          normalized[key] = key === 'margins'
            ? Object.fromEntries(Object.entries(patch[key]).sort(([a], [b]) => a.localeCompare(b)))
            : patch[key];
        }
      });
      return JSON.stringify(normalized);
    }

    async function analyzeAppAIRequest() {
      const request = (document.getElementById('app-ai-request')?.value || '').trim();
      const status = document.getElementById('app-ai-status');
      const proposalBox = document.getElementById('app-ai-proposal');
      const analyzeButton = document.getElementById('app-ai-analyze-btn');
      const applyButton = document.getElementById('app-ai-apply-btn');
      if (!request) {
        if (status) status.textContent = 'Descreva primeiro o ajuste desejado.';
        return;
      }

      const provider = localStorage.getItem(AI_PROVIDER_STORAGE) || 'gemini';
      const hasGemini = Boolean(localStorage.getItem(API_KEY_STORAGE));
      const hasCopilot = Boolean(localStorage.getItem(COPILOT_KEY_STORAGE));
      if ((provider === 'gemini' && !hasGemini) || (provider === 'copilot' && !hasCopilot) ||
          (provider === 'dual' && (!hasGemini || !hasCopilot)) || provider === 'local') {
        if (status) status.textContent = 'Configure Gemini ou Copilot em “Motor IA” antes de solicitar ajustes.';
        return;
      }

      const orientation = localStorage.getItem(REPORT_ORIENTATION_STORAGE) || 'auto';
      const availableTypes = Array.from(document.getElementById('report-doc-selector')?.options || [])
        .map(option => option.value)
        .join(', ');
      const currentConfig = JSON.stringify({
        margins: getReportMargins(),
        orientation,
        documentType: document.getElementById('report-doc-selector')?.value
      });
      const prompt = [
        'Interprete o pedido para ajustar somente configura\u00e7\u00f5es de apresenta\u00e7\u00e3o deste aplicativo.',
        'Nunca gere c\u00f3digo, HTML, JavaScript, CSS, comandos ou altera\u00e7\u00f5es financeiras.',
        'Retorne somente JSON v\u00e1lido com propriedades que realmente devem mudar.',
        'Propriedades permitidas: margins (objeto parcial com top/right/bottom/left em mil\u00edmetros; top/bottom de 20 a 80; left/right de 10 a 50), orientation (auto, portrait ou landscape), documentType (um destes IDs: ' + availableTypes + '), summary (resumo curto).',
        'N\u00e3o inclua propriedades n\u00e3o solicitadas. Se o pedido estiver fora das op\u00e7\u00f5es, retorne JSON com apenas summary.',
        'Configura\u00e7\u00e3o atual: ' + currentConfig,
        'Pedido do usu\u00e1rio: ' + request
      ].join('\n');

      if (status) status.textContent = 'Analisando o pedido com o motor IA configurado…';
      if (proposalBox) proposalBox.style.display = 'none';
      if (applyButton) applyButton.disabled = true;
      if (analyzeButton) analyzeButton.disabled = true;
      pendingAppAIProposal = null;
      try {
        let response;
        if (provider === 'dual') {
          const [geminiText, copilotText] = await Promise.all([
            callGeminiAPI(prompt),
            callCopilotAPI(prompt)
          ]);
          if (!geminiText || !copilotText) throw new Error('Não foi possível obter proposta dos dois motores. Verifique as credenciais e tente novamente.');
          const geminiPatch = parseAppAIProposal(geminiText);
          const copilotPatch = parseAppAIProposal(copilotText);
          if (stableAppPatch(geminiPatch) !== stableAppPatch(copilotPatch)) {
            throw new Error('Gemini e Copilot propuseram configurações diferentes. Nenhum ajuste foi aplicado; refine o pedido ou selecione um único motor.');
          }
          response = geminiPatch;
        } else {
          const text = provider === 'copilot' ? await callCopilotAPI(prompt) : await callGeminiAPI(prompt);
          if (!text) throw new Error('O motor IA não retornou uma proposta. Verifique a conexão e a credencial configurada.');
          response = parseAppAIProposal(text);
        }

        pendingAppAIProposal = response;
        const lines = [];
        if (response.summary) lines.push(response.summary);
        if (response.orientation) lines.push(`Orientação: ${response.orientation}`);
        if (response.documentType) lines.push(`Documento: ${response.documentType}`);
        if (response.margins) lines.push(`Margens propostas (mm): ${JSON.stringify(response.margins)}`);
        if (proposalBox) {
          proposalBox.textContent = lines.join('\n');
          proposalBox.style.display = 'block';
        }
        if (status) status.textContent = 'Revise a proposta. Nada será alterado até você selecionar “Revisar e aplicar”.';
        if (applyButton) applyButton.disabled = false;
      } catch (error) {
        if (status) status.textContent = error.message || 'Falha ao analisar o pedido com IA.';
      } finally {
        if (analyzeButton) analyzeButton.disabled = false;
      }
    }

    function applyAppAIProposal() {
      if (!pendingAppAIProposal) return;
      if (pendingAppAIProposal.margins) {
        const margins = { ...getReportMargins(), ...pendingAppAIProposal.margins };
        localStorage.setItem(REPORT_MARGINS_STORAGE, JSON.stringify(margins));
      }
      if (pendingAppAIProposal.orientation) {
        localStorage.setItem(REPORT_ORIENTATION_STORAGE, pendingAppAIProposal.orientation);
        const select = document.getElementById('report-orientation-select');
        if (select) select.value = pendingAppAIProposal.orientation;
      }
      if (pendingAppAIProposal.documentType) {
        const select = document.getElementById('report-doc-selector');
        if (select) select.value = pendingAppAIProposal.documentType;
      }
      renderA4Preview();
      pendingAppAIProposal = null;
      const status = document.getElementById('app-ai-status');
      if (status) status.textContent = 'Ajustes aplicados às configurações permitidas do aplicativo.';
      const applyButton = document.getElementById('app-ai-apply-btn');
      if (applyButton) applyButton.disabled = true;
      showToast('Ajustes de apresentação aplicados.');
    }

    function renderA4Preview() {
      const area = document.getElementById('a4-print-area');
      if (!area) return;

      const docType = getFormField(['report-doc-selector'], 'dossie_anexos');
      const savedOrientation = localStorage.getItem(REPORT_ORIENTATION_STORAGE);
      const requestedOrientation = ['auto', 'portrait', 'landscape'].includes(savedOrientation)
        ? savedOrientation
        : getFormField(['report-orientation-select'], 'auto');
      const orientationSelect = document.getElementById('report-orientation-select');
      if (orientationSelect) orientationSelect.value = requestedOrientation;
      const margins = getReportMargins();
      const marginInputs = {
        top: 'pdf-margin-top',
        bottom: 'pdf-margin-bottom',
        left: 'pdf-margin-left',
        right: 'pdf-margin-right'
      };
      Object.keys(marginInputs).forEach(side => {
        const input = document.getElementById(marginInputs[side]);
        if (input) input.value = String(margins[side]);
        const rangeInput = document.getElementById(`${marginInputs[side]}-range`);
        if (rangeInput) rangeInput.value = String(margins[side]);
      });
      const inst = appState.instituicao;
      const t = getTotals();
      const nowStr = new Date().toLocaleString('pt-BR');
      const hash = computeProtocolHash(`${docType}|${t.receitaTotal}|${t.despesas}|${inst.adminNome}`);
      const protocol = `CMER-RUSSAS-2026-${docType.toUpperCase()}-${hash}`;

      const titlesMap = {
        dossie_anexos: `DOSSIÊ OFICIAL DAS PRESTAÇÕES DE CONTAS E RECIBOS SIOPE (DADOS ATÉ ${MESES[getLatestAddedMonth() - 1].nome.toUpperCase()}/2026)`,
        siope_evolucao: 'RELATÓRIO EVOLUTIVO DE INDICADORES CONSTITUCIONAIS — SIOPE / FNDE (2026)',
        balancete: `BALANCETE CONSOLIDADO DE EXECUÇÃO FINANCEIRA DO FUNDEB (ATÉ ${MESES[(t.ultimoMes || getLatestAddedMonth()) - 1].nome.toUpperCase()}/2026)`,
        dossie_atas: `DOSSIÊ OFICIAL DAS ATAS DE PRESTAÇÃO DE CONTAS DO CACS-FUNDEB (ATÉ ${MESES[getLatestAddedMonth() - 1].nome.toUpperCase()}/2026)`,
        contadoria: 'RELATÓRIO ANALÍTICO DOS DEMONSTRATIVOS DA CONTADORIA (11 INDICADORES)',
        atas: 'RELATÓRIO ANALÍTICO DOS REGISTROS EM ATAS DO CACS-FUNDEB (11 INDICADORES)',
        cruzado: 'RELATÓRIO TÉCNICO DE AUDITORIA CRUZADA E INCONSISTÊNCIAS (CONTADORIA × ATAS)',
        parecer_mensal: `PARECER TÉCNICO MENSAL DO CACS-FUNDEB — ${MESES[Number(getFormField(['parecer-mes-select'], '8')) - 1].nome.toUpperCase()}/2026`,
        parecer_anual: 'PARECER ANUAL PRELIMINAR DO CACS-FUNDEB / CMER — EXERCÍCIO 2026'
      };

      const docTitle = titlesMap[docType] || 'RELATÓRIO OFICIAL CACS-FUNDEB';
      const qualityKey = getDocumentQualityKey(docType);
      const qualityEntry = getDocumentQualityEntry(qualityKey);
      const qualityStatus = qualityEntry.status || 'PENDENTE DE CONFERÊNCIA';
      const qualityIsValid = qualityStatus === 'VALIDADO';
      const qualityIsInvalid = qualityStatus === 'NÃO VALIDADO';
      const qualityColor = qualityIsValid ? '#166534' : qualityIsInvalid ? '#991B1B' : '#92400E';
      const qualityBackground = qualityIsValid ? '#DCFCE7' : qualityIsInvalid ? '#FEE2E2' : '#FEF3C7';
      const independentReview = qualityEntry.independentReview;
      const independentReviewHtml = independentReview
        ? `<section class="document-independent-review" style="position:relative; z-index:2; margin-top:18px; padding:10px; border:1px solid #94A3B8; border-left:4px solid #1453A6; background:#F8FAFC;">
            <h2 style="font-size:10pt; margin:0 0 6px; color:#0A2E63;">REVISÃO INDEPENDENTE — NÃO É VALIDAÇÃO FINAL</h2>
            <p style="font-size:8.5pt; margin:0 0 6px;">${independentReview.provider
              ? `Motor: ${escapeHTML(independentReview.provider)} • Data: ${escapeHTML(independentReview.reviewedAt || 'não registrada')}`
              : 'Não executada: não há um segundo motor independente configurado.'}</p>
            <pre style="white-space:pre-wrap; font:8.5pt/1.45 Arial,sans-serif; margin:0;">${escapeHTML(String(independentReview.findings || '').slice(0, A4_AUDIT_FINDINGS_CHAR_LIMIT))}</pre>
            <p style="font-size:8pt; margin:6px 0 0;">A revisão automatizada não substitui a conferência humana nem a deliberação do Conselho.</p>
          </section>`
        : '';
      appState.signedDocsRegistry[protocol] = {
        protocol,
        title: docTitle,
        issuedAt: nowStr,
        signer: `${inst.adminNome} — ${inst.adminCargo}`,
        municipio: inst.municipio
      };
      saveState();

      let bodyHtml = '';

      if (docType === 'dossie_anexos' || docType === 'contadoria') {
        const rows = MESES.filter(m => appState.contadoria[m.num]).map(m => {
          const c = appState.contadoria[m.num];
          const recTotal = c.receitaFundeb + c.complementoVAAT + c.complementoVAAF + (c.complementoVAAR || 0) + (c.outrasReceitas || 0) + c.aplicacoes;
          return `
            <tr>
              <td><strong>${m.nome}/2026</strong></td>
              <td style="text-align:right;">${formatBRL(c.receitaFundeb)}</td>
              <td style="text-align:right;">${formatBRL(c.complementoVAAT)}</td>
              <td style="text-align:right;">${formatBRL(c.complementoVAAF)}</td>
              <td style="text-align:right;">${formatBRL(recTotal)}</td>
              <td style="text-align:right;">${formatBRL(c.aplicacao70)}</td>
              <td style="text-align:right;">${formatBRL(c.aplicacao30)}</td>
              <td style="text-align:right;">${formatBRL(c.despesasMes)}</td>
              <td style="text-align:right;"><strong>${formatBRL(c.saldoAcumulado)}</strong></td>
            </tr>
          `;
        }).join('');

        bodyHtml = `
          <p style="text-align:justify; font-size:10pt;">
            Consolidação oficial dos demonstrativos contábeis do Fundo de Manutenção e Desenvolvimento da Educação Básica e de Valorização dos Profissionais da Educação (FUNDEB) do Município de Russas - CE, extraídos e auditados conforme a Lei Federal nº 14.113/2020.
          </p>
          <table class="a4-table">
            <thead>
              <tr>
                <th>Mês</th>
                <th>Rec. FUNDEB</th>
                <th>VAAT</th>
                <th>VAAF</th>
                <th>Receita Total</th>
                <th>Aplic. 70%</th>
                <th>Aplic. 30%</th>
                <th>Despesas Mês</th>
                <th>Saldo Final</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
            <tfoot>
              <tr style="background:#EBF3FE; font-weight:800;">
                <td>TOTAL</td>
                <td style="text-align:right;">${formatBRL(t.recFundeb)}</td>
                <td style="text-align:right;">${formatBRL(t.vaat)}</td>
                <td style="text-align:right;">${formatBRL(t.vaaf)}</td>
                <td style="text-align:right;">${formatBRL(t.receitaTotal)}</td>
                <td style="text-align:right;">${formatBRL(t.ap70)}</td>
                <td style="text-align:right;">${formatBRL(t.ap30)}</td>
                <td style="text-align:right;">${formatBRL(t.despesas)}</td>
                <td style="text-align:right;">${formatBRL(t.saldoFinal)}</td>
              </tr>
            </tfoot>
          </table>
        `;
      } else if (docType === 'siope_evolucao') {
        const sRows = appState.siopeBimestres.map(s => `
          <tr>
            <td><strong>${s.periodoLabel}</strong><br/><span style="font-size:8pt;">Recibo: ${s.recibo}</span></td>
            <td style="text-align:center;">${s.indicadores.mde.apurado.toFixed(2)}% (Mín ${s.indicadores.mde.exigido.toFixed(2)}%)</td>
            <td style="text-align:center;">${s.indicadores.magisterio70.apurado.toFixed(2)}% (Mín ${s.indicadores.magisterio70.exigido.toFixed(2)}%)</td>
            <td style="text-align:center;">${s.indicadores.capitalVaat15.apurado.toFixed(2)}% (Mín ${s.indicadores.capitalVaat15.exigido.toFixed(2)}%)</td>
            <td style="text-align:center;">${s.indicadores.infantilVaat50.apurado.toFixed(2)}% (${s.indicadores.infantilVaat50.cumpriu ? 'SIM' : 'NÃO'})</td>
            <td style="text-align:center;">${s.indicadores.fomentoEti4.apurado.toFixed(2)}% (${s.indicadores.fomentoEti4.cumpriu ? 'SIM' : 'NÃO'})</td>
          </tr>
        `).join('');
        bodyHtml = `
          <p style="text-align:justify; font-size:10pt;">
            Evolução bimestral dos indicadores constitucionais transmitidos ao Sistema de Informações sobre Orçamentos Públicos em Educação (SIOPE / FNDE) para o Município 231180 Russas - CE (CNPJ 29.935.620/0001-02):
          </p>
          <table class="a4-table">
            <thead>
              <tr>
                <th>Bimestre / Recibo</th>
                <th>MDE (25%)</th>
                <th>Magistério (70%)</th>
                <th>Capital VAAT (15%)</th>
                <th>Ed. Inf. VAAT (mínimo SIOPE)</th>
                <th>Fomento ETI (4%)</th>
              </tr>
            </thead>
            <tbody>${sRows}</tbody>
          </table>
        `;
      } else if (docType === 'balancete') {
        bodyHtml = `<pre style="white-space:pre-wrap; font-family:'Inter', Arial, sans-serif; font-size:9.8pt; line-height:1.5;">${appState.balanceteIA}</pre>`;
      } else if (docType === 'dossie_atas' || docType === 'atas') {
        const aRows = MESES.filter(m => appState.atas[m.num]).map(m => {
          const a = appState.atas[m.num];
          const recA = (a.receitaFundeb || 0) + (a.complementoVAAT || 0) + (a.complementoVAAF || 0) + (a.complementoVAAR || 0) + (a.outrasReceitas || 0) + (a.aplicacoes || 0);
          return `
            <tr>
              <td><strong>${m.nome}/2026</strong></td>
              <td>${a.dataReuniao || '—'}</td>
              <td style="text-align:right;">${formatBRL(recA)}</td>
              <td style="text-align:right;">${formatBRL(a.despesasMes)}</td>
              <td style="text-align:right;">${formatBRL(a.saldoAcumulado)}</td>
              <td>${a.deliberacao || '—'}</td>
            </tr>
          `;
        }).join('');
        bodyHtml = `
          <p style="text-align:justify; font-size:10pt;">
            Síntese das deliberações registradas nas Atas das Reuniões Ordinárias da Câmara de Acompanhamento e Controle Social do FUNDEB (CACS-FUNDEB / CMER) de Russas - CE:
          </p>
          <table class="a4-table">
            <thead>
              <tr>
                <th>Mês</th>
                <th>Data Reunião</th>
                <th>Receita Ata</th>
                <th>Despesas Ata</th>
                <th>Saldo Ata</th>
                <th>Deliberação</th>
              </tr>
            </thead>
            <tbody>${aRows}</tbody>
          </table>
        `;
      } else if (docType === 'rreo_comparativo') {
        const txt = appState.rreoComparativoIA || buildLocalRreoComparisonText();
        bodyHtml = `<pre style="white-space:pre-wrap; font-family:'Inter', Arial, sans-serif; font-size:9.8pt; line-height:1.5;">${escapeHTML(txt)}</pre>`;
      } else if (docType === 'cruzado') {
        bodyHtml = `<pre style="white-space:pre-wrap; font-family:'Inter', Arial, sans-serif; font-size:9.8pt; line-height:1.5;">${escapeHTML(appState.relatorioCruzadoIA)}</pre>`;
      } else if (docType === 'parecer_mensal') {
        const m = Number(getFormField(['parecer-mes-select'], '8'));
        const txt = appState.pareceresMensais[m] || '';
        bodyHtml = `<pre style="white-space:pre-wrap; font-family:'Inter', Arial, sans-serif; font-size:10pt; line-height:1.55;">${escapeHTML(txt)}</pre>`;
      } else if (docType === 'parecer_anual') {
        bodyHtml = `<pre style="white-space:pre-wrap; font-family:'Inter', Arial, sans-serif; font-size:10pt; line-height:1.55;">${escapeHTML(appState.parecerAnual)}</pre>`;
      }

      const letterheadDiv = (inst.timbradoImg && inst.timbradoModo === 'letterhead')
        ? `<div class="a4-letterhead" style="background-image:url('${inst.timbradoImg}');" aria-hidden="true"></div>`
        : '';

      const watermarkDiv = (inst.timbradoImg && inst.timbradoModo === 'watermark')
        ? `<div class="a4-watermark" style="background-image:url('${inst.timbradoImg}');"></div>`
        : '';

      const customHeaderImg = (inst.timbradoImg && inst.timbradoModo === 'header')
        ? `<div style="text-align:center; margin-bottom:10px;"><img src="${inst.timbradoImg}" alt="Papel Timbrado" style="max-height:85px; max-width:100%; object-fit:contain;" /></div>`
        : '';

      const institutionHeader = inst.timbradoModo === 'letterhead'
        ? ''
        : `<div style="position:relative; z-index:2; border-bottom:3px solid #0A2E63; padding-bottom:10px; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
          <div>
            <div style="font-size:12pt; font-weight:900; color:#0A2E63; text-transform:uppercase;">${inst.municipio}</div>
            <div style="font-size:9.5pt; font-weight:700; color:#1453A6;">${inst.secretaria}</div>
            <div style="font-size:9pt; font-weight:700; color:#EA580C;">${inst.conselho}</div>
            <div style="font-size:8pt; color:#475569; margin-top:2px;">Rua Dr. José Ramalho, nº 1472, Centro, Russas - CE • CEP: 62.900-089</div>
          </div>
          <div style="text-align:right; font-size:8pt; color:#334155;">
            <div style="background:#FACC15; color:#0A2E63; font-weight:900; padding:3px 8px; border-radius:4px; display:inline-block;">EXERCÍCIO ${inst.exercicio}</div>
            <div style="margin-top:4px;">Emissão: ${nowStr}</div>
          </div>
        </div>`;

      const signatureRubrica = inst.adminAssinaturaImg
        ? `<img src="${inst.adminAssinaturaImg}" alt="Assinatura" style="max-height:46px; display:block; margin:0 auto 2px;" />`
        : `<div style="height:28px;"></div>`;

      area.innerHTML = `
        ${letterheadDiv}
        ${watermarkDiv}
        ${customHeaderImg}
        ${institutionHeader}

        <div style="position:relative; z-index:2; background:#0A2E63; color:#FFFFFF; padding:8px 12px; border-radius:6px; font-size:10.5pt; font-weight:800; text-align:center; margin-bottom:14px; border-left:6px solid #F97316;">
          ${docTitle}
        </div>

        <div class="document-quality-banner" role="status" style="position:relative; z-index:2; color:${qualityColor}; background:${qualityBackground}; border:1px solid currentColor; padding:7px 10px; margin-bottom:12px; font-size:8.5pt; font-weight:700;">
          STATUS DE CONFERÊNCIA: ${escapeHTML(qualityStatus)} — ${escapeHTML(qualityEntry.reason || 'A emissão não substitui a conferência das fontes originais e a deliberação do Conselho.')}
        </div>

        <div class="a4-report-body" style="position:relative; z-index:2;">
          ${bodyHtml}
        </div>
        ${independentReviewHtml}

        <footer class="a4-signature-footer">
          <div class="a4-signature-block">
            ${signatureRubrica}
            <div style="border-top:1px solid #0F172A; width:88%; margin:0 auto; padding-top:4px; font-size:9.5pt; font-weight:800; color:#0A2E63;">
              ${inst.adminNome}
            </div>
            <div style="font-size:8.5pt; font-weight:700; color:#475569;">${inst.adminCargo} • Administrador Signatário</div>
          </div>

          <div class="a4-signature-block">
            <div style="height:28px;"></div>
            <div style="border-top:1px solid #0F172A; width:88%; margin:0 auto; padding-top:4px; font-size:9.5pt; font-weight:800; color:#0A2E63;">
              ${inst.presidente}
            </div>
            <div style="font-size:8.5pt; font-weight:700; color:#475569;">Presidenta do CACS-FUNDEB / Russas - CE</div>
          </div>

          <aside class="a4-qr-card" aria-label="Validação digital do documento">
            <div id="a4-qr-box" class="a4-qr-box" role="img" aria-label="Código QR de validação pelo protocolo"></div>
            <div class="a4-qr-caption">
              <strong style="color:#0A2E63;">VALIDAÇÃO DIGITAL CMER</strong><br/>
              Protocolo:<br/>
              <span class="font-mono" style="font-weight:700; color:#EA580C; word-break:break-all;">${protocol}</span><br/>
              Assinado por ${inst.adminNome}
            </div>
          </aside>
        </footer>
      `;

      const tableColumnCounts = Array.from(area.querySelectorAll('table')).map(table =>
        Math.max(0, ...Array.from(table.rows).map(row => row.cells.length))
      );
      const detectedWideContent = docType === 'balancete' || tableColumnCounts.some(columnCount => columnCount >= 6);
      const orientation = requestedOrientation === 'auto'
        ? (detectedWideContent ? 'landscape' : 'portrait')
        : requestedOrientation;
      area.classList.toggle('orientation-landscape', orientation === 'landscape');
      area.dataset.orientation = orientation;
      area.style.padding = `${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm`;
      let printPageStyle = document.getElementById('dynamic-print-page-style');
      if (!printPageStyle) {
        printPageStyle = document.createElement('style');
        printPageStyle.id = 'dynamic-print-page-style';
        document.head.appendChild(printPageStyle);
      }
      printPageStyle.textContent = `@page { size: A4 ${orientation}; margin: ${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm; }`;

      const qrBox = document.getElementById('a4-qr-box');
      if (qrBox) {
        qrBox.replaceChildren();
        qrBox.classList.remove('a4-qr-fallback');
        qrBox.removeAttribute('aria-live');
        qrBox.setAttribute('role', 'img');
        qrBox.setAttribute('aria-label', 'Código QR de validação pelo protocolo');
        if (typeof QRCode === 'undefined') {
          renderQRFailure(qrBox);
        } else {
          try {
            const qrSize = getQRCodeSize();
            new QRCode(qrBox, {
              text: protocol,
              width: qrSize,
              height: qrSize,
              colorDark: '#0A2E63',
              colorLight: '#FFFFFF',
              correctLevel: QRCode.CorrectLevel.M
            });
            if (!qrBox.querySelector('canvas, img')) {
              throw new Error('A biblioteca não produziu uma imagem de QR Code.');
            }
          } catch (error) {
            console.warn('Não foi possível gerar o QR Code; use o protocolo impresso para validação.', error);
            renderQRFailure(qrBox);
          }
        }
        if (typeof renderDocumentQualityControls === 'function') renderDocumentQualityControls();
      }
    }

    async function exportCurrentReportDoc() {
      const area = document.getElementById('a4-print-area');
      if (!area) return;
      renderA4Preview();
      const orientation = area.dataset.orientation || 'portrait';
      const margins = getReportMargins();
      let exportAreaHtml = area.innerHTML;
      if (appState.instituicao.timbradoModo === 'letterhead') {
        try {
          const response = await fetch(appState.instituicao.timbradoImg);
          if (response.ok) {
            const blob = await response.blob();
            const dataUrl = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ''));
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
            exportAreaHtml = exportAreaHtml.replaceAll(appState.instituicao.timbradoImg, dataUrl);
          }
        } catch (error) {
          console.warn('Não foi possível incorporar o papel timbrado ao arquivo DOC.', error);
        }
      }
      const docHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Documento Oficial CACS-FUNDEB Russas</title><style>@page{size:A4 ${orientation};margin:${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm}html,body{margin:0;padding:0}.a4-sheet{position:relative;box-sizing:border-box;padding:0;font-family:Arial,sans-serif;font-size:11pt;line-height:1.55}.a4-letterhead{position:absolute;inset:0;background-repeat:no-repeat;background-position:center;background-size:100% 100%;z-index:0}.a4-report-body,.a4-report-body p,.a4-report-body pre{text-align:justify;text-justify:inter-word}.a4-table{width:100%;border-collapse:collapse}.a4-table th,.a4-table td{border:1px solid #94A3B8;padding:6px 8px}</style></head><body><div class="a4-sheet">${exportAreaHtml}</div></body></html>`;
      const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CACS_FUNDEB_RUSSAS_${getFormField(['report-doc-selector'], 'relatorio').toUpperCase()}_2026.doc`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Documento .DOC exportado com assinatura e QR Code!');
    }

    function loadInstitutionInputs() {
      const inst = appState.instituicao;
      setFormField(['inst-municipio'], inst.municipio);
      setFormField(['inst-secretaria'], inst.secretaria);
      setFormField(['inst-conselho'], inst.conselho);
      setFormField(['inst-presidente'], inst.presidente);
      setFormField(['inst-admin-nome'], inst.adminNome);
      setFormField(['inst-admin-cargo'], inst.adminCargo);
      setFormField(['timbrado-mode-select'], inst.timbradoModo || 'header');
    }

    function syncInstitutionInputs() {
      appState.instituicao.municipio = getFormField(['inst-municipio'], 'Prefeitura Municipal de Russas - CE');
      appState.instituicao.secretaria = getFormField(['inst-secretaria'], 'Secretaria Municipal da Educação - SEMED / CMER');
      appState.instituicao.conselho = getFormField(['inst-conselho'], 'CACS-FUNDEB');
      appState.instituicao.presidente = getFormField(['inst-presidente'], 'Francisca Celma Rodrigues Pereira');
      appState.instituicao.adminNome = getFormField(['inst-admin-nome'], 'Antonio Janielle Nogueira Pinheiro');
      appState.instituicao.adminCargo = getFormField(['inst-admin-cargo'], 'Secretário do CMER');
      saveState();
      renderA4Preview();
    }

    function handleLetterheadUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        appState.instituicao.timbradoImg = String(reader.result || '');
        saveState();
        renderA4Preview();
        showToast('Papel timbrado / brasão atualizado na folha A4!');
      };
      reader.readAsDataURL(file);
    }

    function handleSignatureUpload(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        appState.instituicao.adminAssinaturaImg = String(reader.result || '');
        saveState();
        renderA4Preview();
        showToast('Rubrica digitalizada do Administrador anexada!');
      };
      reader.readAsDataURL(file);
    }

    /* ===================================================================== */
    /* MODAIS DE INSPEÇÃO (PDFs, SIOPE, ATAS, API KEY E VALIDADOR QR)        */
    /* ===================================================================== */
    function openPdfDossierModal(mes) {
      const item = appState.anexosOficiais.find(a => a.mes === Number(mes));
      if (!item || item.status === 'pending') return;
      document.getElementById('pdf-modal-title').textContent = `Espelho Oficial — ${item.mesNome}`;
      const pageCountLabel = Number(item.paginas) > 0 ? `${item.paginas} páginas` : 'contagem de páginas indisponível';
      const protocolLabel = item.dataProtocolo || 'protocolo não informado';
      document.getElementById('pdf-modal-subtitle').textContent = `${item.arquivo} (${pageCountLabel} • ${protocolLabel})`;

      const recRows = item.receitasDetalhe.map(r => `
        <tr>
          <td class="font-mono">${r.codigo}</td>
          <td>${r.descricao}</td>
          <td class="text-right"><strong>${formatBRL(r.valor)}</strong></td>
        </tr>
      `).join('');

      document.getElementById('pdf-modal-body').innerHTML = `
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:8px; margin-bottom:14px;">
          <div style="background:#EFF6FF; padding:10px; border-radius:8px;"><span>Total Receitas</span><br/><strong style="color:#0A2E63;">${formatBRL(item.totalReceitas)}</strong></div>
          <div style="background:#FFF7ED; padding:10px; border-radius:8px;"><span>Despesas 70%</span><br/><strong style="color:#EA580C;">${formatBRL(item.despesas70)}</strong></div>
          <div style="background:#FEFCE8; padding:10px; border-radius:8px;"><span>Despesas 30%</span><br/><strong style="color:#854D0E;">${formatBRL(item.despesas30)}</strong></div>
          <div style="background:#ECFDF5; padding:10px; border-radius:8px;"><span>Saldo Final</span><br/><strong style="color:#065F46;">${formatBRL(item.saldoFinal)}</strong></div>
        </div>
        <div class="table-wrap" style="margin-bottom:12px;">
          <table class="data-table">
            <thead><tr><th>Natureza</th><th>Descrição da Receita</th><th class="text-right">Valor (R$)</th></tr></thead>
            <tbody>${recRows}</tbody>
          </table>
        </div>
        <div style="background:#F8FAFC; border:1px solid var(--border-light); border-radius:8px; padding:10px;">
          <strong>Conciliação e Notas Técnicas:</strong><br/>
          Saldo Anterior: <strong>${formatBRL(item.saldoAnterior)}</strong> | Extraorçamentárias: <strong>${formatBRL(item.extraOrcamentarias)}</strong> | Restos a Pagar: <strong>${formatBRL(item.restosAPagar)}</strong> | DAF Banco do Brasil: <strong>${formatBRL(item.dafCredito)}</strong>.<br/>
          <em>${item.observacaoTecnica}</em>
        </div>
      `;

      const loadBtn = document.getElementById('pdf-modal-load-btn');
      if (loadBtn) {
        loadBtn.onclick = () => {
          closePdfDossierModal();
          loadContadoriaIntoForm(item.mes);
        };
      }
      openModal('pdf-dossier-modal');
    }

    function closePdfDossierModal() {
      closeModal('pdf-dossier-modal');
    }

    function openSiopeModal(bimestre) {
      const s = appState.siopeBimestres.find(x => x.bimestre === Number(bimestre));
      if (!s) return;
      document.getElementById('siope-modal-title').textContent = `Recibo SIOPE / FNDE — ${s.periodoLabel}`;
      document.getElementById('siope-modal-subtitle').textContent = `Recibo Nº ${s.recibo} • Transmitido em ${s.dataTransmissao} • ${s.versaoSiope}`;

      const inds = [
        { nome: 'Aplicação das receitas de impostos e transferências em MDE (Art. 212 CF)', d: s.indicadores.mde },
        { nome: 'Aplicação do FUNDEB na remuneração dos profissionais da educação (Mín. 70%)', d: s.indicadores.magisterio70 },
        { nome: 'Aplicação em Despesas de Capital — VAAT — FUNDEB (Mín. 15%)', d: s.indicadores.capitalVaat15 },
        { nome: 'Aplicação em Despesas na Educação Infantil — VAAT — FUNDEB (Ind. 1.7)', d: s.indicadores.infantilVaat50 },
        { nome: 'Aplicação FUNDEB vinculada ao Fomento ETI (Art. 212-A, XV CF — Mín. 4%)', d: s.indicadores.fomentoEti4 }
      ];

      document.getElementById('siope-modal-body').innerHTML = `
        <div style="margin-bottom:10px; font-size:12px;">
          <strong>Código de Validação FNDE:</strong> <span class="font-mono" style="background:#EFF6FF; padding:3px 8px; border-radius:6px; font-weight:800;">${s.codigoValidacao}</span>
        </div>
        <div class="table-wrap" style="margin-bottom:12px;">
          <table class="data-table">
            <thead><tr><th>Indicador Constitucional</th><th class="text-right">Exigido</th><th class="text-right">Apurado SIOPE</th><th class="text-center">Cumprimento</th></tr></thead>
            <tbody>
              ${inds.map(i => `
                <tr>
                  <td>${i.nome}</td>
                  <td class="text-right">${i.d.exigido.toFixed(2)}%</td>
                  <td class="text-right"><strong>${i.d.apurado.toFixed(2)}%</strong></td>
                  <td class="text-center"><span class="badge ${i.d.cumpriu ? 'badge-ok' : 'badge-warn'}">${i.d.cumpriu ? 'Sim' : 'Não'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p style="margin:0;"><strong>Parecer Técnico SIOPE:</strong> ${s.observacao}</p>
      `;
      openModal('siope-receipt-modal');
    }

    function closeSiopeModal() {
      closeModal('siope-receipt-modal');
    }

    function openAtaDossierModal(ataId) {
      const ata = appState.atasAnexadas.find(a => a.id === ataId);
      if (!ata) return;
      document.getElementById('ata-modal-title').textContent = `Ata Oficial — ${ata.competenciaLabel}`;
      document.getElementById('ata-modal-subtitle').textContent = `${ata.arquivo} • ${ata.dataReuniao}`;

      document.getElementById('ata-modal-body').innerHTML = `
        <div style="margin-bottom:10px;">
          <strong>Local:</strong> ${ata.localReuniao}<br/>
          <strong>Presidenta:</strong> ${ata.presidenta} | <strong>Contador:</strong> ${ata.contador}<br/>
          <strong>Lavratura:</strong> ${ata.redacao}
        </div>
        ${ata.divergenciaDetectada ? `
          <div style="background:#FEF2F2; border:1px solid #FECACA; border-left:4px solid #DC2626; padding:10px; border-radius:8px; margin-bottom:10px; color:#991B1B;">
            <strong><i class="fa-solid fa-triangle-exclamation"></i> Alerta de Auditoria IA:</strong><br/>${ata.divergenciaDetectada}
          </div>
        ` : ''}
        <div style="margin-bottom:10px;">
          <strong>Deliberações Registradas:</strong>
          <ul style="margin:6px 0 0 18px;">
            ${ata.deliberacoes.map(d => `<li>${d}</li>`).join('')}
          </ul>
        </div>
        <div style="background:#F8FAFC; border:1px solid var(--border-light); padding:10px; border-radius:8px;">
          <strong>Síntese Documental:</strong><br/>${ata.transcricaoResumo}
        </div>
      `;

      const editBtn = document.getElementById('ata-modal-edit-btn');
      if (editBtn) {
        editBtn.onclick = () => {
          closeAtaDossierModal();
          loadAtaIntoForm(ata.mesesCobertos[0]);
        };
      }
      openModal('ata-dossier-modal');
    }

    function closeAtaDossierModal() {
      closeModal('ata-dossier-modal');
    }

    function openApiModal() {
      const inp = document.getElementById('gemini-api-key-input');
      if (inp) inp.value = localStorage.getItem(API_KEY_STORAGE) || '';
      const copilot = document.getElementById('copilot-api-key-input');
      if (copilot) copilot.value = localStorage.getItem(COPILOT_KEY_STORAGE) || '';
      const provider = document.getElementById('ai-provider-select');
      if (provider) provider.value = localStorage.getItem(AI_PROVIDER_STORAGE) || 'gemini';
      openModal('api-modal');
    }

    function closeApiModal() {
      closeModal('api-modal');
    }

    function saveApiKey() {
      const gemini = (document.getElementById('gemini-api-key-input')?.value || '').trim();
      const copilot = (document.getElementById('copilot-api-key-input')?.value || '').trim();
      const provider = document.getElementById('ai-provider-select')?.value || 'gemini';
      if (gemini) localStorage.setItem(API_KEY_STORAGE, gemini);
      else localStorage.removeItem(API_KEY_STORAGE);
      if (copilot) localStorage.setItem(COPILOT_KEY_STORAGE, copilot);
      else localStorage.removeItem(COPILOT_KEY_STORAGE);
      localStorage.setItem(AI_PROVIDER_STORAGE, provider);
      updateSidebarApiLabel();
      closeApiModal();
      showToast('Configuração dos motores IA salva!');
    }

    function clearApiKeys() {
      localStorage.removeItem(API_KEY_STORAGE);
      localStorage.removeItem(COPILOT_KEY_STORAGE);
      localStorage.removeItem(AI_PROVIDER_STORAGE);
      updateSidebarApiLabel();
      closeApiModal();
      showToast('Chave API removida. Modo local ativado.');
    }

    function updateSidebarApiLabel() {
      const el = document.getElementById('sidebar-api-status');
      if (!el) return;
      const provider = localStorage.getItem(AI_PROVIDER_STORAGE) || 'local';
      const labels = {
        gemini: 'Motor IA: Gemini 4 Hydrogen',
        copilot: 'Motor IA: GitHub Copilot',
        dual: 'Motores IA: Gemini + Copilot',
        local: 'Motor IA: Analítico Local'
      };
      el.textContent = labels[provider] || labels.local;
    }

    function openValidateModal() {
      openModal('validate-modal');
    }

    function closeValidateModal() {
      closeModal('validate-modal');
    }

    function verifyProtocolCode() {
      const raw = (document.getElementById('validate-code-input')?.value || '').trim();
      const box = document.getElementById('validate-result-box');
      if (!box) return;
      const codeOnly = raw.split('|')[0].trim();
      const found = appState.signedDocsRegistry[codeOnly];
      if (found) {
        box.innerHTML = `
          <div style="color:#065F46; font-weight:800;"><i class="fa-solid fa-circle-check"></i> DOCUMENTO AUTÊNTICO VERIFICADO!</div>
          <div style="margin-top:6px;">
            <strong>Protocolo:</strong> <span class="font-mono">${found.protocol}</span><br/>
            <strong>Documento:</strong> ${found.title}<br/>
            <strong>Assinado por:</strong> ${found.signer}<br/>
            <strong>Data/Hora Emissão:</strong> ${found.issuedAt}
          </div>
        `;
      } else if (codeOnly.startsWith('CMER-RUSSAS-2026-')) {
        box.innerHTML = `
          <div style="color:#0A2E63; font-weight:800;"><i class="fa-solid fa-shield-halved"></i> PROTOCOLO ESTRUTURALMENTE VÁLIDO (CMER / RUSSAS - CE)</div>
          <div style="margin-top:4px;">Signatário Oficial: <strong>${appState.instituicao.adminNome} (${appState.instituicao.adminCargo})</strong>.</div>
        `;
      } else {
        box.innerHTML = `<span style="color:#991B1B; font-weight:700;"><i class="fa-solid fa-circle-xmark"></i> Protocolo não localizado. Gere o documento na aba Timbrado A4 para registrar o QR Code.</span>`;
      }
    }

    function closeConfirmModal() {
      closeModal('confirm-modal');
    }

    function confirmResetDataset() {
      document.getElementById('confirm-modal-text').textContent = 'Deseja restaurar a base oficial original de Russas - CE (Janeiro a Agosto de 2026 + Recibos SIOPE + Atas)?';
      const okBtn = document.getElementById('confirm-modal-ok-btn');
      okBtn.onclick = () => {
        appState = getDefaultState();
        saveState();
        renderAll();
        closeConfirmModal();
        showToast('Base oficial de Russas - CE restaurada!');
      };
      openModal('confirm-modal');
    }

    function exportBackupJSON() {
      const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BACKUP_SIG_CACS_FUNDEB_RUSSAS_2026.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Backup JSON exportado com sucesso!');
    }

    function importBackupJSON(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (parsed && parsed.contadoria) {
            appState = parsed;
            saveState();
            renderAll();
            showToast('Backup JSON importado e aplicado!');
          } else {
            showToast('Arquivo JSON inválido.');
          }
        } catch (err) {
          showToast('Erro ao ler arquivo JSON.');
        }
      };
      reader.readAsText(file);
    }
