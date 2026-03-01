const OutlierControls = ({
  iqrMultiplier,
  setIqrMultiplier,
  onDetectOutliers,
  isDetecting,
  outlierData,
}) => {
  return (
    <div className="bg-card-bg border border-border-default rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-text-primary mb-4">
        Outlier Detection
      </h3>

      <div className="space-y-4">
        {/* IQR Multiplier Slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-text-primary">
              IQR Multiplier
            </label>
            <span className="text-sm font-mono text-accent-primary font-bold">
              {iqrMultiplier.toFixed(1)}
            </span>
          </div>

          <input
            type="range"
            min="1.0"
            max="3.0"
            step="0.1"
            value={iqrMultiplier}
            onChange={(e) => setIqrMultiplier(Number(e.target.value))}
            disabled={isDetecting}
            className="w-full h-2 bg-input-bg rounded-lg appearance-none cursor-pointer accent-accent-primary disabled:opacity-50 disabled:cursor-not-allowed"
          />

          <div className="flex justify-between text-xs text-text-secondary mt-1">
            <span>1.0 (More outliers)</span>
            <span>3.0 (Fewer outliers)</span>
          </div>

          <p className="text-xs text-text-secondary mt-2">
            Standard IQR method uses 1.5. Lower values detect more outliers,
            higher values detect fewer.
          </p>
        </div>

        {/* Detect Button */}
        <button
          onClick={onDetectOutliers}
          disabled={isDetecting}
          className="w-full bg-button-primary hover:bg-button-hover text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isDetecting ? (
            <>
              <div className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              Detecting Outliers...
            </>
          ) : outlierData ? (
            'Rerun Detection'
          ) : (
            'Detect Outliers'
          )}
        </button>

        {/* Summary Badge */}
        {outlierData && !isDetecting && (
          <div className="mt-4 p-4 bg-accent-warning/10 border border-accent-warning/30 rounded-md">
            <p className="text-sm text-accent-warning font-medium">
              Found {outlierData.totalOutliers} outlier
              {outlierData.totalOutliers !== 1 ? 's' : ''} across{' '}
              {outlierData.analyzedColumns} numeric column
              {outlierData.analyzedColumns !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutlierControls;
