import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Search, ArrowUpDown } from 'lucide-react';
import { format } from 'date-fns';

const ITEMS_PER_PAGE = 5;

const StatusBadge = ({ status }) => {
  const map = {
    online: { color: 'badge-green', label: 'Online' },
    active: { color: 'badge-green', label: 'Online' },
    warning: { color: 'badge-orange', label: 'Warning' },
    critical: { color: 'badge-red', label: 'Critical' },
    fault: { color: 'badge-red', label: 'Critical' },
    offline: { color: 'badge-red', label: 'Offline' },
  };
  const s = map[status?.toLowerCase()] || map.offline;
  return <span className={`badge ${s.color}`}>{s.label}</span>;
};

const TransformerStatusTable = ({ transformers }) => {
  const [sortField, setSortField] = useState('transformer_id');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');

  const sorted = useMemo(() => {
    let filtered = transformers || [];
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(t =>
        t.transformer_id?.toLowerCase().includes(q) ||
        t.location?.toLowerCase().includes(q)
      );
    }
    return [...filtered].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (sortField === 'healthScore' || sortField === 'temperature' || sortField === 'current') {
        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
      } else {
        aVal = String(aVal || '').toLowerCase();
        bVal = String(bVal || '').toLowerCase();
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [transformers, sortField, sortDir, search]);

  const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE);
  const pageData = sorted.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortHeader = ({ field, children }) => (
    <th
      className="px-4 py-3 text-[10px] font-mono font-semibold text-brand-text-muted uppercase tracking-wider cursor-pointer hover:text-brand-text select-none"
      onClick={() => toggleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortField === field ? (
          sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
        ) : <ArrowUpDown size={12} className="opacity-30" />}
      </div>
    </th>
  );

  return (
    <div className="glass-card overflow-hidden">
      {/* Header with search */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border/60">
        <div>
          <h4 className="text-sm font-semibold text-brand-text">Transformer Status</h4>
          <p className="text-[10px] font-mono text-brand-text-muted">{sorted.length} units monitored</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 glass-input py-2 px-3 w-48">
            <Search size={14} className="text-brand-text-muted" />
            <input
              type="text"
              placeholder="Search unit..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="bg-transparent border-none outline-none text-xs text-brand-text w-full placeholder:text-brand-text-muted/40"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-brand-border/40">
              <SortHeader field="transformer_id">Unit ID</SortHeader>
              <SortHeader field="location">Location</SortHeader>
              <SortHeader field="lastActive">Last Active</SortHeader>
              <SortHeader field="temperature">Temp</SortHeader>
              <SortHeader field="current">Load</SortHeader>
              <SortHeader field="healthScore">Health</SortHeader>
              <SortHeader field="status">Status</SortHeader>
              <th className="px-4 py-3 text-[10px] font-mono font-semibold text-brand-text-muted uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan="8" className="px-4 py-12 text-center text-brand-text-muted font-mono text-xs">
                  {search ? 'No units match your search.' : 'No transformers registered.'}
                </td>
              </tr>
            ) : (
              pageData.map((t, i) => (
                <motion.tr
                  key={t._id || t.transformer_id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-brand-border/20 hover:bg-brand-purple/5 transition-colors group"
                >
                  <td className="px-4 py-3">
                    <Link to={`/dashboard/transformers/${t.transformer_id}`} className="flex flex-col group">
                      <span className="text-sm font-mono font-bold text-brand-purple group-hover:text-brand-purple-light transition-colors">
                        {t.name || t.transformer_id}
                      </span>
                      {t.name && (
                        <span className="text-[10px] font-mono text-brand-text-muted mt-0.5 tracking-widest">
                          {t.transformer_id}
                        </span>
                      )}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-brand-text-muted font-mono">{t.location || '—'}</td>
                  <td className="px-4 py-3 text-xs font-mono text-brand-text-muted">
                    {t.lastActive ? format(new Date(t.lastActive), 'HH:mm:ss') : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm font-mono text-brand-text">{t.currentTelemetry?.temperature ?? '—'}</td>
                  <td className="px-4 py-3 text-sm font-mono text-brand-text">{t.currentTelemetry?.current ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-mono font-bold ${t.healthScore > 80 ? 'text-brand-green' : t.healthScore > 50 ? 'text-brand-orange' : 'text-brand-red'}`}>
                        {t.healthScore ?? '—'}%
                      </span>
                      <div className="w-12 h-1.5 bg-brand-border rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${t.healthScore > 80 ? 'bg-brand-green' : t.healthScore > 50 ? 'bg-brand-orange' : 'bg-brand-red'}`}
                          style={{ width: `${t.healthScore || 0}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/dashboard/transformers/${t.transformer_id}`}
                      className="text-[10px] font-mono font-semibold text-brand-text-muted hover:text-brand-purple border border-brand-border/60 hover:border-brand-purple/30 px-3 py-1 rounded-lg transition-all"
                    >
                      View
                    </Link>
                  </td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-brand-border/40">
          <span className="text-[10px] font-mono text-brand-text-muted">
            Page {page + 1} of {totalPages}
          </span>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`w-7 h-7 rounded-lg text-[11px] font-mono font-semibold transition-all ${
                  i === page
                    ? 'bg-brand-purple/20 text-brand-purple border border-brand-purple/30'
                    : 'text-brand-text-muted hover:text-brand-text border border-transparent'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TransformerStatusTable;
