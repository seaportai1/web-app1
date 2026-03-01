import { useState } from 'react';
import ConfigForm from './components/ConfigForm';
import SummaryStats from './components/SummaryStats';
import { IndividualChart, MovingRangeChart } from './components/ControlCharts';
import OutOfControlTable from './components/OutOfControlTable';
import DownloadButtons from './components/DownloadButtons';
import { extractColumnData } from './utils/parseExcel';
import { calculateIMR } from './utils/imrCalculations';
import { applyRules, buildOutOfControlPoints } from './utils/westernElectricRules';

function App() {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisFilename, setAnalysisFilename] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async ({ file, parseResult, dateColumn, valueColumn, enabledRules }) => {
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      // Validate value column exists
      if (!parseResult.headers.includes(valueColumn)) {
        throw new Error(
          `Column "${valueColumn}" not found. Available columns: ${parseResult.headers.join(', ')}`
        );
      }
      if (dateColumn && !parseResult.headers.includes(dateColumn)) {
        throw new Error(
          `Date column "${dateColumn}" not found. Available columns: ${parseResult.headers.join(', ')}`
        );
      }

      // Extract data points
      const dataPoints = extractColumnData(parseResult.rows, valueColumn, dateColumn);

      if (dataPoints.length < 10) {
        throw new Error(
          `Need at least 10 numeric values — found only ${dataPoints.length} in column "${valueColumn}"`
        );
      }

      const missingCount = parseResult.rows.length - dataPoints.length;
      if (missingCount / parseResult.rows.length > 0.2) {
        console.warn(`Warning: ${missingCount} rows skipped (missing/non-numeric in "${valueColumn}")`);
      }

      // Run I-MR calculations
      const calc = calculateIMR(dataPoints);

      // Apply Western Electric rules
      const violations = applyRules(calc, enabledRules);

      // Build annotated points
      const annotatedPoints = buildOutOfControlPoints(calc, violations);

      setAnalysisResult({ ...calc, points: annotatedPoints });
      setAnalysisFilename(file.name);

      // Scroll to results
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const ooCount = analysisResult?.points.filter((p) => p.isOutOfControl).length ?? 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-brand text-white py-4 px-6 shadow-md">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📈</span>
            <div>
              <h1 className="text-xl font-bold leading-tight">I-MR Control Chart Analyzer</h1>
              <p className="text-blue-200 text-sm">
                Upload time-series data → detect out-of-control points → download results
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 space-y-6">

        {/* Config form */}
        <ConfigForm onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />

        {/* Global error */}
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg p-4 text-sm font-medium">
            ⚠ {error}
          </div>
        )}

        {/* Results */}
        {analysisResult && (
          <section id="results" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800">Analysis Results</h2>
              {ooCount > 0
                ? <span className="badge-danger text-sm px-3 py-1">{ooCount} out-of-control point{ooCount !== 1 ? 's' : ''}</span>
                : <span className="badge-success text-sm px-3 py-1">Process in control</span>
              }
            </div>

            <SummaryStats analysisResult={analysisResult} filename={analysisFilename} />

            <div className="card space-y-2">
              <IndividualChart analysisResult={analysisResult} />
              <MovingRangeChart analysisResult={analysisResult} />
            </div>

            <OutOfControlTable analysisResult={analysisResult} />
            <DownloadButtons analysisResult={analysisResult} filename={analysisFilename} />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-100 border-t border-gray-200 py-3 px-6 text-center text-xs text-gray-400">
        I-MR Control Chart Analyzer — Western Electric Rules (±3σ Rule 1 + Rules 2–8) · v1.0
      </footer>
    </div>
  );
}

export default App;
