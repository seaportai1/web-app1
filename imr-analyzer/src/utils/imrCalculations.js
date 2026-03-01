/**
 * I-MR Control Chart Calculations
 * Based on Western Electric Statistical Quality Control standards.
 *
 * Individual Chart:
 *   CL  = X̄ = mean of all values
 *   UCL = X̄ + 2.66 × MR̄
 *   LCL = X̄ − 2.66 × MR̄
 *
 * Moving Range Chart:
 *   MRᵢ  = |Xᵢ − Xᵢ₋₁|
 *   MR̄   = mean of all MR values
 *   UCL  = 3.267 × MR̄
 *   LCL  = 0
 *
 * Constants: d2 = 1.128 (n=2), so 3/d2 ≈ 2.66; D4 = 3.267 (n=2)
 */

const D2 = 1.128;
const I_SIGMA_FACTOR = 3 / D2;   // ≈ 2.6596 → commonly rounded to 2.66
const MR_UCL_FACTOR  = 3.267;    // D4 for n=2

/**
 * Calculate mean
 */
function mean(arr) {
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

/**
 * Calculate standard deviation (population)
 */
function stddev(arr, avg) {
  const mu = avg ?? mean(arr);
  return Math.sqrt(arr.reduce((s, v) => s + (v - mu) ** 2, 0) / arr.length);
}

/**
 * Run I-MR calculations on an array of data points
 * @param {Array<{value: number, date: Date|null, rowNumber: number}>} dataPoints
 * @returns {Object} Full analysis result
 */
export function calculateIMR(dataPoints) {
  if (!dataPoints || dataPoints.length < 2) {
    throw new Error('At least 2 data points are required for I-MR analysis');
  }

  const values = dataPoints.map((d) => d.value);
  const n = values.length;

  // --- Individual chart ---
  const xBar = mean(values);
  const sigma = stddev(values, xBar);

  // Moving ranges
  const movingRanges = [null]; // first point has no MR
  for (let i = 1; i < n; i++) {
    movingRanges.push(Math.abs(values[i] - values[i - 1]));
  }

  const mrValues = movingRanges.slice(1); // exclude null
  const mrBar = mean(mrValues);

  // Control limits – Individual chart
  const i_UCL = xBar + I_SIGMA_FACTOR * mrBar;
  const i_LCL = xBar - I_SIGMA_FACTOR * mrBar;

  // 1-sigma and 2-sigma zones (for Western Electric rules)
  const sigmaEst = mrBar / D2; // estimated process sigma
  const i_UCL1 = xBar + sigmaEst;
  const i_LCL1 = xBar - sigmaEst;
  const i_UCL2 = xBar + 2 * sigmaEst;
  const i_LCL2 = xBar - 2 * sigmaEst;

  // Control limits – MR chart
  const mr_UCL = MR_UCL_FACTOR * mrBar;
  const mr_LCL = 0;

  // Build point-level data
  const points = dataPoints.map((d, i) => ({
    index: i,
    rowNumber: d.rowNumber,
    date: d.date,
    value: d.value,
    movingRange: movingRanges[i],
  }));

  // Summary statistics
  const min = Math.min(...values);
  const max = Math.max(...values);

  return {
    points,
    n,
    // I-chart
    xBar,
    sigma: sigmaEst,
    i_UCL,
    i_LCL,
    i_UCL1,
    i_LCL1,
    i_UCL2,
    i_LCL2,
    // MR-chart
    mrBar,
    mr_UCL,
    mr_LCL,
    // Summary
    min,
    max,
    range: max - min,
    stdDev: sigma,
  };
}
