import { X } from 'lucide-react';
import { supabaseConfigStatus } from '../lib/supabase';

interface SetupGuideModalProps {
  onClose: () => void;
}

export function SetupGuideModal({ onClose }: SetupGuideModalProps) {
  const urlOk = supabaseConfigStatus.hasUrl;
  const keyOk = supabaseConfigStatus.hasKey;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 id="setup-guide-title" className="text-xl font-bold text-navy-900">
              Connect Supabase & Netlify
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Right now bills are saved in this browser only because Supabase keys were not found in this build.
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

        {/* Non-sensitive boolean check for Netlify debugging */}
        <div className="mt-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-sm space-y-1.5">
          <div className="font-semibold text-navy-900">Build variable check</div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
            <code className="text-xs sm:text-sm text-slate-800 break-all">VITE_SUPABASE_URL</code>
            <span
              className={`text-xs font-semibold whitespace-nowrap ${
                urlOk ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {urlOk
                ? 'Detected'
                : supabaseConfigStatus.urlPresentRaw
                  ? 'Invalid URL (must start with https://)'
                  : 'Missing'}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
            <code className="text-xs sm:text-sm text-slate-800 break-all">VITE_SUPABASE_PUBLISHABLE_KEY</code>
            <span
              className={`text-xs font-semibold whitespace-nowrap ${
                keyOk ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {keyOk ? 'Detected' : 'Missing'}
            </span>
          </div>
        </div>

        <ol className="mt-5 space-y-3.5 text-sm text-slate-800 list-decimal list-inside">
          <li>
            <span className="font-semibold text-navy-900">Add variables in Netlify (GitHub does not copy secrets):</span> Open <strong>Netlify → Site configuration → Environment variables</strong> and add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> (never use a secret or service_role key). Set scope to <strong>All scopes / Builds</strong>.
          </li>
          <li>
            <span className="font-semibold text-navy-900">Rebuild in Netlify:</span> Open <strong>Deploys → Trigger deploy → Clear cache and deploy site</strong>. Vite reads <code>VITE_*</code> values only during the build.
          </li>
          <li>
            <span className="font-semibold text-navy-900">Run the SQL file:</span> In Supabase <strong>SQL Editor</strong>, paste <code>supabase/schema.sql</code> and click <strong>Run</strong>.
          </li>
          <li>
            <span className="font-semibold text-navy-900">Turn off public sign-up:</span> In <strong>Authentication → Providers → Email</strong>, turn off <strong>Allow new users to sign up</strong>.
          </li>
          <li>
            <span className="font-semibold text-navy-900">Approve staff accounts:</span> Create each staff user in <strong>Authentication → Users</strong>, then add their email to <code>public.staff_users</code>.
          </li>
        </ol>

        <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto h-11 px-6 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
