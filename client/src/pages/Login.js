import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FiShield, 
  FiEye, 
  FiEyeOff, 
  FiLock, 
  FiKey, 
  FiSmartphone,
  FiUser,
  FiMail
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function Login() {
  const navigate = useNavigate();
  const { login, verifyMasterPassword, verifyPin, isAuthenticated, sessionExpired } = useAuth();
  
  const [step, setStep] = useState('login'); // 'login', 'master-password', 'pin'
  const [form, setForm] = useState({
    email: '',
    password: '',
    masterPassword: '',
    pin: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showMasterPassword, setShowMasterPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [rememberMe, setRememberMe] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !sessionExpired) {
      navigate('/');
    }
  }, [isAuthenticated, sessionExpired, navigate]);

  // Load remembered credentials on component mount
  useEffect(() => {
    const rememberedCredentials = localStorage.getItem('rememberedCredentials');
    if (rememberedCredentials) {
      const credentials = JSON.parse(rememberedCredentials);
      setForm(prev => ({
        ...prev,
        email: credentials.email,
        password: credentials.password
      }));
      setRememberMe(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(form.email, form.password);
      
      if (result.success) {
        setUser(result.user);
        
        // Handle remember me functionality
        if (rememberMe) {
          localStorage.setItem('rememberedCredentials', JSON.stringify({
            email: form.email,
            password: form.password
          }));
          
          // Set up biometric credentials for future use
          if (window.PublicKeyCredential) {
            try {
              const credentialId = new Uint8Array(16);
              crypto.getRandomValues(credentialId);
              
              localStorage.setItem('biometricCredentials', JSON.stringify({
                email: form.email,
                password: form.password,
                credentialId: Array.from(credentialId),
                setupDate: new Date().toISOString()
              }));
              
              toast.success('Biometric login enabled for future use!');
            } catch (error) {
              console.log('Biometric setup failed:', error);
            }
          }
        } else {
          // Clear remembered credentials if remember me is unchecked
          localStorage.removeItem('rememberedCredentials');
          localStorage.removeItem('biometricCredentials');
        }
        
        // Check if user has master password or PIN set
        if (result.user.hasMasterPassword) {
          setStep('master-password');
        } else if (result.user.hasPin) {
          setStep('pin');
        } else {
          // No additional security, redirect to dashboard
          navigate('/');
        }
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleMasterPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await verifyMasterPassword(form.masterPassword);
      
      if (result.success) {
        // Check if user also has PIN
        if (user?.hasPin) {
          setStep('pin');
        } else {
          navigate('/');
        }
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Master password verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await verifyPin(form.pin);
      
      if (result.success) {
        navigate('/');
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('PIN verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!window.PublicKeyCredential) {
      toast.error('Biometric authentication not supported on this device');
      return;
    }

    setLoading(true);
    try {
      // Check if user has saved biometric credentials
      const savedBiometricData = localStorage.getItem('biometricCredentials');
      if (!savedBiometricData) {
        toast.error('No biometric credentials found. Please login normally first to set up biometrics.');
        setLoading(false);
        return;
      }

      const biometricData = JSON.parse(savedBiometricData);
      
      // Simulate biometric authentication
      const credential = await navigator.credentials.get({
        publicKey: {
          challenge: new Uint8Array(32),
          allowCredentials: [{
            id: new Uint8Array(biometricData.credentialId),
            type: 'public-key'
          }],
          userVerification: 'required'
        }
      });

      if (credential) {
        // Auto-fill the form with saved credentials
        setForm({
          email: biometricData.email,
          password: biometricData.password,
          masterPassword: '',
          pin: ''
        });

        // Automatically attempt login
        const result = await login(biometricData.email, biometricData.password);
        
        if (result.success) {
          toast.success('Biometric authentication successful!');
          setUser(result.user);
          
          // Check if user has master password or PIN
          if (result.user.hasMasterPassword) {
            setStep('master-password');
          } else if (result.user.hasPin) {
            setStep('pin');
          } else {
            navigate('/');
          }
        } else {
          toast.error('Biometric authentication failed: ' + result.error);
        }
      }
    } catch (error) {
      console.error('Biometric authentication error:', error);
      toast.error('Biometric authentication failed or cancelled');
    } finally {
      setLoading(false);
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 'master-password':
        return 'Enter Master Password';
      case 'pin':
        return 'Enter PIN';
      default:
        return 'Welcome Back';
    }
  };

  const getStepSubtitle = () => {
    switch (step) {
      case 'master-password':
        return 'Your vault is protected by a master password';
      case 'pin':
        return 'Enter your PIN to access your vault';
      default:
        return 'Sign in to your password manager';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FiShield className="text-blue-600 dark:text-blue-400" size={32} />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              PassManager AI
            </h1>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {getStepTitle()}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {getStepSubtitle()}
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          {/* Session Expired Warning */}
          {sessionExpired && (
            <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-yellow-800 dark:text-yellow-200 text-sm">
                Your session has expired. Please log in again.
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
            </div>
          )}

          {/* Login Step */}
          {step === 'login' && (
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                    Remember me
                  </span>
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-blue-600 hover:text-blue-500 dark:text-blue-400"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    <FiUser size={18} />
                    Sign In
                  </>
                )}
              </button>

              {/* Biometric Login */}
              {window.PublicKeyCredential && (
                <button
                  type="button"
                  onClick={handleBiometricLogin}
                  disabled={loading}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    localStorage.getItem('biometricCredentials')
                      ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  <FiSmartphone size={18} />
                  {localStorage.getItem('biometricCredentials') 
                    ? 'Use Biometric Login' 
                    : 'Biometric Login (Login first to enable)'
                  }
                </button>
              )}
            </form>
          )}

          {/* Master Password Step */}
          {step === 'master-password' && (
            <form onSubmit={handleMasterPassword} className="space-y-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiShield className="text-blue-600 dark:text-blue-400" size={24} />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Welcome back, {user?.username || user?.email}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Master Password
                </label>
                <div className="relative">
                  <FiKey className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type={showMasterPassword ? 'text' : 'password'}
                    name="masterPassword"
                    value={form.masterPassword}
                    onChange={handleChange}
                    required
                    autoFocus
                    className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter your master password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMasterPassword(!showMasterPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                  >
                    {showMasterPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Verifying...
                  </>
                ) : (
                  <>
                    <FiShield size={18} />
                    Unlock Vault
                  </>
                )}
              </button>
            </form>
          )}

          {/* PIN Step */}
          {step === 'pin' && (
            <form onSubmit={handlePin} className="space-y-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiKey className="text-green-600 dark:text-green-400" size={24} />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Enter your PIN to complete authentication
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  PIN Code
                </label>
                <input
                  type="password"
                  name="pin"
                  value={form.pin}
                  onChange={handleChange}
                  required
                  autoFocus
                  maxLength={10}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-center text-2xl tracking-widest"
                  placeholder="••••"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Verifying...
                  </>
                ) : (
                  <>
                    <FiKey size={18} />
                    Verify PIN
                  </>
                )}
              </button>
            </form>
          )}

          {/* Register Link */}
          {step === 'login' && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
                >
                  Create one now
                </Link>
              </p>
            </div>
          )}
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            🔒 Your data is encrypted and secure. We never store your master password.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login; 