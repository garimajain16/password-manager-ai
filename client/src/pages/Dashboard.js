import React, { useState, useEffect } from 'react';
import { 
  FiPlus, 
  FiShield, 
  FiAlertTriangle, 
  FiStar, 
  FiTrendingUp,
  FiRefreshCw
} from 'react-icons/fi';
import PasswordList from '../components/PasswordList';
import AddEditPasswordModal from '../components/AddEditPasswordModal';
import AIAssistant from '../components/AIAssistant';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function Dashboard() {
  const { token } = useAuth();
  const [entries, setEntries] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const [checkingBreaches, setCheckingBreaches] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Fetch passwords and stats from backend
  useEffect(() => {
    fetchPasswords();
    fetchStats();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchPasswords = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/passwords', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch passwords');
      setEntries(data);
    } catch (err) {
      setError(err.message);
      toast.error('Failed to load passwords');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/user/dashboard-stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleEdit = (entry) => {
    setEditing(entry);
    setModalOpen(true);
  };

  const handleDelete = async (entry) => {
    if (!window.confirm(`Delete password for ${entry.siteName}?`)) return;
    
    try {
      const res = await fetch(`/api/passwords/${entry._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!res.ok) throw new Error('Failed to delete');
      
      setEntries(entries.filter(e => e._id !== entry._id));
      toast.success('Password deleted successfully');
      fetchStats(); // Refresh stats
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleBulkDelete = async (ids) => {
    try {
      const res = await fetch('/api/passwords/bulk', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ids }),
      });
      
      if (!res.ok) throw new Error('Failed to delete passwords');
      
      setEntries(entries.filter(e => !ids.includes(e._id)));
      fetchStats(); // Refresh stats
    } catch (err) {
      throw new Error(err.message);
    }
  };

  const handleToggleFavorite = async (entry) => {
    try {
      const res = await fetch(`/api/passwords/${entry._id}/favorite`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!res.ok) throw new Error('Failed to toggle favorite');
      
      const updatedEntry = await res.json();
      
      // Update the entries state with the new favorite status
      setEntries(prevEntries => 
        prevEntries.map(e => e._id === entry._id ? updatedEntry : e)
      );
      
      // Refresh stats to update favorite count
      fetchStats();
      
      toast.success(updatedEntry.isFavorite ? 'Added to favorites' : 'Removed from favorites');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCopy = (password) => {
    navigator.clipboard.writeText(password);
    toast.success('Copied to clipboard!');
  };

  const handleAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const handleSave = async (form) => {
    try {
      let res, data;
      if (editing) {
        res = await fetch(`/api/passwords/${editing._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update');
        setEntries(entries.map(e => e._id === editing._id ? data : e));
        toast.success('Password updated successfully');
      } else {
        res = await fetch('/api/passwords', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        });
        data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add');
        setEntries([...entries, data]);
        toast.success('Password added successfully');
      }
      setModalOpen(false);
      setEditing(null);
      fetchStats(); // Refresh stats
    } catch (err) {
      throw new Error(err.message);
    }
  };

  const handleCheckAllBreaches = async () => {
    setCheckingBreaches(true);
    try {
      const res = await fetch('/api/breach/check-all', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to check breaches');
      
      // Refresh passwords to get updated breach status
      await fetchPasswords();
      await fetchStats();
      
      const compromisedCount = data.results.filter(r => r.breached).length;
      if (compromisedCount > 0) {
        toast.error(`Found ${compromisedCount} compromised passwords!`);
      } else {
        toast.success('No compromised passwords found');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCheckingBreaches(false);
    }
  };

  const handleExport = async (exportType = 'standard') => {
    try {
      let url, filename;
      
      if (exportType === 'detailed') {
        // Export detailed report
        const res = await fetch('/api/import-export/export?format=txt&detailed=true&includePasswords=false&download=true', {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (!res.ok) throw new Error('Detailed export failed');
        
        const blob = await res.blob();
        url = window.URL.createObjectURL(blob);
        filename = `password-vault-detailed-${new Date().toISOString().split('T')[0]}.txt`;
        
        toast.success('Detailed report exported successfully');
      } else {
        // Standard JSON export
        const res = await fetch('/api/import-export/export?format=json&download=true', {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (!res.ok) throw new Error('Export failed');
        
        const blob = await res.blob();
        url = window.URL.createObjectURL(blob);
        filename = `passwords-export-${new Date().toISOString().split('T')[0]}.json`;
        
        toast.success('Passwords exported successfully');
      }
      
      // Download the file
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (err) {
      toast.error(`Export failed: ${err.message}`);
    }
  };

  const handleImport = () => {
    setImportModalOpen(true);
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color = 'blue', onClick }) => (
    <div 
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border-l-4 border-${color}-500 hover:shadow-xl transition-all duration-200 ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
          )}
        </div>
        <Icon className={`text-${color}-500`} size={32} />
      </div>
    </div>
  );

  if (loading && entries.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <FiRefreshCw className="animate-spin mx-auto mb-4 text-blue-500" size={48} />
          <p className="text-gray-600 dark:text-gray-400">Loading your passwords...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your passwords securely
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleCheckAllBreaches}
            disabled={checkingBreaches}
            className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <FiShield size={16} />
            {checkingBreaches ? 'Checking...' : 'Check Breaches'}
          </button>
          
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <FiPlus size={16} />
            Add Password
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={FiShield}
            title="Total Passwords"
            value={stats.totalPasswords}
            subtitle="Stored securely"
            color="blue"
          />
          
          <StatCard
            icon={FiStar}
            title="Favorites"
            value={stats.favoriteCount}
            subtitle="Quick access"
            color="yellow"
          />
          
          <StatCard
            icon={FiAlertTriangle}
            title="Compromised"
            value={stats.compromisedCount}
            subtitle="Need attention"
            color="red"
            onClick={stats.compromisedCount > 0 ? () => toast.info('Use filters to view compromised passwords') : undefined}
          />
          
          <StatCard
            icon={FiTrendingUp}
            title="Security Score"
            value={`${Math.round(stats.securityScore)}%`}
            subtitle="Overall health"
            color={stats.securityScore >= 80 ? 'green' : stats.securityScore >= 60 ? 'yellow' : 'red'}
          />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <FiAlertTriangle className="text-red-500" size={20} />
            <p className="text-red-700 dark:text-red-300">{error}</p>
            <button
              onClick={fetchPasswords}
              className="ml-auto px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Password List */}
      <PasswordList
        entries={entries}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onCopy={handleCopy}
        onToggleFavorite={handleToggleFavorite}
        onBulkDelete={handleBulkDelete}
        onExport={handleExport}
        onImport={handleImport}
      />

      {/* Add/Edit Modal */}
      <AddEditPasswordModal
        open={modalOpen}
        onClose={() => { 
          setModalOpen(false); 
          setEditing(null); 
        }}
        onSave={handleSave}
        initialData={editing}
      />

      {/* Import Modal */}
      {importModalOpen && (
        <ImportModal
          open={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          onImport={async (data) => {
            await fetchPasswords();
            await fetchStats();
            setImportModalOpen(false);
          }}
        />
      )}

      {/* AI Assistant */}
      <AIAssistant passwords={entries} />
    </div>
  );
}

// Simple Import Modal Component
function ImportModal({ open, onClose, onImport }) {
  const [file, setFile] = useState(null);
  const [format, setFormat] = useState('json');
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  const handleImport = async () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setLoading(true);
    try {
      const text = await file.text();
      
      const res = await fetch('/api/import-export/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          format,
          data: text
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Import failed');

      toast.success(result.message);
      onImport(result);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6">
        <h3 className="text-xl font-bold mb-4">Import Passwords</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
            >
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">File</label>
            <input
              type="file"
              accept={format === 'json' ? '.json' : '.csv'}
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={handleImport}
              disabled={loading || !file}
              className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Importing...' : 'Import'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard; 