import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, Download, Trash2, AlertOctagon, 
  CheckCircle2, AlertCircle, Loader2, Lock, FileCode 
} from 'lucide-react';

export default function PrivacyManagementPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleExportData = async () => {
    setExporting(true);
    setError('');
    try {
      const data = await api.exportPersonalData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GeneRisk_PersonalDataExport_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSuccess('Personal data archive successfully generated and downloaded.');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Data export failed.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmText !== 'DELETE') {
      setError('Please type DELETE in capital letters to confirm account erasure.');
      return;
    }

    setDeleting(true);
    setError('');
    try {
      await api.deleteAccount();
      logout();
      navigate('/?account_deleted=true');
    } catch (err) {
      setError(err.message || 'Account deletion failed.');
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Privacy, Governance & Data Rights</h1>
        <p className="text-xs text-slate-500 mt-1">
          Complete transparency and user control over your sensitive health and genetic records
        </p>
      </div>

      {success && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Card 1: Data Protection Principles */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Lock className="w-4 h-4 text-teal-600" />
          <span>Our Privacy & Security Architecture</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <div className="font-bold text-slate-800">1. Client Isolation</div>
            <p>Row-Level Security (RLS) ensures only authenticated account owners can read or write their genetic findings.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <div className="font-bold text-slate-800">2. No Third-Party Brokers</div>
            <p>Your VCF data is never sold, licensed, or shared with life insurers or commercial marketing entities.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <div className="font-bold text-slate-800">3. Curated In-House Matching</div>
            <p>Variant lookups are performed against local ClinVar and GWAS catalog tables without sending unencrypted genomic streams to external servers.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <div className="font-bold text-slate-800">4. Right to Erasure</div>
            <p>One-click cascade deletion purges database metadata, file storage, and credentials permanently.</p>
          </div>
        </div>
      </div>

      {/* Card 2: Export Data (GDPR Right to Portability) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Export All Personal Health Data</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Download a complete JSON export of your demographics, questionnaire history, pedigree, and risk evaluations.
            </p>
          </div>
          <button
            onClick={handleExportData}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4 text-teal-600" />}
            <span>Export Data Archive (.json)</span>
          </button>
        </div>
      </div>

      {/* Card 3: Account & Data Deletion (GDPR Right to Erasure) */}
      <div className="bg-rose-50/50 border border-rose-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-rose-900">Permanent Account & Genetic Data Erasure</h3>
            <p className="text-xs text-rose-800 leading-relaxed">
              This action cannot be undone. All uploaded VCF files, parsed genetic variants, family medical history, lifestyle records, and previous risk assessments will be permanently removed from disk and database tables.
            </p>
          </div>
        </div>

        {!showDeleteModal ? (
          <button
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Request Permanent Account Deletion
          </button>
        ) : (
          <div className="bg-white p-4 rounded-xl border border-rose-300 space-y-3 max-w-md">
            <label className="block text-xs font-bold text-slate-800">
              Type <span className="font-mono text-rose-600 font-bold">DELETE</span> to confirm permanent erasure:
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
            />
            <div className="flex gap-2">
              <button
                onClick={() => { setShowDeleteModal(false); setConfirmText(''); }}
                className="px-3 py-1.5 border border-slate-300 text-xs font-semibold text-slate-600 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleting || confirmText !== 'DELETE'}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg disabled:opacity-50 flex items-center gap-1.5"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Permanently Purge My Data</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
