// Redraw archived aggregate values only; no estimation or model calls.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const source = readFileSync(root + 'reproduction/data/main/figure3_heldout_results.csv', 'utf8');
function csv(text) {
  const rows = []; let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') { if (quoted && text[i + 1] === '"') { field += '"'; i++; } else quoted = !quoted; }
    else if (!quoted && (ch === ',' || ch === '\n')) { row.push(field); field = ''; if (ch === '\n') { rows.push(row); row = []; } }
    else if (ch !== '\r') field += ch;
  }
  if (field || row.length) rows.push([...row, field]);
  const keys = rows.shift(); return rows.map(values => Object.fromEntries(keys.map((key, i) => [key, values[i]])));
}
const all = csv(source);
const categories = ['selected_1', 'none', 'complete'];
const families = ['Public goods', 'Bargaining', 'Generalized 11–20'];
const titles = ['Public-goods games', 'Multi-party bargaining', 'Generalized 11–20'];
const labels = ['Leading one-feature', 'No profile', 'Complete profile'];
const colors = ['#397eae', '#778590', '#318369'];
const selected = families.flatMap(family => categories.map(category => {
  const row = all.find(row => row.family === family && row.category === category);
  if (!row || !['alignment', 'ci_low', 'ci_high'].every(key => Number.isFinite(Number(row[key])))) throw Error('Missing or invalid archived result');
  return row;
}));
writeFileSync(root + 'site/assets/validation-source.csv', [Object.keys(selected[0]).join(','), ...selected.map(row => Object.values(row).map(value => /[,"\n]/.test(value) ? '"' + value.replaceAll('"','""') + '"' : value).join(','))].join('\n') + '\n');
function render(mobile) {
  const w = mobile ? 360 : 1080, h = mobile ? 660 : 300;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title desc"><title id="title">Distributional alignment under new experimental designs</title><desc id="desc">Archived point estimates and 95% bootstrap intervals. Higher is better. Leading one-feature profiles, no profile, and complete profiles are compared. Zero is the uninformed reference and 100 the human sampling benchmark.</desc><style>text{font-family:Arial,Helvetica,sans-serif;fill:#182630}.muted{fill:#53616d}</style>`;
  families.forEach((family, index) => {
    const ox = mobile ? 0 : index * 360, oy = mobile ? index * 220 : 0;
    const x = value => ox + 144 + (Number(value) + 30) / 130 * 185;
    svg += `<text x="${ox + 12}" y="${oy + 26}" font-size="17" font-weight="600">${titles[index]}</text>`;
    for (const tick of [0,50,100]) svg += `<line x1="${x(tick)}" x2="${x(tick)}" y1="${oy + 45}" y2="${oy + 176}" stroke="#e2e7eb" ${tick === 100 ? 'stroke-dasharray="3 3"' : ''}/><text x="${x(tick)}" y="${oy + 196}" font-size="12" text-anchor="middle" class="muted">${tick}</text>`;
    categories.forEach((category, j) => {
      const row = selected[index * 3 + j], y = oy + 66 + j * 48;
      svg += `<text x="${ox + 12}" y="${y + 4}" font-size="13" ${j === 0 ? 'font-weight="600"' : ''}>${labels[j]}</text><line x1="${x(row.ci_low)}" x2="${x(row.ci_high)}" y1="${y}" y2="${y}" stroke="${colors[j]}" stroke-width="2"/><line x1="${x(row.ci_low)}" x2="${x(row.ci_low)}" y1="${y-4}" y2="${y+4}" stroke="${colors[j]}"/><line x1="${x(row.ci_high)}" x2="${x(row.ci_high)}" y1="${y-4}" y2="${y+4}" stroke="${colors[j]}"/><circle cx="${x(row.alignment)}" cy="${y}" r="5" fill="${colors[j]}"/><text x="${x(row.alignment)}" y="${y-10}" text-anchor="middle" font-size="12" font-weight="600">${Number(row.alignment).toFixed(1).replace('-', '−')}</text>`;
    });
    if (!mobile) svg += `<text x="${ox + 12}" y="237" font-size="12" class="muted">${['250 games','24 cohorts · 48 games','884 payoff designs'][index]}</text>`;
  });
  if (!mobile) svg += '<text x="540" y="280" text-anchor="middle" font-size="13" class="muted">Normalized distributional-alignment score · higher is better</text>';
  svg += '</svg>\n'; return svg;
}
writeFileSync(root + 'site/assets/validation.svg', render(false));
writeFileSync(root + 'site/assets/validation-mobile.svg', render(true));
