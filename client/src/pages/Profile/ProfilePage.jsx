import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Shield, KeyRound, User, Trash2 } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Input from '../../components/Input.jsx';
import Button from '../../components/Button.jsx';
import Modal from '../../components/Modal.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import userService from '../../services/userService.js';
import thoughtService from '../../services/thoughtService.js';

export const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [preferences, setPreferences] = useState({
    emailReminders: false,
    weeklySummary: false,
    privacyPrivateByDefault: true,
    allowAiSuggestions: true,
    dataTrainingConsent: false,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPreferences({
      emailReminders: Boolean(user.preferences?.emailReminders),
      weeklySummary: Boolean(user.preferences?.weeklySummary),
      privacyPrivateByDefault: user.preferences?.privacyPrivateByDefault !== false,
      allowAiSuggestions: user.preferences?.allowAiSuggestions !== false,
      dataTrainingConsent: Boolean(user.preferences?.dataTrainingConsent),
    });
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.warning('Please enter a valid name.');
      return;
    }
    setSavingProfile(true);
    try {
      const data = await userService.updateProfile({
        name: name.trim(),
        preferences,
      });
      updateUser(data.user);
      toast.success(data.message || 'Profile updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update your profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.warning('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      const data = await userService.changePassword(passwords);
      toast.success(data.message || 'Password updated.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message || 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleExportRecords = async () => {
    setExporting(true);
    try {
      const blob = await thoughtService.exportAll();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'selftalkshift-thought-records.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Your thought records have been downloaded.');
    } catch (err) {
      toast.error(err.message || 'Could not export records.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.warning('Please enter your password to confirm.');
      return;
    }
    setDeleting(true);
    try {
      await userService.deleteAccount(deletePassword);
      await logout();
      toast.success('Your account and all records have been permanently deleted.');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.message || 'Could not delete account.');
    } finally {
      setDeleting(false);
    }
  };

  const togglePref = (key) => {
    setPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl font-bold text-charcoal-900">Profile &amp; Settings</h1>
        <p className="text-sm text-charcoal-500">
          Manage your account details, privacy controls, and personal thought data.
        </p>
      </div>

      {/* Profile & Preferences */}
      <Card className="p-6 sm:p-7 space-y-6">
        <div className="flex items-center gap-2.5 text-charcoal-900">
          <User className="w-5 h-5 text-lavender-600" />
          <h2 className="font-display text-lg font-semibold">Personal Details &amp; Preferences</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Email Address"
              value={user?.email || ''}
              disabled
              className="opacity-70 cursor-not-allowed"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-sand-100">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              Privacy &amp; Notification Controls
            </h3>

            {[
              {
                key: 'allowAiSuggestions',
                label: 'Allow AI-assisted CBT suggestions (when configured)',
                desc: 'Turn off anytime to use only the built-in rule-based CBT engine.',
              },
              {
                key: 'emailReminders',
                label: 'Gentle check-in reminders',
                desc: 'Opt in to occasional reflection reminders.',
              },
              {
                key: 'weeklySummary',
                label: 'Weekly summary preference',
                desc: 'Remember your preference for weekly pattern overviews.',
              },
              {
                key: 'dataTrainingConsent',
                label: 'Consent to anonymised model training',
                desc: 'Off by default. Your records are never used for training without explicit consent.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-4 rounded-xl border border-sand-200 bg-sand-50/60 p-3.5 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-charcoal-800">{item.label}</p>
                  <p className="text-xs text-charcoal-500 mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(preferences[item.key])}
                  onChange={() => togglePref(item.key)}
                  className="mt-1 h-4 w-4 accent-lavender-600 rounded"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={savingProfile}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Change Password */}
      <Card className="p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-2.5 text-charcoal-900">
          <KeyRound className="w-5 h-5 text-sage-600" />
          <h2 className="font-display text-lg font-semibold">Change Password</h2>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
            required
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              placeholder="8+ chars, upper, lower, number"
              value={passwords.newPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))}
              required
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="sage" loading={savingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </Card>

      {/* Export & Delete Data */}
      <Card className="p-6 sm:p-7 space-y-5">
        <h2 className="font-display text-lg font-semibold text-charcoal-900">Your Data</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-sand-200 bg-sand-50/70 p-4">
          <div>
            <p className="text-sm font-semibold text-charcoal-900">
              Download personal thought records
            </p>
            <p className="text-xs text-charcoal-500">
              Export all of your saved reflections as a portable JSON file.
            </p>
          </div>
          <Button variant="secondary" onClick={handleExportRecords} loading={exporting}>
            <Download className="w-4 h-4" />
            Export JSON
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
          <div>
            <p className="text-sm font-semibold text-rose-900">Delete account &amp; all data</p>
            <p className="text-xs text-rose-700">
              Permanently deletes your profile and every thought record associated with it.
            </p>
          </div>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="w-4 h-4" />
            Delete Account
          </Button>
        </div>
      </Card>

      <Modal
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeletePassword('');
        }}
        title="Confirm Account Deletion"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <p className="text-sm text-charcoal-600 leading-relaxed">
            This will permanently delete your SelfTalkShift account and every thought record you
            have saved. Please enter your password to confirm.
          </p>
          <Input
            label="Your Password"
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            required
          />
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setDeleteOpen(false);
                setDeletePassword('');
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={deleting}>
              Permanently Delete
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProfilePage;
