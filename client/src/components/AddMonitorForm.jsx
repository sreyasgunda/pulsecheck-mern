import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

const AddMonitorForm = ({ onAdd, loading }) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('Website');
  const [alertEmail, setAlertEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;

    const success = await onAdd({
      name: name.trim(),
      url: url.trim(),
      category,
      alertEmail: alertEmail.trim(),
    });

    if (success) {
      setName('');
      setUrl('');
      setCategory('Website');
      setAlertEmail('');
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <div className="form-grid">
        <input
          type="text"
          className="input"
          placeholder="Service Name (e.g., Payment API)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="text"
          className="input"
          placeholder="https://example.com/health"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
        />
        <input
          type="email"
          className="input"
          placeholder="Alert Email (optional)"
          value={alertEmail}
          onChange={(e) => setAlertEmail(e.target.value)}
        />
        <select
          className="select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="Website">Website</option>
          <option value="API">API</option>
          <option value="Database">Database</option>
          <option value="Other">Other</option>
        </select>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          <PlusCircle size={18} />
          {loading ? 'Adding...' : 'Add Monitor'}
        </button>
      </div>
    </form>
  );
};

export default AddMonitorForm;