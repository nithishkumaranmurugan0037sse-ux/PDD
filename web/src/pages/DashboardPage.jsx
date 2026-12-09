import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import { 
  Dna, UploadCloud, Activity, Users, ShieldAlert, 
  ArrowRight, CheckCircle2, AlertCircle, FileText, Sparkles, Loader2 
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [lifestyle, setLifestyle] = useState(null);
  const [familyCount, setFamilyCount] = useState(0);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [filesRes, assessRes, lifeRes, famRes] = await Promise.allSettled([
          api.getGeneticFiles(),
          api.getAssessments(),
          api.getLifestyle(),
          api.getFamilyHistory(),
        ]);

        if (filesRes.status === 'fulfilled') setFiles(filesRes.value || []);
        if (assessRes.status === 'fulfilled') setAssessments(assessRes.value || []);
        if (lifeRes.status === 'fulfilled') setLifestyle(lifeRes.value);
        if (famRes.status === 'fulfilled') setFamilyCount(famRes.value?.length || 0);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500 font-medium">Loading clinical genetics dashboard...</p>
      </div>
    );
  }

  const latestFile = files.length > 0 ? files[files.length - 1] : null;
  const totalVariants = files.reduce((acc, f) => acc + (f.total_variants_detected || 0), 0);
  const totalFindings = files.reduce((acc, f) => acc + (f.annotated_variants_count || 0), 0);

  // Group assessments by latest per disease
  const latestAssessmentsByDisease = {};
  assessments.forEach((a) => {
    if (!latestAssessmentsByDisease[a.disease_id]) {
      latestAssessmentsByDisease[a.disease_id] = a;
    }
  });
  const activeAssessmentList = Object.values(latestAssessmentsByDisease);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Overview Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <span className="px-2.5 py-1 text-[11px] font-semibold bg-teal-500/20 text-teal-300 rounded-full border border-teal-500/30">
              Personal Genetics Hub
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.display_name || user?.full_name || 'Patient'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Track your genomic analysis, update behavioral lifestyle factors, and review multi-gene disease risk stratification models.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/upload-vcf"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload VCF File</span>
            </Link>
            <Link
              to="/results"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold border border-white/20 transition-colors"
            >
              <Activity className="w-4 h-4" />
              <span>View Latest Reports</span>
            </Link>
          </div>
        </div>

        {/* 4 Quick Stat Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-700/60">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="text-slate-400 text-xs font-medium mb-1">Genetic Files</div>
            <div className="text-2xl font-bold">{files.length}</div>
            <div className="text-[11px] text-teal-400 mt-1">
              {latestFile ? `${latestFile.genome_assembly} Active` : 'No files uploaded'}
            </div>
          </div>

          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="text-slate-400 text-xs font-medium mb-1">Variants Screened</div>
            <div className="text-2xl font-bold">{totalVariants.toLocaleString()}</div>
            <div className="text-[11px] text-teal-400 mt-1">
              {totalFindings} ClinVar/GWAS Matches
            </div>
          </div>

          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="text-slate-400 text-xs font-medium mb-1">Lifestyle Survey</div>
            <div className="text-2xl font-bold">{lifestyle ? 'Complete' : 'Pending'}</div>
            <div className="text-[11px] text-teal-400 mt-1">
              {lifestyle ? `BMI: ${lifestyle.bmi}` : 'Action Recommended'}
            </div>
          </div>

          <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="text-slate-400 text-xs font-medium mb-1">Family Relatives</div>
            <div className="text-2xl font-bold">{familyCount}</div>
            <div className="text-[11px] text-teal-400 mt-1">
              {familyCount > 0 ? 'Pedigree Linked' : 'Add Family History'}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Guidance Alert if Data is Incomplete */}
      {(!latestFile || !lifestyle || familyCount === 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold">Enhance Your Risk Model Accuracy</h4>
              <p className="text-xs text-amber-800 mt-0.5">
                For the most reliable risk confidence scores, please ensure all three clinical pillars are completed:
                {!latestFile && ' • Upload genetic VCF file'}
                {!lifestyle && ' • Submit lifestyle questionnaire'}
                {familyCount === 0 && ' • Add family pedigree records'}
              </p>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            {!latestFile && (
              <Link to="/upload-vcf" className="px-3 py-1.5 text-xs font-semibold bg-amber-600 text-white rounded-lg hover:bg-amber-700">
                Upload VCF
              </Link>
            )}
            {!lifestyle && (
              <Link to="/lifestyle" className="px-3 py-1.5 text-xs font-semibold bg-white border border-amber-300 text-amber-900 rounded-lg hover:bg-amber-100">
                Lifestyle Form
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Disease Risk Summary Cards Grid */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Current Health Risk Stratifications</h2>
            <p className="text-xs text-slate-500">Estimates combining validated genetic variants, lifestyle metrics, and family history</p>
          </div>
          <Link to="/results" className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1">
            <span>Detailed Results</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {activeAssessmentList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeAssessmentList.map((a) => (
              <div key={a.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-base font-bold text-slate-900">{a.disease_name}</h3>
                    <RiskBadge category={a.risk_category} relativeRisk={a.relative_risk_ratio} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-100 my-3 text-center">
                    <div className="bg-slate-50 p-2.5 rounded-xl">
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Estimated Risk</div>
                      <div className="text-lg font-bold text-slate-900 mt-0.5">
                        {a.absolute_risk_percent ? `${a.absolute_risk_percent}%` : 'Qualitative'}
                      </div>
                      <div className="text-[10px] text-slate-400">Baseline: {a.population_baseline_percent}%</div>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl">
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Evidence Confidence</div>
                      <div className="text-sm font-bold text-teal-700 mt-1 uppercase">
                        {a.confidence_level.replace('_', ' ')}
                      </div>
                      <div className="text-[10px] text-slate-400">{a.model_version_id}</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mb-4">
                    {a.genetic_contribution_summary}
                  </p>
                </div>

                <Link
                  to={`/diseases/${a.disease_id}`}
                  className="w-full py-2 px-3 text-center rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Clinical Screening & Guidelines &rarr;
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">No Risk Evaluations Generated Yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                Upload your VCF genetic file or complete the health questionnaire to generate evidence-based predictions across our 5 supported conditions.
              </p>
            </div>
            <Link
              to="/upload-vcf"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-semibold hover:bg-teal-700"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Genetic Data</span>
            </Link>
          </div>
        )}
      </section>

      {/* Bottom 2-Column: Lifestyle & Family Summary + Recent Files */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pillar Status Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-900">Health History Profiles</h3>
            <Link to="/lifestyle" className="text-xs font-semibold text-teal-600 hover:underline">
              Manage &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">Lifestyle Questionnaire</div>
                  <div className="text-[11px] text-slate-500">
                    {lifestyle ? `Activity: ${lifestyle.physical_activity_level} • Diet: ${lifestyle.dietary_pattern.replace('_', ' ')}` : 'Not yet completed'}
                  </div>
                </div>
              </div>
              <Link to="/lifestyle" className="px-3 py-1 text-xs font-medium bg-white border border-slate-200 rounded-md hover:bg-slate-50">
                {lifestyle ? 'Update' : 'Complete'}
              </Link>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">Family Pedigree Records</div>
                  <div className="text-[11px] text-slate-500">
                    {familyCount > 0 ? `${familyCount} relatives documented with medical history` : 'No relatives added'}
                  </div>
                </div>
              </div>
              <Link to="/family-history" className="px-3 py-1 text-xs font-medium bg-white border border-slate-200 rounded-md hover:bg-slate-50">
                {familyCount > 0 ? 'Edit' : 'Add'}
              </Link>
            </div>
          </div>
        </div>

        {/* Uploaded Genetic Data Files */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-900">Genomic Files & QC</h3>
            <Link to="/upload-vcf" className="text-xs font-semibold text-teal-600 hover:underline">
              Upload New &rarr;
            </Link>
          </div>

          {files.length > 0 ? (
            <div className="space-y-3">
              {files.map((f) => (
                <div key={f.id} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                      <Dna className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-800">{f.filename}</div>
                      <div className="text-[11px] text-slate-500">
                        {f.genome_assembly} • {(f.file_size_bytes / 1024).toFixed(1)} KB • {f.total_variants_detected} variants
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/analysis-status/${f.id}`}
                    className="px-3 py-1 text-xs font-medium bg-white border border-slate-200 rounded-md hover:bg-slate-50"
                  >
                    QC Report
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl">
              <p className="text-xs text-slate-500 mb-2">No genetic files attached to this account</p>
              <Link to="/upload-vcf" className="text-xs font-semibold text-teal-600 hover:underline">
                Upload your first VCF or synthetic test sample
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
