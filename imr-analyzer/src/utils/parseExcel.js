import * as XLSX from 'xlsx';

const MAX_FILE_SIZE = 16 * 1024 * 1024; // 16 MB

/**
 * Validate file before parsing
 */
export function validateFile(file) {
  if (!file) return 'No file selected';
  if (file.size > MAX_FILE_SIZE) return `File exceeds 16 MB limit (${(file.size / 1024 / 1024).toFixed(1)} MB)`;
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['xlsx', 'xls', 'xlsm'].includes(ext)) return 'Unsupported format. Use .xlsx, .xls, or .xlsm';
  return null;
}

/**
 * Read file as ArrayBuffer
 */
function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Parse Excel file using SheetJS
 * Returns { sheetNames, rows, headers }
 */
export async function parseExcel(file, sheetIdentifier = null) {
  const buffer = await readFile(file);
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });

  if (!workbook.SheetNames.length) throw new Error('File contains no sheets');

  // Resolve sheet
  let sheetName;
  if (sheetIdentifier === null || sheetIdentifier === '') {
    sheetName = workbook.SheetNames[0];
  } else if (!isNaN(Number(sheetIdentifier))) {
    const idx = Number(sheetIdentifier);
    if (idx < 0 || idx >= workbook.SheetNames.length)
      throw new Error(`Sheet index ${idx} does not exist (file has ${workbook.SheetNames.length} sheet(s))`);
    sheetName = workbook.SheetNames[idx];
  } else {
    if (!workbook.SheetNames.includes(sheetIdentifier))
      throw new Error(`Sheet "${sheetIdentifier}" not found. Available: ${workbook.SheetNames.join(', ')}`);
    sheetName = sheetIdentifier;
  }

  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: null, raw: false });

  if (!rows.length) throw new Error(`Sheet "${sheetName}" is empty`);

  const headers = Object.keys(rows[0]);

  return { sheetNames: workbook.SheetNames, sheetName, rows, headers };
}

/**
 * Detect date columns by scanning first 10 rows
 */
export function detectDateColumns(rows, headers) {
  return headers.filter((h) => {
    const sample = rows.slice(0, 10).map((r) => r[h]).filter((v) => v != null);
    return sample.some((v) => {
      if (v instanceof Date) return true;
      if (typeof v === 'string') {
        return !isNaN(Date.parse(v)) && /\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/.test(v);
      }
      return false;
    });
  });
}

/**
 * Detect numeric columns (>50% parseable numbers, not a date column)
 */
export function detectNumericColumns(rows, headers, dateColumns = []) {
  return headers.filter((h) => {
    if (dateColumns.includes(h)) return false;
    const vals = rows.map((r) => r[h]).filter((v) => v != null && v !== '');
    if (!vals.length) return false;
    const numericCount = vals.filter((v) => !isNaN(parseFloat(v))).length;
    return numericCount / vals.length > 0.5;
  });
}

/**
 * Extract value array from a column, skipping null/non-numeric
 * Returns [{ index, date, value }]
 */
export function extractColumnData(rows, valueColumn, dateColumn = null) {
  const result = [];
  rows.forEach((row, i) => {
    const raw = row[valueColumn];
    const num = parseFloat(raw);
    if (raw == null || raw === '' || isNaN(num)) return;

    let date = null;
    if (dateColumn && row[dateColumn] != null) {
      const d = row[dateColumn];
      date = d instanceof Date ? d : new Date(d);
      if (isNaN(date.getTime())) date = null;
    }

    result.push({ index: i, rowNumber: i + 1, date, value: num, rawRow: row });
  });
  return result;
}
