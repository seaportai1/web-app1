import { useState } from 'react';
import { useFirestore } from '../hooks/useFirestore';

const PastSessions = () => {
  const { sessions, loading, deleteSession } = useFirestore();
  const [selectedSession, setSelectedSession] = useState(null);

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleDeleteSession = async (sessionId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this session?')) {
      const success = await deleteSession(sessionId);
      if (success && selectedSession?.id === sessionId) {
        setSelectedSession(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-accent-primary border-t-transparent"></div>
            <p className="ml-4 text-text-secondary">Loading sessions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-text-primary mb-8">
          Past Sessions
        </h1>

        {sessions.length === 0 ? (
          <div className="bg-card-bg border border-border-default rounded-lg p-12 text-center">
            <p className="text-text-secondary mb-4">
              No saved sessions yet. Analyze some data and save your sessions to
              see them here!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sessions List */}
            <div className="space-y-4">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => setSelectedSession(session)}
                  className={`bg-card-bg border rounded-lg p-5 cursor-pointer transition-all ${
                    selectedSession?.id === session.id
                      ? 'border-accent-primary shadow-lg shadow-accent-primary/10'
                      : 'border-border-default hover:border-accent-primary/50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-text-primary mb-1 truncate">
                        {session.filename}
                      </h3>
                      <p className="text-xs text-text-secondary">
                        {formatDate(session.uploadedAt)}
                      </p>
                    </div>

                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      className="ml-3 p-2 text-accent-warning hover:bg-red-900/20 rounded-md transition-colors"
                      title="Delete session"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-input-bg rounded-md p-2">
                      <p className="text-xs text-text-secondary">Rows</p>
                      <p className="text-sm font-bold text-text-primary">
                        {session.rowCount?.toLocaleString()}
                      </p>
                    </div>

                    <div className="bg-input-bg rounded-md p-2">
                      <p className="text-xs text-text-secondary">Columns</p>
                      <p className="text-sm font-bold text-text-primary">
                        {session.columnCount}
                      </p>
                    </div>

                    <div className="bg-accent-warning/10 rounded-md p-2">
                      <p className="text-xs text-accent-warning">Outliers</p>
                      <p className="text-sm font-bold text-accent-warning">
                        {session.totalOutliersFound}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs text-text-secondary">
                      IQR Multiplier:
                    </span>
                    <span className="text-xs font-mono text-accent-primary font-bold">
                      {session.iqrMultiplier?.toFixed(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Session Details */}
            <div className="lg:sticky lg:top-8 lg:self-start">
              {selectedSession ? (
                <div className="bg-card-bg border border-border-default rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-text-primary mb-4">
                    Session Details
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-text-secondary mb-1">Filename</p>
                      <p className="text-sm text-text-primary font-medium">
                        {selectedSession.filename}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-text-secondary mb-1">
                        Upload Date
                      </p>
                      <p className="text-sm text-text-primary">
                        {formatDate(selectedSession.uploadedAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-text-secondary mb-2">
                        Numeric Columns Analyzed
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedSession.numericColumns?.map((col) => (
                          <span
                            key={col}
                            className="px-2 py-1 bg-accent-success/20 text-accent-success text-xs rounded-md font-mono"
                          >
                            {col}
                          </span>
                        ))}
                      </div>
                    </div>

                    {selectedSession.outlierSummary && (
                      <div>
                        <p className="text-sm text-text-secondary mb-2">
                          Outliers by Column
                        </p>
                        <div className="space-y-2">
                          {Object.entries(selectedSession.outlierSummary).map(
                            ([column, stats]) => (
                              <div
                                key={column}
                                className="flex items-center justify-between bg-input-bg rounded-md p-2"
                              >
                                <span className="text-sm font-mono text-text-primary">
                                  {column}
                                </span>
                                <span
                                  className={`text-sm font-bold ${
                                    stats.outlierCount > 0
                                      ? 'text-accent-warning'
                                      : 'text-accent-success'
                                  }`}
                                >
                                  {stats.outlierCount} outlier
                                  {stats.outlierCount !== 1 ? 's' : ''}
                                </span>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-card-bg border border-border-default rounded-lg p-12 text-center">
                  <p className="text-text-secondary">
                    Select a session to view details
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PastSessions;
