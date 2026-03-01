import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      return;
    }

    setIsLoading(true);
    try {
      await resetPassword(email);
      setEmailSent(true);
    } catch (error) {
      // Error is handled in useAuth hook
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-app-bg px-4">
      <div className="w-full max-w-md">
        {/* Logo/Title */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-accent-primary mb-2">
            OutlierIQ
          </h1>
          <p className="text-text-secondary">Reset your password</p>
        </div>

        {/* Reset Password Card */}
        <div className="bg-card-bg border border-border-default rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-text-primary mb-2">
            Forgot Password?
          </h2>
          <p className="text-sm text-text-secondary mb-6">
            Enter your email and we'll send you a link to reset your password.
          </p>

          {emailSent ? (
            <div className="space-y-4">
              <div className="bg-accent-success/10 border border-accent-success/30 rounded-md p-4">
                <p className="text-accent-success text-sm">
                  Password reset email sent! Check your inbox and follow the
                  instructions.
                </p>
              </div>

              <Link
                to="/login"
                className="block w-full bg-button-primary hover:bg-button-hover text-white text-center font-medium py-2.5 px-4 rounded-md transition-colors"
              >
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-text-primary mb-2"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 bg-input-bg border border-input-border rounded-md text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary focus:border-transparent"
                  placeholder="you@example.com"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-button-primary hover:bg-button-hover text-white font-medium py-2.5 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Sending...' : 'Send Reset Link'}
              </button>

              {/* Back to Login Link */}
              <div className="text-center">
                <Link
                  to="/login"
                  className="text-sm text-accent-primary hover:text-button-hover transition-colors"
                >
                  Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
