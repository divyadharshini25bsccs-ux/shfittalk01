import { Link } from 'react-router-dom';

export const Logo = ({ to = '/', size = 'md', showTagline = false }) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-lavender-500 to-sage-500 flex items-center justify-center shadow-soft transition-transform group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3a7 7 0 0 0-7 7c0 2.6 1.4 4.8 3.5 6v2.5A1.5 1.5 0 0 0 10 20h4a1.5 1.5 0 0 0 1.5-1.5V16c2.1-1.2 3.5-3.4 3.5-6a7 7 0 0 0-7-7Z" />
          <path d="M9.5 10.5c1-1.5 3.5-1.5 5 0" />
          <path d="M10 22h4" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`${textSize} font-display font-semibold tracking-tight text-charcoal-900`}>
          SelfTalk<span className="text-lavender-600">Shift</span>
        </span>
        {showTagline && (
          <p className="text-[11px] text-charcoal-500 font-medium">
            Think differently. See clearly. Grow gradually.
          </p>
        )}
      </div>
    </Link>
  );
};

export default Logo;
