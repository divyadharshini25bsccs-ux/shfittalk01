import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Input from '../../components/Input.jsx';
import Button from '../../components/Button.jsx';
import authService from '../../services/authService.js';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authService.forgotPassword(email.trim());
      setResult(data);
    } catch (err) {
      setError(err.message || 'Unable to process your request right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wellness-gradient min-h-[calc(100vh-5rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <h1 className="font-display text-3xl font-bold text-charcoal-900">Reset your password</h1>
          <p className="text-sm text-charcoal-600">
            Enter your account email and we&apos;ll prepare password reset instructions.
          </p>
        </div>

        <Card className="p-7 rounded-3xl shadow-card space-y-5">
          {result ? (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-sage-100 text-sage-700 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm text-charcoal-700 leading-relaxed">{result.message}</p>

              {result.devResetToken && (
                <div className="rounded-xl border border-lavender-200 bg-lavender-50 p-3.5 text-left space-y-2">
                  <p className="text-xs font-semibold text-lavender-800">
                    Development mode reset shortcut
                  </p>
                  <Link
                    to={`/reset-password?token=${result.devResetToken}`}
                    className="block text-xs text-lavender-700 underline break-all"
                  >
                    Continue to Reset Password
                  </Link>
                </div>
              )}

              <Link to="/login" className="block pt-2">
                <Button variant="secondary" className="w-full">
                  Return to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
                  {error}
                </div>
              )}
              <Input
                label="Email Address"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" loading={submitting} className="w-full" size="lg">
                Send Reset Instructions
              </Button>
              <Link
                to="/login"
                className="flex items-center justify-center gap-1.5 text-sm text-charcoal-500 hover:text-lavender-700 pt-1"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to sign in
              </Link>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
