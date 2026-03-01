import { useState, useCallback } from 'react';
import { detectOutliersInDataset } from '../utils/iqr';

export const useOutlierDetection = () => {
  const [outlierData, setOutlierData] = useState(null);
  const [iqrMultiplier, setIqrMultiplier] = useState(1.5);
  const [isDetecting, setIsDetecting] = useState(false);

  const detectOutliers = useCallback(
    (data, numericColumns) => {
      if (!data || !numericColumns || numericColumns.length === 0) {
        return;
      }

      setIsDetecting(true);

      // Use setTimeout to avoid blocking the UI for large datasets
      setTimeout(() => {
        const results = detectOutliersInDataset(data, numericColumns, iqrMultiplier);
        setOutlierData(results);
        setIsDetecting(false);
      }, 100);
    },
    [iqrMultiplier]
  );

  const resetOutlierData = useCallback(() => {
    setOutlierData(null);
    setIqrMultiplier(1.5);
  }, []);

  return {
    outlierData,
    iqrMultiplier,
    setIqrMultiplier,
    detectOutliers,
    resetOutlierData,
    isDetecting,
  };
};
