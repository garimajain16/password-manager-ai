import React, { useState, useEffect } from 'react';
import { FiCopy, FiRefreshCw, FiEye, FiEyeOff, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SPECIAL = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const SIMILAR = 'il1Lo0O';

function getRandomChar(str) {
  return str[Math.floor(Math.random() * str.length)];
}

function generatePassword(options) {
  let chars = '';
  if (options.uppercase) chars += UPPERCASE;
  if (options.lowercase) chars += LOWERCASE;
  if (options.numbers) chars += NUMBERS;
  if (options.special) chars += SPECIAL;
  if (options.excludeSimilar) {
    chars = chars.split('').filter(c => !SIMILAR.includes(c)).join('');
  }
  if (!chars) return '';
  
  let pwd = '';
  for (let i = 0; i < options.length; i++) {
    pwd += getRandomChar(chars);
  }
  return pwd;
}

function generatePassphrase(wordCount = 4) {
  const words = [
    'apple', 'brave', 'cloud', 'dance', 'eagle', 'flame', 'grace', 'happy',
    'island', 'jungle', 'knight', 'light', 'magic', 'noble', 'ocean', 'peace',
    'quiet', 'river', 'storm', 'tiger', 'unity', 'voice', 'water', 'youth'
  ];
  
  const selectedWords = [];
  for (let i = 0; i < wordCount; i++) {
    selectedWords.push(words[Math.floor(Math.random() * words.length)]);
  }
  
  return selectedWords.map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join('-') + Math.floor(Math.random() * 100);
}

function getStrength(password) {
  let score = 0;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 20) score++;
  return Math.min(score, 5);
}

async function checkPasswordBreach(password) {
  try {
    const response = await fetch('/api/breach/check', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ password })
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Breach check failed:', error);
    return { breached: false };
  }
}

const strengthColors = [
  'bg-red-500',
  'bg-orange-500', 
  'bg-yellow-500',
  'bg-blue-500',
  'bg-green-500',
];

const strengthLabels = [
  'Very Weak',
  'Weak', 
  'Fair',
  'Strong',
  'Very Strong',
];

const defaultOptions = {
  uppercase: true,
  lowercase: true,
  numbers: true,
  special: false,
  excludeSimilar: false,
  length: 16,
  type: 'password' // 'password' or 'passphrase'
};

function PasswordGenerator({ onGenerate, initialSiteName = '' }) {
  const [options, setOptions] = useState(defaultOptions);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [show, setShow] = useState(false);
  const [breachStatus, setBreachStatus] = useState(null);
  const [checkingBreach, setCheckingBreach] = useState(false);
  const [history, setHistory] = useState([]);

  // AI suggestions based on site name
  const getAISuggestion = () => {
    if (initialSiteName) {
      return `💡 Consider including "${initialSiteName}" in your password for better memorability!`;
    }
    const suggestions = [
      '🔒 Use a mix of uppercase, lowercase, numbers, and symbols for maximum security',
      '📏 Longer passwords (16+ characters) are significantly more secure',
      '🚫 Avoid using personal information like birthdays or names',
      '🔄 Consider using a passphrase for better memorability',
      '⚡ Enable breach checking to ensure your password hasn\'t been compromised'
    ];
    return suggestions[Math.floor(Math.random() * suggestions.length)];
  };

  const [aiSuggestion, setAiSuggestion] = useState(getAISuggestion());

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setOptions((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (type === 'range' ? Number(value) : value),
    }));
  };

  const handleGenerate = () => {
    let pwd;
    if (options.type === 'passphrase') {
      pwd = generatePassphrase(4);
    } else {
      pwd = generatePassword(options);
    }
    
    setPassword(pwd);
    setCopied(false);
    setBreachStatus(null);
    setAiSuggestion(getAISuggestion());
    
    // Add to history
    setHistory(prev => [pwd, ...prev.slice(0, 4)]);
    
    if (onGenerate) onGenerate(pwd);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      toast.success('Password copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy password');
    }
  };

  const handleBreachCheck = async () => {
    if (!password) return;
    
    setCheckingBreach(true);
    try {
      const result = await checkPasswordBreach(password);
      setBreachStatus(result);
      
      if (result.breached) {
        toast.error(`⚠️ Password found in ${result.count} data breaches!`);
      } else {
        toast.success('✅ Password not found in known breaches');
      }
    } catch (error) {
      toast.error('Failed to check password breach status');
    } finally {
      setCheckingBreach(false);
    }
  };

  const selectHistoryPassword = (historicalPassword) => {
    setPassword(historicalPassword);
    setBreachStatus(null);
    if (onGenerate) onGenerate(historicalPassword);
  };

  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line
  }, [options.uppercase, options.lowercase, options.numbers, options.special, options.excludeSimilar, options.length, options.type]);

  const strength = getStrength(password);

  return (
    <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 space-y-6">
      {/* Password Display */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <input
            type={show ? 'text' : 'password'}
            className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-lg font-mono focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            value={password}
            readOnly
            placeholder="Generated password will appear here..."
          />
          <button
            onClick={() => setShow(!show)}
            className="p-3 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            title={show ? 'Hide password' : 'Show password'}
          >
            {show ? <FiEyeOff size={20} /> : <FiEye size={20} />}
          </button>
          <button
            onClick={handleCopy}
            className={`p-3 rounded-lg bg-green-500 text-white hover:bg-green-600 transition-all ${copied ? 'bg-green-600 scale-95' : ''}`}
            title="Copy to clipboard"
          >
            {copied ? <FiCheck size={20} /> : <FiCopy size={20} />}
          </button>
          <button
            onClick={handleGenerate}
            className="p-3 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition-colors"
            title="Generate new password"
          >
            <FiRefreshCw size={20} />
          </button>
        </div>

        {/* Strength Meter */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
              <div 
                className={`h-3 rounded-full transition-all duration-300 ${strengthColors[strength]}`}
                style={{ width: `${((strength + 1) / 6) * 100}%` }}
              ></div>
            </div>
            <span className="text-sm font-semibold min-w-20">{strengthLabels[strength]}</span>
          </div>
          {strength < 3 && (
            <p className="text-sm text-red-500">
              💡 Consider increasing length or adding more character types
            </p>
          )}
        </div>

        {/* Breach Check */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleBreachCheck}
            disabled={checkingBreach || !password}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {checkingBreach ? 'Checking...' : 'Check Breaches'}
          </button>
          {breachStatus && (
            <div className={`px-3 py-1 rounded-full text-sm ${
              breachStatus.breached 
                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            }`}>
              {breachStatus.breached 
                ? `⚠️ Found in ${breachStatus.count} breaches` 
                : '✅ Safe'}
            </div>
          )}
        </div>
      </div>

      {/* Password Type Selection */}
      <div className="space-y-4">
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="type"
              value="password"
              checked={options.type === 'password'}
              onChange={handleChange}
              className="text-blue-500"
            />
            <span>Random Password</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="type"
              value="passphrase"
              checked={options.type === 'passphrase'}
              onChange={handleChange}
              className="text-blue-500"
            />
            <span>Passphrase</span>
          </label>
        </div>

        {/* Password Options */}
        {options.type === 'password' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  name="uppercase" 
                  checked={options.uppercase} 
                  onChange={handleChange}
                  className="text-blue-500"
                />
                <span>Uppercase (A-Z)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  name="lowercase" 
                  checked={options.lowercase} 
                  onChange={handleChange}
                  className="text-blue-500"
                />
                <span>Lowercase (a-z)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  name="numbers" 
                  checked={options.numbers} 
                  onChange={handleChange}
                  className="text-blue-500"
                />
                <span>Numbers (0-9)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  name="special" 
                  checked={options.special} 
                  onChange={handleChange}
                  className="text-blue-500"
                />
                <span>Symbols (!@#$)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer col-span-2">
                <input 
                  type="checkbox" 
                  name="excludeSimilar" 
                  checked={options.excludeSimilar} 
                  onChange={handleChange}
                  className="text-blue-500"
                />
                <span>Exclude similar characters (il1Lo0O)</span>
              </label>
            </div>

            {/* Length Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-medium">Password Length</label>
                <span className="text-lg font-bold text-blue-600">{options.length}</span>
              </div>
              <input
                type="range"
                name="length"
                min={8}
                max={64}
                value={options.length}
                onChange={handleChange}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>8</span>
                <span>64</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Password History */}
      {history.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium text-gray-700 dark:text-gray-300">Recent Passwords</h4>
          <div className="space-y-1">
            {history.map((pwd, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700 rounded">
                <code className="flex-1 text-sm font-mono truncate">{pwd}</code>
                <button
                  onClick={() => selectHistoryPassword(pwd)}
                  className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Suggestion */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🤖</span>
          <div>
            <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-1">AI Security Tip</h4>
            <p className="text-sm text-blue-700 dark:text-blue-300">{aiSuggestion}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PasswordGenerator; 