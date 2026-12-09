import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Dna, Activity, Heart, ShieldAlert, ArrowLeft, 
  CheckCircle2, ExternalLink, Calendar, Loader2, BookOpen 
} from 'lucide-react';

export default function DiseaseDetailPage() {
  const { diseaseId } = useParams();
  const [disease, setDisease] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getDiseaseDetail(diseaseId);
        setDisease(data);
      } catch (err) {
        setError(err.message || 'Disease details could not be found.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [diseaseId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500 font-medium">Loading clinical disease guide...</p>
      </div>
    );
  }

  if (error || !disease) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Disease Guide Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'Unable to retrieve disease specifications.'}</p>
        <Link to="/diseases" className="text-xs font-semibold text-teal-600 hover:underline">
          &larr; Back to Disease Library
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Button */}
      <Link
        to="/diseases"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Disease Library</span>
      </Link>

      {/* Main Condition Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-3 py-1 text-xs font-bold bg-teal-50 text-teal-800 rounded-full">
            {disease.category}
          </span>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>Reviewed: {new Date(disease.last_reviewed_date).toLocaleDateString()}</span>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          {disease.name}
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
          {disease.overview}
        </p>

        {/* Associated Genes Badge Row */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase">Primary Associated Genes:</span>
          {disease.key_genes.map((gene, idx) => (
            <span key={idx} className="px-2.5 py-1 bg-slate-100 text-slate-800 font-mono text-xs rounded-lg font-semibold">
              {gene}
            </span>
          ))}
        </div>
      </div>

      {/* Biological Basis */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-3">
        <div className="flex items-center gap-2">
          <Dna className="w-5 h-5 text-teal-600" />
          <h2 className="text-lg font-bold text-slate-900">Biological & Genetic Etiology</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {disease.biological_basis}
        </p>
      </div>

      {/* 2-Column: Symptoms & Risk Factors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Symptoms */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-3">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900">Characteristic Clinical Symptoms</h3>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
            {disease.symptoms.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Risk Factors */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-3">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900">Major Documented Risk Factors</h3>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
            {disease.risk_factors.map((rf, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-teal-600 font-bold">•</span>
                <span>{rf}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Prevention & Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Prevention */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-3">
          <h3 className="text-base font-bold text-slate-900">Evidence-Based Prevention & Risk Reduction</h3>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
            {disease.prevention_guidelines.map((pg, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{pg}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Screening */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-3">
          <h3 className="text-base font-bold text-slate-900">Standard Clinical Screening Recommendations</h3>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-600">
            {disease.screening_recommendations.map((sr, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{sr}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Consultation Advice Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-3">
        <h3 className="text-base font-bold text-white">When to Seek Medical Consultation</h3>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {disease.consultation_advice}
        </p>
      </div>

      {/* Evidence Sources */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Evidence Sources & Clinical Citations
        </h3>
        <ul className="space-y-2 text-xs text-slate-600">
          {disease.evidence_sources.map((src, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <span className="font-semibold text-slate-700">{src.source}</span>
              {src.pmid && (
                <span className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[10px]">
                  PMID: {src.pmid}
                </span>
              )}
              {src.url && (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-teal-600 hover:underline flex items-center gap-0.5"
                >
                  <span>Link</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
