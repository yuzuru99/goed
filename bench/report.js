function percent(hit, total) {
  return total ? `${(100 * hit / total).toFixed(1)}%` : '—';
}

function money(value) {
  return `$${value.toFixed(value < 0.01 ? 6 : 4)}`;
}

function usageTotals(metrics) {
  return metrics.reduce((sum, item) => ({
    elapsedMs: sum.elapsedMs + item.elapsedMs,
    input: sum.input + item.input,
    output: sum.output + item.output,
    reasoning: sum.reasoning + item.reasoning
  }), { elapsedMs: 0, input: 0, output: 0, reasoning: 0 });
}

export function renderReport({ step5, textbook, step5Photos, textbookPhotos, metrics, incomplete, message }) {
  if (message) return `# Goed comparison\n\n${message}\n`;
  const lines = [
    '# Goed comparison', '',
    'Exact next wrong answers. A page ending `none`, `right`, or `unreadable` predicts nothing.', '',
    '| Kind | Step 5 | Step 5 % | Textbook | Textbook % |',
    '|---|---:|---:|---:|---:|'
  ];
  for (const [name, key] of [['common mistake', 'common'], ['unusual mistake', 'unusual'], ['all rule pages', 'all']]) {
    const a = step5.totals[key];
    const b = textbook.totals[key];
    lines.push(`| ${name} | ${a.hit}/${a.total} | ${percent(a.hit, a.total)} | ${b.hit}/${b.total} | ${percent(b.hit, b.total)} |`);
  }
  lines.push('', '## No-rule and all-right claims', '',
    '| Page | Kind | Step 5 | Step 5 correct | Textbook | Textbook correct |',
    '|---|---|---|---|---|---|');
  const textbookClaims = new Map(textbook.claims.map((item) => [item.id, item]));
  const step5Claims = new Map(step5.claims.map((item) => [item.id, item]));
  for (const id of new Set([...step5Claims.keys(), ...textbookClaims.keys()])) {
    const claim = step5Claims.get(id);
    const other = textbookClaims.get(id);
    const kind = claim?.kind || other?.kind;
    lines.push(`| ${id} | ${kind} | ${claim?.outcome || 'missing'} | ${claim ? (claim.correct ? 'yes' : 'no') : '—'} | ${other?.outcome || 'missing'} | ${other ? (other.correct ? 'yes' : 'no') : '—'} |`);
  }
  lines.push('', '## Photos', '',
    '| Reading | Count |', '|---|---:|',
    `| Exact | ${step5Photos.reading.exact} |`,
    `| Misread | ${step5Photos.reading.misread} |`,
    `| Marked unsure | ${step5Photos.reading.unsure} |`, '',
    '| End-to-end, uncorrected | Step 5 | Textbook |', '|---|---:|---:|',
    `| Next wrong answers | ${step5Photos.next.hit}/${step5Photos.next.total} (${percent(step5Photos.next.hit, step5Photos.next.total)}) | ${textbookPhotos.next.hit}/${textbookPhotos.next.total} (${percent(textbookPhotos.next.hit, textbookPhotos.next.total)}) |`, '',
    '## Per-page time, tokens, and price', '',
    'Step 5 price uses $1.00 per million input and $2.70 per million output tokens, thinking included. Time is the saved request wall time; textbook time is local checking time.', '',
    '| Page | Step 5 outcome | Step 5 score | Step 5 seconds | Input tokens | Output tokens | Reasoning tokens | Step 5 price | Textbook outcome | Textbook score | Textbook ms |',
    '|---|---|---|---:|---:|---:|---:|---:|---|---|---:|');
  const textbookRows = new Map(textbook.pages.map((item) => [item.id, item]));
  const textbookPhotoRows = new Map(textbookPhotos.pages.map((item) => [item.id, item]));
  const listed = new Set();
  for (const row of [...step5.pages, ...step5Photos.pages]) {
    listed.add(row.id);
    const other = textbookRows.get(row.id) || textbookPhotoRows.get(row.id);
    const usage = metrics.get(row.id) || { elapsedMs: 0, input: 0, output: 0, reasoning: 0 };
    const price = usage.input / 1e6 + usage.output * 2.7 / 1e6;
    lines.push(`| ${row.id} | ${row.outcome} | ${row.hit}/${row.total} | ${(usage.elapsedMs / 1000).toFixed(2)} | ${usage.input} | ${usage.output} | ${usage.reasoning} | ${money(price)} | ${other?.outcome || 'missing'} | ${other ? `${other.hit}/${other.total}` : '—'} | ${other?.elapsedMs ?? '—'} |`);
  }
  for (const [id, usage] of metrics) {
    if (listed.has(id)) continue;
    const price = usage.input / 1e6 + usage.output * 2.7 / 1e6;
    lines.push(`| ${id} | incomplete | — | ${(usage.elapsedMs / 1000).toFixed(2)} | ${usage.input} | ${usage.output} | ${usage.reasoning} | ${money(price)} | — | — | — |`);
  }
  const allUsage = usageTotals([...metrics.values()]);
  const totalPrice = allUsage.input / 1e6 + allUsage.output * 2.7 / 1e6;
  const textbookMs = [...textbook.pages, ...textbookPhotos.pages].reduce((sum, row) => sum + row.elapsedMs, 0);
  lines.push(`| **Total** | — | — | **${(allUsage.elapsedMs / 1000).toFixed(2)}** | **${allUsage.input}** | **${allUsage.output}** | **${allUsage.reasoning}** | **${money(totalPrice)}** | — | — | **${textbookMs}** |`, '',
    '## Every page that went wrong', '');
  let wrong = 0;
  const step5Rows = new Map([...step5.pages, ...step5Photos.pages].map((row) => [row.id, row]));
  const textbookRowsAll = new Map([...textbook.pages, ...textbookPhotos.pages].map((row) => [row.id, row]));
  for (const id of new Set([...step5Rows.keys(), ...textbookRowsAll.keys()])) {
    const row = step5Rows.get(id);
    const other = textbookRowsAll.get(id);
    const step5Wrong = row && ((row.total > 0 && row.hit < row.total) || row.misread > 0);
    const textbookWrong = other && ((other.total > 0 && other.hit < other.total) || other.misread > 0);
    if (!step5Wrong && !textbookWrong) continue;
    wrong += 1;
    const describe = (item, name) => item
      ? `${name} ${item.outcome} ${item.hit}/${item.total}${item.misses?.length ? `: ${item.misses.map((miss) => `${miss.q}: expected ${miss.expected}, predicted ${miss.predicted ?? 'nothing'}`).join('; ')}` : ''}`
      : `${name} missing`;
    lines.push(`- **${id}**: ${describe(row, 'Step 5')}. ${describe(other, 'Textbook')}.`);
  }
  for (const id of new Set([...step5Claims.keys(), ...textbookClaims.keys()])) {
    const claim = step5Claims.get(id);
    const other = textbookClaims.get(id);
    if (claim?.correct && other?.correct) continue;
    wrong += 1;
    const kind = claim?.kind || other?.kind;
    lines.push(`- **${id}** (${kind}): Step 5 said ${claim?.outcome || 'missing'}, textbook said ${other?.outcome || 'missing'}; expected ${kind}.`);
  }
  for (const row of step5Photos.pages) {
    if (!row.misread) continue;
    wrong += 1;
    lines.push(`- **${row.id} reading**: ${row.misread} misread answer(s), ${row.unsure} marked unsure; the uncorrected reading scored ${row.hit}/${row.total}.`);
  }
  if (!wrong) lines.push('- None.');
  if (incomplete.length) lines.push('', '## Incomplete saved pages', '', ...incomplete.map((item) => `- ${item}`));
  lines.push('');
  return lines.join('\n');
}
