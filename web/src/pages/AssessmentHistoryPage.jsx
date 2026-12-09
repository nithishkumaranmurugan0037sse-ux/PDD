import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import { History, Calendar, Activity, ArrowRight, Loader2 } from 'lucide-react';

export default function AssessmentHistoryPage() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getAssessments();
        setAssessments(data || []);
      } catch (err) {
        console.error('Failed to load assessment history:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500 font-medium">Loading evaluation timeline...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Historical Risk Assessments</h1>
        <p className="text-xs text-slate-500 mt-1">
          Chronological record of every multi-factorial risk model computation generated for your account
        </p>
      </div>

      {assessments.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs divide-y divide-slate-100">
          {assessments.map((a) => (
            <div key={a.id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition-colors">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-bold text-slate-900">{a.disease_name}</h3>
                  <RiskBadge category={a.risk_category} relativeRisk={a.relative_risk_ratio} />
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-2">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{new Date(a.created_at).toLocaleString()}</span>
                  </span>
                  <span>•</span>
                  <span>Model: {a.model_version_id}</span>
                  <span>•</span>
                  <span>Absolute Risk: <strong>{a.absolute_risk_percent ? `${a.absolute_risk_percent}%` : 'N/A'}</strong></span>
                </p>
              </div>

              <Link
                to="/results"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <span>View Full Analysis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <History className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No Historical Records Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Once you upload a genetic file or complete the questionnaire, historical risk evaluations will be archived here.
          </p>
          <Link
            to="/upload-vcf"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-lg text-xs font-semibold"
          >
            Upload VCF File
          </Link>
        </div>
      )}
    </div>
  );
}
