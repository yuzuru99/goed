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
    reasoning: sum.reasoning + item.reasoning,
    cancelled: sum.cancelled + (item.cancelled || 0)
  }), { elapsedMs: 0, input: 0, output: 0, reasoning: 0, cancelled: 0 });
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function pageTime(ms) {
  return ms === null ? '—' : ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms} ms`;
}

function overview({ step5, textbook, step5Photos, textbookPhotos, metrics }) {
  const rows = (side, photos) => [...side.pages, ...photos.pages];
  const step5Rows = rows(step5, step5Photos);
  const textbookRows = rows(textbook, textbookPhotos);
  const perfectRules = (items) => {
    const eligible = items.filter((row) => row.total > 0 && ['fits', 'nearly'].includes(row.outcome));
    return `${eligible.filter((row) => row.hit === row.total).length}/${eligible.length}`;
  };
  const correctClaims = (claims) => `${claims.filter((claim) => claim.correct).length}/${claims.length}`;
  const times = (items) => items.map((row) => row.elapsedMs).filter((value) => Number.isFinite(value));
  const step5Times = step5Rows.map((row) => metrics.get(row.id)?.elapsedMs).filter(Number.isFinite);
  return [
    '## Overview', '',
    '| Measure | Step 5 | Textbook |', '|---|---:|---:|',
    `| Rule pages: every next answer predicted | ${perfectRules(step5Rows)} | ${perfectRules(textbookRows)} |`,
    `| No-rule or all-right pages called correctly | ${correctClaims(step5.claims)} | ${correctClaims(textbook.claims)} |`,
    `| Median page time | ${pageTime(median(step5Times))} | ${pageTime(median(times(textbookRows)))} |`,
    `| Longest page time | ${pageTime(step5Times.length ? Math.max(...step5Times) : null)} | ${pageTime(times(textbookRows).length ? Math.max(...times(textbookRows)) : null)} |`, ''
  ];
}

export function renderReport({ step5, textbook, step5Photos, textbookPhotos, metrics, incomplete, message, photosPending = false }) {
  if (message) return `# Goed comparison\n\n${message}\n`;
  const lines = [
    '# Goed comparison', '',
    ...overview({ step5, textbook, step5Photos, textbookPhotos, metrics }),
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
  lines.push('', '## Photos', '');
  if (photosPending) {
    lines.push('Second set: pending.', '');
  } else {
    lines.push(
      '| Reading | Count |', '|---|---:|',
      `| Exact | ${step5Photos.reading.exact} |`,
      `| Misread | ${step5Photos.reading.misread} |`,
      `| Misread, marked | ${step5Photos.reading.marked} |`,
      `| Misread, not marked | ${step5Photos.reading.unmarked} |`,
      `| Right answers marked for nothing | ${step5Photos.reading.rightMarked} |`, '',
      '| From the photo to next wrong answers | Step 5 | Textbook |', '|---|---:|---:|',
      `| Nobody looking at the reading | ${step5Photos.next.hit}/${step5Photos.next.total} (${percent(step5Photos.next.hit, step5Photos.next.total)}) | ${textbookPhotos.next.hit}/${textbookPhotos.next.total} (${percent(textbookPhotos.next.hit, textbookPhotos.next.total)}) |`,
      `| Adult settled only marked answers | ${step5Photos.next.settledHit}/${step5Photos.next.total} (${percent(step5Photos.next.settledHit, step5Photos.next.total)}) | ${textbookPhotos.next.settledHit}/${textbookPhotos.next.total} (${percent(textbookPhotos.next.settledHit, textbookPhotos.next.total)}) |`, '',
      'The textbook list cannot read a photo, so it was given the perfect reading.', '');
  }
  lines.push(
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
    `${allUsage.cancelled} ${allUsage.cancelled === 1 ? 'question was' : 'questions were'} cancelled; the service may bill tokens written before cancellation, which are not available in the saved replies.`, '',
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
    lines.push(`- **${row.id} reading**: ${row.misread} misread answer(s), ${row.marked} marked and ${row.unmarked} not marked; the uncorrected reading scored ${row.hit}/${row.total}.`);
  }
  if (!wrong) lines.push('- None.');
  if (incomplete.length) lines.push('', '## Incomplete saved pages', '', ...incomplete.map((item) => `- ${item}`));
  lines.push('');
  return lines.join('\n');
}
