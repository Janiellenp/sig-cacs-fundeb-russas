    const STORAGE_KEY = 'sig_cacs_fundeb_russas_real_2026_v8';
    const API_KEY_STORAGE = 'sig_cacs_gemini_api_key';
    const COPILOT_KEY_STORAGE = 'sig_cacs_copilot_token';
    const AI_PROVIDER_STORAGE = 'sig_cacs_ai_provider';
    const APP_MODULES = Object.freeze([
      'data.js',
      'app.js',
      'ai-document-quality.js',
      'ai.js',
      'ai-extraction.js',
      'reports.js'
    ]);
    const REPORT_MARGIN_DEFAULTS = Object.freeze({ top: 40, right: 15, bottom: 30, left: 15 });
    const REPORT_MARGIN_LIMITS = Object.freeze({
      top: Object.freeze({ min: 20, max: 80 }),
      bottom: Object.freeze({ min: 20, max: 80 }),
      left: Object.freeze({ min: 10, max: 50 }),
      right: Object.freeze({ min: 10, max: 50 })
    });
    const FINANCIAL_COMPARISON_TOLERANCE_BRL = 0.05;
    const MAX_TRANSCRIPT_SUMMARY_CHARS = 600;
    const AI_RETRY_DELAYS_MS = Object.freeze([1000, 2000, 4000]);
    const TOAST_VISIBLE_DURATION_MS = 3600;
    const TOAST_FADE_DURATION_MS = 250;

    function ensureOfficialPdfAttachmentMonths() {
      const current = Array.isArray(appState.anexosOficiais) ? appState.anexosOficiais : [];
      const attachmentsByMonth = new Map();
      const officialByMonth = new Map(OFFICIAL_PDF_ATTACHMENTS_2026.map(attachment => [Number(attachment.mes), attachment]));
      current.forEach(attachment => {
        const month = Number(attachment?.mes);
        if (Number.isInteger(month) && month >= 1 && month <= MESES.length) {
          attachmentsByMonth.set(month, { ...attachment, mes: month });
        }
      });

      const previous = MESES.map(month => attachmentsByMonth.get(month.num)).filter(Boolean);
      appState.anexosOficiais = MESES.map(month => {
        const existing = attachmentsByMonth.get(month.num);
        const official = officialByMonth.get(month.num);
        if (existing && official) {
          const merged = { ...official, ...existing };
          Object.keys(official).forEach(key => {
            const value = existing[key];
            if (value === undefined || value === null || value === '' ||
                (Array.isArray(value) && value.length === 0)) {
              merged[key] = official[key];
            }
          });
          if (existing.status === 'pending' && official.status) merged.status = official.status;
          return merged;
        }
        if (existing) return existing;
        if (official) return JSON.parse(JSON.stringify(official));
        return {
        mes: month.num,
        mesNome: `${month.nome}/2026`,
        arquivo: '',
        paginas: 0,
        status: 'pending',
        dataProtocolo: '',
        receitasDetalhe: [],
        totalReceitas: null,
        despesas70: null,
        despesas30: null,
        extraOrcamentarias: null,
        restosAPagar: null,
        estornoOrcamentario: null,
        totalDespesas: null,
        saldoAnterior: null,
        saldoFinal: null,
        dafCredito: null,
        observacaoTecnica: 'Aguardando anexação da prestação de contas oficial.'
        };
      });
      return JSON.stringify(previous) !== JSON.stringify(appState.anexosOficiais);
    }

    function ensureOfficialDocumentRecords() {
      let changed = false;
      const defaults = getDefaultState();
      if (!appState.contadoria) appState.contadoria = {};
      if (!appState.contadoria[10]) {
        appState.contadoria[10] = defaults.contadoria[10];
        changed = true;
      }
      if (!appState.atas) appState.atas = {};
      if (!appState.atas[9]) {
        appState.atas[9] = defaults.atas[9];
        changed = true;
      }
      if (!Array.isArray(appState.atasAnexadas)) appState.atasAnexadas = [];
      OFFICIAL_ATAS_ATTACHMENTS_2026.forEach(official => {
        const alreadyRepresented = appState.atasAnexadas.some(existing =>
          existing.id === official.id ||
          (official.mesesCobertos || []).every(month =>
            (existing.mesesCobertos || []).map(Number).includes(Number(month))));
        if (!alreadyRepresented) {
          appState.atasAnexadas.push(JSON.parse(JSON.stringify(official)));
          changed = true;
        }
      });
      appState.atasAnexadas.sort((a, b) => Number(a.mesesCobertos?.[0] || 0) - Number(b.mesesCobertos?.[0] || 0));
      return changed;
    }

    function ensurePendingAtaCard(mesNum) {
      const month = MESES.find(item => item.num === Number(mesNum));
      if (!month) return false;
      if (!Array.isArray(appState.atasAnexadas)) appState.atasAnexadas = [];
      const hasCard = appState.atasAnexadas.some(ata =>
        (ata.mesesCobertos || []).some(coveredMonth => Number(coveredMonth) === month.num));
      if (hasCard) return false;
      appState.atasAnexadas.push(createPendingAtaAttachment(month.num));
      appState.atasAnexadas.sort((a, b) => Number(a.mesesCobertos?.[0] || 0) - Number(b.mesesCobertos?.[0] || 0));
      return true;
    }

    function ensureAtaCardsForSavedMonths() {
      return Object.keys(appState.atas || {}).reduce((changed, mesNum) =>
        ensurePendingAtaCard(Number(mesNum)) || changed, false);
    }

    function registerAtaUploadCard(mesNum, fileCtx) {
      const month = MESES.find(item => item.num === Number(mesNum));
      if (!month || !fileCtx?.fileName) return false;
      if (!Array.isArray(appState.atasAnexadas)) appState.atasAnexadas = [];
      let existingIndex = appState.atasAnexadas.findIndex(ata => ata.arquivo === fileCtx.fileName);
      if (existingIndex < 0) {
        existingIndex = appState.atasAnexadas.findIndex(ata =>
          (ata.mesesCobertos || []).length === 1 &&
          Number(ata.mesesCobertos[0]) === month.num &&
          (Number(ata.paginas) === 0 || ata.statusDocumento === 'attached'));
      }
      const existing = existingIndex >= 0
        ? appState.atasAnexadas[existingIndex]
        : createPendingAtaAttachment(month.num);
      const hasPreviousFile = existing.statusDocumento === 'attached' ||
        existing.statusDocumento === 'processed' || Number(existing.paginas) > 0;
      const card = {
        ...existing,
        mesesCobertos: existing.mesesCobertos?.length > 1 ? existing.mesesCobertos : [month.num],
        competenciaLabel: existing.mesesCobertos?.length > 1
          ? existing.competenciaLabel
          : `${month.nome} / 2026`,
        arquivo: fileCtx.fileName,
        paginas: Number(fileCtx.pageCount) || Number(existing.paginas) || 0,
        statusDocumento: 'attached',
        dataReuniao: hasPreviousFile ? existing.dataReuniao : 'Aguardando leitura da Ata anexada',
        presidenta: existing.presidenta || appState.instituicao.presidente,
        deliberacoes: hasPreviousFile && existing.deliberacoes?.length
          ? existing.deliberacoes
          : ['Arquivo anexado; aguardando leitura e revisão dos dados.'],
        statusAuditoria: 'ARQUIVO ANEXADO — AGUARDANDO LEITURA/REVISÃO',
        transcricaoResumo: (fileCtx.extractedText || (hasPreviousFile ? existing.transcricaoResumo : 'Arquivo anexado. Aguardando leitura da Ata.'))
          .slice(0, MAX_TRANSCRIPT_SUMMARY_CHARS)
      };
      if (existingIndex >= 0) appState.atasAnexadas[existingIndex] = card;
      else appState.atasAnexadas.push(card);
      appState.atasAnexadas.sort((a, b) => Number(a.mesesCobertos?.[0] || 0) - Number(b.mesesCobertos?.[0] || 0));
      saveState();
      renderAll();
      return true;
    }

    function loadState() {
      let institutionMigrated = false;
      let siopeMigrated = false;
      let rreoMigrated = false;
      let documentQualityMigrated = false;
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          appState = JSON.parse(raw);
          if (!appState.documentQuality || typeof appState.documentQuality !== 'object') {
            appState.documentQuality = {};
            documentQualityMigrated = true;
          }
          if (!Array.isArray(appState.documentHistory)) {
            appState.documentHistory = [];
            documentQualityMigrated = true;
          }
          if (!appState.instituicao) {
            appState.instituicao = getDefaultState().instituicao;
            institutionMigrated = true;
          } else {
            const defaults = getDefaultState().instituicao;
            appState.instituicao = { ...defaults, ...appState.instituicao };
            if (!appState.instituicao.timbradoImg) {
              appState.instituicao.timbradoImg = defaults.timbradoImg;
              appState.instituicao.timbradoModo = 'letterhead';
              institutionMigrated = true;
            }
          }
          if (!appState.anexosOficiais) appState.anexosOficiais = JSON.parse(JSON.stringify(OFFICIAL_PDF_ATTACHMENTS_2026));
          if (!appState.siopeBimestres) appState.siopeBimestres = JSON.parse(JSON.stringify(OFFICIAL_SIOPE_BIMESTRES_2026));
          const siopeByBimester = new Map(appState.siopeBimestres.map(item => [Number(item.bimestre), item]));
          OFFICIAL_SIOPE_BIMESTRES_2026.forEach(item => {
            if (!siopeByBimester.has(item.bimestre)) {
              siopeByBimester.set(item.bimestre, JSON.parse(JSON.stringify(item)));
              siopeMigrated = true;
            }
          });
          appState.siopeBimestres = Array.from(siopeByBimester.values())
            .sort((a, b) => Number(a.bimestre) - Number(b.bimestre));
          if (!Array.isArray(appState.siopeRelatorios)) {
            appState.siopeRelatorios = [];
            siopeMigrated = true;
          }
          if (!Array.isArray(appState.rreoRelatorios)) {
            appState.rreoRelatorios = JSON.parse(JSON.stringify(OFFICIAL_RREO_REPORTS_2026));
            rreoMigrated = true;
          } else {
            const rreoById = new Map(appState.rreoRelatorios.map(item => [item.id, item]));
            OFFICIAL_RREO_REPORTS_2026.forEach(item => {
              if (!rreoById.has(item.id)) {
                rreoById.set(item.id, JSON.parse(JSON.stringify(item)));
                rreoMigrated = true;
              }
            });
            appState.rreoRelatorios = Array.from(rreoById.values());
          }
          if (!appState.atasAnexadas) appState.atasAnexadas = JSON.parse(JSON.stringify(OFFICIAL_ATAS_ATTACHMENTS_2026));
          if (!appState.signedDocsRegistry) appState.signedDocsRegistry = {};
        } else {
          appState = getDefaultState();
          saveState();
        }
      } catch (e) {
        appState = getDefaultState();
      }
      const attachmentsMigrated = ensureOfficialPdfAttachmentMonths();
      const officialDocumentsMigrated = ensureOfficialDocumentRecords();
      const ataCardsMigrated = ensureAtaCardsForSavedMonths();
      if (!appState.balanceteIA) appState.balanceteIA = buildLocalBalanceteText();
      const balanceteText = String(appState.balanceteIA || '');
      const localBalancetePrefix = 'BALANCETE CONSOLIDADO DE EXECUÇÃO FINANCEIRA DO FUNDEB — EXERCÍCIO 2026';
      const currentBalancetePeriod = balanceteText.match(/\(JANEIRO A ([^)]+)\)/)?.[1];
      const latestBalancetePeriod = MESES[(getTotals().ultimoMes || 1) - 1].nome.toUpperCase();
      const isLocalBalancete = balanceteText.startsWith(`${localBalancetePrefix} (JANEIRO A `) &&
        balanceteText.includes('\n----------------------------------------------------------------------------------------\n1. RECEITAS CONSOLIDADAS');
      const balanceteMigrated = isLocalBalancete && currentBalancetePeriod !== latestBalancetePeriod;
      if (balanceteMigrated) {
        archiveDocumentVersion('balancete', appState.balanceteIA, 'migração da versão do relatório');
        appState.balanceteIA = buildLocalBalanceteText();
        markDocumentQualityPending('balancete', 'Relatório local atualizado durante migração; conferir antes de validar.');
        documentQualityMigrated = true;
      }
      if (!appState.relatorioCruzadoIA) appState.relatorioCruzadoIA = buildLocalCrossAuditText();
      if (!appState.parecerAnual) appState.parecerAnual = buildLocalAnnualParecerText();
      if (!appState.rreoComparativoIA ||
          (appState.rreoComparativoManual !== true &&
            Number(appState.rreoComparativoVersion || 0) < RREO_COMPARISON_VERSION)) {
        archiveDocumentVersion('rreo_comparativo', appState.rreoComparativoIA, 'migração da versão do comparativo');
        appState.rreoComparativoIA = buildLocalRreoComparisonText();
        appState.rreoComparativoVersion = RREO_COMPARISON_VERSION;
        appState.rreoComparativoManual = false;
        markDocumentQualityPending('rreo_comparativo', 'Comparativo atualizado durante migração; conferir fontes e cálculos.');
        documentQualityMigrated = true;
        rreoMigrated = true;
      }
      if (institutionMigrated || attachmentsMigrated || officialDocumentsMigrated || ataCardsMigrated || siopeMigrated || rreoMigrated || balanceteMigrated || documentQualityMigrated) saveState();
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
      } catch (e) {
        console.warn('Falha ao salvar no localStorage:', e);
      }
    }

    function formatBRL(val) {
      const n = Number(val) || 0;
      return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function escapeHTML(value) {
      return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[character]);
    }

    function registerSiopeUpload(fileCtx) {
      if (!Array.isArray(appState.siopeRelatorios)) appState.siopeRelatorios = [];
      const lastId = appState.siopeRelatorios.reduce((max, report) => Math.max(max, Number(report.id) || 0), 0);
      const report = {
        id: Math.max(Date.now(), lastId + 1),
        arquivo: fileCtx.fileName,
        mimeType: fileCtx.mimeType,
        uploadedAt: new Date().toISOString(),
        status: 'processing'
      };
      appState.siopeRelatorios.unshift(report);
      saveState();
      renderSiopeAttachments();
      return report.id;
    }

    function renderSiopeAttachments() {
      const query = (document.getElementById('siope-report-search')?.value || '').trim().toLocaleLowerCase('pt-BR');
      const sGrid = document.getElementById('siope-anexos-grid');
      if (sGrid) {
        const officialRecords = (appState.siopeBimestres || []).filter(record => {
          const searchable = `${record.periodoLabel} ${record.arquivo} ${record.recibo} ${record.codigoValidacao}`.toLocaleLowerCase('pt-BR');
          return !query || searchable.includes(query);
        });
        sGrid.innerHTML = officialRecords.map(s => `
          <div style="border:1px solid var(--border-light); border-left:4px solid var(--semed-orange); border-radius:12px; padding:14px; background:#FFFBEB; display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong style="font-size:13px; color:var(--russas-blue-dark);">${escapeHTML(s.periodoLabel)}</strong>
              <span class="badge badge-info">Recibo Nº ${escapeHTML(s.recibo)}</span>
            </div>
            <div style="font-size:11px; color:var(--text-muted);">${escapeHTML(s.arquivo)}<br/>Transmitido em ${escapeHTML(s.dataTransmissao)} • Cód.: <span class="font-mono">${escapeHTML(s.codigoValidacao)}</span></div>
            <div style="display:flex; flex-wrap:wrap; gap:5px;">
              <span class="badge ${s.indicadores.magisterio70.cumpriu ? 'badge-ok' : 'badge-warn'}">Magistério 70%: ${s.indicadores.magisterio70.apurado.toFixed(2)}%</span>
              <span class="badge ${s.indicadores.infantilVaat50.cumpriu ? 'badge-ok' : 'badge-warn'}">Ed. Inf. VAAT: ${s.indicadores.infantilVaat50.apurado.toFixed(2)}%</span>
              <span class="badge ${s.indicadores.capitalVaat15.cumpriu ? 'badge-ok' : 'badge-warn'}">Capital VAAT: ${s.indicadores.capitalVaat15.apurado.toFixed(2)}%</span>
              <span class="badge ${s.indicadores.mde.cumpriu ? 'badge-ok' : 'badge-warn'}">MDE 25%: ${s.indicadores.mde.apurado.toFixed(2)}%</span>
              <span class="badge ${s.indicadores.fomentoEti4.cumpriu ? 'badge-ok' : 'badge-warn'}">ETI: ${s.indicadores.fomentoEti4.apurado.toFixed(2)}%</span>
            </div>
            <div>
              <button class="orange-button" style="padding:7px 12px; font-size:11.5px;" onclick="openSiopeModal(${Number(s.bimestre)})">
                <i class="fa-solid fa-file-shield"></i> Abrir Espelho Recibo SIOPE
              </button>
              ${s.arquivoUrl ? `<a class="secondary-button" style="display:inline-flex; padding:7px 12px; font-size:11.5px; text-decoration:none;" href="${escapeHTML(s.arquivoUrl)}" target="_blank" rel="noopener"><i class="fa-solid fa-file-pdf"></i> PDF original</a>` : ''}
            </div>
          </div>
        `).join('') || `<p class="text-muted">Nenhum recibo oficial corresponde à busca.</p>`;
      }

      const reportsGrid = document.getElementById('siope-report-search-results');
      if (!reportsGrid) return;
      const uploadedReports = (appState.siopeRelatorios || []).filter(report => {
        const data = report.dadosExtraidos || {};
        const searchable = [
          report.arquivo, report.status, report.engine, report.textoExtraido,
          data.periodoLabel, data.recibo, data.codigoValidacao, data.bimestre
        ].join(' ').toLocaleLowerCase('pt-BR');
        return !query || searchable.includes(query);
      });
      reportsGrid.innerHTML = uploadedReports.map(report => {
        const data = report.dadosExtraidos;
        const statusLabels = {
          processing: 'Lendo documento com IA',
          review: 'Aguardando conferência',
          integrated: 'Integrado aos relatórios',
          error: 'Leitura não concluída'
        };
        const statusClass = report.status === 'integrated' ? 'badge-ok' :
          report.status === 'review' ? 'badge-warn' :
            report.status === 'error' ? 'badge-warn' : 'badge-info';
        const indicatorsSummary = data?.indicadores
          ? `MDE ${Number(data.indicadores.mde.apurado).toFixed(2)}% • Magistério ${Number(data.indicadores.magisterio70.apurado).toFixed(2)}% • Capital VAAT ${Number(data.indicadores.capitalVaat15.apurado).toFixed(2)}% • Infantil VAAT ${Number(data.indicadores.infantilVaat50.apurado).toFixed(2)}% • ETI ${Number(data.indicadores.fomentoEti4.apurado).toFixed(2)}%`
          : '';
        return `
          <article style="border:1px solid var(--border-light); border-left:4px solid var(--russas-blue); border-radius:10px; padding:12px; background:#F8FAFC;">
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
              <strong>${escapeHTML(report.arquivo)}</strong>
              <span class="badge ${statusClass}">${statusLabels[report.status] || 'Relatório anexado'}</span>
            </div>
            ${data ? `<p style="margin:8px 0 4px; font-size:12px;"><strong>${escapeHTML(data.periodoLabel || `5º Bimestre / 2026`)} • Recibo ${escapeHTML(data.recibo || 'não identificado')}</strong></p>
              <p style="margin:0; font-size:11px; color:var(--text-muted);">${indicatorsSummary}</p>
              <p style="margin:4px 0 0; font-size:11px; color:var(--text-muted);">Código: ${escapeHTML(data.codigoValidacao || 'não identificado')} • Extração: ${escapeHTML(report.engine || 'IA')}</p>` : ''}
            ${report.status === 'error' ? `<p style="margin:8px 0 0; font-size:12px; color:var(--text-muted);">${escapeHTML(report.mensagem || 'Confira o arquivo e a configuração do motor IA.')}</p>` : ''}
            ${report.status === 'review' ? `<button class="primary-button" style="margin-top:10px; padding:7px 12px; font-size:11.5px;" onclick="integrateSiopeReport(${Number(report.id)})"><i class="fa-solid fa-check"></i> Conferir e integrar ao SIOPE</button>` : ''}
          </article>
        `;
      }).join('') || `<p class="text-muted">${query ? 'Nenhum relatório anexado corresponde à busca.' : 'Os relatórios anexados e lidos pela IA aparecerão aqui.'}</p>`;
    }

    function integrateSiopeReport(reportId) {
      const report = (appState.siopeRelatorios || []).find(item => Number(item.id) === Number(reportId));
      const data = report?.dadosExtraidos;
      const indicatorKeys = ['mde', 'magisterio70', 'capitalVaat15', 'infantilVaat50', 'fomentoEti4'];
      const valid = report?.status === 'review' && Number.isInteger(Number(data?.bimestre)) &&
        Number(data.bimestre) >= 1 && Number(data.bimestre) <= 6 &&
        typeof data?.recibo === 'string' && data.recibo.trim() &&
        typeof data?.codigoValidacao === 'string' && data.codigoValidacao.trim() &&
        indicatorKeys.every(key => Number.isFinite(Number(data?.indicadores?.[key]?.exigido)) &&
          Number(data.indicadores[key].exigido) >= 0 && Number(data.indicadores[key].exigido) <= 100 &&
          Number.isFinite(Number(data?.indicadores?.[key]?.apurado)) &&
          Number(data.indicadores[key].apurado) >= -100 && Number(data.indicadores[key].apurado) <= 100);
      if (!valid) {
        showToast('Não foi possível validar os indicadores extraídos. Nenhum dado oficial foi alterado.');
        return false;
      }

      const indicators = Object.fromEntries(indicatorKeys.map(key => {
        const exigido = Number(data.indicadores[key].exigido);
        const apurado = Number(data.indicadores[key].apurado);
        return [key, { exigido, apurado, cumpriu: apurado >= exigido }];
      }));
      const record = {
        ...data,
        bimestre: Number(data.bimestre),
        arquivo: report.arquivo,
        indicadores: indicators,
        observacao: String(data.observacao || 'Indicadores extraídos do relatório anexado e conferidos pelo usuário.')
      };
      const existingIndex = appState.siopeBimestres.findIndex(item => Number(item.bimestre) === record.bimestre);
      if (existingIndex >= 0) appState.siopeBimestres[existingIndex] = record;
      else appState.siopeBimestres.push(record);
      appState.siopeBimestres.sort((a, b) => Number(a.bimestre) - Number(b.bimestre));
      report.status = 'integrated';
      report.integradoEm = new Date().toISOString();
      archiveDocumentVersion('balancete', appState.balanceteIA, 'integração de dados SIOPE');
      archiveDocumentVersion('parecer_anual', appState.parecerAnual, 'integração de dados SIOPE');
      appState.balanceteIA = buildLocalBalanceteText();
      appState.parecerAnual = buildLocalAnnualParecerText();
      markDocumentQualityPending('balancete', 'Dados SIOPE integrados; revisar a atualização do relatório.');
      markDocumentQualityPending('parecer_anual', 'Dados SIOPE integrados; revisar a atualização do parecer.');
      saveState();
      renderAll();
      showToast(`Relatório SIOPE do ${record.bimestre}º bimestre integrado aos documentos oficiais.`);
      return true;
    }

    function getQRCodeSize() {
      const size = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--qr-code-size'));
      if (!Number.isFinite(size) || size <= 0) {
        throw new Error('A variável CSS --qr-code-size precisa definir uma dimensão positiva.');
      }
      return size;
    }

    function parseCurrencyInput(str) {
      if (typeof str === 'number') return str;
      if (!str) return 0;
      const cleaned = String(str).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}(?:,|$))/g, '').replace(',', '.');
      const num = parseFloat(cleaned);
      return isNaN(num) ? 0 : num;
    }

    function setFormField(ids, value) {
      const arr = Array.isArray(ids) ? ids : [ids];
      for (const id of arr) {
        const el = document.getElementById(id);
        if (el) { el.value = value; return true; }
      }
      return false;
    }

    function getFormField(ids, fallback = '') {
      const arr = Array.isArray(ids) ? ids : [ids];
      for (const id of arr) {
        const el = document.getElementById(id);
        if (el) return el.value;
      }
      return fallback;
    }

    function showToast(msg) {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const item = document.createElement('div');
      item.className = 'toast-item';
      item.innerHTML = `<i class="fa-solid fa-circle-check" style="color:var(--semed-yellow);"></i><span>${msg}</span>`;
      container.appendChild(item);
      setTimeout(() => {
        item.style.opacity = '0';
        setTimeout(() => item.remove(), TOAST_FADE_DURATION_MS);
      }, TOAST_VISIBLE_DURATION_MS);
    }

    function switchTab(tabName) {
      document.querySelectorAll('.tab-section').forEach(sec => sec.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

      const target = document.getElementById(`tab-${tabName}`);
      if (target) target.classList.add('active');

      const navBtn = document.getElementById(`nav-btn-${tabName}`);
      if (navBtn) navBtn.classList.add('active');

      const sidebar = document.getElementById('app-sidebar');
      if (sidebar && sidebar.classList.contains('open')) sidebar.classList.remove('open');

      if (tabName === 'timbrado') renderA4Preview();
      if (tabName === 'cruzamento') renderCruzamentoTab();
    }

    function toggleMobileSidebar() {
      const sidebar = document.getElementById('app-sidebar');
      if (sidebar) sidebar.classList.toggle('open');
    }

    function getLatestAddedMonth() {
      const months = [
        ...Object.keys(appState.contadoria || {}),
        ...Object.keys(appState.atas || {})
      ].map(Number).filter(month => Number.isInteger(month) && month >= 1 && month <= MESES.length);
      return months.length ? Math.max(...months) : 1;
    }

    function populateMonthSelects() {
      const latestMonth = getLatestAddedMonth();
      ['cont-mes', 'ata-mes', 'cruzamento-mes-detalhe', 'parecer-mes-select'].forEach(id => {
        const sel = document.getElementById(id);
        if (!sel) return;
        const prev = sel.value;
        sel.innerHTML = MESES.map(m => `<option value="${m.num}">${m.nome} / 2026</option>`).join('');
        sel.value = (id === 'cruzamento-mes-detalhe' || id === 'parecer-mes-select')
          ? String(latestMonth)
          : (prev || String(latestMonth));
      });
    }

    /* ===================================================================== */
    /* CÁLCULOS CONSOLIDADOS & RENDERIZAÇÃO DE KPIs E GRÁFICOS               */
    /* ===================================================================== */
    function getTotals() {
      let recFundeb = 0, vaat = 0, vaaf = 0, vaar = 0, outras = 0, aplic = 0;
      let despesas = 0, ap30 = 0, ap70 = 0, saldoFinal = 0, ultimoMes = 0;
      const incompleteBreakdownMonths = [];

      MESES.forEach(m => {
        const c = appState.contadoria[m.num];
        const source = c || appState.atas[m.num];
        if (!source) return;
        recFundeb += Number(source.receitaFundeb) || 0;
        vaat += Number(source.complementoVAAT) || 0;
        vaaf += Number(source.complementoVAAF) || 0;
        vaar += Number(source.complementoVAAR) || 0;
        outras += Number(source.outrasReceitas) || 0;
        aplic += Number(source.aplicacoes) || 0;
        despesas += Number(source.despesasMes) || 0;
        const hasApplicationSplit = ['aplicacao30', 'aplicacao70'].every(key =>
          source[key] !== null && source[key] !== undefined && source[key] !== '' &&
          Number.isFinite(Number(source[key])));
        if (hasApplicationSplit) {
          ap30 += Number(source.aplicacao30);
          ap70 += Number(source.aplicacao70);
        } else {
          incompleteBreakdownMonths.push(m.num);
        }
        saldoFinal = Number(source.saldoAcumulado) || saldoFinal;
        ultimoMes = m.num;
      });

      const receitaTotal = recFundeb + vaat + vaaf + vaar + outras + aplic;
      return {
        recFundeb, vaat, vaaf, vaar, outras, aplic, receitaTotal, despesas, ap30, ap70, saldoFinal, ultimoMes,
        incompleteBreakdownMonths
      };
    }

    function renderDashboard() {
      const t = getTotals();
      const latestMonth = getLatestAddedMonth();
      const latestLabel = MESES[latestMonth - 1].nome;
      const contCount = Object.keys(appState.contadoria || {}).length;
      const ataCount = Object.keys(appState.atas || {}).length;
      const baseSummary = document.getElementById('base-official-summary');
      if (baseSummary) {
        baseSummary.textContent = `Base Oficial Consolidada: ${contCount} demonstrativos + ${ataCount} registros de Ata | Última competência cadastrada: ${latestLabel}/2026`;
      }
      const receitaPeriod = document.getElementById('kpi-receita-period');
      if (receitaPeriod) receitaPeriod.textContent = `Receita Total FUNDEB (Jan–${MESES[(t.ultimoMes || latestMonth) - 1].sigla}/2026)`;
      const saldoPeriod = document.getElementById('kpi-saldo-period');
      if (saldoPeriod) {
        const month = t.ultimoMes || latestMonth;
        const lastDay = new Date(2026, month, 0).getDate();
        saldoPeriod.textContent = `Saldo em Conta (${String(lastDay).padStart(2, '0')}/${String(month).padStart(2, '0')}/2026)`;
      }
      const chartPeriod = document.getElementById('chart-monthly-period');
      if (chartPeriod) chartPeriod.textContent = `Execução Financeira Mensal (Jan–${MESES[(t.ultimoMes || latestMonth) - 1].sigla}/2026)`;
      document.getElementById('kpi-receita-total').textContent = formatBRL(t.receitaTotal);
      document.getElementById('kpi-receita-sub').textContent = `FUNDEB: ${formatBRL(t.recFundeb)} | VAAT+VAAF: ${formatBRL(t.vaat + t.vaaf)}`;

      const latestSiope = appState.siopeBimestres[appState.siopeBimestres.length - 1];
      const pct70Receita = t.receitaTotal > 0 ? ((t.ap70 / t.receitaTotal) * 100).toFixed(2).replace('.', ',') : '0,00';
      const splitNote = t.incompleteBreakdownMonths.length
        ? ` | rateio 70%/30% incompleto: ${t.incompleteBreakdownMonths.map(month => MESES[month - 1].nome).join(', ')}`
        : '';
      document.getElementById('kpi-70-total').textContent = formatBRL(t.ap70);
      document.getElementById('kpi-70-sub').textContent = `SIOPE ${latestSiope.bimestre}º Bim: ${latestSiope.indicadores.magisterio70.apurado.toFixed(2).replace('.', ',')}% | Relação Receita: ${pct70Receita}%${splitNote}`;
      const officialSiopeBadge = document.querySelector('#base-official-summary')?.parentElement?.querySelector('.badge-info');
      if (officialSiopeBadge) officialSiopeBadge.textContent = `SIOPE ${latestSiope.bimestre}º Bimestre: Nº ${latestSiope.recibo}`;

      document.getElementById('kpi-30-total').textContent = formatBRL(t.ap30);
      document.getElementById('kpi-30-sub').textContent = `Material de consumo, serviços, obras e equipamentos${splitNote}`;

      document.getElementById('kpi-saldo-atual').textContent = formatBRL(t.saldoFinal);
      document.getElementById('kpi-saldo-sub').textContent = `Conciliado até ${MESES[(t.ultimoMes || 8) - 1].nome}/2026 (BB)`;

      renderLegalComplianceBars();
      renderMonthlySVGChart();
      renderSiopeSVGChart();
    }

    function renderLegalComplianceBars() {
      const container = document.getElementById('legal-bars-container');
      if (!container) return;
      const latestSiope = appState.siopeBimestres[appState.siopeBimestres.length - 1];
      const indicators = latestSiope.indicadores;
      const rows = [
        { label: 'Remuneração Profissionais Educação Básica (Art. 212-A, XI CF)', data: indicators.magisterio70, color: '#F97316' },
        { label: 'Educação Infantil — VAAT (Ind. 1.7 SIOPE)', data: indicators.infantilVaat50, color: '#0F9D58' },
        { label: 'Despesas de Capital — VAAT (Art. 212-A, XI CF)', data: indicators.capitalVaat15, color: '#1453A6' },
        { label: 'Fomento Educação em Tempo Integral — ETI (Art. 212-A, XV CF)', data: indicators.fomentoEti4, color: '#0F9D58' },
        { label: 'Aplicação Mínima em MDE (Art. 212 CF)', data: indicators.mde, color: '#EAB308' }
      ];

      container.innerHTML = rows.map(r => {
        const widthPct = Math.min(100, Math.max(4, (r.data.apurado / Math.max(r.data.exigido, r.data.apurado)) * 100));
        return `
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:11.5px; font-weight:700;">
              <span>${r.label}</span>
              <span class="badge ${r.data.cumpriu ? 'badge-ok' : 'badge-warn'}">${r.data.apurado.toFixed(2).replace('.', ',')}% / ${r.data.exigido.toFixed(2).replace('.', ',')}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${widthPct}%; background:${r.color};"></div>
            </div>
          </div>
        `;
      }).join('');
      const heading = container.closest('.dashboard-card')?.querySelector('.section-subtitle');
      if (heading) heading.textContent = `Indicadores acumulados — ${latestSiope.periodoLabel} • Recibo ${latestSiope.recibo}`;
    }

    function renderMonthlySVGChart() {
      const container = document.getElementById('chart-monthly-container');
      if (!container) return;

      const activeMonths = MESES.filter(m => appState.contadoria[m.num] || appState.atas[m.num]);
      const data = activeMonths.map(m => {
        const c = appState.contadoria[m.num] || appState.atas[m.num];
        const rec = (c.receitaFundeb + c.complementoVAAT + c.complementoVAAF + c.complementoVAAR + c.outrasReceitas + c.aplicacoes) / 1e6;
        const desp = c.despesasMes / 1e6;
        const saldo = c.saldoAcumulado / 1e6;
        return { label: m.sigla, rec, desp, saldo };
      });

      const W = 560, H = 250, padL = 46, padR = 16, padT = 20, padB = 34;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const maxVal = Math.max(26, ...data.map(d => Math.max(d.rec, d.desp, d.saldo)));
      const yScale = v => padT + plotH - (v / maxVal) * plotH;
      const stepX = plotW / Math.max(1, data.length);

      let gridLines = '';
      for (let i = 0; i <= 5; i++) {
        const val = (maxVal / 5) * i;
        const y = yScale(val);
        gridLines += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E2E8F0" stroke-dasharray="3 3" />`;
        gridLines += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748B" font-weight="700">${val.toFixed(0)}M</text>`;
      }

      let bars = '';
      let linePoints = [];
      data.forEach((d, idx) => {
        const cx = padL + idx * stepX + stepX / 2;
        const barW = Math.min(18, stepX * 0.28);
        const yRec = yScale(d.rec);
        const yDesp = yScale(d.desp);
        const ySaldo = yScale(d.saldo);
        linePoints.push(`${cx},${ySaldo}`);

        bars += `
          <rect x="${cx - barW - 1}" y="${yRec}" width="${barW}" height="${padT + plotH - yRec}" rx="3" fill="#1453A6">
            <title>${d.label}/2026 — Receita Total: R$ ${d.rec.toFixed(2)} Mi</title>
          </rect>
          <rect x="${cx + 1}" y="${yDesp}" width="${barW}" height="${padT + plotH - yDesp}" rx="3" fill="#F97316">
            <title>${d.label}/2026 — Despesas: R$ ${d.desp.toFixed(2)} Mi</title>
          </rect>
          <text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="#1E293B" font-weight="800">${d.label}</text>
        `;
      });

      const polyline = `<polyline fill="none" stroke="#EAB308" stroke-width="2.8" points="${linePoints.join(' ')}" />`;
      const dots = linePoints.map((pt, i) => {
        const [x, y] = pt.split(',');
        return `<circle cx="${x}" cy="${y}" r="4" fill="#EAB308" stroke="#0A2E63" stroke-width="1.5"><title>${data[i].label}/2026 — Saldo Acumulado: R$ ${data[i].saldo.toFixed(2)} Mi</title></circle>`;
      }).join('');

      container.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Gráfico de Execução Financeira Mensal">
          ${gridLines}
          ${bars}
          ${polyline}
          ${dots}
        </svg>
      `;
    }

    function renderSiopeSVGChart() {
      const container = document.getElementById('chart-siope-container');
      if (!container) return;
      const latestSiope = appState.siopeBimestres[appState.siopeBimestres.length - 1];
      const indicators = latestSiope.indicadores;
      const items = [
        { label: 'Magistério 70%', ...indicators.magisterio70 },
        { label: 'Ed. Inf. VAAT', ...indicators.infantilVaat50 },
        { label: 'MDE 25%', ...indicators.mde },
        { label: 'Capital VAAT', ...indicators.capitalVaat15 },
        { label: 'Fomento ETI', ...indicators.fomentoEti4 }
      ];

      const W = 560, H = 250, padL = 44, padR = 16, padT = 22, padB = 34;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const maxVal = 80;
      const yScale = v => padT + plotH - (v / maxVal) * plotH;
      const stepX = plotW / items.length;

      let grid = '';
      [0, 20, 40, 60, 80].forEach(v => {
        const y = yScale(v);
        grid += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E2E8F0" stroke-dasharray="3 3" />`;
        grid += `<text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#64748B" font-weight="700">${v}%</text>`;
      });

      let bars = '';
      items.forEach((it, idx) => {
        const cx = padL + idx * stepX + stepX / 2;
        const barW = 24;
        const yAp = yScale(it.apurado);
        const yEx = yScale(it.exigido);
        const fill = it.cumpriu ? '#0F9D58' : '#F97316';

        bars += `
          <rect x="${cx - barW - 2}" y="${yAp}" width="${barW}" height="${padT + plotH - yAp}" rx="4" fill="${fill}">
            <title>${it.label} — Apurado: ${it.apurado.toFixed(2)}%</title>
          </rect>
          <text x="${cx - barW / 2 - 2}" y="${yAp - 5}" text-anchor="middle" font-size="9.5" fill="#0F172A" font-weight="800">${it.apurado.toFixed(1)}%</text>
          <rect x="${cx + 2}" y="${yEx}" width="${barW}" height="${padT + plotH - yEx}" rx="4" fill="#0A2E63">
            <title>${it.label} — Exigido: ${it.exigido.toFixed(2)}%</title>
          </rect>
          <text x="${cx + barW / 2 + 2}" y="${yEx - 5}" text-anchor="middle" font-size="9.5" fill="#0A2E63" font-weight="800">${it.exigido.toFixed(0)}%</text>
          <text x="${cx}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#1E293B" font-weight="800">${it.label}</text>
        `;
      });

      container.innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; display:block;" role="img" aria-label="Gráfico Indicadores SIOPE">
          ${grid}
          ${bars}
        </svg>
      `;
      const heading = document.getElementById('siope-chart-title');
      if (heading) heading.textContent = `Indicadores Constitucionais SIOPE (${latestSiope.periodoLabel.replace('2026 • ', '')})`;
      const subtitle = document.getElementById('siope-chart-subtitle');
      if (subtitle) subtitle.textContent = `Percentual apurado vs. mínimo exigido • Recibo Nº ${latestSiope.recibo}`;
    }

    /* ===================================================================== */
    /* CONTADORIA, ANEXOS OFICIAIS (JAN–DEZ) E RECIBOS SIOPE                */
    /* ===================================================================== */
    function renderContadoriaTab() {
      // 1. Cards de prestação de contas para todos os meses do exercício
      const grid = document.getElementById('anexos-oficiais-grid');
      if (grid) {
        grid.innerHTML = appState.anexosOficiais.map(a => {
          const isPending = a.status === 'pending';
          const monthly = isPending ? appState.contadoria[a.mes] : null;
          const totalReceitas = monthly
            ? ['receitaFundeb', 'complementoVAAT', 'complementoVAAF', 'complementoVAAR', 'outrasReceitas', 'aplicacoes']
              .reduce((sum, field) => sum + (Number(monthly[field]) || 0), 0)
            : a.totalReceitas;
          const totalDespesas = monthly ? monthly.despesasMes : a.totalDespesas;
          const saldoFinal = monthly ? monthly.saldoAcumulado : a.saldoFinal;
          const amount = value => value === null || value === undefined ? '—' : formatBRL(value);
          const statusLabel = isPending
            ? (monthly ? 'PDF pendente • dados lançados' : 'Aguardando PDF')
            : (Number(a.paginas) > 0 ? `${a.paginas} págs` : 'Documento processado');
          const fileLabel = isPending
            ? (monthly ? 'Dados registrados; aguardando o documento oficial.' : 'Prestação de Contas ainda não anexada.')
            : a.arquivo;
          return `
          <div data-month="${a.mes}" style="border:1px solid var(--border-light); border-left:4px solid ${isPending ? '#CA8A04' : 'var(--russas-blue)'}; border-radius:12px; padding:14px; background:#F8FAFC; display:flex; flex-direction:column; gap:8px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong style="font-size:13px; color:var(--russas-blue-dark);">${a.mesNome}</strong>
              <span class="badge ${isPending ? 'badge-warn' : 'badge-ok'}"><i class="fa-solid ${isPending ? 'fa-clock' : 'fa-file-pdf'}"></i> ${statusLabel}</span>
            </div>
            <div style="font-size:11px; color:var(--text-muted); font-weight:600;">${fileLabel}</div>
            <div style="font-size:11.5px; display:grid; grid-template-columns:1fr 1fr; gap:4px; background:#fff; padding:8px; border-radius:8px; border:1px solid #E2E8F0;">
              <div><span style="color:var(--text-muted);">Receitas:</span><br/><strong>${amount(totalReceitas)}</strong></div>
              <div><span style="color:var(--text-muted);">Despesas:</span><br/><strong>${amount(totalDespesas)}</strong></div>
              <div style="grid-column:span 2;"><span style="color:var(--text-muted);">Saldo Final:</span> <strong style="color:var(--russas-blue);">${amount(saldoFinal)}</strong></div>
            </div>
            <div style="display:flex; gap:6px; margin-top:auto;">
              ${isPending ? '' : `<button class="primary-button" style="flex:1; padding:7px 10px; font-size:11.5px;" onclick="openPdfDossierModal(${a.mes})">
                <i class="fa-solid fa-eye"></i> Espelho PDF
              </button>`}
              <button class="secondary-button" style="padding:7px 10px; font-size:11.5px;" onclick="loadContadoriaIntoForm(${a.mes}); document.getElementById('cont-mes').scrollIntoView({behavior:'smooth'});">
                <i class="fa-solid fa-pen"></i> ${isPending && !monthly ? 'Lançar dados' : 'Editar'}
              </button>
            </div>
          </div>
        `}).join('');
      }

      // 2. Grid dos 4 Recibos SIOPE
      renderSiopeAttachments();

      // 3. Tabela Consolidada da Contadoria
      const tbody = document.getElementById('contadoria-table-body');
      const tfoot = document.getElementById('contadoria-table-foot');
      if (tbody && tfoot) {
        let rowsHtml = '';
        MESES.forEach(m => {
          const c = appState.contadoria[m.num] || appState.atas[m.num];
          if (!c) return;
          const ataOnly = !appState.contadoria[m.num];
          const amount = value => value === null || value === undefined ? '—' : formatBRL(value);
          rowsHtml += `
            <tr>
              <td><strong>${m.nome}/2026</strong>${ataOnly ? '<br/><small>Fonte: Ata; sem rateio 70%/30%</small>' : ''}</td>
              <td class="text-right">${amount(c.receitaFundeb)}</td>
              <td class="text-right">${amount(c.complementoVAAT)}</td>
              <td class="text-right">${amount(c.complementoVAAF)}</td>
              <td class="text-right">${amount((c.complementoVAAR || 0) + (c.outrasReceitas || 0))}</td>
              <td class="text-right">${amount(c.aplicacoes)}</td>
              <td class="text-right"><strong>${amount(c.despesasMes)}</strong></td>
              <td class="text-right">${amount(c.aplicacao30)}</td>
              <td class="text-right">${amount(c.aplicacao70)}</td>
              <td class="text-right" style="color:var(--russas-blue); font-weight:800;">${amount(c.saldoAcumulado)}</td>
              <td class="text-center">
                <button class="secondary-button" style="padding:4px 9px; font-size:11px;" onclick="loadContadoriaIntoForm(${m.num})">${ataOnly ? 'Lançar Contadoria' : 'Editar'}</button>
              </td>
            </tr>
          `;
        });
        tbody.innerHTML = rowsHtml;

        const t = getTotals();
        tfoot.innerHTML = `
          <tr>
            <td>TOTAL ACUM.</td>
            <td class="text-right">${formatBRL(t.recFundeb)}</td>
            <td class="text-right">${formatBRL(t.vaat)}</td>
            <td class="text-right">${formatBRL(t.vaaf)}</td>
            <td class="text-right">${formatBRL(t.vaar + t.outras)}</td>
            <td class="text-right">${formatBRL(t.aplic)}</td>
            <td class="text-right">${formatBRL(t.despesas)}</td>
            <td class="text-right">${formatBRL(t.ap30)}</td>
            <td class="text-right">${formatBRL(t.ap70)}</td>
            <td class="text-right">${formatBRL(t.saldoFinal)}</td>
            <td class="text-center">—</td>
          </tr>
          ${t.incompleteBreakdownMonths.length ? `
            <tr>
              <td colspan="11" style="text-align:left; color:#92400E; background:#FFFBEB; font-size:11px;">
                Rateio 70%/30% parcial: a Ata de ${t.incompleteBreakdownMonths.map(month => MESES[month - 1].nome).join(', ')} não discrimina essas despesas.
              </td>
            </tr>
          ` : ''}
        `;
      }

      const balBox = document.getElementById('balancete-ia-preview');
      if (balBox) balBox.textContent = appState.balanceteIA;

      renderQ4StatusPills();
    }

    function loadContadoriaIntoForm(mes, silent = false) {
      const m = Number(mes);
      if (!Number.isInteger(m) || m < 1 || m > MESES.length) return;
      const d = appState.contadoria[m] || {};
      setFormField(['cont-mes'], String(m));
      setFormField(['cont-receita-fundeb'], d.receitaFundeb ?? '');
      setFormField(['cont-vaat'], d.complementoVAAT ?? '');
      setFormField(['cont-vaaf'], d.complementoVAAF ?? '');
      setFormField(['cont-vaar'], d.complementoVAAR ?? '');
      setFormField(['cont-outras'], d.outrasReceitas ?? '');
      setFormField(['cont-aplicacoes'], d.aplicacoes ?? '');
      setFormField(['cont-saldo-mes'], d.saldoMes ?? '');
      setFormField(['cont-despesas-mes'], d.despesasMes ?? '');
      setFormField(['cont-saldo-acumulado'], d.saldoAcumulado ?? '');
      setFormField(['cont-30'], d.aplicacao30 ?? '');
      setFormField(['cont-70'], d.aplicacao70 ?? '');
      if (!silent) showToast(d.receitaFundeb !== undefined
        ? `Demonstrativo de ${MESES[m - 1].nome}/2026 carregado.`
        : `Formulário de ${MESES[m - 1].nome}/2026 pronto para lançamento.`);
    }

    function saveContadoriaEntry(e) {
      e.preventDefault();
      const m = Number(getFormField(['cont-mes'], '8'));
      appState.contadoria[m] = {
        receitaFundeb: parseCurrencyInput(getFormField(['cont-receita-fundeb'], '0')),
        complementoVAAT: parseCurrencyInput(getFormField(['cont-vaat'], '0')),
        complementoVAAF: parseCurrencyInput(getFormField(['cont-vaaf'], '0')),
        complementoVAAR: parseCurrencyInput(getFormField(['cont-vaar'], '0')),
        outrasReceitas: parseCurrencyInput(getFormField(['cont-outras'], '0')),
        aplicacoes: parseCurrencyInput(getFormField(['cont-aplicacoes'], '0')),
        saldoMes: parseCurrencyInput(getFormField(['cont-saldo-mes'], '0')),
        despesasMes: parseCurrencyInput(getFormField(['cont-despesas-mes'], '0')),
        saldoAcumulado: parseCurrencyInput(getFormField(['cont-saldo-acumulado'], '0')),
        aplicacao30: parseCurrencyInput(getFormField(['cont-30'], '0')),
        aplicacao70: parseCurrencyInput(getFormField(['cont-70'], '0'))
      };
      archiveDocumentVersion('balancete', appState.balanceteIA, 'atualização após lançamento da Contadoria');
      archiveDocumentVersion('cruzado', appState.relatorioCruzadoIA, 'atualização após lançamento da Contadoria');
      archiveDocumentVersion('parecer_anual', appState.parecerAnual, 'atualização após lançamento da Contadoria');
      appState.balanceteIA = buildLocalBalanceteText();
      appState.relatorioCruzadoIA = buildLocalCrossAuditText();
      appState.parecerAnual = buildLocalAnnualParecerText();
      ['balancete', 'cruzado', 'parecer_anual'].forEach(key =>
        markDocumentQualityPending(key, 'Dados da Contadoria alterados; versão local atualizada e pendente de conferência.')
      );
      saveState();
      renderAll();
      showToast(`Demonstrativo de ${MESES[m - 1].nome}/2026 salvo na Contadoria!`);
    }

    /* ===================================================================== */
    /* ATAS DE PRESTAÇÃO DE CONTAS (JAN–AGO/2026)                            */
    /* ===================================================================== */
    function renderAtasTab() {
      const grid = document.getElementById('atas-anexos-grid');
      if (grid) {
        grid.innerHTML = appState.atasAnexadas.map(ata => {
          const isPending = Number(ata.paginas) === 0 &&
            ata.statusDocumento !== 'attached' && ata.statusDocumento !== 'processed';
          const isAwaitingReview = ata.statusDocumento === 'attached';
          const hasDivergence = Boolean(ata.divergenciaDetectada);
          const needsReview = isPending || isAwaitingReview;
          const borderCol = needsReview ? '#CA8A04' : (hasDivergence ? '#DC2626' : '#0F9D58');
          const badgeCls = needsReview ? 'badge-warn' : (hasDivergence ? 'badge-err' : 'badge-ok');
          const badgeText = isPending ? 'Pendente PDF' : (isAwaitingReview
            ? 'Anexada • Revisar'
            : (hasDivergence ? 'Ressalva R$ 6 Mi' : 'Conforme'));
          return `
            <div class="ata-attachment-card" data-months="${(ata.mesesCobertos || []).map(Number).join(',')}" role="article" aria-label="Ata ${ata.competenciaLabel}" style="border:1px solid var(--border-light); border-left:4px solid ${borderCol}; border-radius:12px; padding:14px; background:#F8FAFC; display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <strong style="font-size:13px; color:var(--russas-blue-dark);">${ata.competenciaLabel}</strong>
                <span class="badge ${badgeCls}">${badgeText}</span>
              </div>
              <div style="font-size:11px; color:var(--text-muted); font-weight:700;">${ata.arquivo}</div>
              <div style="font-size:11.5px; color:var(--text-main);">
                <strong>Reunião:</strong> ${ata.dataReuniao}<br/>
                <strong>Presidenta:</strong> ${ata.presidenta}
              </div>
              <div style="display:flex; gap:6px; margin-top:auto;">
                <button class="primary-button" style="flex:1; padding:7px 10px; font-size:11.5px;" onclick="openAtaDossierModal('${ata.id}')">
                  <i class="fa-solid fa-eye"></i> Espelho da Ata
                </button>
                <button class="secondary-button" style="padding:7px 10px; font-size:11.5px;" onclick="loadAtaIntoForm(${ata.mesesCobertos[0]}); document.getElementById('ata-mes').scrollIntoView({behavior:'smooth'});">
                  <i class="fa-solid fa-pen"></i> Editar
                </button>
              </div>
            </div>
          `;
        }).join('');
      }

      const tbody = document.getElementById('atas-table-body');
      if (tbody) {
        let html = '';
        MESES.forEach(m => {
          const a = appState.atas[m.num];
          if (!a) return;
          const recTotal = (a.receitaFundeb || 0) + (a.complementoVAAT || 0) + (a.complementoVAAF || 0) + (a.complementoVAAR || 0) + (a.outrasReceitas || 0) + (a.aplicacoes || 0);
          html += `
            <tr>
              <td><strong>${m.nome}/2026</strong></td>
              <td style="font-size:11.5px;">${a.dataReuniao || '—'}</td>
              <td class="text-right">${formatBRL(recTotal)}</td>
              <td class="text-right"><strong>${formatBRL(a.despesasMes)}</strong></td>
              <td class="text-right" style="color:var(--russas-blue); font-weight:800;">${formatBRL(a.saldoAcumulado)}</td>
              <td style="font-size:11px;">${a.deliberacao || '—'}</td>
              <td class="text-center">
                <button class="secondary-button" style="padding:4px 9px; font-size:11px;" onclick="loadAtaIntoForm(${m.num})">Editar</button>
              </td>
            </tr>
          `;
        });
        tbody.innerHTML = html;
      }

      renderQ4StatusPills();
    }

    function loadAtaIntoForm(mes, silent = false) {
      const m = Number(mes);
      const month = MESES[m - 1];
      if (!month) return;
      const a = appState.atas[m] || {};
      setFormField(['ata-mes'], String(m));
      setFormField(['ata-data-reuniao'], a.dataReuniao || '');
      setFormField(['ata-deliberacao'], a.deliberacao || '');
      setFormField(['ata-receita-fundeb'], a.receitaFundeb ?? '');
      setFormField(['ata-vaat'], a.complementoVAAT ?? '');
      setFormField(['ata-vaaf'], a.complementoVAAF ?? '');
      setFormField(['ata-vaar'], a.complementoVAAR ?? '');
      setFormField(['ata-outras'], a.outrasReceitas ?? '');
      setFormField(['ata-aplicacoes'], a.aplicacoes ?? '');
      setFormField(['ata-saldo-mes'], a.saldoMes ?? '');
      setFormField(['ata-despesas-mes'], a.despesasMes ?? '');
      setFormField(['ata-saldo-acumulado'], a.saldoAcumulado ?? '');
      setFormField(['ata-30'], a.aplicacao30 ?? '');
      setFormField(['ata-70'], a.aplicacao70 ?? '');
      setFormField(['ata-observacoes'], a.observacoes || '');
      if (!silent) showToast(a.dataReuniao || a.deliberacao
        ? `Ata de ${month.nome}/2026 carregada.`
        : `Formulário de ${month.nome}/2026 pronto para cadastro.`);
    }

    function saveAtaEntry(e) {
      e.preventDefault();
      const m = Number(getFormField(['ata-mes'], '8'));
      appState.atas[m] = {
        dataReuniao: getFormField(['ata-data-reuniao'], ''),
        deliberacao: getFormField(['ata-deliberacao'], ''),
        receitaFundeb: parseCurrencyInput(getFormField(['ata-receita-fundeb'], '0')),
        complementoVAAT: parseCurrencyInput(getFormField(['ata-vaat'], '0')),
        complementoVAAF: parseCurrencyInput(getFormField(['ata-vaaf'], '0')),
        complementoVAAR: parseCurrencyInput(getFormField(['ata-vaar'], '0')),
        outrasReceitas: parseCurrencyInput(getFormField(['ata-outras'], '0')),
        aplicacoes: parseCurrencyInput(getFormField(['ata-aplicacoes'], '0')),
        saldoMes: parseCurrencyInput(getFormField(['ata-saldo-mes'], '0')),
        despesasMes: parseCurrencyInput(getFormField(['ata-despesas-mes'], '0')),
        saldoAcumulado: parseCurrencyInput(getFormField(['ata-saldo-acumulado'], '0')),
        aplicacao30: parseCurrencyInput(getFormField(['ata-30'], '0')),
        aplicacao70: parseCurrencyInput(getFormField(['ata-70'], '0')),
        observacoes: getFormField(['ata-observacoes'], '')
      };
      ensurePendingAtaCard(m);
      const attachedCard = appState.atasAnexadas.find(ata =>
        ata.statusDocumento === 'attached' &&
        (ata.mesesCobertos || []).length === 1 &&
        Number(ata.mesesCobertos[0]) === m);
      if (attachedCard) {
        attachedCard.statusDocumento = 'processed';
        attachedCard.dataReuniao = appState.atas[m].dataReuniao || attachedCard.dataReuniao;
        attachedCard.deliberacoes = appState.atas[m].deliberacao
          ? [appState.atas[m].deliberacao]
          : attachedCard.deliberacoes;
      }
      archiveDocumentVersion('cruzado', appState.relatorioCruzadoIA, 'atualização após lançamento de Ata');
      archiveDocumentVersion('balancete', appState.balanceteIA, 'atualização após lançamento de Ata');
      archiveDocumentVersion('parecer_anual', appState.parecerAnual, 'atualização após lançamento de Ata');
      appState.relatorioCruzadoIA = buildLocalCrossAuditText();
      appState.balanceteIA = buildLocalBalanceteText();
      appState.parecerAnual = buildLocalAnnualParecerText();
      ['cruzado', 'balancete', 'parecer_anual'].forEach(key =>
        markDocumentQualityPending(key, 'Dados de Ata alterados; versão local atualizada e pendente de conferência.')
      );
      saveState();
      renderAll();
      showToast(`Ata de ${MESES[m - 1].nome}/2026 salva e cruzada com a Contadoria!`);
    }

    function handleNewAtaAttachment(event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      handleFileUploadExtract(event, 'atas');
    }

    function renderQ4StatusPills() {
      const targetMonths = [9, 10, 11, 12];
      const contContainer = document.getElementById('cont-q4-pills');
      const ataContainer = document.getElementById('ata-q4-pills');

      if (contContainer) {
        contContainer.innerHTML = targetMonths.map(m => {
          const hasData = Boolean(appState.contadoria[m]);
          const nome = MESES[m - 1].nome;
          return `<span class="badge ${hasData ? 'badge-ok' : 'badge-warn'}" style="cursor:pointer;" onclick="setFormField(['cont-mes'], '${m}'); loadContadoriaIntoForm(${m});">
            <i class="fa-solid ${hasData ? 'fa-circle-check' : 'fa-clock'}"></i> ${nome}: ${hasData ? 'Extraído' : 'Aguardando Upload'}
          </span>`;
        }).join('');
      }

      if (ataContainer) {
        ataContainer.innerHTML = targetMonths.map(m => {
          const hasData = Boolean(appState.atas[m]);
          const nome = MESES[m - 1].nome;
          return `<span class="badge ${hasData ? 'badge-ok' : 'badge-warn'}" style="cursor:pointer;" onclick="setFormField(['ata-mes'], '${m}'); loadAtaIntoForm(${m});">
            <i class="fa-solid ${hasData ? 'fa-circle-check' : 'fa-clock'}"></i> ${nome}: ${hasData ? 'Extraída' : 'Aguardando Upload'}
          </span>`;
        }).join('');
      }
    }

    function getGeminiInteractionText(interaction) {
      if (typeof interaction?.output_text === 'string') return interaction.output_text.trim();
      return (interaction?.steps || [])
        .filter(step => step.type === 'model_output')
        .flatMap(step => step.content || [])
        .filter(content => content.type === 'text' && typeof content.text === 'string')
        .map(content => content.text)
        .join('\n')
        .trim();
    }

    async function callGeminiAPI(prompt, useSearch = false) {
      const apiKey = localStorage.getItem(API_KEY_STORAGE) || '';
      if (!apiKey) return null;
      const url = 'https://generativelanguage.googleapis.com/v1/interactions';
      const payload = {
        model: 'gemini-4-hydrogen',
        input: prompt,
        store: false
      };
      if (useSearch) {
        payload.tools = [{ type: 'google_search' }];
      }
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
            const data = await res.json();
            const txt = getGeminiInteractionText(data);
            if (txt) return txt;
          }
          if (res.status !== 429 && res.status < 500) break;
        } catch (e) {
          // Retry silencioso
        }
        if (attempt < AI_RETRY_DELAYS_MS.length) {
          await new Promise(r => setTimeout(r, AI_RETRY_DELAYS_MS[attempt]));
        }
      }
      return null;
    }

    async function callCopilotAPI(prompt) {
      const token = localStorage.getItem(COPILOT_KEY_STORAGE) || '';
      if (!token) return null;
      try {
        const res = await fetch('https://models.inference.ai.azure.com/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            temperature: 0.2,
            messages: [
              { role: 'system', content: 'Você é auditor técnico do CACS-FUNDEB. Responda em português formal, com base estrita nos dados fornecidos, sem inventar fatos.' },
              { role: 'user', content: prompt }
            ]
          })
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data?.choices?.[0]?.message?.content || null;
      } catch (e) {
        return null;
      }
    }

    function buildAIAuditDataset() {
      const t = getTotals();
      const months = [...new Set([
        ...Object.keys(appState.contadoria || {}),
        ...Object.keys(appState.atas || {})
      ])].sort((a, b) => Number(a) - Number(b));
      const contRows = months.map(k => {
        const c = appState.contadoria[k];
        const a = appState.atas && appState.atas[k];
        return {
          mes: k,
          contadoria: c || null,
          ata: a || null
        };
      });
      return {
        ente: 'Prefeitura Municipal de Russas - CE',
        exercicio: 2026,
        fundamento: 'Lei nº 14.113/2020 e Constituição Federal',
        ultimaCompetenciaCadastrada: getLatestAddedMonth(),
        totais: t,
        siopeBimestres: appState.siopeBimestres || [],
        rreoRelatorios: appState.rreoRelatorios || [],
        atasAnexadas: (appState.atasAnexadas || []).map(ata => ({
          id: ata.id,
          mesesCobertos: ata.mesesCobertos,
          competenciaLabel: ata.competenciaLabel,
          arquivo: ata.arquivo,
          dataReuniao: ata.dataReuniao,
          statusAuditoria: ata.statusAuditoria,
          statusDocumento: ata.statusDocumento || null,
          divergenciaDetectada: ata.divergenciaDetectada || null
        })),
        siopeRelatoriosAnexados: (appState.siopeRelatorios || []).map(report => ({
          arquivo: report.arquivo,
          status: report.status,
          engine: report.engine || null,
          dadosExtraidos: report.dadosExtraidos || null
        })),
        meses: contRows
      };
    }

    async function callAuditAI(prompt, useSearch = false) {
      const provider = localStorage.getItem(AI_PROVIDER_STORAGE) || 'gemini';
      const policyPrompt = buildDocumentQualityPrompt(prompt);
      if (provider === 'gemini') return await callGeminiAPI(policyPrompt, useSearch);
      if (provider === 'copilot') return await callCopilotAPI(policyPrompt);
      if (provider === 'dual') {
        const [geminiResult, copilotResult] = await Promise.all([
          callGeminiAPI(policyPrompt, useSearch),
          callCopilotAPI(policyPrompt)
        ]);
        if (geminiResult && copilotResult) {
          return [
            'ANÁLISE CONCILIADA — GEMINI 4 HYDROGEN + GITHUB COPILOT',
            '',
            'A. RESULTADO GEMINI',
            geminiResult,
            '',
            'B. RESULTADO COPILOT',
            copilotResult,
            '',
            'C. CONCLUSÃO TÉCNICA CONCILIADA',
            'Os resultados devem ser considerados convergentes somente quando apontarem para o mesmo fato financeiro ou documental. Divergências entre os motores devem ser submetidas à conferência humana da Contadoria e do CACS-FUNDEB antes da assinatura oficial.',
            '',
            'D. RASTREABILIDADE',
            'Base utilizada: Contadoria, Atas, SIOPE/FNDE e dados financeiros de Jan–Ago/2026.'
          ].join('\n');
        }
        return geminiResult || copilotResult;
      }
      return null;
    }

    function renderAll() {
      populateMonthSelects();
      loadInstitutionInputs();
      renderDashboard();
      renderContadoriaTab();
      renderAtasTab();
      renderCruzamentoTab();
      loadContadoriaIntoForm(Number(getFormField(['cont-mes'], '8')), true);
      loadAtaIntoForm(Number(getFormField(['ata-mes'], '8')), true);
      loadMonthlyParecerEditor();

      const edAnual = document.getElementById('parecer-anual-editor');
      if (edAnual) edAnual.value = appState.parecerAnual || '';
      const edRreo = document.getElementById('rreo-comparativo-editor');
      if (edRreo) edRreo.value = appState.rreoComparativoIA || '';

      const pillCont = document.getElementById('pill-cont-count');
      const pillAtas = document.getElementById('pill-atas-count');
      if (pillCont) pillCont.textContent = String(Object.keys(appState.contadoria || {}).length);
      if (pillAtas) pillAtas.textContent = String((appState.atasAnexadas || []).filter(a =>
        Number(a.paginas) > 0 || a.statusDocumento === 'attached' || a.statusDocumento === 'processed').length);

      updateSidebarApiLabel();
      renderA4Preview();
      renderDocumentQualityControls();
    }

    let deferredInstallPrompt = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });

    function initPWAManifest() {
      try {
        const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="36" fill="#0A2E63"/><path d="M96 18L164 44V98C164 140 135 170 96 182C57 170 28 140 28 98V44L96 18Z" fill="#1453A6" stroke="#FACC15" stroke-width="8"/><rect x="44" y="96" width="104" height="18" fill="#F97316"/><rect x="44" y="114" width="104" height="16" fill="#FACC15"/><text x="96" y="76" text-anchor="middle" fill="#FFFFFF" font-family="Arial" font-weight="900" font-size="24">FUNDEB</text></svg>`;
        const iconUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgIcon);
        const manifest = {
          name: 'SIG-CACS FUNDEB IA — Russas / SEMED / CMER',
          short_name: 'CACS-FUNDEB IA',
          description: 'Sistema Generativo de Acompanhamento e Auditoria do Novo FUNDEB — Russas - CE',
          start_url: window.location.href,
          display: 'standalone',
          background_color: '#F4F7FB',
          theme_color: '#0A2E63',
          icons: [
            { src: iconUrl, sizes: '192x192', type: 'image/svg+xml', purpose: 'any' },
            { src: iconUrl, sizes: '512x512', type: 'image/svg+xml', purpose: 'any' }
          ]
        };
        const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
        const link = document.getElementById('pwa-manifest-link');
        if (link) link.href = URL.createObjectURL(blob);
      } catch (e) {
        console.warn('Manifest PWA:', e);
      }
    }

    function openInstallPCModal() {
      openModal('install-pc-modal');
    }

    function openPublicAppLink() {
      window.open(
        'https://janiellenp.github.io/sig-cacs-fundeb-russas',
        '_blank',
        'noopener,noreferrer'
      );
    }

    function closeInstallPCModal() {
      closeModal('install-pc-modal');
    }

    async function triggerNativePWAInstall() {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          closeInstallPCModal();
          showToast('Aplicativo instalado na Área de Trabalho com sucesso!');
        }
      } else {
        showToast('No Chrome/Edge, clique no menu (⋮) → Aplicativos → Instalar este site como um aplicativo, ou baixe o arquivo .HTML offline acima.');
      }
    }

    async function downloadStandaloneDesktopApp() {
      try {
        const [cssResponse, letterheadResponse, siopePdfResponse, ...moduleResponses] = await Promise.all([
          fetch('./styles.css'),
          fetch('./assets/PAPEL-TIMBRADO-CMER-2026.png'),
          fetch('./assets/SIOPE-5-BIMESTRE-2026.pdf'),
          ...APP_MODULES.map(modulePath => fetch('./' + modulePath))
        ]);
        if (!cssResponse.ok || !letterheadResponse.ok || !siopePdfResponse.ok || moduleResponses.some(response => !response.ok)) {
          throw new Error('Os arquivos do aplicativo não puderam ser carregados.');
        }
        const [cssText, letterheadBlob, siopePdfBlob, ...moduleTexts] = await Promise.all([
          cssResponse.text(),
          letterheadResponse.blob(),
          siopePdfResponse.blob(),
          ...moduleResponses.map(response => response.text())
        ]);
        const blobToDataUrl = blob => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Um dos arquivos de referência não pôde ser incorporado ao aplicativo offline.'));
          reader.readAsDataURL(blob);
        });
        const [letterheadDataUrl, siopePdfDataUrl] = await Promise.all([
          blobToDataUrl(letterheadBlob),
          blobToDataUrl(siopePdfBlob)
        ]);
        const offlineModuleTexts = moduleTexts.map(text => text
          .replaceAll('assets/PAPEL-TIMBRADO-CMER-2026.png', letterheadDataUrl)
          .replaceAll('assets/SIOPE-5-BIMESTRE-2026.pdf', siopePdfDataUrl));
        saveState();
        const docClone = document.documentElement.cloneNode(true);
        docClone.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open'));
        docClone.querySelectorAll('.modal-backdrop').forEach(m => m.setAttribute('aria-hidden', 'true'));
        const toastBox = docClone.querySelector('#toast-container');
        if (toastBox) toastBox.innerHTML = '';

        const stylesheetLink = docClone.querySelector('link[rel="stylesheet"][href^="styles.css"]');
        if (!stylesheetLink) throw new Error('A folha de estilos do aplicativo não foi encontrada.');
        const inlineStyles = document.createElement('style');
        inlineStyles.textContent = cssText;
        stylesheetLink.replaceWith(inlineStyles);

        APP_MODULES.forEach((modulePath, index) => {
          const moduleScript = docClone.querySelector(`script[src^="${modulePath}"]`);
          if (!moduleScript) throw new Error('Módulo não encontrado: ' + modulePath);
          const inlineScript = document.createElement('script');
          inlineScript.textContent = offlineModuleTexts[index];
          moduleScript.replaceWith(inlineScript);
        });

        const stateHydrationScript = document.createElement('script');
        stateHydrationScript.textContent = `try { if (!localStorage.getItem('${STORAGE_KEY}')) { localStorage.setItem('${STORAGE_KEY}', ${JSON.stringify(JSON.stringify(appState))}); } } catch(e) {}`;
        docClone.querySelector('head')?.appendChild(stateHydrationScript);

        const fullHtml = '<!DOCTYPE html>\n' + docClone.outerHTML;
        const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'SIG_CACS_FUNDEB_IA_RUSSAS_2026.html';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Aplicativo baixado! Salve "SIG_CACS_FUNDEB_IA_RUSSAS_2026.html" na Área de Trabalho e dê duplo clique para abrir.');
      } catch (error) {
        console.error('Falha ao preparar o aplicativo offline:', error);
        showToast('Não foi possível gerar o arquivo offline. Verifique a conexão e tente novamente.');
      }
    }

    function downloadWindowsAppLauncherBat() {
      const batLines = [
        '@echo off',
        'title SIG-CACS FUNDEB IA - Russas / SEMED / CMER',
        'set "APP_FILE=%~dp0SIG_CACS_FUNDEB_IA_RUSSAS_2026.html"',
        'if not exist "%APP_FILE%" set "APP_FILE=%USERPROFILE%\\Downloads\\SIG_CACS_FUNDEB_IA_RUSSAS_2026.html"',
        'if not exist "%APP_FILE%" (',
        '  echo Arquivo SIG_CACS_FUNDEB_IA_RUSSAS_2026.html nao encontrado na mesma pasta ou em Downloads.',
        '  pause',
        '  exit /b',
        ')',
        'where msedge >nul 2>nul && (start "" msedge --app="file:///%APP_FILE:\\=/%" & exit /b)',
        'where chrome >nul 2>nul && (start "" chrome --app="file:///%APP_FILE:\\=/%" & exit /b)',
        'start "" "%APP_FILE%"'
      ].join('\r\n');
      const blob = new Blob([batLines], { type: 'application/x-bat' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Abrir_SIG_CACS_FUNDEB_Russas.bat';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Atalho executável Windows (.BAT) baixado!');
    }

    window.onload = function () {
      initializeModalAccessibility();
      initPWAManifest();
      loadState();
      renderAll();
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(function (error) {
          console.warn('Registro do Service Worker:', error);
        });
      }
    };
  
