import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { RULE_DEFINITIONS } from './westernElectricRules';

const fmtDate = (d) => d ? d.toLocaleDateString() : '';
const fmt4 = (v) => (v == null ? '' : Number(v.toFixed(4)));

/**
 * Export full results to Excel workbook with 3 sheets:
 *   1. Data + Calculations
 *   2. Out-of-Control Points
 *   3. Summary Statistics
 */
export function exportExcel(analysisResult, filename = 'analysis') {
  const { points, xBar, stdDev, min, max, range,
          i_UCL, i_LCL, mrBar, mr_UCL, mr_LCL,
          i_UCL1, i_LCL1, i_UCL2, i_LCL2, n } = analysisResult;

  // --- Sheet 1: Data + Calculations ---
  const dataRows = points.map((p) => ({
    'Point #':          p.rowNumber,
    'Date':             fmtDate(p.date),
    'Value (I)':        fmt4(p.value),
    'Moving Range (MR)': p.movingRange == null ? '' : fmt4(p.movingRange),
    'Mean (CL)':        fmt4(xBar),
    'UCL (I)':          fmt4(i_UCL),
    'LCL (I)':          fmt4(i_LCL),
    'MR UCL':           fmt4(mr_UCL),
    'Out of Control':   p.isOutOfControl ? 'YES' : 'no',
    'Rules Violated':   p.rulesViolated.map((r) => `Rule ${r}`).join(', '),
  }));

  // --- Sheet 2: Out-of-Control Points ---
  const ooRows = points.filter((p) => p.isOutOfControl).map((p) => ({
    'Point #':        p.rowNumber,
    'Date':           fmtDate(p.date),
    'Value':          fmt4(p.value),
    'Deviation':      fmt4(p.deviation),
    'Limit Violated': p.limitViolated ?? '',
    'Rules Violated': p.rulesViolated.map((r) => {
      const def = RULE_DEFINITIONS.find((d) => d.id === r);
      return def ? `Rule ${r}: ${def.description}` : `Rule ${r}`;
    }).join('; '),
  }));

  // --- Sheet 3: Summary ---
  const summaryRows = [
    { Metric: 'File',              Value: filename },
    { Metric: 'Data Points (n)',   Value: n },
    { Metric: 'Out-of-Control',    Value: points.filter((p) => p.isOutOfControl).length },
    { Metric: 'Mean (X̄)',          Value: fmt4(xBar) },
    { Metric: 'Estimated Sigma',   Value: fmt4(stdDev) },
    { Metric: 'Min',               Value: fmt4(min) },
    { Metric: 'Max',               Value: fmt4(max) },
    { Metric: 'Range',             Value: fmt4(range) },
    { Metric: 'I UCL',             Value: fmt4(i_UCL) },
    { Metric: 'I LCL',             Value: fmt4(i_LCL) },
    { Metric: 'MR̄',                Value: fmt4(mrBar) },
    { Metric: 'MR UCL',            Value: fmt4(mr_UCL) },
    { Metric: 'MR LCL',            Value: fmt4(mr_LCL) },
    { Metric: '±1σ Upper',         Value: fmt4(i_UCL1) },
    { Metric: '±1σ Lower',         Value: fmt4(i_LCL1) },
    { Metric: '±2σ Upper',         Value: fmt4(i_UCL2) },
    { Metric: '±2σ Lower',         Value: fmt4(i_LCL2) },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dataRows),    'Data + Calculations');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(ooRows),      'Out-of-Control Points');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Summary Statistics');

  const base = filename.replace(/\.[^.]+$/, '');
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), `${base}_imr_results.xlsx`);
}

/**
 * Export only the out-of-control points as CSV
 */
export function exportCSV(analysisResult, filename = 'analysis') {
  const ooPoints = analysisResult.points.filter((p) => p.isOutOfControl);
  const headers = ['Point #', 'Date', 'Value', 'Deviation', 'Limit Violated', 'Rules Violated'];

  const rows = ooPoints.map((p) => [
    p.rowNumber,
    fmtDate(p.date),
    fmt4(p.value),
    fmt4(p.deviation),
    p.limitViolated ?? '',
    p.rulesViolated.map((r) => `Rule ${r}`).join('; '),
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const base = filename.replace(/\.[^.]+$/, '');
  saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${base}_flagged_points.csv`);
}
