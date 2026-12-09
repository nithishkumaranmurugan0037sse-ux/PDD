import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, HelpCircle, Activity } from 'lucide-react';

export default function RiskBadge({ category, relativeRisk }) {
  switch (category) {
    case 'pathogenic_variant_detected':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
          <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
          <span>Pathogenic Variant Detected</span>
        </span>
      );
    case 'significantly_elevated':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
          <span>Significantly Elevated ({relativeRisk ? `${relativeRisk}x` : 'High'})</span>
        </span>
      );
    case 'moderately_elevated':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-800 border border-yellow-300">
          <Activity className="w-3.5 h-3.5 text-yellow-600" />
          <span>Moderately Elevated ({relativeRisk ? `${relativeRisk}x` : 'Elevated'})</span>
        </span>
      );
    case 'carrier_only':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-300">
          <Activity className="w-3.5 h-3.5 text-purple-600" />
          <span>Carrier Status</span>
        </span>
      );
    case 'average_population_risk':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Average Population Risk</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-300">
          <HelpCircle className="w-3.5 h-3.5 text-slate-600" />
          <span>Inconclusive Data</span>
        </span>
      );
  }
}
