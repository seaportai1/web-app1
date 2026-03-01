import { useState, useRef } from 'react';
import Papa from 'papaparse';
import toast from 'react-hot-toast';

const CSVUpload = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const validateCSV = (data, filename) => {
    // Check minimum rows
    if (data.length < 10) {
      toast.error('CSV must have at least 10 rows');
      return false;
    }

    // Check if there's at least one column
    if (!data[0] || Object.keys(data[0]).length === 0) {
      toast.error('CSV must have at least one column');
      return false;
    }

    // Check for at least one numeric column
    const headers = Object.keys(data[0]);
    const hasNumericColumn = headers.some((header) => {
      // Check if column has numeric values (sample first few rows)
      const sample = data.slice(0, Math.min(5, data.length));
      const numericCount = sample.filter((row) => {
        const value = row[header];
        return value !== '' && value !== null && !isNaN(Number(value));
      }).length;
      return numericCount > 0;
    });

    if (!hasNumericColumn) {
      toast.error('CSV must have at least one numeric column');
      return false;
    }

    return true;
  };

  const detectNumericColumns = (data) => {
    const headers = Object.keys(data[0]);
    const numericColumns = [];

    headers.forEach((header) => {
      const values = data.map((row) => row[header]);
      const numericValues = values.filter(
        (val) => val !== '' && val !== null && !isNaN(Number(val))
      );

      // If more than 50% of values are numeric, consider it a numeric column
      const numericRatio = numericValues.length / values.length;
      if (numericRatio > 0.5) {
        numericColumns.push(header);
      }
    });

    return numericColumns;
  };

  const handleFile = (file) => {
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    setIsUploading(true);

    Papa.parse(file, {
      complete: (result) => {
        setIsUploading(false);

        if (result.errors.length > 0) {
          toast.error('Error parsing CSV file');
          console.error('Parse errors:', result.errors);
          return;
        }

        const data = result.data.filter((row) => {
          // Filter out completely empty rows
          return Object.values(row).some((val) => val !== '' && val !== null);
        });

        if (!validateCSV(data, file.name)) {
          return;
        }

        const numericColumns = detectNumericColumns(data);
        const allColumns = Object.keys(data[0]);

        const metadata = {
          filename: file.name,
          rowCount: data.length,
          columnCount: allColumns.length,
          numericColumns,
          allColumns,
        };

        onDataLoaded({ data, metadata });
        toast.success(`Successfully loaded ${file.name}`);
      },
      header: true,
      skipEmptyLines: true,
      error: (error) => {
        setIsUploading(false);
        toast.error('Error reading CSV file');
        console.error('Parse error:', error);
      },
    });
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-card-bg border border-border-default rounded-lg p-8">
      <h2 className="text-xl font-semibold text-text-primary mb-4">
        Upload CSV
      </h2>

      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-accent-primary bg-accent-primary/5 shadow-lg shadow-accent-primary/20'
            : 'border-input-border hover:border-accent-primary hover:bg-input-bg'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileInputChange}
          className="hidden"
        />

        <div className="space-y-4">
          {isUploading ? (
            <>
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-accent-primary border-t-transparent"></div>
              <p className="text-text-secondary">Parsing CSV...</p>
            </>
          ) : (
            <>
              <div className="text-5xl">📊</div>
              <div>
                <p className="text-text-primary font-medium mb-2">
                  {isDragging
                    ? 'Drop your CSV file here'
                    : 'Drag and drop your CSV file here'}
                </p>
                <p className="text-sm text-text-secondary">
                  or click to browse
                </p>
              </div>
              <p className="text-xs text-text-secondary">
                CSV must have at least 10 rows and 1 numeric column
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CSVUpload;
