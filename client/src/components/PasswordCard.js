import React, { useState } from 'react';
import { 
  FiEye, 
  FiEyeOff, 
  FiCopy, 
  FiEdit2, 
  FiTrash2, 
  FiExternalLink, 
  FiHeart,
  FiAlertTriangle,
  FiShield,
  FiTag
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const strengthColors = {
  0: 'text-red-500',
  1: 'text-red-500',
  2: 'text-yellow-500',
  3: 'text-blue-500',
  4: 'text-green-500',
  5: 'text-green-500'
};

const strengthLabels = {
  0: 'Very Weak',
  1: 'Weak',
  2: 'Fair', 
  3: 'Strong',
  4: 'Very Strong',
  5: 'Very Strong'
};

const categoryColors = {
  'Personal': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  'Banking': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  'Work': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  'Social': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  'Shopping': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  'Entertainment': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  'Other': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
};

function PasswordCard({ entry, onEdit, onDelete, onCopy, onToggleFavorite }) {
  const [showPassword, setShowPassword] = useState(false);
  const [copying, setCopying] = useState(false);

  const handleCopy = async (text, type = 'password') => {
    if (copying) return;
    
    setCopying(true);
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} copied!`);
      if (onCopy) onCopy(text);
    } catch (error) {
      toast.error(`Failed to copy ${type}`);
    } finally {
      setTimeout(() => setCopying(false), 1000);
    }
  };

  const handleUrlClick = (url) => {
    let formattedUrl = url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      formattedUrl = 'https://' + url;
    }
    window.open(formattedUrl, '_blank', 'noopener,noreferrer');
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-xl transition-all duration-200">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">
              {entry.siteName}
            </h3>
            {entry.isFavorite && (
              <FiHeart 
                className="text-red-500 fill-current" 
                size={16} 
                style={{ fill: 'currentColor' }}
              />
            )}
            {entry.isCompromised && (
              <FiAlertTriangle className="text-red-500" size={16} title="Password compromised" />
            )}
          </div>
          
          {entry.url && (
            <button
              onClick={() => handleUrlClick(entry.url)}
              className="flex items-center gap-1 text-blue-500 hover:text-blue-700 text-sm hover:underline transition-colors"
            >
              <span className="truncate max-w-xs">{entry.url}</span>
              <FiExternalLink size={12} />
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleFavorite && onToggleFavorite(entry)}
            className={`p-2 rounded-lg transition-colors ${
              entry.isFavorite 
                ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' 
                : 'text-gray-400 hover:text-red-500 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
            title={entry.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <FiHeart 
              className={entry.isFavorite ? 'fill-current' : ''} 
              size={16} 
              style={entry.isFavorite ? { fill: 'currentColor' } : {}}
            />
          </button>
          
          <button
            onClick={() => onEdit(entry)}
            className="p-2 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
            title="Edit password"
          >
            <FiEdit2 size={16} />
          </button>
          
          <button
            onClick={() => onDelete(entry)}
            className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Delete password"
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {/* Username/Email */}
        {(entry.username || entry.email) && (
          <div className="space-y-2">
            {entry.username && (
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Username
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg font-mono text-sm">
                    {entry.username}
                  </code>
                  <button
                    onClick={() => handleCopy(entry.username, 'username')}
                    disabled={copying}
                    className="p-2 text-gray-500 hover:text-green-500 transition-colors disabled:opacity-50"
                    title="Copy username"
                  >
                    <FiCopy size={14} />
                  </button>
                </div>
              </div>
            )}
            
            {entry.email && (
              <div>
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Email
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg font-mono text-sm">
                    {entry.email}
                  </code>
                  <button
                    onClick={() => handleCopy(entry.email, 'email')}
                    disabled={copying}
                    className="p-2 text-gray-500 hover:text-green-500 transition-colors disabled:opacity-50"
                    title="Copy email"
                  >
                    <FiCopy size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Password
            </label>
            <div className="flex items-center gap-2">
              {entry.strength !== undefined && (
                <div className="flex items-center gap-1">
                  <FiShield className={strengthColors[entry.strength]} size={12} />
                  <span className={`text-xs font-medium ${strengthColors[entry.strength]}`}>
                    {strengthLabels[entry.strength]}
                  </span>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <input
              type={showPassword ? 'text' : 'password'}
              value={entry.password || ''}
              readOnly
              className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg font-mono text-sm focus:outline-none"
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="p-2 text-gray-500 hover:text-blue-500 transition-colors"
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
            <button
              onClick={() => handleCopy(entry.password, 'password')}
              disabled={copying}
              className="p-2 text-gray-500 hover:text-green-500 transition-colors disabled:opacity-50"
              title="Copy password"
            >
              <FiCopy size={16} />
            </button>
          </div>
        </div>

        {/* Notes */}
        {entry.notes && (
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Notes
            </label>
            <p className="mt-1 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
              {entry.notes}
            </p>
          </div>
        )}

        {/* Tags */}
        {entry.tags && entry.tags.length > 0 && (
          <div>
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">
              Tags
            </label>
            <div className="flex flex-wrap gap-1">
              {entry.tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs"
                >
                  <FiTag size={10} />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            categoryColors[entry.category] || categoryColors['Other']
          }`}>
            {entry.category}
          </span>
          
          {entry.isCompromised && (
            <span className="px-2 py-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded-full text-xs font-medium">
              ⚠️ Compromised
            </span>
          )}
        </div>

        <div className="text-xs text-gray-500 dark:text-gray-400">
          <div>Updated: {formatDate(entry.lastUpdated)}</div>
          {entry.lastBreachCheck && (
            <div>Checked: {formatDate(entry.lastBreachCheck)}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PasswordCard; 