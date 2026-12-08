'use strict';

// Abas principais: Geral (as 3 carteiras juntas), Carro e objetivos, Reserva.
// A carteira de longo prazo usa a aba "Longo prazo" (o antigo Diagnóstico).

function tabelaCaixa(ativos) {
  if (!ativos.length) return '<p class="dica">Nenhum ativo nesta carteira. Na aba Carteira, edite o ativo e escolha a carteira certa.</p>';
  return `<div class="tabela-wrap"><table>
    <thead><tr><th>Ativo</th><th class="num">Aplicado</th><th class="num">Saldo</th><th class="num">Rendeu</th></tr></thead>
    <tbody>${ativos.sort((a, b) => valorAtivo(b) - valorAtivo(a)).map((a) => {
      const v = valorAtivo(a), c = custoAtivo(a), r = c ? (v / c - 1) * 100 : 0;
      return `<tr><td><strong>${esc(a.nome)}</strong>${a.travado ? '<br><span class="motivo">sem liquidez</span>' : ''}</td>
        <td class="num">${fmt(c)}</td><td class="num">${fmt(v)}</td><td class="num ${r >= 0 ? 'pos' : 'neg'}">${r >= 0 ? '+' : ''}${pct(r, 2)}</td></tr>`;
    }).join('')}</tbody>
  </table></div>
  <p class="dica">Saldos de renda fixa não se atualizam sozinhos: edite na aba Carteira com o valor do Investidor10 ou do banco.</p>`;
}

function cardProjecaoObjetivos() {
  const proj = projetarObjetivos();
  if (!proj.length) return '';
  return `<div class="card">
    <h2>Rumo aos objetivos</h2>
    ${proj.map((p) => {
      const prog = Math.min(100, (p.inicio / p.o.valor) * 100);
      return `<div class="barra-linha" style="margin-top:12px">
        <div class="cab"><span><strong>${esc(p.o.nome)}</strong> · ${fmt(p.o.valor)} em ${mesBRCurto(p.o.data)}</span><span class="num">${p.n} meses</span></div>
        <div class="trilho"><div class="preench" style="width:${prog}%;background:var(--serie-1)"></div></div>
        <p class="dica" style="margin-top:4px">${p.chega ? `<span class="ok">No caminho:</span> aportando ${fmt(p.o.aporte || 0)}/mês, chega a ~${fmt(p.futuro)}.`
          : `<span class="neg">Faltaria ~${fmt(p.o.valor - p.futuro)}</span> (chega a ~${fmt(p.futuro)}). Para fechar, aporte ~${fmt(p.necessario)}/mês (hoje: ${fmt(p.o.aporte || 0)}), ou adie a data, ou ajuste o valor.`}
          Onde aplicar: ${veiculoObjetivo(p.n)}</p>
      </div>`;
    }).join('')}
    <p class="dica">Rendimento estimado de ${pct(taxaLiquidaMes() * 100, 2)} ao mês líquido (Selic de ${f2(cenario().selic)}% com IR de 15%).</p>
  </div>`;
}

function renderGeral() {
  const el = $('#geral-conteudo');
  if (!el) return;
  const lp = totais(), ob = totais(ativosObjetivos()), rs = totais(reservas());
  const total = lp.total + ob.total + rs.total;
  if (!total) {
    el.innerHTML = `<div class="card"><h2>Comece por aqui</h2><ol class="limpa">
      <li>Cadastre seus investimentos na aba <a href="#" data-ir="carteira">Carteira</a> (ou importe um backup).</li>
      <li>Responda o questionário na aba <a href="#" data-ir="perfil">Perfil</a>.</li></ol></div>`;
    return;
  }
  const custo = lp.custo + ob.custo + rs.custo;
  const res = total - custo;
  const sinais = typeof semaforo === 'function' && estado.perfil ? semaforo() : [];
  const n = (cor) => sinais.filter((x) => x.cor === cor).length;
  const mes = new Date().toISOString().slice(0, 7);
  const apObj = typeof aporteObjetivosNoMes === 'function' ? aporteObjetivosNoMes(mes) : aporteObjetivoAtual();
  const apLongo = typeof fasesRenda === 'function' && fasesRenda().length ? aporteLongoFase(mes) : (estado.meta?.aporte || 0);
  const proj = projetarObjetivos()[0];
  const cartao = (id, titulo, t, extra) => `<a href="#" data-ir="${id}" class="kpi kpi-link">
    <div class="rotulo">${titulo}</div><div class="valor">${fmt(t.total)}</div>
    <div class="motivo">${pct(total ? (t.total / total) * 100 : 0)} do total · ${extra}</div></a>`;
  el.innerHTML = `
    ${typeof cardLembretes === 'function' ? cardLembretes() : ''}
    <div class="card">
      <h2>Patrimônio total: ${fmt(total)}</h2>
      <p style="margin-top:0">Aplicado ${fmt(custo)} · <span class="${res >= 0 ? 'pos' : 'neg'}">${res >= 0 ? '+' : ''}${fmt(res)} (${pct(custo ? (res / custo) * 100 : 0, 2)})</span></p>
      <div class="barra-empilhada">
        <span style="width:${(lp.total / total) * 100}%;background:var(--serie-1)"></span>
        <span style="width:${(ob.total / total) * 100}%;background:var(--alerta)"></span>
        <span style="width:${(rs.total / total) * 100}%;background:var(--serie-2)"></span>
      </div>
      <div class="resumo" style="margin-top:12px">
        ${cartao('diagnostico', '<span style="color:var(--serie-1)">●</span> Longo prazo', lp, n('amarelo') + n('vermelho') ? `${n('vermelho') + n('amarelo')} sinal(is) de venda` : `${n('verde')} com prioridade de compra`)}
        ${cartao('objetivos', '<span style="color:var(--alerta)">●</span> Carro e objetivos', ob, proj ? `${esc(proj.o.nome)}: ${pct(Math.min(100, (proj.inicio / proj.o.valor) * 100))} de ${fmt(proj.o.valor)}` : 'sem objetivo')}
        ${cartao('reserva', '<span style="color:var(--serie-2)">●</span> Reserva', rs, estado.metaReserva ? `${pct(Math.min(100, (rs.total / estado.metaReserva) * 100))} da meta` : 'emergências')}
      </div>
    </div>
    <div class="card">
      <h2>Este mês</h2>
      <ul class="limpa">
        <li><strong>Objetivos:</strong> ${apObj ? `${fmt(apObj)} para ${esc(proj?.o.nome || 'os objetivos')} (CDB ou Tesouro Selic)` : 'nenhum aporte programado'}.</li>
        <li><strong>Longo prazo:</strong> ${apLongo ? `${fmt(apLongo)} + proventos` : 'só os proventos'}, nos ativos que o Plano de ação indicar.</li>
        ${n('amarelo') + n('vermelho') ? `<li><strong>Vendas:</strong> ${n('vermelho') + n('amarelo')} ativo(s) na regra de venda. Veja em <a href="#" data-ir="diagnostico">Longo prazo</a>.</li>` : '<li><strong>Vendas:</strong> nenhuma.</li>'}
      </ul>
      <div class="linha-botoes"><a href="#" data-ir="plano" class="btn">Gerar o plano do mês</a><a href="#" data-ir="rotina" class="btn sec">Rotina</a></div>
    </div>`;
}

function renderObjetivosAba() {
  const el = $('#objetivos-resumo');
  if (!el) return;
  const t = totais(ativosObjetivos());
  el.innerHTML = `<div class="resumo">
      <div class="kpi"><div class="rotulo">Carteira de objetivos</div><div class="valor">${fmt(t.total)}</div><div class="motivo">aplicado ${fmt(t.custo)}</div></div>
      <div class="kpi"><div class="rotulo">Rendeu</div><div class="valor pos">${fmt(t.total - t.custo)}</div></div>
    </div>
    ${cardProjecaoObjetivos()}
    <div class="card"><h2>Onde está o dinheiro</h2>${tabelaCaixa(ativosObjetivos())}</div>`;
}

function renderReservaAba() {
  const el = $('#reserva-conteudo');
  if (!el) return;
  const t = totais(reservas());
  const meta = estado.metaReserva || 0;
  const f = typeof faseNoMes === 'function' ? faseNoMes(new Date().toISOString().slice(0, 7)) : null;
  const gasto = f ? (f.aluguel || 0) + (f.custo || 0) : 0;
  el.innerHTML = `<div class="resumo">
      <div class="kpi"><div class="rotulo">Reserva de emergência</div><div class="valor">${fmt(t.total)}</div><div class="motivo">aplicado ${fmt(t.custo)}</div></div>
      ${meta ? `<div class="kpi"><div class="rotulo">Meta</div><div class="valor">${fmt(meta)}</div><div class="motivo">${t.total >= meta ? '<span class="ok">completa</span>' : `faltam ${fmt(meta - t.total)}`}</div></div>` : ''}
      ${gasto ? `<div class="kpi"><div class="rotulo">Cobre</div><div class="valor">${f1(t.total / gasto)} meses</div><div class="motivo">de gastos de ${fmt(gasto)}/mês</div></div>` : ''}
    </div>
    ${meta ? `<div class="card"><div class="trilho"><div class="preench" style="width:${Math.min(100, (t.total / meta) * 100)}%;background:var(--serie-2)"></div></div></div>` : ''}
    <div class="card"><h2>Onde está o dinheiro</h2>${tabelaCaixa(reservas())}
      <p class="dica">Só para imprevistos: liquidez diária, sem risco. Não entra na alocação nem nas vendas sugeridas. Usou? Reponha antes de voltar a aportar no longo prazo.</p></div>
    <div class="card"><h2>Meta da reserva</h2>
      <form id="form-meta-reserva" class="grade-form">
        <label>Meta (R$)<input id="meta-reserva" type="number" min="0" step="500" value="${meta || ''}"></label>
        <div class="acoes-form"><button class="btn sec" type="submit">Salvar</button></div>
      </form>
      <p class="dica">Referência: 3 a 6 meses de gastos (6 quando tiver aluguel e família).</p></div>`;
}

function renderVisoes() {
  renderGeral();
  renderObjetivosAba();
  renderReservaAba();
}

document.addEventListener('submit', (e) => {
  if (e.target.id === 'form-meta-reserva') setTimeout(renderVisoes);
});

renderVisoes();
