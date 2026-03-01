import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  Cell,
  ComposedChart,
  Line,
} from 'recharts';

const OutlierCharts = ({ outlierData }) => {
  if (!outlierData) return null;

  const { columnResults } = outlierData;
  const columns = Object.keys(columnResults);

  // Prepare data for outlier count bar chart
  const outlierCountData = columns.map((column) => ({
    column,
    outlierCount: columnResults[column].outlierCount,
    totalValues: columnResults[column].totalValues,
  }));

  // Prepare data for box plots
  const boxPlotData = columns.map((column) => {
    const stats = columnResults[column];
    return {
      column,
      min: stats.min,
      q1: stats.q1,
      median: stats.median,
      q3: stats.q3,
      max: stats.max,
      lowerBound: stats.lowerBound,
      upperBound: stats.upperBound,
      outliers: stats.outliers || [],
    };
  });

  // Custom tooltip styling
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-table-hover border border-border-default p-3 rounded-md shadow-lg">
          <p className="text-text-primary font-medium mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm text-text-primary">
              <span style={{ color: entry.color }}>{entry.name}: </span>
              {typeof entry.value === 'number'
                ? entry.value.toFixed(2)
                : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Outlier Count Bar Chart */}
      <div className="bg-card-bg border border-border-default rounded-lg p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Outlier Count by Column
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={outlierCountData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3E" />
            <XAxis
              dataKey="column"
              tick={{ fill: '#8B8FA8', fontSize: 12 }}
              stroke="#2A2D3E"
            />
            <YAxis
              tick={{ fill: '#8B8FA8', fontSize: 12 }}
              stroke="#2A2D3E"
              label={{
                value: 'Outlier Count',
                angle: -90,
                position: 'insideLeft',
                fill: '#8B8FA8',
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="outlierCount" name="Outliers">
              {outlierCountData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.outlierCount > 0 ? '#FF4C4C' : '#4F8EF7'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Box Plot Approximation */}
      <div className="bg-card-bg border border-border-default rounded-lg p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Box Plot Distribution
        </h3>
        <div className="space-y-6">
          {boxPlotData.map((columnData, columnIndex) => (
            <div key={columnData.column}>
              <h4 className="text-sm font-medium text-text-primary mb-3 font-mono">
                {columnData.column}
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <ComposedChart
                  layout="vertical"
                  data={[columnData]}
                  margin={{ left: 20, right: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3E" />
                  <XAxis
                    type="number"
                    tick={{ fill: '#8B8FA8', fontSize: 11 }}
                    stroke="#2A2D3E"
                  />
                  <YAxis
                    type="category"
                    dataKey="column"
                    tick={{ fill: '#8B8FA8', fontSize: 11 }}
                    stroke="#2A2D3E"
                  />
                  <Tooltip content={<CustomTooltip />} />

                  {/* Whiskers (min to Q1, Q3 to max) */}
                  <Bar
                    dataKey={(d) => [d.min, d.max]}
                    fill="transparent"
                    stroke="#4F8EF7"
                    strokeWidth={2}
                    barSize={2}
                  />

                  {/* Box (Q1 to Q3) */}
                  <Bar
                    dataKey={(d) => [d.q1, d.q3]}
                    fill="#4F8EF7"
                    fillOpacity={0.3}
                    stroke="#4F8EF7"
                    strokeWidth={2}
                    barSize={30}
                  />

                  {/* Median line */}
                  <Scatter
                    dataKey="median"
                    fill="#3ECF8E"
                    shape="cross"
                    legendType="none"
                  />

                  {/* Bounds markers */}
                  <Line
                    type="monotone"
                    dataKey="lowerBound"
                    stroke="#FF4C4C"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                    dot={false}
                    legendType="none"
                  />
                  <Line
                    type="monotone"
                    dataKey="upperBound"
                    stroke="#FF4C4C"
                    strokeWidth={1}
                    strokeDasharray="5 5"
                    dot={false}
                    legendType="none"
                  />
                </ComposedChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-2 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-accent-primary/30 border border-accent-primary"></div>
                  <span className="text-text-secondary">IQR (Q1-Q3)</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-accent-success"></div>
                  <span className="text-text-secondary">Median</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-8 h-0.5 border-t border-accent-warning border-dashed"></div>
                  <span className="text-text-secondary">Outlier Bounds</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OutlierCharts;
