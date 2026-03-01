const CSVMetadata = ({ metadata }) => {
  if (!metadata) return null;

  return (
    <div className="bg-card-bg border border-border-default rounded-lg p-6 mb-6">
      <h3 className="text-lg font-semibold text-text-primary mb-4">
        File Information
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-input-bg rounded-md p-4">
          <p className="text-xs text-text-secondary mb-1">Filename</p>
          <p className="text-sm text-text-primary font-medium truncate">
            {metadata.filename}
          </p>
        </div>

        <div className="bg-input-bg rounded-md p-4">
          <p className="text-xs text-text-secondary mb-1">Total Rows</p>
          <p className="text-2xl text-accent-primary font-bold">
            {metadata.rowCount.toLocaleString()}
          </p>
        </div>

        <div className="bg-input-bg rounded-md p-4">
          <p className="text-xs text-text-secondary mb-1">Total Columns</p>
          <p className="text-2xl text-accent-primary font-bold">
            {metadata.columnCount}
          </p>
        </div>

        <div className="bg-input-bg rounded-md p-4">
          <p className="text-xs text-text-secondary mb-1">Numeric Columns</p>
          <p className="text-2xl text-accent-success font-bold">
            {metadata.numericColumns.length}
          </p>
        </div>
      </div>

      {metadata.numericColumns.length > 0 && (
        <div className="mt-4 p-4 bg-input-bg rounded-md">
          <p className="text-xs text-text-secondary mb-2">
            Numeric Columns Detected:
          </p>
          <div className="flex flex-wrap gap-2">
            {metadata.numericColumns.map((col) => (
              <span
                key={col}
                className="px-3 py-1 bg-accent-success/20 text-accent-success text-sm rounded-full font-mono"
              >
                {col}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CSVMetadata;
