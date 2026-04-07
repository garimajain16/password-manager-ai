import React from 'react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import CryptoJS from 'crypto-js';

function AddEdit() {
  const [form, setForm] = useState({
    siteName: '',
    url: '',
    username: '',
    password: '',
    notes: '',
    category: 'Personal',
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const { masterPassword } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!masterPassword) {
      setError('Master password is not set. Please unlock your vault first.');
      return;
    }
    // Encrypt the password before saving (stub, replace with actual save logic)
    const encryptedPassword = CryptoJS.AES.encrypt(form.password, masterPassword).toString();
    alert('Password encrypted and ready to save: ' + encryptedPassword);
  };

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Add / Edit Password</h2>
      <div className="bg-white dark:bg-gray-800 rounded shadow p-6 flex flex-col gap-4">
        {error && <div className="text-red-500 text-sm text-center mb-2">{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input type="text" name="siteName" placeholder="Website/App Name" value={form.siteName} onChange={handleChange} required className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" />
          <input type="url" name="url" placeholder="URL (optional)" value={form.url} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" />
          <input type="text" name="username" placeholder="Username/Email" value={form.username} onChange={handleChange} required className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" />
          <div className="flex items-center gap-2">
            <input type={show ? 'text' : 'password'} name="password" placeholder="Password" value={form.password} onChange={handleChange} required className="flex-1 px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" />
            <button type="button" onClick={() => setShow((s) => !s)} className="text-gray-500 hover:text-gray-700" title={show ? 'Hide' : 'Show'}>
              {show ? <span role="img" aria-label="hide">🙈</span> : <span role="img" aria-label="show">👁️</span>}
            </button>
          </div>
          <textarea name="notes" placeholder="Notes (optional)" value={form.notes} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" />
          <select name="category" value={form.category} onChange={handleChange} className="px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <option value="Personal">Personal</option>
            <option value="Banking">Banking</option>
            <option value="Work">Work</option>
            <option value="Social">Social</option>
            <option value="Other">Other</option>
          </select>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">Save</button>
        </form>
      </div>
    </div>
  );
}

export default AddEdit; 