const OutlierSummary = ({ outlierData }) => {
  if (!outlierData) return null;

  const { columnResults } = outlierData;
  const columns = Object.keys(columnResults);

  return (
    <div className="bg-card-bg border border-border-default rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-text-primary mb-4">
        Outlier Statistics
      </h3>

      <div className="space-y-4">
        {columns.map((columnName) => {
          const stats = columnResults[columnName];

          return (
            <div
              key={columnName}
              className="bg-input-bg border border-input-border rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-text-primary font-mono">
                  {columnName}
                </h4>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    stats.outlierCount > 0
                      ? 'bg-accent-warning/20 text-accent-warning'
                      : 'bg-accent-success/20 text-accent-success'
                  }`}
                >
                  {stats.outlierCount} outlier{stats.outlierCount !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                <div>
                  <p className="text-xs text-text-secondary mb-1">Q1</p>
                  <p className="text-sm font-mono text-text-primary font-medium">
                    {stats.q1?.toFixed(2) ?? 'N/A'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary mb-1">Q3</p>
                  <p className="text-sm font-mono text-text-primary font-medium">
                    {stats.q3?.toFixed(2) ?? 'N/A'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary mb-1">IQR</p>
                  <p className="text-sm font-mono text-accent-primary font-bold">
                    {stats.iqr?.toFixed(2) ?? 'N/A'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary mb-1">Lower Bound</p>
                  <p className="text-sm font-mono text-text-primary font-medium">
                    {stats.lowerBound?.toFixed(2) ?? 'N/A'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary mb-1">Upper Bound</p>
                  <p className="text-sm font-mono text-text-primary font-medium">
                    {stats.upperBound?.toFixed(2) ?? 'N/A'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-border-default">
                <div>
                  <p className="text-xs text-text-secondary mb-1">Min</p>
                  <p className="text-sm font-mono text-text-primary">
                    {stats.min?.toFixed(2) ?? 'N/A'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary mb-1">Median</p>
                  <p className="text-sm font-mono text-text-primary">
                    {stats.median?.toFixed(2) ?? 'N/A'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-text-secondary mb-1">Max</p>
                  <p className="text-sm font-mono text-text-primary">
                    {stats.max?.toFixed(2) ?? 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OutlierSummary;
