import { useEffect, useState, useMemo } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import {
  fetchMonitors,
  addMonitor,
  pingSingleMonitor,
  pingAllMonitors,
  removeMonitor,
} from './services/api';
import AddMonitorForm from './components/AddMonitorForm';
import MonitorCard from './components/MonitorCard';

function App() {
  const [monitors, setMonitors] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [pingingAll, setPingingAll] = useState(false);
  const [pingingId, setPingingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetchMonitors()
      .then((res) => {
        if (isMounted) setMonitors(res.data || []);
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.response?.data?.message || 'Failed to load monitors. Is the backend running?');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleAdd = async (payload) => {
    try {
      setAdding(true);
      setError('');
      const res = await addMonitor(payload);
      setMonitors((prev) => [res.data, ...prev]);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add monitor.');
      return false;
    } finally {
      setAdding(false);
    }
  };

  const handlePingSingle = async (id) => {
    try {
      setPingingId(id);
      setError('');
      const res = await pingSingleMonitor(id);
      setMonitors((prev) => prev.map((m) => (m._id === id ? res.data : m)));
    } catch (err) {
      setError(err.response?.data?.message || 'Ping failed.');
    } finally {
      setPingingId(null);
    }
  };

  const handlePingAll = async () => {
    try {
      setPingingAll(true);
      setError('');
      const res = await pingAllMonitors();
      setMonitors(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Bulk ping failed.');
    } finally {
      setPingingAll(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setError('');
      await removeMonitor(id);
      setMonitors((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    }
  };

  const stats = useMemo(() => {
    const total = monitors.length;
    const up = monitors.filter((m) => m.currentStatus === 'UP').length;
    const down = monitors.filter((m) => m.currentStatus === 'DOWN').length;
    const timed = monitors.filter((m) => typeof m.lastResponseTimeMs === 'number');
    const avgLatency = timed.length
      ? Math.round(timed.reduce((sum, m) => sum + m.lastResponseTimeMs, 0) / timed.length)
      : 0;
    return { total, up, down, avgLatency };
  }, [monitors]);

  const filteredMonitors = useMemo(() => {
    if (filter === 'ALL') return monitors;
    return monitors.filter((m) => m.currentStatus === filter);
  }, [monitors, filter]);

  return (
    <div className="container">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={26} />
          </div>
          <div>
            <h1>PulseCheck</h1>
            <p>Real-Time API &amp; Website Uptime Monitor</p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePingAll}
          disabled={pingingAll || monitors.length === 0}
        >
          <RefreshCw size={16} className={pingingAll ? 'spin' : ''} />
          {pingingAll ? 'Checking All...' : 'Ping All'}
        </button>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Monitors</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Operational (UP)</div>
          <div className="stat-value stat-up">{stats.up}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Down</div>
          <div className="stat-value stat-down">{stats.down}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Latency</div>
          <div className="stat-value">{stats.avgLatency} ms</div>
        </div>
      </section>

      <AddMonitorForm onAdd={handleAdd} loading={adding} />

      <div className="toolbar">
        <div className="filter-group">
          {['ALL', 'UP', 'DOWN'].map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-btn ${filter === status ? 'active' : ''}`}
              onClick={() => setFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
        <span style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
          Showing {filteredMonitors.length} of {monitors.length} services
        </span>
      </div>

      {loading ? (
        <div className="empty-state">Loading monitors...</div>
      ) : filteredMonitors.length === 0 ? (
        <div className="empty-state">
          No monitors found. Add a URL above (e.g., <code>https://api.github.com</code>) to start tracking!
        </div>
      ) : (
        <div className="monitors-grid">
          {filteredMonitors.map((monitor) => (
            <MonitorCard
              key={monitor._id}
              monitor={monitor}
              onPing={handlePingSingle}
              onDelete={handleDelete}
              pingingId={pingingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default App;