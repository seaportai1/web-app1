import { describe, it, expect } from 'vitest';
import { detectOutliers, detectOutliersInDataset } from './iqr';

describe('detectOutliers', () => {
  it('should detect outliers using IQR method with default multiplier (1.5)', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 100];
    const result = detectOutliers(values);

    expect(result.outlierCount).toBe(1);
    expect(result.outlierIndices).toContain(9); // Index of 100
    expect(result.q1).toBeDefined();
    expect(result.q3).toBeDefined();
    expect(result.iqr).toBeDefined();
  });

  it('should handle custom IQR multiplier', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 15];

    // With multiplier 1.5, 15 might be an outlier
    const result1 = detectOutliers(values, 1.5);

    // With multiplier 3.0, 15 should not be an outlier
    const result2 = detectOutliers(values, 3.0);

    expect(result2.outlierCount).toBeLessThanOrEqual(result1.outlierCount);
  });

  it('should calculate correct quartiles', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = detectOutliers(values);

    // For this dataset: Q1 ≈ 3.25, Median = 5.5, Q3 ≈ 7.75
    expect(result.q1).toBeCloseTo(3.25, 1);
    expect(result.median).toBeCloseTo(5.5, 1);
    expect(result.q3).toBeCloseTo(7.75, 1);
  });

  it('should calculate IQR correctly', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = detectOutliers(values);

    const expectedIQR = result.q3 - result.q1;
    expect(result.iqr).toBeCloseTo(expectedIQR, 2);
  });

  it('should calculate bounds correctly with multiplier 1.5', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = detectOutliers(values, 1.5);

    const expectedLowerBound = result.q1 - 1.5 * result.iqr;
    const expectedUpperBound = result.q3 + 1.5 * result.iqr;

    expect(result.lowerBound).toBeCloseTo(expectedLowerBound, 2);
    expect(result.upperBound).toBeCloseTo(expectedUpperBound, 2);
  });

  it('should handle empty arrays', () => {
    const values = [];
    const result = detectOutliers(values);

    expect(result.q1).toBeNull();
    expect(result.q3).toBeNull();
    expect(result.outlierCount).toBe(0);
  });

  it('should handle arrays with less than 4 values', () => {
    const values = [1, 2, 3];
    const result = detectOutliers(values);

    expect(result.q1).toBeNull();
    expect(result.q3).toBeNull();
    expect(result.outlierCount).toBe(0);
  });

  it('should filter out null and empty string values', () => {
    const values = [1, 2, null, 3, '', 4, 5, 6, 7, 8, 9, 10];
    const result = detectOutliers(values);

    expect(result.totalValues).toBe(10); // Should only count numeric values
  });

  it('should filter out NaN values', () => {
    const values = [1, 2, 'abc', 3, 4, 5, 6, 7, 8, 9, 10];
    const result = detectOutliers(values);

    expect(result.totalValues).toBe(10); // 'abc' should be filtered out
  });

  it('should return min and max values', () => {
    const values = [1, 5, 3, 9, 2, 7, 4, 8, 6, 10];
    const result = detectOutliers(values);

    expect(result.min).toBe(1);
    expect(result.max).toBe(10);
  });

  it('should detect multiple outliers', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 100, 200];
    const result = detectOutliers(values);

    expect(result.outlierCount).toBeGreaterThan(0);
    expect(result.outliers.length).toBe(result.outlierCount);
  });

  it('should handle dataset with no outliers', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = detectOutliers(values, 1.5);

    // This evenly distributed dataset should have no outliers
    expect(result.outlierCount).toBe(0);
    expect(result.outlierIndices.length).toBe(0);
  });

  it('should preserve original indices of outliers', () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 100];
    const result = detectOutliers(values);

    // 100 is at index 9 in the original array
    expect(result.outlierIndices).toContain(9);
  });
});

describe('detectOutliersInDataset', () => {
  const mockData = [
    { col1: 1, col2: 10, col3: 'a' },
    { col1: 2, col2: 20, col3: 'b' },
    { col1: 3, col2: 30, col3: 'c' },
    { col1: 4, col2: 40, col3: 'd' },
    { col1: 5, col2: 50, col3: 'e' },
    { col1: 6, col2: 60, col3: 'f' },
    { col1: 7, col2: 70, col3: 'g' },
    { col1: 8, col2: 80, col3: 'h' },
    { col1: 9, col2: 90, col3: 'i' },
    { col1: 100, col2: 1000, col3: 'j' }, // Outlier row
  ];

  it('should detect outliers in multiple columns', () => {
    const numericColumns = ['col1', 'col2'];
    const result = detectOutliersInDataset(mockData, numericColumns);

    expect(result.columnResults).toHaveProperty('col1');
    expect(result.columnResults).toHaveProperty('col2');
    expect(result.analyzedColumns).toBe(2);
  });

  it('should calculate total outliers across all columns', () => {
    const numericColumns = ['col1', 'col2'];
    const result = detectOutliersInDataset(mockData, numericColumns);

    const col1Outliers = result.columnResults.col1.outlierCount;
    const col2Outliers = result.columnResults.col2.outlierCount;

    expect(result.totalOutliers).toBe(col1Outliers + col2Outliers);
  });

  it('should use provided multiplier for all columns', () => {
    const numericColumns = ['col1', 'col2'];
    const multiplier = 2.5;
    const result = detectOutliersInDataset(mockData, numericColumns, multiplier);

    expect(result.multiplier).toBe(multiplier);
  });

  it('should handle empty numeric columns array', () => {
    const numericColumns = [];
    const result = detectOutliersInDataset(mockData, numericColumns);

    expect(result.analyzedColumns).toBe(0);
    expect(result.totalOutliers).toBe(0);
    expect(Object.keys(result.columnResults).length).toBe(0);
  });

  it('should handle single column', () => {
    const numericColumns = ['col1'];
    const result = detectOutliersInDataset(mockData, numericColumns);

    expect(result.analyzedColumns).toBe(1);
    expect(result.columnResults).toHaveProperty('col1');
  });

  it('should produce consistent results with detectOutliers for single column', () => {
    const numericColumns = ['col1'];
    const datasetResult = detectOutliersInDataset(mockData, numericColumns);

    const col1Values = mockData.map(row => row.col1);
    const singleResult = detectOutliers(col1Values);

    expect(datasetResult.columnResults.col1.outlierCount).toBe(singleResult.outlierCount);
    expect(datasetResult.columnResults.col1.q1).toBe(singleResult.q1);
    expect(datasetResult.columnResults.col1.q3).toBe(singleResult.q3);
  });
});
