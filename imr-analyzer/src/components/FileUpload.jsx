import { useRef, useState } from 'react';
import { validateFile } from '../utils/parseExcel';

const FileUpload = ({ onFileSelected, selectedFile }) => {
  const inputRef = useRef(null);
  const [error, setError] = useState(null);

  const handleFile = (file) => {
    const err = validateFile(file);
    if (err) { setError(err); return; }
    setError(null);
    onFileSelected(file);
  };

  const handleChange = (e) => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
  };

  return (
    <div>
      <label className="label">
        Excel File <span className="text-red-500">*</span>
      </label>
      <div className="flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn-secondary text-sm"
        >
          Choose File
        </button>
        <span className="text-sm text-gray-600 truncate max-w-xs">
          {selectedFile ? selectedFile.name : 'No file chosen'}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.xlsm"
          onChange={handleChange}
          className="hidden"
        />
      </div>
      <p className="mt-1 text-xs text-gray-400">
        Accepted: .xlsx · .xls · .xlsm — max 16 MB
      </p>
      {error && (
        <p className="mt-1 text-xs text-red-600 font-medium">{error}</p>
      )}
      {selectedFile && !error && (
        <p className="mt-1 text-xs text-green-600 font-medium">
          ✓ {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
        </p>
      )}
    </div>
  );
};

export default FileUpload;
