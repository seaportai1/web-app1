/**
 * Calculate the percentile of a sorted array
 * @param {number[]} sortedArray - Sorted array of numbers
 * @param {number} percentile - Percentile to calculate (0-100)
 * @returns {number} The value at the given percentile
 */
function calculatePercentile(sortedArray, percentile) {
  if (sortedArray.length === 0) return 0;
  if (sortedArray.length === 1) return sortedArray[0];

  const index = (percentile / 100) * (sortedArray.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const weight = index - lower;

  if (lower === upper) {
    return sortedArray[lower];
  }

  return sortedArray[lower] * (1 - weight) + sortedArray[upper] * weight;
}

/**
 * Detect outliers in a numeric array using the IQR method
 * @param {number[]} values - Array of numeric values
 * @param {number} multiplier - IQR multiplier (default 1.5, range 1.0-3.0)
 * @returns {Object} Object containing Q1, Q3, IQR, bounds, outlier indices, and statistics
 */
export function detectOutliers(values, multiplier = 1.5) {
  // Filter out non-numeric, null, and empty values
  const numericValues = values
    .map((val, index) => ({ value: val, originalIndex: index }))
    .filter(({ value }) => {
      return value !== '' && value !== null && !isNaN(Number(value));
    })
    .map(({ value, originalIndex }) => ({
      value: Number(value),
      originalIndex,
    }));

  // If not enough data points, return early
  if (numericValues.length < 4) {
    return {
      q1: null,
      q3: null,
      iqr: null,
      lowerBound: null,
      upperBound: null,
      outlierIndices: [],
      outlierCount: 0,
      median: null,
      min: null,
      max: null,
      totalValues: numericValues.length,
    };
  }

  // Sort values for percentile calculation
  const sorted = [...numericValues].sort((a, b) => a.value - b.value);
  const sortedValues = sorted.map((item) => item.value);

  // Calculate quartiles
  const q1 = calculatePercentile(sortedValues, 25);
  const q3 = calculatePercentile(sortedValues, 75);
  const median = calculatePercentile(sortedValues, 50);
  const iqr = q3 - q1;

  // Calculate bounds
  const lowerBound = q1 - multiplier * iqr;
  const upperBound = q3 + multiplier * iqr;

  // Find outliers
  const outlierIndices = [];
  const outliers = [];

  numericValues.forEach(({ value, originalIndex }) => {
    if (value < lowerBound || value > upperBound) {
      outlierIndices.push(originalIndex);
      outliers.push(value);
    }
  });

  return {
    q1,
    q3,
    iqr,
    lowerBound,
    upperBound,
    median,
    min: sortedValues[0],
    max: sortedValues[sortedValues.length - 1],
    outlierIndices,
    outlierCount: outlierIndices.length,
    outliers,
    totalValues: numericValues.length,
  };
}

/**
 * Detect outliers across all numeric columns in a dataset
 * @param {Array<Object>} data - Array of row objects
 * @param {string[]} numericColumns - Array of column names that contain numeric data
 * @param {number} multiplier - IQR multiplier (default 1.5, range 1.0-3.0)
 * @returns {Object} Object with outlier data for each column and summary statistics
 */
export function detectOutliersInDataset(data, numericColumns, multiplier = 1.5) {
  const results = {};
  let totalOutliers = 0;

  numericColumns.forEach((column) => {
    const values = data.map((row) => row[column]);
    const outlierData = detectOutliers(values, multiplier);
    results[column] = outlierData;
    totalOutliers += outlierData.outlierCount;
  });

  return {
    columnResults: results,
    totalOutliers,
    multiplier,
    analyzedColumns: numericColumns.length,
  };
}
