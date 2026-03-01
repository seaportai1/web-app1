import { exportExcel, exportCSV } from '../utils/exportUtils';

const DownloadButtons = ({ analysisResult, filename }) => {
  const ooCount = analysisResult.points.filter((p) => p.isOutOfControl).length;

  return (
    <div className="card">
      <h3 className="text-base font-semibold text-gray-800 mb-3">Download Results</h3>
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => exportExcel(analysisResult, filename)}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          📊 Download Excel
        </button>
        <button
          onClick={() => exportCSV(analysisResult, filename)}
          disabled={ooCount === 0}
          className="btn-secondary flex items-center gap-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
        >
          📄 Download CSV (Flagged Points)
          {ooCount > 0 && <span className="badge-danger">{ooCount}</span>}
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-400">
        Excel includes: raw data, all calculations, flagged points, and summary statistics.
      </p>
    </div>
  );
};

export default DownloadButtons;
