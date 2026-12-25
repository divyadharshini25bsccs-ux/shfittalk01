import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, HeartHandshake, Mail, ArrowLeft } from 'lucide-react';
import Card from '../../components/Card.jsx';
import { CRISIS_RESOURCES } from '../../utils/constants.js';

const PAGES = {
  privacy: {
    title: 'Privacy Policy',
    icon: ShieldCheck,
    intro:
      'SelfTalkShift is built with the understanding that personal thought records are deeply sensitive.',
    sections: [
      {
        heading: 'What we store',
        body: 'We store only the account details you provide (name, email, hashed password) and the thought records and preferences you choose to save.',
      },
      {
        heading: 'Strict isolation & security',
        body: 'Passwords are hashed using bcrypt. Sessions use HTTP-only cookies. Every thought record is strictly scoped to your user ID—no other user can view, edit, or delete your records.',
      },
      {
        heading: 'AI & model training policy',
        body: 'Your private thought records are never used to train AI models without your explicit informed consent. When AI suggestions are disabled in your settings, the built-in rule-based CBT engine handles every prompt locally on the server.',
      },
      {
        heading: 'Export & permanent deletion',
        body: 'You can download all of your thought records as JSON or permanently delete your account and all associated records at any time from your Profile & Settings page.',
      },
    ],
  },
  terms: {
    title: 'Terms of Use',
    icon: FileText,
    intro: 'By using SelfTalkShift, you agree to use the platform as a personal self-reflection and educational tool.',
    sections: [
      {
        heading: 'Educational purpose',
        body: 'SelfTalkShift provides structured prompts inspired by Cognitive Behavioural Therapy (CBT). It does not provide medical advice, psychotherapy, or clinical diagnosis.',
      },
      {
        heading: 'Account responsibility',
        body: 'You are responsible for keeping your password confidential and for the accuracy of any information you choose to enter.',
      },
      {
        heading: 'Acceptable use',
        body: 'Please do not attempt to access other users\' data, bypass security controls, or disrupt the service.',
      },
    ],
  },
  disclaimer: {
    title: 'Wellness & Safety Disclaimer',
    icon: HeartHandshake,
    intro:
      'SelfTalkShift is a self-guided reflection tool designed to support everyday awareness of thinking patterns.',
    sections: [
      {
        heading: 'Not a replacement for therapy',
        body: 'This application does not diagnose anxiety, depression, or any other mental health condition, does not recommend medication, and does not claim to cure or treat any condition.',
      },
      {
        heading: 'Understanding emotional ratings',
        body: 'Before-and-after intensity ratings are purely personal check-ins. A lower rating after a session reflects your momentary self-report—not proof of clinical improvement.',
      },
      {
        heading: 'When to seek professional support',
        body: 'If you are experiencing persistent distress, feeling overwhelmed, or thinking about harming yourself, please reach out to a qualified mental health professional or a crisis support line immediately.',
      },
    ],
    showCrisis: true,
  },
  contact: {
    title: 'Contact SelfTalkShift',
    icon: Mail,
    intro: 'We welcome feedback, accessibility suggestions, and privacy questions.',
    sections: [
      {
        heading: 'Support & Feedback',
        body: 'For general inquiries, technical support, or data privacy requests, contact your deployment administrator or email support@selftalkshift.local.',
      },
      {
        heading: 'Urgent Mental Health Needs',
        body: 'SelfTalkShift does not monitor messages for emergencies. If you need immediate emotional or crisis support, please use the free 24/7 resources listed below.',
      },
    ],
    showCrisis: true,
  },
};

export const LegalPage = ({ type = 'privacy' }) => {
  const page = PAGES[type] || PAGES.privacy;
  const Icon = page.icon;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-500 hover:text-lavender-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to home
      </Link>

      <Card className="p-7 sm:p-9 space-y-7">
        <div className="space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-lavender-100 text-lavender-700 flex items-center justify-center">
            <Icon className="w-5 h-5" />
          </div>
          <h1 className="font-display text-3xl font-bold text-charcoal-900">{page.title}</h1>
          <p className="text-charcoal-600 leading-relaxed">{page.intro}</p>
        </div>

        <div className="space-y-5">
          {page.sections.map((section) => (
            <div key={section.heading} className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold text-charcoal-900">
                {section.heading}
              </h2>
              <p className="text-sm text-charcoal-600 leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>

        {page.showCrisis && (
          <div className="pt-4 border-t border-sand-200 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">
              Free Crisis Support Resources
            </h3>
            <div className="space-y-2">
              {CRISIS_RESOURCES.map((res) => (
                <div
                  key={res.name}
                  className="rounded-xl border border-sand-200 bg-sand-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                >
                  <div>
                    <p className="text-sm font-medium text-charcoal-900">{res.name}</p>
                    <p className="text-xs text-charcoal-500">{res.detail}</p>
                  </div>
                  <span className="text-xs font-semibold text-sage-700">{res.contact}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default LegalPage;
