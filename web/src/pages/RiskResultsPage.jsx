import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import { jsPDF } from 'jspdf';
import { 
  Activity, ShieldAlert, Download, FileText, ChevronDown, 
  ChevronUp, ExternalLink, AlertCircle, Info, RefreshCw, Loader2 
} from 'lucide-react';

export default function RiskResultsPage() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [error, setError] = useState('');

  const loadAssessments = async () => {
    try {
      const data = await api.getAssessments();
      setAssessments(data || []);
      if (data && data.length > 0 && !expandedId) {
        setExpandedId(data[0].id);
      }
    } catch (err) {
      setError('Failed to fetch risk assessment records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssessments();
  }, []);

  const handleRecalculate = async () => {
    setEvaluating(true);
    setError('');
    try {
      await api.evaluateRisk({});
      await loadAssessments();
    } catch (err) {
      setError(err.message || 'Recalculation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleExportPDF = (a) => {
    const doc = new jsPDF();

    // Document styling
    doc.setFillColor(15, 23, 42); // slate-900 header
    doc.rect(0, 0, 210, 35, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('GENIRISK HEALTH REPORT', 14, 18);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Genetic Disease Risk Assessment Platform (Educational Non-Diagnostic)', 14, 26);

    // Metadata
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(10);
    doc.text(`Condition: ${a.disease_name}`, 14, 46);
    doc.text(`Report Date: ${new Date(a.created_at).toLocaleDateString()}`, 14, 52);
    doc.text(`Model Version: ${a.model_version_id}`, 14, 58);
    doc.text(`Risk Category: ${a.risk_category.replace(/_/g, ' ').toUpperCase()}`, 14, 64);
    if (a.relative_risk_ratio) {
      doc.text(`Relative Risk: ${a.relative_risk_ratio}x (Baseline: ${a.population_baseline_percent}%)`, 14, 70);
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(14, 75, 196, 75);

    // Section 1: Contributing Factors
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Contributing Factors Summary', 14, 85);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);

    const splitGen = doc.splitTextToSize(`• Genetics: ${a.genetic_contribution_summary}`, 180);
    doc.text(splitGen, 14, 93);

    const genOffset = 93 + (splitGen.length * 5);
    const splitLife = doc.splitTextToSize(`• Lifestyle: ${a.lifestyle_contribution_summary}`, 180);
    doc.text(splitLife, 14, genOffset);

    const lifeOffset = genOffset + (splitLife.length * 5);
    const splitFam = doc.splitTextToSize(`• Family History: ${a.family_history_contribution_summary}`, 180);
    doc.text(splitFam, 14, lifeOffset);

    // Section 2: Recommendations
    const recOffset = lifeOffset + (splitFam.length * 5) + 8;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Clinical Next Steps & Physician Discussion Guide', 14, recOffset);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);

    let currY = recOffset + 8;
    a.actionable_recommendations.forEach((rec) => {
      const splitRec = doc.splitTextToSize(`- ${rec}`, 180);
      doc.text(splitRec, 14, currY);
      currY += splitRec.length * 5;
    });

    // Disclaimer footer
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 260, 196, 260);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    const disclaimer = 'IMPORTANT NOTICE: This report is for educational purposes only and does not constitute medical diagnosis, genetic confirmation, or clinical guidance. Always review findings with a certified genetic counselor or physician.';
    doc.text(doc.splitTextToSize(disclaimer, 180), 14, 266);

    doc.save(`GeneRisk_${a.disease_id}_Report.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500 font-medium">Loading clinical risk evaluations...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Genetic Disease Risk Predictions</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Evidence-based educational risk assessments combining validated genomic markers, lifestyle, and family pedigrees
          </p>
        </div>

        <button
          onClick={handleRecalculate}
          disabled={evaluating}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs disabled:opacity-50"
        >
          {evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          <span>Recalculate Assessments</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {assessments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
          <Activity className="w-12 h-12 text-teal-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">No Risk Evaluations Generated Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Upload your VCF sequencing file or complete your health questionnaire to run our multi-factorial risk prediction models.
          </p>
          <Link
            to="/upload-vcf"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl"
          >
            Upload Genetic VCF &rarr;
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {assessments.map((a) => {
            const isExpanded = expandedId === a.id;

            return (
              <div
                key={a.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden transition-all"
              >
                {/* Header Row */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : a.id)}
                  className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-slate-50/50"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-bold text-slate-900">{a.disease_name}</h3>
                      <RiskBadge category={a.risk_category} relativeRisk={a.relative_risk_ratio} />
                    </div>
                    <p className="text-xs text-slate-500">
                      Evaluated: {new Date(a.created_at).toLocaleDateString()} • Model: {a.model_version_id} • Confidence: <span className="uppercase font-semibold text-teal-700">{a.confidence_level.replace('_', ' ')}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Absolute Estimate</div>
                      <div className="text-xl font-bold text-slate-900">
                        {a.absolute_risk_percent ? `${a.absolute_risk_percent}%` : 'N/A'}
                      </div>
                    </div>
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                  </div>
                </div>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <div className="p-6 pt-0 border-t border-slate-100 space-y-6">
                    {/* Accessible Risk Comparison Bar Chart */}
                    <div className="mt-6 bg-slate-50/70 p-4 rounded-xl border border-slate-200/80 space-y-3">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                        <span>Estimated Predisposition vs. Population Baseline</span>
                        <span className="font-mono text-teal-700">
                          Relative Risk: {a.relative_risk_ratio ? `${a.relative_risk_ratio}x` : 'N/A'}
                        </span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-slate-700 font-medium">Your Estimated Risk</span>
                            <span className="font-mono font-bold text-slate-900">{a.absolute_risk_percent ?? 0}%</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                            <div
                              className="bg-teal-600 h-2.5 rounded-full transition-all"
                              style={{ width: `${Math.min(100, a.absolute_risk_percent || 0)}%` }}
                              role="progressbar"
                              aria-valuenow={a.absolute_risk_percent || 0}
                              aria-valuemin={0}
                              aria-valuemax={100}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-slate-500">General Population Baseline</span>
                            <span className="font-mono text-slate-600">{a.population_baseline_percent ?? 0}%</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-slate-500 h-2 rounded-full transition-all"
                              style={{ width: `${Math.min(100, a.population_baseline_percent || 0)}%` }}
                              role="progressbar"
                              aria-valuenow={a.population_baseline_percent || 0}
                              aria-valuemin={0}
                              aria-valuemax={100}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 3 Contribution Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                        <div className="text-[11px] font-bold text-teal-800 uppercase tracking-wider mb-1">
                          1. Genetic Finding
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {a.genetic_contribution_summary}
                        </p>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                        <div className="text-[11px] font-bold text-teal-800 uppercase tracking-wider mb-1">
                          2. Lifestyle Contribution
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {a.lifestyle_contribution_summary}
                        </p>
                      </div>

                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                        <div className="text-[11px] font-bold text-teal-800 uppercase tracking-wider mb-1">
                          3. Family Pedigree
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {a.family_history_contribution_summary}
                        </p>
                      </div>
                    </div>

                    {/* Findings Table if present */}
                    {a.findings && a.findings.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Identified ClinVar / GWAS Variants ({a.findings.length})
                        </h4>
                        <div className="border border-slate-200 rounded-xl overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                              <tr>
                                <th className="p-3">Variant ID</th>
                                <th className="p-3">Gene</th>
                                <th className="p-3">Locus</th>
                                <th className="p-3">Genotype</th>
                                <th className="p-3">Clinical Significance</th>
                                <th className="p-3">Odds Ratio</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {a.findings.map((f, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/50">
                                  <td className="p-3 font-mono font-bold text-teal-700">{f.variant_id}</td>
                                  <td className="p-3 font-semibold">{f.gene_symbol}</td>
                                  <td className="p-3 font-mono text-slate-500">{f.chromosome}:{f.position}</td>
                                  <td className="p-3 font-mono">{f.user_genotype}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                      f.clinical_significance === 'Pathogenic' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                                    }`}>
                                      {f.clinical_significance}
                                    </span>
                                  </td>
                                  <td className="p-3 font-mono">{f.odds_ratio ? `${f.odds_ratio}x` : 'N/A'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Actionable Recommendations */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Suggested Discussion Points with Your Healthcare Provider
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        {a.actionable_recommendations.map((rec, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-teal-600 font-bold">•</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Model Limitations Notice */}
                    <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-xl text-xs text-amber-900 flex items-start gap-3">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Scientific Limitations & Provenance:</strong> {a.clinical_limitations}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
                      <Link
                        to={`/diseases/${a.disease_id}`}
                        className="text-xs font-semibold text-teal-600 hover:underline flex items-center gap-1"
                      >
                        <span>Learn more about {a.disease_name} in Disease Library</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        onClick={() => handleExportPDF(a)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 text-teal-600" />
                        <span>Export Clean Clinical PDF Report</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
