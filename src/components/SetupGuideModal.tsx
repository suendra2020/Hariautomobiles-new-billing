import { X } from 'lucide-react';

interface SetupGuideModalProps {
  onClose: () => void;
}

export function SetupGuideModal({ onClose }: SetupGuideModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 id="setup-guide-title" className="text-xl font-bold text-navy-900">
              Connect Supabase & Netlify
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Right now bills are saved in this browser so you can try everything. Connect Supabase to enable staff login and shared storage across phones and computers.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 shrink-0"
            aria-label="Close setup guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ol className="mt-5 space-y-4 text-sm text-slate-800 list-decimal list-inside">
          <li>
            <span className="font-semibold text-navy-900">Run the SQL file:</span> Open your Supabase project, go to <strong>SQL Editor</strong>, paste <code>supabase/schema.sql</code>, and click <strong>Run</strong>.
          </li>
          <li>
            <span className="font-semibold text-navy-900">Turn off public sign-up:</span> In <strong>Authentication → Providers → Email</strong>, turn off <strong>Allow new users to sign up</strong>.
          </li>
          <li>
            <span className="font-semibold text-navy-900">Add staff accounts:</span> Create each staff user in <strong>Authentication → Users</strong>, then insert their User UID into <code>public.staff_users</code>.
          </li>
          <li>
            <span className="font-semibold text-navy-900">Set two Netlify variables:</span> In Netlify site settings, add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> (never use a secret or service_role key).
          </li>
          <li>
            <span className="font-semibold text-navy-900">Deploy:</span> Netlify uses the included <code>netlify.toml</code> (build <code>npm run build</code>, publish <code>dist</code>, SPA redirect to <code>/index.html</code>).
          </li>
        </ol>

        <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-6 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
