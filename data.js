    const MESES = [
      { num: 1, nome: 'Janeiro', sigla: 'Jan' },
      { num: 2, nome: 'Fevereiro', sigla: 'Fev' },
      { num: 3, nome: 'Março', sigla: 'Mar' },
      { num: 4, nome: 'Abril', sigla: 'Abr' },
      { num: 5, nome: 'Maio', sigla: 'Mai' },
      { num: 6, nome: 'Junho', sigla: 'Jun' },
      { num: 7, nome: 'Julho', sigla: 'Jul' },
      { num: 8, nome: 'Agosto', sigla: 'Ago' },
      { num: 9, nome: 'Setembro', sigla: 'Set' },
      { num: 10, nome: 'Outubro', sigla: 'Out' },
      { num: 11, nome: 'Novembro', sigla: 'Nov' },
      { num: 12, nome: 'Dezembro', sigla: 'Dez' }
    ];

    const MODAL_FOCUSABLE_SELECTOR = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const modalReturnFocus = new WeakMap();

    function openModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      if (!modal.classList.contains('open')) modalReturnFocus.set(modal, document.activeElement);
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      const target = modal.querySelector('[data-modal-initial-focus]') ||
        modal.querySelector(MODAL_FOCUSABLE_SELECTOR) ||
        modal.querySelector('.modal-box');
      target?.focus();
    }

    function closeModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      const returnTarget = modalReturnFocus.get(modal);
      modalReturnFocus.delete(modal);
      if (returnTarget?.isConnected) returnTarget.focus();
    }

    function initializeModalAccessibility() {
      document.querySelectorAll('.modal-backdrop').forEach(modal => {
        modal.setAttribute('aria-hidden', modal.classList.contains('open') ? 'false' : 'true');
        modal.addEventListener('click', event => {
          if (event.target === modal) closeModal(modal.id);
        });
        modal.addEventListener('keydown', event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            closeModal(modal.id);
            return;
          }
          if (event.key !== 'Tab') return;
          const focusable = Array.from(modal.querySelectorAll(MODAL_FOCUSABLE_SELECTOR))
            .filter(element => element.getClientRects().length > 0);
          if (!focusable.length) {
            event.preventDefault();
            modal.querySelector('.modal-box')?.focus();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
            event.preventDefault();
            first.focus();
          }
        });
      });
    }

    const OFFICIAL_PDF_ATTACHMENTS_2026 = [
      {
        mes: 1,
        mesNome: 'Janeiro/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS JANEIRO 2026.pdf',
        paginas: 8,
        dataProtocolo: '15/04/2026 (Ata CMER)',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 35971.39 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 9821879.14 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 7061890.12 },
          { codigo: '001.7.1.5.53.0.1.00.00.00', descricao: 'Transf. de Rec. de Compl. da União ao FUNDEB ETI - Princ.', valor: 78226.88 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 6512439.01 }
        ],
        totalReceitas: 23510406.54,
        despesas70: 3692159.08,
        despesas30: 376348.19,
        extraOrcamentarias: 1047405.52,
        restosAPagar: 794692.07,
        estornoOrcamentario: 0,
        totalDespesas: 5910604.86,
        saldoAnterior: 2334963.00,
        saldoFinal: 19934764.68,
        dafCredito: 23396208.27,
        observacaoTecnica: 'Conciliação bancária exata: Saldo 31/12/2025 (R$ 2.334.963,00) + Receitas (R$ 23.510.406,54) - Despesas (R$ 5.910.604,86) = R$ 19.934.764,68. Inclui parcela FUNDEB-ETI de R$ 78.226,88.'
      },
      {
        mes: 2,
        mesNome: 'Fevereiro/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS FEVEREIRO 2026.pdf',
        paginas: 8,
        dataProtocolo: '15/04/2026 (Ata CMER)',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 163349.22 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 3026870.83 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 2135852.70 },
          { codigo: '001.7.1.5.53.0.1.00.00.00', descricao: 'Transf. de Rec. de Compl. da União ao FUNDEB ETI - Princ.', valor: 0.00 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 7051352.01 }
        ],
        totalReceitas: 12377424.76,
        despesas70: 5674773.51,
        despesas30: 1696482.10,
        extraOrcamentarias: 1273893.26,
        restosAPagar: 551128.20,
        estornoOrcamentario: 0,
        totalDespesas: 9196277.07,
        saldoAnterior: 19934764.68,
        saldoFinal: 23115912.37,
        dafCredito: 12214075.54,
        observacaoTecnica: 'Acompanha Recibo SIOPE 1º Bimestre/2026 (Nº 432369-1). Pagamento de Restos a Pagar de R$ 551.128,20 (incluindo R$ 534.823,18 em Equipamentos e Material Permanente).'
      },
      {
        mes: 3,
        mesNome: 'Março/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS MARÇO 2026.pdf',
        paginas: 8,
        dataProtocolo: '20/05/2026 (Ata CMER)',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 218201.23 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 3302040.91 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 2330021.13 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 5570564.45 }
        ],
        totalReceitas: 11420827.72,
        despesas70: 7213096.60,
        despesas30: 1384169.01,
        extraOrcamentarias: 1630637.33,
        restosAPagar: 409697.53,
        estornoOrcamentario: 0,
        totalDespesas: 10637600.47,
        saldoAnterior: 23115912.37,
        saldoFinal: 23899139.62,
        dafCredito: 11202626.49,
        observacaoTecnica: 'Conciliação bancária exata: Saldo 28/02/2026 (R$ 23.115.912,37) + Receitas (R$ 11.420.827,72) - Despesas (R$ 10.637.600,47) = R$ 23.899.139,62.'
      },
      {
        mes: 4,
        mesNome: 'Abril/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS ABRIL 2026.pdf',
        paginas: 7,
        dataProtocolo: '16/06/2026 (Protocolo CMER)',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 185635.12 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 3644693.47 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 2702357.49 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 5844401.18 },
          { codigo: '001.9.2.2.99.0.1.00.00.00', descricao: 'Outras Restituições - Principal', valor: 2552.90 }
        ],
        totalReceitas: 12379640.16,
        despesas70: 8561257.37,
        despesas30: 6607494.11,
        extraOrcamentarias: 1663229.96,
        restosAPagar: 0,
        estornoOrcamentario: 0,
        totalDespesas: 16831981.44,
        saldoAnterior: 23899139.62,
        saldoFinal: 19446798.34,
        dafCredito: 12191452.14,
        observacaoTecnica: 'Forte execução em MDE 30% (R$ 6.607.494,11, com R$ 5.005.536,58 em Material de Consumo). Acompanha Recibo SIOPE 2º Bimestre/2026 (Nº 439061-0).'
      },
      {
        mes: 5,
        mesNome: 'Maio/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS MAIO 2026.pdf',
        paginas: 7,
        dataProtocolo: '19/08/2026 (Protocolo CMER)',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 156335.62 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 3856841.03 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 2845986.72 },
          { codigo: '001.7.1.5.52.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAR', valor: 0.00 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 6292132.08 }
        ],
        totalReceitas: 13151295.45,
        despesas70: 8459940.66,
        despesas30: 2675784.00,
        extraOrcamentarias: 1551839.35,
        restosAPagar: 0,
        estornoOrcamentario: 0,
        totalDespesas: 12687564.01,
        saldoAnterior: 19446798.34,
        saldoFinal: 19910529.78,
        dafCredito: 13278402.81,
        observacaoTecnica: 'No DAF Banco do Brasil houve ajuste VAAR AJ A DEB de R$ 278.179,79 e VAAT ACERTO EST de R$ 5.263,19, mantendo saldo contábil conciliado em R$ 19.910.529,78.'
      },
      {
        mes: 6,
        mesNome: 'Junho/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS JUNHO 2026.pdf',
        paginas: 6,
        dataProtocolo: '19/08/2026 (Protocolo CMER)',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 168211.77 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 4125172.59 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 3018482.10 },
          { codigo: '001.7.1.5.52.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAR', valor: 0.00 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 7000746.26 }
        ],
        totalReceitas: 14312612.72,
        despesas70: 9222318.78,
        despesas30: 2714639.24,
        extraOrcamentarias: 1774238.60,
        restosAPagar: 124409.95,
        estornoOrcamentario: 0,
        totalDespesas: 13835606.57,
        saldoAnterior: 19910529.78,
        saldoFinal: 20387535.93,
        dafCredito: 14144400.95,
        observacaoTecnica: 'Acompanha Recibo SIOPE 3º Bimestre/2026 (Nº 445922-0), onde Educação Infantil VAAT atingiu 51,51% (cumprindo o exigido de 50,66%).'
      },
      {
        mes: 7,
        mesNome: 'Julho/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS JULHO 2026.pdf',
        paginas: 6,
        dataProtocolo: '23/09/2026 (Ata CMER)',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 163358.31 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 4125172.59 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 3018482.10 },
          { codigo: '001.7.1.5.52.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAR', valor: 0.00 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 5135420.24 }
        ],
        totalReceitas: 12442433.24,
        despesas70: 10151260.46,
        despesas30: 4560598.31,
        extraOrcamentarias: 1614177.31,
        restosAPagar: 0,
        estornoOrcamentario: 1337150.42,
        totalDespesas: 16326036.08,
        saldoAnterior: 20387535.93,
        saldoFinal: 17841083.51,
        dafCredito: 12279074.93,
        observacaoTecnica: 'Inclui Estorno de Despesas Orçamentárias de R$ 1.337.150,42 (Obras R$ 271.196,42 e Equipamentos R$ 1.065.954,00): Saldo Anterior + Receitas - Despesas + Estorno = R$ 17.841.083,51.'
      },
      {
        mes: 8,
        mesNome: 'Agosto/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS AGOSTO 2026.pdf',
        paginas: 7,
        dataProtocolo: '30/09/2026 (SIOPE 4º Bim.)',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 138863.10 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 4399733.95 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 3219714.24 },
          { codigo: '001.7.1.5.52.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAR', valor: 0.00 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 6173588.73 }
        ],
        totalReceitas: 13931900.02,
        despesas70: 8401626.09,
        despesas30: 2154524.26,
        extraOrcamentarias: 1951010.14,
        restosAPagar: 0,
        estornoOrcamentario: 0,
        totalDespesas: 12507160.49,
        saldoAnterior: 17841083.51,
        saldoFinal: 19265823.04,
        dafCredito: 13793487.06,
        observacaoTecnica: 'Acompanha Recibo SIOPE 4º Bimestre/2026 (Nº 452189-3, Cód. DBFB17.71CF10.A41374.F24B13): MDE 19,64% (Mín 25%), Magistério 65,33% (Mín 70%), Capital VAAT 11,66% (Mín 15%), Ed. Infantil VAAT 55,79% (Sim) e Fomento ETI 4,51% (Sim).'
      },
      {
        mes: 10,
        mesNome: 'Outubro/2026',
        arquivo: 'PRESTAÇÃO DE CONTAS MÊS DE OUTUBRO .pdf',
        paginas: 7,
        dataProtocolo: '08/12/2026 (Recibo SIOPE 5º Bimestre)',
        status: 'processed',
        receitasDetalhe: [
          { codigo: '001.3.2.1.01.0.1.10.15.00', descricao: 'Rec. de Rem. de Dep. Banc. de Rec. Vinc. - FUNDEB', valor: 162437.11 },
          { codigo: '001.7.1.5.50.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAT', valor: 4543688.81 },
          { codigo: '001.7.1.5.51.0.1.00.00.00', descricao: 'Transferências de Complementação da União ao FUNDEB VAAF', valor: 3262724.23 },
          { codigo: '001.7.1.5.53.0.1.00.00.00', descricao: 'Transf. de Rec. de Compl. da União ao FUNDEB ETI - Princ.', valor: 0.00 },
          { codigo: '001.7.5.1.50.0.1.00.00.00', descricao: 'Transferências de Recurso do FUNDEB', valor: 5403933.79 },
          { codigo: '001.9.2.2.99.0.1.00.00.00', descricao: 'Outras Restituições - Principal', valor: 0.00 }
        ],
        totalReceitas: 13372783.94,
        despesas70: 6494731.77,
        despesas30: 2180815.14,
        extraOrcamentarias: 1271722.87,
        restosAPagar: 110017.87,
        estornoOrcamentario: 0.00,
        totalDespesas: 10057287.65,
        saldoAnterior: 20320116.30,
        saldoFinal: 23635612.59,
        dafCredito: 13208280.63,
        observacaoTecnica: 'Valores extraídos do resumo financeiro da página 2; total de créditos FUNDEB no DAF (página 6): R$ 13.208.280,63. Conferência aritmética: saldo anterior de R$ 20.320.116,30 + receitas de R$ 13.372.783,94 − despesas de R$ 10.057.287,65 = saldo final de R$ 23.635.612,59. O recibo SIOPE do 5º bimestre consta na página 7.'
      }
    ];

    const OFFICIAL_SIOPE_BIMESTRES_2026 = [
      {
        bimestre: 1,
        periodoLabel: '2026 • 1º Bimestre (Jan–Fev)',
        arquivo: 'SIOPE 28.03.2026.pdf',
        recibo: '432369-1',
        dataTransmissao: '28/03/2026 às 16:36:03',
        versaoSiope: 'SIOPE 2026 (1º Bim.)',
        codigoValidacao: 'D5F1B7.71CF10.FC1174.F24622.',
        indicadores: {
          mde: { exigido: 25.00, apurado: -37.92, cumpriu: false },
          magisterio70: { exigido: 70.00, apurado: 35.87, cumpriu: false },
          capitalVaat15: { exigido: 15.00, apurado: 0.33, cumpriu: false },
          infantilVaat50: { exigido: 50.66, apurado: 24.10, cumpriu: false },
          fomentoEti4: { exigido: 4.00, apurado: 0.00, cumpriu: false }
        },
        observacao: 'Apuração inicial do 1º Bimestre (Jan–Fev/2026), período de abertura orçamentária e início do ano letivo.'
      },
      {
        bimestre: 2,
        periodoLabel: '2026 • 2º Bimestre (Jan–Abr)',
        arquivo: 'SIOPE 28.05.2026.pdf',
        recibo: '439061-0',
        dataTransmissao: '28/05/2026 às 13:53:22',
        versaoSiope: 'SIOPE 26.0.1.8',
        codigoValidacao: 'D5C0BF.71CF10.FC1774.F24581.',
        indicadores: {
          mde: { exigido: 25.00, apurado: 2.62, cumpriu: false },
          magisterio70: { exigido: 70.00, apurado: 52.72, cumpriu: false },
          capitalVaat15: { exigido: 15.00, apurado: 2.51, cumpriu: false },
          infantilVaat50: { exigido: 50.66, apurado: 46.02, cumpriu: false },
          fomentoEti4: { exigido: 4.00, apurado: 0.00, cumpriu: false }
        },
        observacao: 'Evolução expressiva no Magistério (de 35,87% para 52,72%) e Educação Infantil VAAT (de 24,10% para 46,02%).'
      },
      {
        bimestre: 3,
        periodoLabel: '2026 • 3º Bimestre (Jan–Jun)',
        arquivo: 'SIOPE 30.07.2026.pdf',
        recibo: '445922-0',
        dataTransmissao: '30/07/2026 às 12:34:00',
        versaoSiope: 'SIOPE 26.0.2.7',
        codigoValidacao: 'D003FA.71CF10.A41D74.F24483.',
        indicadores: {
          mde: { exigido: 25.00, apurado: 13.29, cumpriu: false },
          magisterio70: { exigido: 70.00, apurado: 60.32, cumpriu: false },
          capitalVaat15: { exigido: 15.00, apurado: 3.89, cumpriu: false },
          infantilVaat50: { exigido: 50.66, apurado: 51.51, cumpriu: true },
          fomentoEti4: { exigido: 4.00, apurado: 0.00, cumpriu: false }
        },
        observacao: 'Atingimento da meta constitucional de Educação Infantil VAAT (51,51% > 50,66% exigidos) e avanço do Magistério para 60,32%.'
      },
      {
        bimestre: 4,
        periodoLabel: '2026 • 4º Bimestre (Jan–Ago)',
        arquivo: 'PRESTAÇÃO DE CONTAS AGOSTO 2026.pdf (Pág. 7)',
        recibo: '452189-3',
        dataTransmissao: '30/09/2026 às 16:09:24',
        versaoSiope: 'SIOPE 26.0.3.7',
        codigoValidacao: 'DBFB17.71CF10.A41374.F24B13.',
        indicadores: {
          mde: { exigido: 25.00, apurado: 19.64, cumpriu: false },
          magisterio70: { exigido: 70.00, apurado: 65.33, cumpriu: false },
          capitalVaat15: { exigido: 15.00, apurado: 11.66, cumpriu: false },
          infantilVaat50: { exigido: 50.66, apurado: 55.79, cumpriu: true },
          fomentoEti4: { exigido: 4.00, apurado: 4.51, cumpriu: true }
        },
        observacao: 'Cumprimento da Educação Infantil VAAT (55,79%) e Fomento ETI (4,51% > 4,00%); trajetória ascendente em Magistério (65,33%), MDE (19,64%) e Capital VAAT (11,66%).'
      },
      {
        bimestre: 5,
        periodoLabel: '2026 • 5º Bimestre (Jan–Out)',
        arquivo: 'SIOPE MÊS DE OUTUBRO.pdf',
        arquivoUrl: 'assets/SIOPE-5-BIMESTRE-2026.pdf',
        recibo: '459024-1',
        dataTransmissao: '08/12/2026 às 08:30:04',
        versaoSiope: 'SIOPE 26.0.4.9',
        codigoValidacao: 'DBC0F0.71CF10.90C674.F240D8.',
        indicadores: {
          mde: { exigido: 25.00, apurado: 20.52, cumpriu: false },
          magisterio70: { exigido: 70.00, apurado: 66.79, cumpriu: false },
          capitalVaat15: { exigido: 15.00, apurado: 10.52, cumpriu: false },
          infantilVaat50: { exigido: 50.65, apurado: 55.54, cumpriu: true },
          fomentoEti4: { exigido: 4.00, apurado: 5.68, cumpriu: true }
        },
        observacao: 'No 5º bimestre, Educação Infantil VAAT (55,54%) e Fomento ETI (5,68%) superaram os mínimos informados. MDE (20,52%), Magistério (66,79%) e Capital VAAT (10,52%) permanecem abaixo dos respectivos mínimos.'
      }
    ];

    const RREO_COMPARISON_VERSION = 1;
    const OFFICIAL_RREO_REPORTS_2026 = [
      {
        id: 'rreo-5-bimestre-2026',
        periodoLabel: '2026 • 5º Bimestre (Jan–Out)',
        municipio: 'Russas - CE',
        codigoMunicipio: '231180',
        dataReferencia: '31/10/2026',
        dataPublicacao: '30/11/2026',
        dataGeracao: '30/11/2026 às 15:55',
        dataPesquisa: '16/12/2026',
        fonte: 'Portal da Transparência — Prefeitura Municipal de Russas',
        url: 'https://www.russas.ce.gov.br/lrf.php?id=3010',
        arquivoUrl: 'https://www.russas.ce.gov.br/arquivos/3010/RREO__Relatorio_Resumido_da_Execucao_Orcamentaria_5_Bimestre_2026_0000001.pdf',
        contasDeGovernoUrl: 'https://www.russas.ce.gov.br/contasdegoverno.php',
        receitaTransferenciasFundeb: {
          previsaoAtualizada: 173300000.00,
          realizadaAteOBimestre: 139113669.33,
          paginaPdf: 29
        },
        indicadoresEducacao: {
          mde: { valorApurado: 14827962.79, percentual: 10.62, minimo: 25.00 },
          magisterio70: { valorApurado: 93736382.81, percentual: 66.64, minimo: 70.00 },
          infantilVaat50: { valorApurado: 25209408.44, percentual: 55.54, minimo: 50.00 },
          capitalVaat15: { valorApurado: 4775695.79, percentual: 10.52, minimo: 15.00 },
          paginaPdf: 37
        },
        statusPcgAnual2026: 'Não listado na página de Contas de Governo consultada em 16/12/2026; listagem disponível até o exercício de 2025.',
        statusApreciacaoCacs: 'Referência oficial externa; não há Ata de outubro anexada que comprove apreciação pelo Conselho.',
        observacaoTecnica: 'Valores acumulados até 31/10/2026. Indicadores do RREO e do SIOPE devem ser reconciliados por metodologia e base de cálculo antes de classificar diferenças como erro.'
      }
    ];

    function createPendingAtaAttachment(mesNum, overrides = {}) {
      const month = MESES.find(item => item.num === Number(mesNum));
      if (!month) throw new RangeError(`Competência inválida para Ata: ${mesNum}.`);
      return {
        id: `ata-${month.sigla.toLowerCase()}-2026-pendente`,
        mesesCobertos: [month.num],
        competenciaLabel: `${month.nome} / 2026`,
        arquivo: `AGUARDANDO ANEXAÇÃO DA ATA DE ${month.nome.toUpperCase()}/2026 (PDF)`,
        paginas: 0,
        dataReuniao: 'Aguardando lavratura / envio da Ata da reunião ordinária',
        localReuniao: 'Sede do CMER — Rua Dr. José Ramalho, nº 1472, Centro, Russas - CE',
        presidenta: 'Francisca Celma Rodrigues',
        contador: 'Francisco Hélio Barbosa da Silva',
        redacao: 'Antonio Janielle Nogueira Pinheiro (Secretário do CMER)',
        conselheirosPresentes: [],
        deliberacoes: [
          `Pendente apenas o upload do arquivo PDF da Ata assinada referente à apreciação do mês de ${month.nome}/2026.`
        ],
        statusAuditoria: 'PENDENTE DE ANEXAÇÃO DO PDF DA ATA',
        divergenciaDetectada: null,
        transcricaoResumo: `Competência ${month.nome}/2026 aguardando upload da Ata oficial assinada pelos conselheiros do CACS-FUNDEB.`,
        ...overrides
      };
    }

    const OFFICIAL_ATAS_ATTACHMENTS_2026 = [
      {
        id: 'ata-jan-fev-2026',
        mesesCobertos: [1, 2],
        competenciaLabel: 'Janeiro e Fevereiro / 2026',
        arquivo: 'ATA FUNDEB JANEIRO E FEVEREIRO.pdf',
        paginas: 3,
        dataReuniao: '15 de abril de 2026, às 14h00',
        localReuniao: 'Sede do CMER — Rua Dr. José Ramalho, 1472.1, Centro, Russas - CE',
        presidenta: 'Francisca Celma Rodrigues Pereira',
        contador: 'Francisco Hélio Barbosa da Silva (Mérithus Consultoria e Controladoria Governamental)',
        redacao: 'Claudene Lima de Almeida (Conselheira e Técnica do CMER)',
        conselheirosPresentes: [
          'Francisca Celma Rodrigues Pereira (Presidenta)',
          'Claudene Lima de Almeida (Técnica CMER)',
          'Maria Ourelina de Souza Chaves',
          'Maria Sauny Santiago da Silva',
          'Francisca Clara Muniz Vidal',
          'Nilo Fernandes da Silva',
          'Maria Vilaneide de Jesus',
          'Renan'
        ],
        deliberacoes: [
          'Fixação do novo calendário ordinário do CACS-FUNDEB para a terceira quarta-feira de cada mês, no período da tarde.',
          'Apreciação e aprovação unânime dos demonstrativos de Janeiro/2026 (Receitas R$ 23.510.406,54 | Despesas R$ 5.910.604,86 | Saldo R$ 19.934.764,68) e Fevereiro/2026 (Receitas R$ 12.377.424,76 | Despesas R$ 9.196.277,07 | Saldo R$ 23.115.912,37).',
          'Apresentação explicativa do demonstrativo do SIOPE referente ao 1º Bimestre/2026 e conferência das pastas de notas fiscais, recibos e extratos.'
        ],
        statusAuditoria: 'PENDENTE DE CONFERÊNCIA — paridade com a Contadoria não verificada.',
        divergenciaDetectada: null,
        transcricaoResumo: 'Aos 15 dias do mês de abril de 2026, na sede do CMER, sob presidência de Francisca Celma Rodrigues Pereira e exposição contábil de Francisco Hélio Barbosa da Silva (Mérithus), foram apreciadas e aprovadas as prestações de contas de Janeiro/2026 (Receita FUNDEB R$ 6.512.439,01; VAAT R$ 9.821.879,14; VAAF R$ 7.061.890,12; ETI R$ 78.226,88; Rendimentos R$ 35.971,39; Total Receitas R$ 23.510.406,54; Despesas R$ 5.910.604,86; Saldo Anterior R$ 2.334.963,00; Saldo em 30/01/2026 R$ 19.934.764,68) e Fevereiro/2026 (Receita FUNDEB R$ 7.051.352,01; VAAT R$ 3.026.870,83; VAAF R$ 2.135.852,70; ETI R$ 0,00; Rendimentos R$ 163.349,22; Total Receitas R$ 12.377.424,76; Despesas R$ 9.196.277,07; Saldo em 28/02/2026 R$ 23.115.912,37), além do SIOPE 1º Bimestre.'
      },
      {
        id: 'ata-mar-2026',
        mesesCobertos: [3],
        competenciaLabel: 'Março / 2026',
        arquivo: 'ATA CACS-FUNDEB MÊS DE MARÇO 2026.pdf',
        paginas: 1,
        dataReuniao: '20 de maio de 2026, às 14h00',
        localReuniao: 'Sede do CMER — Rua Dr. José Ramalho, 1472.1, Centro, Russas - CE',
        presidenta: 'Francisca Celma Rodrigues',
        contador: 'Francisco Hélio Barbosa da Silva',
        redacao: 'Secretaria do Conselho Municipal de Educação de Russas - CMER',
        conselheirosPresentes: [
          'Francisca Celma Rodrigues (Presidenta)',
          'Maria Sauny Santiago da Silva',
          'Maria Ourelina de Souza Chaves',
          'Marcos Roberto da Costa',
          'Nilo Fernandes da Silva',
          'Maria Vilaneide de Jesus',
          'Thamyses Rodrigues Pereira'
        ],
        deliberacoes: [
          'Leitura e aprovação da ata da reunião anterior do CACS-FUNDEB.',
          'Análise e aprovação integral do balancete e demonstrativos de Março/2026 (Receita FUNDEB R$ 5.570.564,45; VAAT R$ 3.302.040,91; VAAF R$ 2.330.021,13; VAAR R$ 0,00; Rendimentos R$ 218.201,23; Total Receitas R$ 11.420.827,72; Despesas Gerais R$ 10.637.600,47; Saldo em 31/03/2026 R$ 23.899.139,62).'
        ],
        statusAuditoria: 'PENDENTE DE CONFERÊNCIA — paridade com a Contadoria não verificada.',
        divergenciaDetectada: null,
        transcricaoResumo: 'Aos 20 dias do mês de maio de 2026, às 14h, na sede do CMER, a presidenta Francisca Celma Rodrigues conduziu a apreciação das contas de Março/2026 apresentadas pelo contador Francisco Hélio Barbosa da Silva, com disponibilização das pastas de notas fiscais, recibos e extratos bancários, sendo aprovadas por unanimidade.'
      },
      {
        id: 'ata-abr-2026',
        mesesCobertos: [4],
        competenciaLabel: 'Abril / 2026',
        arquivo: 'ATA CACS-FUNDEB MÊS DE ABRIL.pdf',
        paginas: 2,
        dataReuniao: '16 de junho de 2026, às 14h00',
        localReuniao: 'Sede do CMER — Rua Dr. José Ramalho, 1472.1, Centro, Russas - CE',
        presidenta: 'Francisca Celma Rodrigues',
        contador: 'Francisco Hélio Barbosa da Silva',
        redacao: 'Secretaria do Conselho Municipal de Educação de Russas - CMER',
        conselheirosPresentes: [
          'Francisca Celma Rodrigues (Presidenta)',
          'Maria Ourelina de Souza Chaves',
          'Nilo Fernandes da Silva',
          'Marcos Roberto da Costa',
          'Maria Vilaneide de Jesus',
          'Thamyses Rodrigues Pereira',
          'Francisco Sérgio da Silva',
          'Maria Vieira Lima Coelho (Neise)'
        ],
        deliberacoes: [
          'Deliberação de visita orientada por questionário do Ministério Público referente à Condicionalidade III (VAAR), agendada para as segundas-terças de cada mês.',
          'Encaminhamento de ofício à Secretária de Educação solicitando esclarecimentos sobre a reforma da Escola Municipal Ciríaco Leandro de EIE.',
          'Manifestação da Profa. Maria Vieira Lima Coelho (Neise) alertando sobre a situação deficitária do Fundo Municipal de Previdência e necessidade de gestão atuarial.',
          'Apreciação das contas de Abril/2026 e relatório do SIOPE, com registro textual de Despesas Gerais de R$ 10.831.981,44 (divergente em R$ 6.000.000,00 frente ao demonstrativo contábil oficial de R$ 16.831.981,44, embora o Saldo Final em 30/04/2026 tenha sido registrado corretamente em R$ 19.446.798,34).'
        ],
        statusAuditoria: 'DIVERGÊNCIA DE TRANSCRIÇÃO DETECTADA (R$ 6.000.000,00)',
        divergenciaDetectada: 'Na Ata de 16/06/2026 constou "DESPESAS GERAIS DE ABRIL - R$ 10.831.981,44", enquanto o Demonstrativo Oficial da Contadoria totaliza R$ 16.831.981,44 (R$ 8.561.257,37 [70%] + R$ 6.607.494,11 [30%] + R$ 1.663.229,96 [Extraorçamentárias]). Como o Saldo Final em 30/04/2026 (R$ 19.446.798,34) e o Total de Receitas (R$ 12.379.640,16) conferem exatamente com a Contadoria, trata-se de erro material de digitação na lavratura da Ata, recomendando-se Apostilamento / Errata formal.',
        transcricaoResumo: 'Reunião realizada em 16/06/2026 às 14h na sede do CMER. Pautas: questionário do MP sobre Condicionalidade III, visitas às segundas-terças, ofício sobre a E.M. Ciríaco Leandro, relatório SIOPE, alerta previdenciário da Profa. Neise e prestação de contas de Abril/2026.'
      },
      {
        id: 'ata-mai-jun-2026',
        mesesCobertos: [5, 6],
        competenciaLabel: 'Maio e Junho / 2026',
        arquivo: 'ATA CACS-FUNDEB MÊS DE MAIO E JUNHO 25-09-2026.pdf',
        paginas: 2,
        dataReuniao: '19 de agosto de 2026, às 14h00',
        localReuniao: 'Sede do CMER — Rua Dr. José Ramalho, nº 1472, Centro, Russas - CE',
        presidenta: 'Francisca Celma Rodrigues',
        contador: 'Francisco Hélio Barbosa da Silva',
        redacao: 'Antonio Janielle Nogueira Pinheiro (Secretário do Conselho Municipal de Educação - CMER)',
        conselheirosPresentes: [
          'Francisca Celma Rodrigues (Presidenta)',
          'Antonio Janielle Nogueira Pinheiro (Secretário do CMER)',
          'Demais Conselheiros Titulares e Suplentes da Câmara do FUNDEB'
        ],
        deliberacoes: [
          'Apresentação do ofício encaminhado à SEMED e leitura do relatório de visita técnica à Escola Municipal Ciríaco Leandro de Educação Infantil e do Ensino Fundamental.',
          'Apresentação das diretrizes do PNEERQ (Política Nacional de Equidade, Educação para as Relações Étnico-Raciais e Educação Escolar Quilombola) do MEC.',
          'Análise do demonstrativo do SIOPE e aprovação unânime das contas de Maio/2026 (Receitas R$ 13.151.295,45 | Despesas R$ 12.687.564,01 | Saldo R$ 19.910.529,78) e Junho/2026 (Receitas R$ 14.312.612,72 | Despesas R$ 13.835.606,57 | Saldo R$ 20.387.535,93), bem como do relatório de visita à E.M. Ciríaco Leandro.'
        ],
        statusAuditoria: 'PENDENTE DE CONFERÊNCIA — paridade com a Contadoria não verificada.',
        divergenciaDetectada: null,
        transcricaoResumo: 'Aos 19 dias do mês de agosto de 2026, às 14h, na sede do CMER, lavrada pelo Secretário Antonio Janielle Nogueira Pinheiro, foram apreciados o relatório de visita à E.M. Ciríaco Leandro, o PNEERQ, o SIOPE e aprovadas integralmente as contas de Maio e Junho de 2026.'
      },
      {
        id: 'ata-jul-2026',
        mesesCobertos: [7],
        competenciaLabel: 'Julho / 2026',
        arquivo: 'ATA CACS-FUNDEB MÊS DE JULHO 2026 25-09-2026.pdf',
        paginas: 1,
        dataReuniao: '23 de setembro de 2026, às 14h00',
        localReuniao: 'Sede do CMER — Rua Dr. José Ramalho, nº 1472, Centro, Russas - CE',
        presidenta: 'Francisca Celma Rodrigues',
        contador: 'Francisco Hélio Barbosa da Silva',
        redacao: 'Secretaria do Conselho Municipal de Educação de Russas - CMER',
        conselheirosPresentes: [
          'Francisca Celma Rodrigues (Presidenta)',
          'Francisco Rodrigues Pereira',
          'Francisco Sérgio da Silva',
          'Aline Cristina Santiago Soares',
          'Marcos Roberto da Costa',
          'Nilo Fernandes da Silva',
          'Maria Vilaneide de Jesus',
          'Maria Ourelina de Souza Chaves',
          'Maria Sauny Santiago da Silva'
        ],
        deliberacoes: [
          'Apresentação de vídeo institucional sobre a nova mudança estrutural da Câmara do FUNDEB.',
          'Conferência das pastas de notas fiscais, recibos e extratos bancários e aprovação unânime das contas de Julho/2026 (Receita FUNDEB R$ 5.135.420,24; VAAT R$ 4.125.172,59; VAAF R$ 3.018.482,10; VAAR R$ 0,00; Rendimentos R$ 163.358,31; Total Receitas R$ 12.442.433,24; Despesas Gerais R$ 16.326.036,08; Saldo em 31/07/2026 R$ 17.841.083,51).'
        ],
        statusAuditoria: 'PENDENTE DE CONFERÊNCIA — paridade com a Contadoria não verificada.',
        divergenciaDetectada: null,
        transcricaoResumo: 'Aos 23 dias do mês de setembro de 2026, às 14h, na sede do CMER, após exibição de vídeo sobre a Câmara do FUNDEB e exame detalhado das pastas comprobatórias, os conselheiros aprovaram por unanimidade a prestação de contas de Julho de 2026.'
      },
      {
        id: 'ata-set-2026',
        mesesCobertos: [9],
        competenciaLabel: 'Setembro / 2026',
        arquivo: 'ATA CACS-FUNDEB SETEMBRO 2026.docx',
        paginas: 0,
        statusDocumento: 'attached',
        dataReuniao: '18 de novembro de 2026, às 14h00',
        localReuniao: 'Sede do CMER — Rua Dr. José Ramalho, nº 1472, Russas - CE',
        presidenta: 'Francisca Celma Rodrigues',
        contador: 'Francisco Hélio Barbosa da Silva',
        redacao: 'Antonio Janielle Nogueira Pinheiro (Secretário do CMER)',
        conselheirosPresentes: [],
        deliberacoes: [
          'Apreciação e aprovação do balancete do FUNDEB referente a setembro de 2026.',
          'Receitas: FUNDEB R$ 5.789.702,56; VAAT R$ 4.543.694,43; VAAF R$ 3.275.863,56; VAAR R$ 0,00; rendimentos R$ 147.908,21; total R$ 13.757.168,76.',
          'Despesas gerais de setembro: R$ 12.702.875,50. Saldo em 30/09/2026: R$ 20.320.116,30.',
          'A documentação comprobatória foi disponibilizada e conferida pelos conselheiros; as dúvidas foram esclarecidas pelo contador.'
        ],
        statusAuditoria: 'DADOS EXTRAÍDOS — AGUARDANDO CONFERÊNCIA HUMANA',
        divergenciaDetectada: null,
        transcricaoResumo: 'Ata de prestação de contas de setembro/2026. Reunião ordinária em 18/11/2026, às 14h, na sede do CMER, presidida por Francisca Celma Rodrigues, com apresentação do contador Francisco Hélio Barbosa da Silva e redação de Antonio Janielle Nogueira Pinheiro. O balancete de setembro foi aprovado; receitas totalizaram R$ 13.757.168,76, despesas gerais R$ 12.702.875,50 e saldo em 30/09/2026 R$ 20.320.116,30. A Ata não discrimina os valores de despesas 70% e 30%.'
      },
      createPendingAtaAttachment(8, {
        deliberacoes: [
          'Demonstrativo da Contadoria (Receitas R$ 13.931.900,02 | Despesas R$ 12.507.160,49 | Saldo R$ 19.265.823,04) e Recibo SIOPE 4º Bimestre (Nº 452189-3) já se encontram anexados.',
          'Pendente apenas o upload do arquivo PDF da Ata assinada referente à apreciação do mês de Agosto/2026.'
        ],
        transcricaoResumo: 'Competência Agosto/2026 aguardando upload da Ata oficial assinada pelos conselheiros do CACS-FUNDEB.'
      }),
      createPendingAtaAttachment(10, {
        deliberacoes: [
          'Demonstrativo oficial de outubro/2026 e recibo SIOPE do 5º bimestre já constam na base.',
          'Aguardando anexação da Ata assinada da reunião de prestação de contas de Outubro/2026.'
        ],
        transcricaoResumo: 'Competência Outubro/2026: prestação de contas e SIOPE cadastrados; Ata de aprovação ainda não anexada.'
      })
    ];

    let appState = null;

    function buildRealRussasDataset() {
      const sampleContadoria = {
        1: { receitaFundeb: 6512439.01, complementoVAAT: 9821879.14, complementoVAAF: 7061890.12, complementoVAAR: 0.00, outrasReceitas: 78226.88, aplicacoes: 35971.39, saldoMes: 17599801.68, despesasMes: 5910604.86, saldoAcumulado: 19934764.68, aplicacao30: 376348.19, aplicacao70: 3692159.08 },
        2: { receitaFundeb: 7051352.01, complementoVAAT: 3026870.83, complementoVAAF: 2135852.70, complementoVAAR: 0.00, outrasReceitas: 0.00, aplicacoes: 163349.22, saldoMes: 3181147.69, despesasMes: 9196277.07, saldoAcumulado: 23115912.37, aplicacao30: 1696482.10, aplicacao70: 5674773.51 },
        3: { receitaFundeb: 5570564.45, complementoVAAT: 3302040.91, complementoVAAF: 2330021.13, complementoVAAR: 0.00, outrasReceitas: 0.00, aplicacoes: 218201.23, saldoMes: 783227.25, despesasMes: 10637600.47, saldoAcumulado: 23899139.62, aplicacao30: 1384169.01, aplicacao70: 7213096.60 },
        4: { receitaFundeb: 5844401.18, complementoVAAT: 3644693.47, complementoVAAF: 2702357.49, complementoVAAR: 0.00, outrasReceitas: 2552.90, aplicacoes: 185635.12, saldoMes: -4452341.28, despesasMes: 16831981.44, saldoAcumulado: 19446798.34, aplicacao30: 6607494.11, aplicacao70: 8561257.37 },
        5: { receitaFundeb: 6292132.08, complementoVAAT: 3856841.03, complementoVAAF: 2845986.72, complementoVAAR: 0.00, outrasReceitas: 0.00, aplicacoes: 156335.62, saldoMes: 463731.44, despesasMes: 12687564.01, saldoAcumulado: 19910529.78, aplicacao30: 2675784.00, aplicacao70: 8459940.66 },
        6: { receitaFundeb: 7000746.26, complementoVAAT: 4125172.59, complementoVAAF: 3018482.10, complementoVAAR: 0.00, outrasReceitas: 0.00, aplicacoes: 168211.77, saldoMes: 477006.15, despesasMes: 13835606.57, saldoAcumulado: 20387535.93, aplicacao30: 2714639.24, aplicacao70: 9222318.78 },
        7: { receitaFundeb: 5135420.24, complementoVAAT: 4125172.59, complementoVAAF: 3018482.10, complementoVAAR: 0.00, outrasReceitas: 0.00, aplicacoes: 163358.31, saldoMes: -2546452.42, despesasMes: 16326036.08, saldoAcumulado: 17841083.51, aplicacao30: 4560598.31, aplicacao70: 10151260.46 },
        8: { receitaFundeb: 6173588.73, complementoVAAT: 4399733.95, complementoVAAF: 3219714.24, complementoVAAR: 0.00, outrasReceitas: 0.00, aplicacoes: 138863.10, saldoMes: 1424739.53, despesasMes: 12507160.49, saldoAcumulado: 19265823.04, aplicacao30: 2154524.26, aplicacao70: 8401626.09 },
        10: { receitaFundeb: 5403933.79, complementoVAAT: 4543688.81, complementoVAAF: 3262724.23, complementoVAAR: 0.00, outrasReceitas: 0.00, aplicacoes: 162437.11, saldoMes: 3315496.29, despesasMes: 10057287.65, saldoAcumulado: 23635612.59, aplicacao30: 2180815.14, aplicacao70: 6494731.77 }
      };

      const sampleAtas = {};
      Object.keys(sampleContadoria).forEach(m => {
        const c = sampleContadoria[m];
        const mNum = Number(m);
        if (mNum === 10) return;
        const ataMeta = OFFICIAL_ATAS_ATTACHMENTS_2026.find(a => a.mesesCobertos.includes(mNum));
        const despesasAta = mNum === 4 ? 10831981.44 : c.despesasMes;

        sampleAtas[m] = {
          ...c,
          despesasMes: despesasAta,
          dataReuniao: ataMeta ? ataMeta.dataReuniao : `${String(mNum).padStart(2, '0')}/2026`,
          deliberacao: mNum === 8
            ? 'Aguardando anexação da Ata assinada de Agosto/2026 (Contadoria e SIOPE 4º Bim. já conferidos)'
            : (mNum === 4
                ? 'Aprovada em Ata de 16/06/2026 (com necessidade de Errata no valor das despesas de R$ 10.831.981,44 para R$ 16.831.981,44)'
                : `Aprovada por unanimidade na reunião ordinária (${ataMeta ? ataMeta.dataReuniao : ''})`),
          observacoes: ataMeta
            ? `${ataMeta.arquivo} • Presidenta: ${ataMeta.presidenta} • Contador: ${ataMeta.contador}.`
            : 'Registrado em Ata.'
        };
      });
      sampleAtas[9] = {
        receitaFundeb: 5789702.56,
        complementoVAAT: 4543694.43,
        complementoVAAF: 3275863.56,
        complementoVAAR: 0.00,
        outrasReceitas: 0.00,
        aplicacoes: 147908.21,
        saldoMes: 1054293.26,
        despesasMes: 12702875.50,
        saldoAcumulado: 20320116.30,
        aplicacao30: null,
        aplicacao70: null,
        dadosParciais: true,
        dataReuniao: '18 de novembro de 2026, às 14h00',
        deliberacao: 'Aprovada pelos conselheiros presentes; a Ata não discrimina as despesas entre 70% e 30%.',
        observacoes: 'ATA CACS-FUNDEB SETEMBRO 2026.docx • Presidenta: Francisca Celma Rodrigues • Contador: Francisco Hélio Barbosa da Silva.'
      };

      const samplePareceres = {};
      Object.keys(sampleContadoria).forEach(m => {
        const mNum = Number(m);
        const nomeMes = MESES[mNum - 1].nome;
        const c = sampleContadoria[m];
        const ataMeta = OFFICIAL_ATAS_ATTACHMENTS_2026.find(a => a.mesesCobertos.includes(mNum));
        const totalRec = c.receitaFundeb + c.complementoVAAT + c.complementoVAAF + c.complementoVAAR + c.outrasReceitas + c.aplicacoes;
        const pct70 = totalRec > 0 ? ((c.aplicacao70 / totalRec) * 100).toFixed(2).replace('.', ',') : '0,00';

        if (mNum === 4) {
          samplePareceres[m] = `PARECER TÉCNICO MENSAL Nº 04/2026 — CACS-FUNDEB / CMER DE RUSSAS - CE\n\nCompetência Analisada: Abril de 2026\nReferência Documental: Prestação de Contas FUNDEB Abril/2026 (Contadoria) e Ata da Reunião Ordinária de 16/06/2026 (ATA CACS-FUNDEB MÊS DE ABRIL.pdf).\n\n1. ANÁLISE FINANCEIRA E CONFORMIDADE LEGAL (LEI Nº 14.113/2020):\nNo mês de Abril/2026, o Município de Russas - CE auferiu Receita Total do FUNDEB de ${formatBRL(totalRec)} (sendo R$ 5.844.401,18 de transferências ordinárias, R$ 3.644.693,47 de Complemento VAAT, R$ 2.702.357,49 de Complemento VAAF, R$ 2.552,90 de Outras Restituições e R$ 185.635,12 de rendimentos bancários). As despesas com remuneração dos profissionais da educação básica (70%) somaram ${formatBRL(c.aplicacao70)} (${pct70}% da receita mensal) e as despesas de MDE (30%) totalizaram ${formatBRL(c.aplicacao30)}, encerrando o período com saldo conciliado de ${formatBRL(c.saldoAcumulado)}.\n\n2. RESSALVA DE ERRO MATERIAL NA LAVRATURA DA ATA:\nNo cruzamento automatizado entre o Demonstrativo da Contadoria e a Ata de 16/06/2026, verificou-se que a Ata consignou o montante de R$ 10.831.981,44 a título de Despesas Gerais de Abril, divergindo em exatos R$ 6.000.000,00 do total efetivamente executado no balancete contábil (R$ 16.831.981,44 = R$ 8.561.257,37 [70%] + R$ 6.607.494,11 [30%] + R$ 1.663.229,96 [Extraorçamentárias]), embora o Saldo Final em 30/04/2026 (R$ 19.446.798,34) esteja perfeitamente conciliado. Recomenda-se o registro de Errata / Apostilamento na Ata subsequente.\n\n3. CONCLUSÃO DO PARECER:\nOpina-se pela APROVAÇÃO COM RESSALVA DE APOSTILAMENTO DA ATA da prestação de contas de Abril/2026.`;
        } else if (mNum === 8) {
          samplePareceres[m] = `PARECER TÉCNICO MENSAL Nº 08/2026 — CACS-FUNDEB / CMER DE RUSSAS - CE\n\nCompetência analisada: Agosto de 2026.\nReferência documental: Prestação de Contas FUNDEB Agosto/2026 (Contadoria), DAF Banco do Brasil e Recibo SIOPE 4º Bimestre/2026 (nº 452189-3).\n\n1. ANÁLISE FINANCEIRA E INDICADORES SIOPE (4º BIMESTRE):\nEm Agosto/2026, a Receita Total do FUNDEB alcançou ${formatBRL(totalRec)}, com aplicação de ${formatBRL(c.aplicacao70)} na remuneração dos profissionais do magistério (70%), ${formatBRL(c.aplicacao30)} nas demais ações de MDE (30%) e saldo financeiro informado em 31/08/2026 de ${formatBRL(c.saldoAcumulado)}. Conforme o recibo SIOPE nº 452189-3, os indicadores informados são: Educação Infantil VAAT 55,79%, Fomento ETI 4,51%, Magistério 65,33% e MDE 19,64%. A conferência de metodologia, base de cálculo e documento de origem continua necessária.\n\n2. PENDÊNCIA DOCUMENTAL:\nA Ata assinada referente à apreciação de Agosto/2026 não está anexada. Não há, portanto, evidência cadastrada da deliberação do Conselho para esta competência.\n\n3. CONCLUSÃO PRELIMINAR:\nPENDENTE DE CONFERÊNCIA. Este texto resume os dados cadastrados e não declara regularidade nem aprovação pelo Conselho.`;
        } else if (mNum === 10) {
          samplePareceres[m] = `PARECER TÉCNICO MENSAL Nº 10/2026 — CACS-FUNDEB / CMER DE RUSSAS - CE\n\nCompetência analisada: Outubro de 2026.\nReferência documental: Prestação de Contas FUNDEB Outubro/2026, resumo financeiro (página 2), demonstrativo DAF Banco do Brasil e recibo SIOPE do 5º bimestre (página 7).\n\n1. ANÁLISE FINANCEIRA:\nA receita total do FUNDEB foi de ${formatBRL(totalRec)}, com despesas de 70% de ${formatBRL(c.aplicacao70)}, despesas de 30% de ${formatBRL(c.aplicacao30)} e saldo final em 31/10/2026 de ${formatBRL(c.saldoAcumulado)}. O saldo final confere com o saldo anterior acrescido das receitas e deduzido das despesas.\n\n2. PENDÊNCIA DOCUMENTAL:\nA Ata assinada da reunião de apreciação de Outubro/2026 ainda não foi anexada; portanto, não há cruzamento Contadoria × Ata nem deliberação do Conselho registrada para esta competência.\n\n3. CONCLUSÃO:\nEste texto é uma síntese técnica dos dados contábeis cadastrados e não declara aprovação pelo Conselho.`;
        } else {
          samplePareceres[m] = `PARECER TÉCNICO MENSAL Nº ${String(mNum).padStart(2, '0')}/2026 — CACS-FUNDEB / CMER DE RUSSAS - CE\n\nCompetência analisada: ${nomeMes} de 2026.\n\n1. DADOS CADASTRADOS:\nA base do aplicativo registra Receita Total de ${formatBRL(totalRec)}, despesas com profissionais da educação (70%) de ${formatBRL(c.aplicacao70)} (${pct70}% da receita usada neste cálculo), demais despesas de MDE (30%) de ${formatBRL(c.aplicacao30)} e saldo informado de ${formatBRL(c.saldoAcumulado)}. Os valores são transcritos dos registros cadastrados e precisam ser conferidos com os documentos oficiais de origem; esta síntese não representa validação independente nem demonstra, por si só, a paridade com a Ata ou com extratos bancários.\n\n2. REFERÊNCIA E DELIBERAÇÃO:\n${ataMeta ? `O cadastro indica como referência a Ata “${ataMeta.arquivo}”, reunião de ${ataMeta.dataReuniao}. A existência dessa referência não comprova, por si só, o conteúdo integral da deliberação nem a aprovação das contas.` : 'Não há Ata de reunião cadastrada para esta competência; a deliberação do Conselho não está confirmada.'}\n\n3. CONCLUSÃO PRELIMINAR:\nPENDENTE DE CONFERÊNCIA. Este texto resume registros do aplicativo, não declara paridade contábil, regularidade legal nem aprovação pelo Conselho. A confirmação depende da conferência dos documentos oficiais, cálculos, fontes e deliberações aplicáveis.`;
        }
      });

      return { sampleContadoria, sampleAtas, samplePareceres };
    }

    function getDefaultState() {
      const { sampleContadoria, sampleAtas, samplePareceres } = buildRealRussasDataset();
      return {
        instituicao: {
          municipio: 'Prefeitura Municipal de Russas - CE',
          secretaria: 'Secretaria Municipal da Educação - SEMED / CMER',
          conselho: 'CACS-FUNDEB — Câmara de Acompanhamento e Controle Social',
          exercicio: '2026',
          presidente: 'Francisca Celma Rodrigues Pereira',
          adminNome: 'Antonio Janielle Nogueira Pinheiro',
          adminCargo: 'Secretário do CMER',
          adminAssinaturaImg: '',
          timbradoImg: 'assets/PAPEL-TIMBRADO-CMER-2026.png',
          timbradoModo: 'letterhead'
        },
        signedDocsRegistry: {},
        anexosOficiais: JSON.parse(JSON.stringify(OFFICIAL_PDF_ATTACHMENTS_2026)),
        siopeBimestres: JSON.parse(JSON.stringify(OFFICIAL_SIOPE_BIMESTRES_2026)),
        siopeRelatorios: [],
        rreoRelatorios: JSON.parse(JSON.stringify(OFFICIAL_RREO_REPORTS_2026)),
        rreoComparativoIA: '',
        rreoComparativoVersion: 0,
        rreoComparativoManual: false,
        documentQuality: {},
        documentHistory: [],
        atasAnexadas: JSON.parse(JSON.stringify(OFFICIAL_ATAS_ATTACHMENTS_2026)),
        contadoria: sampleContadoria,
        atas: sampleAtas,
        pareceresMensais: samplePareceres,
        parecerAnual: '',
        relatorioCruzadoIA: '',
        balanceteIA: ''
      };
    }
