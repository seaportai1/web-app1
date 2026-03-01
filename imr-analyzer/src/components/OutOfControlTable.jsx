import { useState } from 'react';
import { RULE_DEFINITIONS } from '../utils/westernElectricRules';

const ruleLabel = (id) => RULE_DEFINITIONS.find((r) => r.id === id)?.label ?? `Rule ${id}`;

const fmt = (v) => (v == null ? '—' : v.toFixed(4));
const fmtDate = (d) => d ? d.toLocaleDateString() : '—';

const OutOfControlTable = ({ analysisResult }) => {
  const [sortField, setSortField] = useState('index');
  const [sortDir, setSortDir] = useState('asc');

  const ooPoints = analysisResult.points.filter((p) => p.isOutOfControl);

  if (!ooPoints.length) {
    return (
      <div className="card">
        <h3 className="text-base font-semibold text-gray-800 mb-2">Out-of-Control Points</h3>
        <p className="text-sm text-green-600 font-medium">✓ No out-of-control points detected.</p>
      </div>
    );
  }

  const handleSort = (field) => {
    if (sortField === field) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const sorted = [...ooPoints].sort((a, b) => {
    let av = a[sortField], bv = b[sortField];
    if (av == null) av = -Infinity;
    if (bv == null) bv = -Infinity;
    return sortDir === 'asc' ? (av < bv ? -1 : 1) : (av > bv ? -1 : 1);
  });

  const SortIcon = ({ field }) => (
    <span className="ml-1 text-gray-400">
      {sortField === field ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );

  const thCls = 'px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-800';

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-gray-800">
          Out-of-Control Points
          <span className="ml-2 badge-danger">{ooPoints.length}</span>
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className={thCls} onClick={() => handleSort('rowNumber')}>
                Point # <SortIcon field="rowNumber" />
              </th>
              <th className={thCls} onClick={() => handleSort('date')}>
                Date <SortIcon field="date" />
              </th>
              <th className={thCls} onClick={() => handleSort('value')}>
                Value <SortIcon field="value" />
              </th>
              <th className={thCls} onClick={() => handleSort('deviation')}>
                Deviation <SortIcon field="deviation" />
              </th>
              <th className={thCls}>Limit Violated</th>
              <th className={thCls}>Rules Violated</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => (
              <tr key={p.index} className="border-b border-gray-100 hover:bg-red-50">
                <td className="px-3 py-2 font-mono">{p.rowNumber}</td>
                <td className="px-3 py-2 text-gray-500">{fmtDate(p.date)}</td>
                <td className="px-3 py-2 font-mono font-semibold text-red-700">{fmt(p.value)}</td>
                <td className={`px-3 py-2 font-mono ${p.deviation > 0 ? 'text-red-600' : 'text-blue-600'}`}>
                  {p.deviation > 0 ? '+' : ''}{fmt(p.deviation)}
                </td>
                <td className="px-3 py-2">
                  {p.limitViolated
                    ? <span className="badge-danger">{p.limitViolated}</span>
                    : <span className="text-gray-400">—</span>}
                </td>
                <td className="px-3 py-2 flex flex-wrap gap-1">
                  {p.rulesViolated.map((r) => (
                    <span key={r} className="badge-danger">{ruleLabel(r)}</span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OutOfControlTable;
