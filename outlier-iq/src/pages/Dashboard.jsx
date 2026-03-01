import { useState } from 'react';
import { useOutlierDetection } from '../hooks/useOutlierDetection';
import { useFirestore } from '../hooks/useFirestore';
import { exportCSVWithOutliers } from '../utils/csvExport';
import toast from 'react-hot-toast';
import CSVUpload from '../components/CSVUpload';
import CSVMetadata from '../components/CSVMetadata';
import DataTable from '../components/DataTable';
import OutlierControls from '../components/OutlierControls';
import OutlierSummary from '../components/OutlierSummary';
import OutlierCharts from '../components/OutlierCharts';

const Dashboard = () => {
  const [csvData, setCsvData] = useState(null);
  const [metadata, setMetadata] = useState(null);

  const {
    outlierData,
    iqrMultiplier,
    setIqrMultiplier,
    detectOutliers,
    resetOutlierData,
    isDetecting,
  } = useOutlierDetection();

  const { saveSession } = useFirestore();

  const handleDataLoaded = ({ data, metadata }) => {
    setCsvData(data);
    setMetadata(metadata);
    resetOutlierData(); // Reset outliers when new data is loaded
  };

  const handleReset = () => {
    setCsvData(null);
    setMetadata(null);
    resetOutlierData();
  };

  const handleDetectOutliers = () => {
    if (csvData && metadata?.numericColumns) {
      detectOutliers(csvData, metadata.numericColumns);
    }
  };

  const handleSaveSession = async () => {
    if (!outlierData || !metadata) return;

    const sessionData = {
      filename: metadata.filename,
      rowCount: metadata.rowCount,
      columnCount: metadata.columnCount,
      numericColumns: metadata.numericColumns,
      outlierSummary: outlierData.columnResults,
      totalOutliersFound: outlierData.totalOutliers,
      iqrMultiplier: iqrMultiplier,
    };

    await saveSession(sessionData);
  };

  const handleExportCSV = () => {
    if (!csvData || !metadata) return;

    try {
      const filename = exportCSVWithOutliers(csvData, outlierData, metadata.filename);
      toast.success(`Downloaded ${filename}`);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export CSV');
    }
  };

  return (
    <div className="flex-1 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
          {csvData && (
            <div className="flex items-center gap-3">
              {outlierData && (
                <>
                  <button
                    onClick={handleExportCSV}
                    className="px-4 py-2 bg-accent-primary hover:bg-button-hover text-white rounded-md transition-colors font-medium"
                  >
                    Export CSV
                  </button>
                  <button
                    onClick={handleSaveSession}
                    className="px-4 py-2 bg-accent-success hover:bg-accent-success/80 text-white rounded-md transition-colors font-medium"
                  >
                    Save Session
                  </button>
                </>
              )}
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-input-bg hover:bg-table-hover text-text-secondary hover:text-text-primary border border-border-default rounded-md transition-colors"
              >
                Upload New File
              </button>
            </div>
          )}
        </div>

        {!csvData ? (
          <CSVUpload onDataLoaded={handleDataLoaded} />
        ) : (
          <>
            <CSVMetadata metadata={metadata} />

            {/* Outlier Detection Controls */}
            <OutlierControls
              iqrMultiplier={iqrMultiplier}
              setIqrMultiplier={setIqrMultiplier}
              onDetectOutliers={handleDetectOutliers}
              isDetecting={isDetecting}
              outlierData={outlierData}
            />

            {/* Outlier Summary Statistics */}
            {outlierData && <OutlierSummary outlierData={outlierData} />}

            {/* Outlier Visualizations */}
            {outlierData && <OutlierCharts outlierData={outlierData} />}

            {/* Data Preview Table with Outlier Highlighting */}
            <DataTable
              data={csvData}
              metadata={metadata}
              outlierData={outlierData?.columnResults}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
