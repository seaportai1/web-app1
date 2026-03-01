const Stat = ({ label, value, highlight }) => (
  <div className="bg-gray-50 border border-gray-200 rounded p-3">
    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">{label}</p>
    <p className={`text-lg font-bold font-mono ${highlight ? 'text-red-600' : 'text-gray-800'}`}>
      {value}
    </p>
  </div>
);

const SummaryStats = ({ analysisResult, filename }) => {
  const {
    n, xBar, stdDev, min, max, range,
    i_UCL, i_LCL, mrBar, mr_UCL,
    points,
  } = analysisResult;

  const ooCount = points.filter((p) => p.isOutOfControl).length;
  const ooPercent = ((ooCount / n) * 100).toFixed(1);

  const fmt = (v) => (v == null ? 'N/A' : v.toFixed(4));

  return (
    <div className="card">
      <h3 className="text-base font-semibold text-gray-800 mb-4">Summary Statistics</h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
        <Stat label="Data Points"    value={n} />
        <Stat label="Out of Control" value={`${ooCount} (${ooPercent}%)`} highlight={ooCount > 0} />
        <Stat label="Mean (X̄)"      value={fmt(xBar)} />
        <Stat label="Std Dev (σ̂)"    value={fmt(stdDev)} />
        <Stat label="Range"          value={fmt(range)} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Stat label="Min"    value={fmt(min)} />
        <Stat label="Max"    value={fmt(max)} />
        <Stat label="I UCL"  value={fmt(i_UCL)} />
        <Stat label="I LCL"  value={fmt(i_LCL)} />
        <Stat label="MR̄"     value={fmt(mrBar)} />
        <Stat label="MR UCL" value={fmt(mr_UCL)} />
      </div>

      {filename && (
        <p className="mt-3 text-xs text-gray-400">File: {filename}</p>
      )}
    </div>
  );
};

export default SummaryStats;
