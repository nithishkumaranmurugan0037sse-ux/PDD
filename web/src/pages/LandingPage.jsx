import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Dna, ShieldCheck, Activity, Heart, FileCheck, ArrowRight, 
  Upload, Layers, Users, BookOpen, AlertCircle, CheckCircle2 
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/60 via-white to-slate-50 border-b border-slate-200 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-100/80 text-teal-800 text-xs font-semibold mb-6 border border-teal-200">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>Evidence-Based Genetic Risk Stratification</span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Understand Your Genetic Predisposition with <span className="text-teal-600">Scientific Rigor</span>
          </h1>
          
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            GeneRisk analyzes your uploaded VCF genetic data, environmental lifestyle choices, and family health pedigree to calculate educational risk profiles backed by ClinVar and GWAS research.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-base shadow-sm hover:shadow transition-all"
            >
              <span>Begin Risk Assessment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/diseases"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base shadow-2xs transition-all"
            >
              <BookOpen className="w-4 h-4 text-slate-500" />
              <span>Explore Disease Library</span>
            </Link>
          </div>

          {/* Core Trust Badges */}
          <div className="mt-14 pt-8 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-4xl mx-auto text-left">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
              <span className="text-xs text-slate-700 font-medium">ClinVar & GWAS Catalog Validated</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
              <span className="text-xs text-slate-700 font-medium">GRCh37 & GRCh38 Explicit Handling</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
              <span className="text-xs text-slate-700 font-medium">Zero Data Sharing with Third Parties</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
              <span className="text-xs text-slate-700 font-medium">1-Click Full GDPR Account Erasure</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900">How GeneRisk Evaluates Health Predisposition</h2>
          <p className="mt-2 text-slate-600">A structured 4-step multi-factorial framework</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs relative">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold text-lg mb-4">
              1
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Upload Genetic VCF</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upload your standard .vcf or .vcf.gz whole-genome or exome file. Or test immediately with our synthetic sample file.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs relative">
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-lg mb-4">
              2
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Lifestyle Habits</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Input physical activity, dietary patterns, sleep hours, BMI, and smoking history to assess modifiable environmental factors.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs relative">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg mb-4">
              3
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Family Pedigree</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Record 1st and 2nd-degree relative disease occurrences to incorporate empirical familial risk multipliers.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs relative">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg mb-4">
              4
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Composite Report</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Receive transparent relative & absolute risk percentages, evidence sources, limitations, and physician discussion guides.
            </p>
          </div>
        </div>
      </section>

      {/* Supported Conditions Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Supported Disease Models</h2>
            <p className="mt-1 text-slate-600 text-sm">Calibrated with published clinical literature and population frequencies</p>
          </div>
          <Link to="/diseases" className="text-sm font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1">
            <span>Browse Full Library</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-300 transition-all shadow-2xs">
            <span className="px-2.5 py-1 text-[11px] font-semibold bg-blue-50 text-blue-700 rounded-md">Cardiometabolic</span>
            <h3 className="text-lg font-bold text-slate-900 mt-3 mb-1">Type 2 Diabetes</h3>
            <p className="text-xs text-slate-600 mb-4 line-clamp-2">
              Polygenic risk score from TCF7L2, PPARG, KCNQ1 combined with BMI, physical exercise, and dietary patterns.
            </p>
            <div className="text-xs text-slate-500 font-mono">Genes: TCF7L2, PPARG, KCNQ1</div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-300 transition-all shadow-2xs">
            <span className="px-2.5 py-1 text-[11px] font-semibold bg-rose-50 text-rose-700 rounded-md">Cardiovascular</span>
            <h3 className="text-lg font-bold text-slate-900 mt-3 mb-1">Coronary Artery Disease</h3>
            <p className="text-xs text-slate-600 mb-4 line-clamp-2">
              9p21.3 risk locus, LPA elevated Lipoprotein(a), and APOE genotypes combined with cardiovascular lifestyle metrics.
            </p>
            <div className="text-xs text-slate-500 font-mono">Genes: 9p21.3, LPA, APOE</div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-300 transition-all shadow-2xs">
            <span className="px-2.5 py-1 text-[11px] font-semibold bg-purple-50 text-purple-700 rounded-md">Oncology</span>
            <h3 className="text-lg font-bold text-slate-900 mt-3 mb-1">Hereditary Breast & Ovarian Cancer</h3>
            <p className="text-xs text-slate-600 mb-4 line-clamp-2">
              High-penetrance ClinVar pathogenic variant screening in BRCA1 and BRCA2 DNA repair pathways.
            </p>
            <div className="text-xs text-slate-500 font-mono">Genes: BRCA1, BRCA2, PALB2</div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-300 transition-all shadow-2xs">
            <span className="px-2.5 py-1 text-[11px] font-semibold bg-amber-50 text-amber-700 rounded-md">Cardiometabolic</span>
            <h3 className="text-lg font-bold text-slate-900 mt-3 mb-1">Familial Hypercholesterolemia</h3>
            <p className="text-xs text-slate-600 mb-4 line-clamp-2">
              Autosomal dominant mutations in LDLR, APOB, and PCSK9 causing severely elevated circulating LDL cholesterol.
            </p>
            <div className="text-xs text-slate-500 font-mono">Genes: LDLR, APOB, PCSK9</div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-300 transition-all shadow-2xs">
            <span className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 rounded-md">Oncology</span>
            <h3 className="text-lg font-bold text-slate-900 mt-3 mb-1">Lynch Syndrome (Colorectal)</h3>
            <p className="text-xs text-slate-600 mb-4 line-clamp-2">
              DNA mismatch repair gene screening (MLH1, MSH2, MSH6, PMS2) for hereditary nonpolyposis colorectal cancer.
            </p>
            <div className="text-xs text-slate-500 font-mono">Genes: MLH1, MSH2, MSH6, PMS2</div>
          </div>
        </div>
      </section>

      {/* Critical Medical Disclaimer Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-2xl p-8 border border-slate-800 shadow-md">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white mb-2">Important Clinical & Ethical Disclaimer</h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                GeneRisk is an educational and informational tool intended to facilitate informed discussions between individuals and their healthcare providers. It is <strong>not</strong> a medical device, diagnostic test, or clinical prognostic tool. Having genetic risk alleles does not guarantee disease onset, and absence of tested variants does not eliminate risk. Never modify prescription medications or clinical surveillance regimens without consulting a licensed physician or certified genetic counselor.
              </p>
              <Link to="/help" className="text-xs font-semibold text-teal-400 hover:text-teal-300 underline underline-offset-4">
                Read our full Clinical Practice Guidance & Genetic Counseling Directory &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
