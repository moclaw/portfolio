import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../../../shared/context/AuthContext";
import { useToast } from "../../../../shared/context/ToastContext";
import { slideIn } from "../../../../shared/utils/motion";

const ChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { changePassword, mustChangePassword, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const validatePassword = () => {
    if (formData.newPassword.length < 8) {
      return 'New password must be at least 8 characters';
    }
    if (formData.newPassword !== formData.confirmPassword) {
      return 'New password and confirm password do not match';
    }
    if (formData.currentPassword === formData.newPassword) {
      return 'New password must be different from current password';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const validationError = validatePassword();
    if (validationError) {
      setError(validationError);
      showError(validationError);
      setIsLoading(false);
      return;
    }

    const result = await changePassword(
      formData.currentPassword,
      formData.newPassword,
      formData.confirmPassword
    );

    if (result.success) {
      showSuccess('Password changed successfully!');
      navigate('/admin', { replace: true });
    } else {
      showError(result.error || 'Failed to change password');
      setError(result.error);
    }

    setIsLoading(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4 pt-20">
      <motion.div
        variants={slideIn('up', 'tween', 0, 0.3)}
        initial="hidden"
        animate="show"
        className="bg-tertiary rounded-2xl p-8 max-w-md w-full relative"
      >
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-white font-bold text-2xl mb-2">
            Change Password Required
          </h2>
          <p className="text-secondary text-sm">
            {mustChangePassword 
              ? 'For security reasons, you must change your password before continuing.'
              : 'Update your password to keep your account secure.'}
          </p>
        </div>

        {error && (
          <div className="bg-red-500 text-white p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Current Password
            </label>
            <input
              type="password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-primary border border-gray-600 rounded-lg text-white focus:outline-none focus:border-secondary"
              required
              disabled={isLoading}
              placeholder="Enter your current password"
            />
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-2">
              New Password
            </label>
            <input
              type="password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-primary border border-gray-600 rounded-lg text-white focus:outline-none focus:border-secondary"
              required
              disabled={isLoading}
              placeholder="Minimum 8 characters"
              minLength={8}
            />
          </div>

          <div>
            <label className="block text-white text-sm font-medium mb-2">
              Confirm New Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-primary border border-gray-600 rounded-lg text-white focus:outline-none focus:border-secondary"
              required
              disabled={isLoading}
              placeholder="Re-enter new password"
              minLength={8}
            />
          </div>

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-secondary hover:bg-secondary/80 text-white font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Changing Password...
                </span>
              ) : 'Change Password'}
            </button>

            {mustChangePassword && (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2 text-gray-400 hover:text-white text-sm transition-colors"
              >
                Logout instead
              </button>
            )}
          </div>
        </form>

        <div className="mt-6 p-4 bg-primary/50 rounded-lg">
          <h4 className="text-white text-sm font-medium mb-2">Password Requirements:</h4>
          <ul className="text-secondary text-xs space-y-1">
            <li className={formData.newPassword.length >= 8 ? 'text-green-400' : ''}>
              • At least 8 characters
            </li>
            <li className={formData.newPassword && formData.newPassword !== formData.currentPassword ? 'text-green-400' : ''}>
              • Different from current password
            </li>
            <li className={formData.newPassword && formData.newPassword === formData.confirmPassword ? 'text-green-400' : ''}>
              • Passwords must match
            </li>
          </ul>
        </div>
      </motion.div>
    </div>
  );
};

export default ChangePassword;
