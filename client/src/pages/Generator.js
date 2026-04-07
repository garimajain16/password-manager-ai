import React, { useState } from 'react';
import { FiKey, FiSave, FiCopy } from 'react-icons/fi';
import PasswordGenerator from '../components/PasswordGenerator';
import AddEditPasswordModal from '../components/AddEditPasswordModal';
import AIAssistant from '../components/AIAssistant';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function Generator() {
  const { token } = useAuth();
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [saveModalOpen, setSaveModalOpen] = useState(false);

  const handlePasswordGenerated = (password) => {
    setGeneratedPassword(password);
  };

  const handleSavePassword = () => {
    if (!generatedPassword) {
      toast.error('Generate a password first');
      return;
    }
    setSaveModalOpen(true);
  };

  const handleSaveToVault = async (formData) => {
    try {
      const res = await fetch('/api/passwords', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          password: generatedPassword
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save password');

      toast.success('Password saved to vault successfully!');
      setSaveModalOpen(false);
    } catch (err) {
      throw new Error(err.message);
    }
  };

  const handleCopyPassword = async () => {
    if (!generatedPassword) {
      toast.error('Generate a password first');
      return;
    }

    try {
      await navigator.clipboard.writeText(generatedPassword);
      toast.success('Password copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy password');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <FiKey className="text-blue-500" size={32} />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Password Generator
          </h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Generate strong, secure passwords with customizable options. 
          Check for breaches and save directly to your vault.
        </p>
      </div>

      {/* Password Generator */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
        <PasswordGenerator onGenerate={handlePasswordGenerated} />
      </div>

      {/* Quick Actions */}
      {generatedPassword && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Quick Actions
          </h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleCopyPassword}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              <FiCopy size={18} />
              Copy Password
            </button>
            
            <button
              onClick={handleSavePassword}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <FiSave size={18} />
              Save to Vault
            </button>
          </div>
        </div>
      )}

      {/* Tips Section */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          💡 Password Security Tips
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-gray-300">
          <div className="space-y-2">
            <p>• Use at least 12 characters for strong passwords</p>
            <p>• Include uppercase, lowercase, numbers, and symbols</p>
            <p>• Avoid personal information like names or dates</p>
          </div>
          <div className="space-y-2">
            <p>• Use unique passwords for each account</p>
            <p>• Consider passphrases for memorable security</p>
            <p>• Regularly check for compromised passwords</p>
          </div>
        </div>
      </div>

      {/* Save Modal */}
      <AddEditPasswordModal
        open={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        onSave={handleSaveToVault}
        initialData={{
          siteName: '',
          url: '',
          username: '',
          email: '',
          password: generatedPassword,
          notes: 'Generated password',
          category: 'Personal',
          tags: ['generated'],
          isFavorite: false
        }}
      />

      {/* AI Assistant */}
      <AIAssistant passwords={[]} />
    </div>
  );
}

export default Generator; 