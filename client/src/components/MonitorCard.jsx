import { RefreshCw, Trash2, ExternalLink, CheckCircle2, XCircle, Clock } from 'lucide-react';

const MonitorCard = ({ monitor, onPing, onDelete, pingingId }) => {
  const isPinging = pingingId === monitor._id;
  const latestError = monitor.history?.[0]?.errorMessage;

  const renderBadge = () => {
    if (monitor.currentStatus === 'UP') {
      return (
        <span className="badge badge-UP">
          <CheckCircle2 size={14} /> UP
        </span>
      );
    }
    if (monitor.currentStatus === 'DOWN') {
      return (
        <span className="badge badge-DOWN">
          <XCircle size={14} /> DOWN
        </span>
      );
    }
    return (
      <span className="badge badge-PENDING">
        <Clock size={14} /> PENDING
      </span>
    );
  };

  return (
    <div className="monitor-card">
      <div>
        <div className="card-top">
          <div>
            <div className="monitor-title">{monitor.name}</div>
            <a
              href={monitor.url}
              target="_blank"
              rel="noreferrer"
              className="monitor-url"
            >
              {monitor.url} <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
            </a>
          </div>
          {renderBadge()}
        </div>

        <div className="meta-row" style={{ marginTop: '14px' }}>
          <span className="meta-pill">{monitor.category}</span>
          <span className="meta-pill">
            Latency:{' '}
            <strong>
              {typeof monitor.lastResponseTimeMs === 'number'
                ? `${monitor.lastResponseTimeMs} ms`
                : '—'}
            </strong>
          </span>
          <span className="meta-pill">
            Code: <strong>{monitor.lastStatusCode || 'ERR'}</strong>
          </span>
        </div>

        {monitor.currentStatus === 'DOWN' && latestError && (
          <div style={{ color: '#fca5a5', fontSize: '0.8rem', marginTop: '10px' }}>
            Error: {latestError}
          </div>
        )}
      </div>

      <div>
        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '6px' }}>
          Recent Checks ({monitor.history?.length || 0})
        </div>
        <div className="history-strip">
          {Array.from({ length: 15 }).map((_, idx) => {
            const entry = monitor.history?.[idx];
            return (
              <div
                key={idx}
                className={`history-dot ${entry ? entry.status : ''}`}
                title={
                  entry
                    ? `${entry.status} (${entry.responseTimeMs ?? '-'} ms) at ${new Date(entry.checkedAt).toLocaleTimeString()}`
                    : 'No data'
                }
              />
            );
          })}
        </div>

        <div className="card-actions" style={{ marginTop: '14px' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '7px 12px', fontSize: '0.82rem' }}
            onClick={() => onPing(monitor._id)}
            disabled={isPinging}
          >
            <RefreshCw size={14} className={isPinging ? 'spin' : ''} />
            {isPinging ? 'Pinging...' : 'Ping Now'}
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDelete(monitor._id)}
            title="Delete monitor"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MonitorCard;