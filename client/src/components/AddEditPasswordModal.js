import React, { useState, useEffect } from 'react';
import { FiEye, FiEyeOff, FiX, FiRefreshCw, FiHeart, FiTag } from 'react-icons/fi';
import PasswordGenerator from './PasswordGenerator';
import toast from 'react-hot-toast';

const categories = ['Personal', 'Banking', 'Work', 'Social', 'Shopping', 'Entertainment', 'Other'];

function AddEditPasswordModal({ open, onClose, onSave, initialData }) {
  const [form, setForm] = useState({
    siteName: '',
    url: '',
    username: '',
    email: '',
    password: '',
    notes: '',
    category: 'Personal',
    tags: [],
    isFavorite: false
  });
  
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [breachStatus, setBreachStatus] = useState(null);

  useEffect(() => {
    if (open) {
      setForm(initialData ? {
        ...initialData,
        tags: initialData.tags || [],
        isFavorite: initialData.isFavorite || false
      } : {
        siteName: '',
        url: '',
        username: '',
        email: '',
        password: '',
        notes: '',
        category: 'Personal',
        tags: [],
        isFavorite: false
      });
      setError('');
      setBreachStatus(null);
    }
  }, [open, initialData]);

  useEffect(() => {
    if (form.password) {
      const strength = calculatePasswordStrength(form.password);
      setPasswordStrength(strength);
    }
  }, [form.password]);

  const calculatePasswordStrength = (password) => {
    let score = 0;
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return Math.min(score, 5);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTagAdd = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim();
      if (!form.tags.includes(newTag)) {
        setForm(prev => ({
          ...prev,
          tags: [...prev.tags, newTag]
        }));
      }
      setTagInput('');
    }
  };

  const handleTagRemove = (tagToRemove) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleGeneratedPassword = (password) => {
    setForm(prev => ({ ...prev, password }));
    setShowGenerator(false);
    toast.success('Password generated and applied!');
  };

  const checkPasswordBreach = async () => {
    if (!form.password) return;
    
    try {
      const response = await fetch('/api/breach/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ password: form.password })
      });
      
      const data = await response.json();
      setBreachStatus(data);
      
      if (data.breached) {
        toast.error(`⚠️ Password found in ${data.count} data breaches!`);
      } else {
        toast.success('✅ Password not found in known breaches');
      }
    } catch (error) {
      toast.error('Failed to check password breach status');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate required fields
      if (!form.siteName.trim()) {
        throw new Error('Site name is required');
      }
      if (!form.password.trim()) {
        throw new Error('Password is required');
      }

      // Prepare data for saving
      const dataToSave = {
        ...form,
        siteName: form.siteName.trim(),
        url: form.url.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        notes: form.notes.trim(),
        tags: form.tags.filter(tag => tag.trim())
      };

      await onSave(dataToSave);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const strengthColors = ['text-red-500', 'text-red-500', 'text-yellow-500', 'text-blue-500', 'text-green-500', 'text-green-500'];
  const strengthLabels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong', 'Very Strong'];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {initialData ? 'Edit Password' : 'Add New Password'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Site Name *
                </label>
                <input
                  type="text"
                  name="siteName"
                  value={form.siteName}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="e.g., Google, Facebook, Bank of America"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Website URL
                </label>
                <input
                  type="url"
                  name="url"
                  value={form.url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="https://example.com"
                />
              </div>
            </div>

            {/* Login Credentials */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Your username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="your.email@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password *
              </label>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type={show ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono"
                    placeholder="Enter or generate a password"
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                  >
                    {show ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGenerator(!showGenerator)}
                    className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    title="Generate Password"
                  >
                    <FiRefreshCw size={20} />
                  </button>
                </div>

                {/* Password Strength */}
                {form.password && (
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          passwordStrength <= 1 ? 'bg-red-500' :
                          passwordStrength <= 2 ? 'bg-yellow-500' :
                          passwordStrength <= 3 ? 'bg-blue-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${((passwordStrength + 1) / 6) * 100}%` }}
                      ></div>
                    </div>
                    <span className={`text-sm font-medium ${strengthColors[passwordStrength]}`}>
                      {strengthLabels[passwordStrength]}
                    </span>
                    <button
                      type="button"
                      onClick={checkPasswordBreach}
                      className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded hover:bg-purple-200 transition-colors"
                    >
                      Check Breach
                    </button>
                  </div>
                )}

                {/* Breach Status */}
                {breachStatus && (
                  <div className={`p-2 rounded text-sm ${
                    breachStatus.breached 
                      ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                      : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  }`}>
                    {breachStatus.breached 
                      ? `⚠️ Password found in ${breachStatus.count} data breaches` 
                      : '✅ Password not found in known breaches'}
                  </div>
                )}

                {/* Password Generator */}
                {showGenerator && (
                  <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                    <PasswordGenerator 
                      onGenerate={handleGeneratedPassword}
                      initialSiteName={form.siteName}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Category and Favorite */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isFavorite"
                    checked={form.isFavorite}
                    onChange={handleChange}
                    className="rounded text-red-500 focus:ring-red-500"
                  />
                  <FiHeart className={form.isFavorite ? 'text-red-500 fill-current' : 'text-gray-400'} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Add to Favorites
                  </span>
                </label>
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags
              </label>
              <div className="space-y-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagAdd}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Type a tag and press Enter"
                />
                {form.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full text-sm"
                      >
                        <FiTag size={12} />
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleTagRemove(tag)}
                          className="ml-1 text-blue-600 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-100"
                        >
                          <FiX size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Notes
              </label>
              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                placeholder="Additional notes or security questions..."
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? 'Saving...' : (initialData ? 'Update Password' : 'Save Password')}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-6 py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddEditPasswordModal; 