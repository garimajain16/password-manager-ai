import React, { useState, useMemo } from 'react';
import { 
  FiSearch, 
  FiFilter, 
  FiGrid, 
  FiList, 
  FiStar, 
  FiAlertTriangle,
  FiTrash2,
  FiDownload,
  FiUpload
} from 'react-icons/fi';
import PasswordCard from './PasswordCard';
import toast from 'react-hot-toast';

function PasswordList({ 
  entries, 
  onEdit, 
  onDelete, 
  onCopy, 
  onToggleFavorite,
  onBulkDelete,
  onExport,
  onImport 
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('lastUpdated');
  const [sortOrder, setSortOrder] = useState('desc');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [showFilters, setShowFilters] = useState(false);
  const [selectedEntries, setSelectedEntries] = useState(new Set());
  const [filterOptions, setFilterOptions] = useState({
    favorites: false,
    compromised: false,
    weak: false
  });

  // Get unique categories
  const categories = useMemo(() => {
    const cats = ['All', ...Array.from(new Set(entries.map(e => e.category).filter(Boolean)))];
    return cats.sort();
  }, [entries]);

  // Filter and sort entries
  const filteredAndSortedEntries = useMemo(() => {
    let filtered = entries.filter(entry => {
      // Search filter
      const searchLower = search.toLowerCase();
      const matchesSearch = !search || 
        entry.siteName.toLowerCase().includes(searchLower) ||
        entry.username?.toLowerCase().includes(searchLower) ||
        entry.email?.toLowerCase().includes(searchLower) ||
        entry.notes?.toLowerCase().includes(searchLower) ||
        entry.tags?.some(tag => tag.toLowerCase().includes(searchLower));

      // Category filter
      const matchesCategory = category === 'All' || entry.category === category;

      // Advanced filters
      const matchesFavorites = !filterOptions.favorites || entry.isFavorite;
      const matchesCompromised = !filterOptions.compromised || entry.isCompromised;
      const matchesWeak = !filterOptions.weak || (entry.strength !== undefined && entry.strength < 3);

      return matchesSearch && matchesCategory && matchesFavorites && matchesCompromised && matchesWeak;
    });

    // Sort entries
    filtered.sort((a, b) => {
      let aVal, bVal;
      
      switch (sortBy) {
        case 'siteName':
          aVal = a.siteName.toLowerCase();
          bVal = b.siteName.toLowerCase();
          break;
        case 'category':
          aVal = a.category;
          bVal = b.category;
          break;
        case 'strength':
          aVal = a.strength || 0;
          bVal = b.strength || 0;
          break;
        case 'lastUpdated':
        default:
          aVal = new Date(a.lastUpdated);
          bVal = new Date(b.lastUpdated);
          break;
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [entries, search, category, sortBy, sortOrder, filterOptions]);

  const handleSelectEntry = (entryId) => {
    const newSelected = new Set(selectedEntries);
    if (newSelected.has(entryId)) {
      newSelected.delete(entryId);
    } else {
      newSelected.add(entryId);
    }
    setSelectedEntries(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedEntries.size === filteredAndSortedEntries.length) {
      setSelectedEntries(new Set());
    } else {
      setSelectedEntries(new Set(filteredAndSortedEntries.map(e => e._id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedEntries.size === 0) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedEntries.size} selected password(s)?`
    );
    
    if (confirmed && onBulkDelete) {
      try {
        await onBulkDelete(Array.from(selectedEntries));
        setSelectedEntries(new Set());
        toast.success(`${selectedEntries.size} passwords deleted successfully`);
      } catch (error) {
        toast.error('Failed to delete selected passwords');
      }
    }
  };

  const getStatsText = () => {
    const total = entries.length;
    const filtered = filteredAndSortedEntries.length;
    const favorites = entries.filter(e => e.isFavorite).length;
    const compromised = entries.filter(e => e.isCompromised).length;
    const weak = entries.filter(e => e.strength !== undefined && e.strength < 3).length;

    return { total, filtered, favorites, compromised, weak };
  };

  const stats = getStatsText();

  return (
    <div className="space-y-6">
      {/* Search and Filter Bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search passwords, usernames, emails, notes, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Category Filter */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="lastUpdated-desc">Recently Updated</option>
            <option value="lastUpdated-asc">Oldest First</option>
            <option value="siteName-asc">Name A-Z</option>
            <option value="siteName-desc">Name Z-A</option>
            <option value="category-asc">Category A-Z</option>
            <option value="strength-desc">Strongest First</option>
            <option value="strength-asc">Weakest First</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-3 ${viewMode === 'grid' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
              } transition-colors`}
              title="Grid View"
            >
              <FiGrid size={20} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-3 ${viewMode === 'list' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
              } transition-colors`}
              title="List View"
            >
              <FiList size={20} />
            </button>
          </div>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-3 rounded-lg border transition-colors ${
              showFilters 
                ? 'bg-blue-500 text-white border-blue-500' 
                : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
            }`}
          >
            <FiFilter size={20} />
          </button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterOptions.favorites}
                  onChange={(e) => setFilterOptions(prev => ({ ...prev, favorites: e.target.checked }))}
                  className="rounded text-blue-500 focus:ring-blue-500"
                />
                <FiStar className="text-yellow-500" size={16} />
                <span className="text-sm">Favorites Only</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterOptions.compromised}
                  onChange={(e) => setFilterOptions(prev => ({ ...prev, compromised: e.target.checked }))}
                  className="rounded text-blue-500 focus:ring-blue-500"
                />
                <FiAlertTriangle className="text-red-500" size={16} />
                <span className="text-sm">Compromised Only</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filterOptions.weak}
                  onChange={(e) => setFilterOptions(prev => ({ ...prev, weak: e.target.checked }))}
                  className="rounded text-blue-500 focus:ring-blue-500"
                />
                <span className="text-sm">Weak Passwords Only</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Stats and Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
        <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
          <span>Total: {stats.total}</span>
          <span>Showing: {stats.filtered}</span>
          {stats.favorites > 0 && <span>❤️ {stats.favorites} favorites</span>}
          {stats.compromised > 0 && <span className="text-red-500">⚠️ {stats.compromised}</span>}
          {stats.weak > 0 && <span className="text-yellow-500">🔒 {stats.weak} weak</span>}
        </div>

        <div className="flex items-center gap-2">
          {/* Bulk Actions */}
          {selectedEntries.size > 0 && (
            <>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {selectedEntries.size} selected
              </span>
              <button
                onClick={handleBulkDelete}
                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-1"
              >
                <FiTrash2 size={16} />
                Delete
              </button>
            </>
          )}

          {/* Import/Export */}
          {onExport && (
            <div className="flex items-center gap-2">
              <button
                onClick={onExport}
                className="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-1"
                title="Export Passwords (JSON)"
              >
                <FiDownload size={16} />
                Export
              </button>
              <button
                onClick={() => onExport('detailed')}
                className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1"
                title="Export Detailed Report"
              >
                <FiDownload size={16} />
                Detailed
              </button>
            </div>
          )}
          
          {onImport && (
            <button
              onClick={onImport}
              className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-1"
              title="Import Passwords"
            >
              <FiUpload size={16} />
              Import
            </button>
          )}

          {/* Select All */}
          <button
            onClick={handleSelectAll}
            className="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-sm"
          >
            {selectedEntries.size === filteredAndSortedEntries.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>
      </div>

      {/* Password List */}
      <div className={
        viewMode === 'grid' 
          ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
          : 'space-y-4'
      }>
        {filteredAndSortedEntries.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <div className="text-gray-400 text-lg mb-2">No passwords found</div>
            <p className="text-gray-500 text-sm">
              {search || category !== 'All' || Object.values(filterOptions).some(Boolean)
                ? 'Try adjusting your search or filters'
                : 'Add your first password to get started'
              }
            </p>
          </div>
        ) : (
          filteredAndSortedEntries.map(entry => (
            <div key={entry._id} className="relative">
              {/* Selection Checkbox */}
              <div className="absolute top-2 left-2 z-10">
                <input
                  type="checkbox"
                  checked={selectedEntries.has(entry._id)}
                  onChange={() => handleSelectEntry(entry._id)}
                  className="rounded text-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <PasswordCard
                entry={entry}
                onEdit={onEdit}
                onDelete={onDelete}
                onCopy={onCopy}
                onToggleFavorite={onToggleFavorite}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PasswordList; 