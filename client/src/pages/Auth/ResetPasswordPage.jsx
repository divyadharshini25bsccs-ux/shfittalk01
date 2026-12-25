import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import Card from '../../components/Card.jsx';
import Input from '../../components/Input.jsx';
import Button from '../../components/Button.jsx';
import authService from '../../services/authService.js';
import { useToast } from '../../context/ToastContext.jsx';

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!token.trim()) {
      setError('Reset token is missing. Please request a new reset link.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authService.resetPassword({
        token: token.trim(),
        password,
        confirmPassword,
      });
      toast.success(data.message || 'Password updated successfully.');
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Could not reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wellness-gradient min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <h1 className="font-display text-3xl font-bold text-charcoal-900">Set a new password</h1>
          <p className="text-sm text-charcoal-600">
            Choose a strong password for your SelfTalkShift account.
          </p>
        </div>

        <Card className="p-7 rounded-3xl shadow-card space-y-5">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!searchParams.get('token') && (
              <Input
                label="Reset Token"
                name="token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your reset token"
                required
              />
            )}
            <Input
              label="New Password"
              name="password"
              type="password"
              placeholder="At least 8 chars, upper, lower, number"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button type="submit" loading={submitting} className="w-full" size="lg">
              Update Password
            </Button>
          </form>

          <p className="text-center text-sm text-charcoal-600">
            <Link to="/login" className="font-semibold text-lavender-700 hover:underline">
              Back to sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
