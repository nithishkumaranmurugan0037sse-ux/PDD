import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Dna, CheckCircle2, AlertCircle, Loader2, ArrowRight, 
  BarChart3, Activity, ShieldCheck, RefreshCw 
} from 'lucide-react';

export default function AnalysisStatusPage() {
  const { fileId } = useParams();
  const navigate = useNavigate();

  const [metadata, setMetadata] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStatus() {
      try {
        const [metaRes, sumRes] = await Promise.all([
          api.getFileMetadata(fileId),
          api.getFileSummary(fileId),
        ]);
        setMetadata(metaRes);
        setSummary(sumRes);
      } catch (err) {
        setError(err.message || 'Failed to load file analysis status.');
      } finally {
        setLoading(false);
      }
    }
    loadStatus();
  }, [fileId]);

  const handleRunEvaluation = async () => {
    setEvaluating(true);
    setError('');
    try {
      await api.evaluateRisk({ file_id: fileId });
      navigate('/results');
    } catch (err) {
      setError(err.message || 'Risk evaluation calculation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500 font-medium">Reading VCF headers and quality metrics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-800 rounded-full">
            Analysis Completed
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Genetic Analysis & Quality Control</h1>
          <p className="text-xs text-slate-500">File: {metadata?.filename} ({metadata?.genome_assembly})</p>
        </div>

        <button
          onClick={handleRunEvaluation}
          disabled={evaluating}
          className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors disabled:opacity-50"
        >
          {evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
          <span>{evaluating ? 'Computing Models...' : 'Evaluate Disease Risks Now →'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* QC Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium mb-1">Valid Variants</div>
          <div className="text-2xl font-bold text-slate-900">{summary?.valid_variants?.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Passed Format QC</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium mb-1">ClinVar/GWAS Hits</div>
          <div className="text-2xl font-bold text-teal-600">{summary?.annotated_findings_count}</div>
          <div className="text-[11px] text-slate-500 mt-1">Targeted Loci Matched</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium mb-1">Ti/Tv Quality Ratio</div>
          <div className="text-2xl font-bold text-slate-900">{summary?.ti_tv_ratio || 'N/A'}</div>
          <div className="text-[11px] text-slate-500 mt-1">Expected: 2.0 - 2.1 (WGS)</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium mb-1">Skipped / Malformed</div>
          <div className="text-2xl font-bold text-slate-900">{summary?.skipped_records}</div>
          <div className="text-[11px] text-slate-500 mt-1">Filtered safely</div>
        </div>
      </div>

      {/* Detail Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-teal-600" />
          <span>Sequencing File Metadata</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">File Name:</span>
            <span className="font-mono font-semibold text-slate-800">{metadata?.filename}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Genome Assembly:</span>
            <span className="font-semibold text-slate-800">{metadata?.genome_assembly}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">File Size:</span>
            <span className="font-semibold text-slate-800">{((metadata?.file_size_bytes || 0) / 1024).toFixed(1)} KB</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Processing Status:</span>
            <span className="font-semibold text-emerald-700 capitalize">{metadata?.status}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Uploaded At:</span>
            <span className="font-semibold text-slate-800">
              {metadata?.created_at ? new Date(metadata.created_at).toLocaleString() : 'Just now'}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Variant Interpretation:</span>
            <span className="font-semibold text-teal-700">ClinVar & GWAS Catalog Curated</span>
          </div>
        </div>
      </div>

      <div className="text-center pt-4">
        <button
          onClick={handleRunEvaluation}
          disabled={evaluating}
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl shadow-xs"
        >
          {evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          <span>Proceed to Risk Predictions Dashboard &rarr;</span>
        </button>
      </div>
    </div>
  );
}
