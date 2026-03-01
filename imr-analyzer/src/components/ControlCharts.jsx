import Plot from 'react-plotly.js';

const CHART_COLORS = {
  data:     '#3B82F6',
  mean:     '#10B981',
  limits:   '#EF4444',
  outlier:  '#DC2626',
  mrData:   '#8B5CF6',
};

const baseLayout = {
  paper_bgcolor: 'transparent',
  plot_bgcolor:  '#FAFAFA',
  font:  { family: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', size: 12, color: '#374151' },
  margin: { t: 40, r: 20, b: 50, l: 60 },
  xaxis: { gridcolor: '#E5E7EB', showgrid: true, zeroline: false },
  yaxis: { gridcolor: '#E5E7EB', showgrid: true, zeroline: false },
  legend: { orientation: 'h', y: -0.15 },
  hovermode: 'x unified',
};

const config = {
  responsive: true,
  displayModeBar: true,
  modeBarButtonsToRemove: ['select2d', 'lasso2d'],
  displaylogo: false,
};

/**
 * Build x-axis labels: date if available, else 1-based index
 */
function xLabels(points) {
  return points.map((p) =>
    p.date ? p.date.toLocaleDateString() : String(p.index + 1)
  );
}

function hLine(x, y, name, color, dash = 'dash', width = 1.5) {
  return {
    type: 'scatter',
    mode: 'lines',
    x,
    y: x.map(() => y),
    name,
    line: { color, dash, width },
    hoverinfo: 'name+y',
  };
}

export const IndividualChart = ({ analysisResult }) => {
  const { points, xBar, i_UCL, i_LCL } = analysisResult;
  const xs = xLabels(points);
  const values = points.map((p) => p.value);

  // Split into normal vs out-of-control
  const normX = [], normY = [], ooX = [], ooY = [];
  points.forEach((p, i) => {
    if (p.isOutOfControl) { ooX.push(xs[i]); ooY.push(p.value); }
    else                   { normX.push(xs[i]); normY.push(p.value); }
  });

  const traces = [
    // Data line (all points)
    {
      type: 'scatter', mode: 'lines+markers',
      x: xs, y: values,
      name: 'Individual (I)',
      line:   { color: CHART_COLORS.data, width: 1.5 },
      marker: { color: CHART_COLORS.data, size: 5 },
      hovertemplate: 'I=%{y:.4f}<extra></extra>',
    },
    // Out-of-control overlay
    {
      type: 'scatter', mode: 'markers',
      x: ooX, y: ooY,
      name: 'Out of Control',
      marker: { color: CHART_COLORS.outlier, size: 9, symbol: 'circle-open', line: { width: 2 } },
      hovertemplate: 'OOC=%{y:.4f}<extra></extra>',
    },
    hLine(xs, xBar,  'CL (mean)', CHART_COLORS.mean,   'solid', 2),
    hLine(xs, i_UCL, 'UCL',       CHART_COLORS.limits,  'dash'),
    hLine(xs, i_LCL, 'LCL',       CHART_COLORS.limits,  'dash'),
  ];

  const layout = {
    ...baseLayout,
    title: { text: 'Individual (I) Chart', font: { size: 14, weight: 'bold' } },
    yaxis: { ...baseLayout.yaxis, title: { text: 'Value' } },
    xaxis: { ...baseLayout.xaxis, title: { text: 'Observation' } },
  };

  return (
    <Plot
      data={traces}
      layout={layout}
      config={config}
      style={{ width: '100%', height: 380 }}
      useResizeHandler
    />
  );
};

export const MovingRangeChart = ({ analysisResult }) => {
  const { points, mrBar, mr_UCL, mr_LCL } = analysisResult;
  const xs = xLabels(points).slice(1);
  const mrs = points.slice(1).map((p) => p.movingRange);

  const traces = [
    {
      type: 'scatter', mode: 'lines+markers',
      x: xs, y: mrs,
      name: 'Moving Range (MR)',
      line:   { color: CHART_COLORS.mrData, width: 1.5 },
      marker: { color: CHART_COLORS.mrData, size: 5 },
      hovertemplate: 'MR=%{y:.4f}<extra></extra>',
    },
    hLine(xs, mrBar,   'MR̄ (mean)',  CHART_COLORS.mean,  'solid', 2),
    hLine(xs, mr_UCL,  'UCL',        CHART_COLORS.limits, 'dash'),
    hLine(xs, mr_LCL,  'LCL = 0',   CHART_COLORS.limits, 'dot'),
  ];

  const layout = {
    ...baseLayout,
    title: { text: 'Moving Range (MR) Chart', font: { size: 14, weight: 'bold' } },
    yaxis: { ...baseLayout.yaxis, title: { text: 'Moving Range' }, rangemode: 'tozero' },
    xaxis: { ...baseLayout.xaxis, title: { text: 'Observation' } },
  };

  return (
    <Plot
      data={traces}
      layout={layout}
      config={config}
      style={{ width: '100%', height: 320 }}
      useResizeHandler
    />
  );
};
