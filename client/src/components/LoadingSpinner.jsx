import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="min-h-screen wellness-gradient flex flex-col items-center justify-center gap-3 p-6">
        <div className="w-12 h-12 rounded-2xl bg-white border border-sand-200 shadow-soft flex items-center justify-center">
          <Loader2 className="w-6 h-6 text-lavender-600 animate-spin" />
        </div>
        <p className="text-sm text-charcoal-500 font-medium">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-10 text-charcoal-500">
      <Loader2 className="w-5 h-5 text-lavender-600 animate-spin" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};

export default LoadingSpinner;
