import { HeartHandshake, PhoneCall, ExternalLink, ShieldAlert } from 'lucide-react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import { CRISIS_RESOURCES } from '../utils/constants.js';

export const SafetyNoticeModal = ({
  isOpen,
  onClose,
  safety,
  canContinue = false,
}) => {
  if (!isOpen || !safety || safety.level === 'none') return null;

  const isCrisis = safety.level === 'crisis';
  const resources =
    Array.isArray(safety.resources) && safety.resources.length > 0
      ? safety.resources
      : CRISIS_RESOURCES;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isCrisis ? 'Immediate Support Is Available' : 'A Gentle Check-In'}
      maxWidth="max-w-xl"
    >
      <div className="space-y-5">
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            isCrisis
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {isCrisis ? (
            <ShieldAlert className="w-5 h-5 mt-0.5 shrink-0 text-rose-600" />
          ) : (
            <HeartHandshake className="w-5 h-5 mt-0.5 shrink-0 text-amber-600" />
          )}
          <p className="text-sm leading-relaxed">{safety.message}</p>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
            Free, Confidential Support Options
          </h3>
          {resources.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-sand-200 bg-sand-50/80 p-3.5 flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-sm font-semibold text-charcoal-900">{item.name}</p>
                <p className="text-xs text-charcoal-500 mt-0.5">{item.detail}</p>
              </div>
              {item.contact.startsWith('http') ? (
                <a
                  href={item.contact}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-lavender-700 hover:underline shrink-0"
                >
                  Open <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage-700 shrink-0 text-right">
                  <PhoneCall className="w-3.5 h-3.5" />
                  {item.contact}
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="text-xs text-charcoal-500 leading-relaxed">
          If you are in immediate physical danger, please call your local emergency number or go to
          the nearest hospital emergency department.
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant={isCrisis ? 'sage' : 'primary'} onClick={onClose}>
            {isCrisis && !canContinue ? 'Close & Step Back' : 'I Understand'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SafetyNoticeModal;
