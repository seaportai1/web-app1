import { useState, useEffect } from 'react';
import FileUpload from './FileUpload';
import RulesToggle from './RulesToggle';
import { RULE_DEFINITIONS } from '../utils/westernElectricRules';
import {
  parseExcel,
  detectDateColumns,
  detectNumericColumns,
} from '../utils/parseExcel';

const DEFAULT_RULES = RULE_DEFINITIONS.filter((r) => r.enabled).map((r) => r.id);

const ConfigForm = ({ onAnalyze, isAnalyzing }) => {
  const [file, setFile] = useState(null);
  const [sheet, setSheet] = useState('');
  const [dateCol, setDateCol] = useState('');
  const [valueCol, setValueCol] = useState('');
  const [enabledRules, setEnabledRules] = useState(DEFAULT_RULES);
  const [parseResult, setParseResult] = useState(null);
  const [parseError, setParseError] = useState(null);
  const [isParsing, setIsParsing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // Auto-parse file when selected
  useEffect(() => {
    if (!file) return;
    setParseResult(null);
    setParseError(null);
    setIsParsing(true);
    parseExcel(file, sheet || null)
      .then((res) => {
        setParseResult(res);
        // Auto-detect columns
        const dateCols = detectDateColumns(res.rows, res.headers);
        const numCols = detectNumericColumns(res.rows, res.headers, dateCols);
        if (!dateCol && dateCols.length) setDateCol(dateCols[0]);
        if (!valueCol && numCols.length) setValueCol(numCols[0]);
      })
      .catch((e) => setParseError(e.message))
      .finally(() => setIsParsing(false));
  }, [file]); // only re-parse when file changes

  const validate = () => {
    const errs = {};
    if (!file) errs.file = 'Please select a file';
    if (!valueCol.trim()) errs.valueCol = 'Value column is required';
    setFieldErrors(errs);
    return !Object.keys(errs).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setParseError(null);
      // Re-parse with current sheet choice
      const res = await parseExcel(file, sheet || null);
      onAnalyze({
        file,
        parseResult: res,
        dateColumn: dateCol.trim() || null,
        valueColumn: valueCol.trim(),
        enabledRules,
      });
    } catch (err) {
      setParseError(err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card space-y-6">
      <h2 className="text-lg font-semibold text-gray-800">Upload &amp; Configure</h2>

      {/* File upload */}
      <div>
        <FileUpload
          onFileSelected={(f) => { setFile(f); setFieldErrors({}); }}
          selectedFile={file}
        />
        {fieldErrors.file && (
          <p className="text-xs text-red-600 mt-1">{fieldErrors.file}</p>
        )}
        {isParsing && (
          <p className="text-xs text-blue-600 mt-1 animate-pulse">Reading file…</p>
        )}
        {parseError && (
          <p className="text-xs text-red-600 mt-1 font-medium">⚠ {parseError}</p>
        )}
      </div>

      {/* Config fields */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="label">
            Sheet <span className="text-gray-400 font-normal normal-case text-xs">(optional — default: first)</span>
          </label>
          <input
            className="input"
            placeholder="e.g. Sheet1 or 0"
            value={sheet}
            onChange={(e) => setSheet(e.target.value)}
          />
          {parseResult && (
            <p className="text-xs text-gray-400 mt-1">
              Available: {parseResult.sheetNames.join(', ')}
            </p>
          )}
        </div>

        <div>
          <label className="label">
            Date Column <span className="text-gray-400 font-normal normal-case text-xs">(optional — auto-detected)</span>
          </label>
          <input
            className="input"
            placeholder="e.g. Date"
            value={dateCol}
            onChange={(e) => setDateCol(e.target.value)}
          />
          {parseResult && (
            <p className="text-xs text-gray-400 mt-1">
              Columns: {parseResult.headers.slice(0, 5).join(', ')}{parseResult.headers.length > 5 ? '…' : ''}
            </p>
          )}
        </div>

        <div>
          <label className="label">
            Value Column <span className="text-gray-400 font-normal normal-case text-xs">(optional — auto-detected)</span>
          </label>
          <input
            className={`input ${fieldErrors.valueCol ? 'border-red-400' : ''}`}
            placeholder="e.g. Measurement"
            value={valueCol}
            onChange={(e) => setValueCol(e.target.value)}
          />
          {fieldErrors.valueCol && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.valueCol}</p>
          )}
        </div>
      </div>

      {/* Rules toggle */}
      <RulesToggle enabledRules={enabledRules} onChange={setEnabledRules} />

      {/* Submit */}
      <button
        type="submit"
        disabled={!file || isAnalyzing || isParsing}
        className="btn-primary flex items-center gap-2"
      >
        {isAnalyzing ? (
          <>
            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Analyzing…
          </>
        ) : (
          '▶ Run Analysis'
        )}
      </button>
    </form>
  );
};

export default ConfigForm;
