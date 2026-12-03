import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Lang } from '../types/schema';
import { I18N } from '../scripts/i18n';

interface RegistrationDetails {
  name: string;
  email: string;
  jobAlertSubscribed: boolean;
}

interface RegistrationModalProps extends RegistrationDetails {
  lang: Lang;
  onClose: () => void;
  onSave: (details: RegistrationDetails) => void;
}

export function RegistrationModal({
  lang,
  name: initialName,
  email: initialEmail,
  jobAlertSubscribed: initialAlerts,
  onClose,
  onSave,
}: RegistrationModalProps) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [jobAlertSubscribed, setJobAlertSubscribed] = useState(initialAlerts);
  const t = I18N[lang].registration;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave({ name: name.trim(), email: email.trim(), jobAlertSubscribed });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="registration-heading"
    >
      <div className="bg-white border border-blue-200 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
        <div className="bg-blue-950 text-white px-6 py-4 flex items-start justify-between gap-4">
          <h2 id="registration-heading" className="text-base font-semibold">
            {t.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-blue-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            {t.name}
            <input
              type="text"
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            {t.email}
            <input
              type="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <label className="flex items-start gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={jobAlertSubscribed}
              onChange={(event) => setJobAlertSubscribed(event.target.checked)}
              className="mt-1"
            />
            <span>{t.emailAlerts}</span>
          </label>
          <p className="text-xs leading-relaxed text-slate-500">{t.note}</p>
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
          >
            {t.save}
          </button>
        </form>
      </div>
    </div>
  );
}
