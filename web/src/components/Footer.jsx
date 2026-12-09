import React from 'react';
import { Link } from 'react-router-dom';
import { Dna, Shield, HeartHandshake, FileText, Lock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center text-white">
                <Dna className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">Gene<span className="text-teal-400">Risk</span></span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Evidence-based genetic disease risk prediction synthesizing genomic variants, lifestyle factors, and multi-generational family pedigrees.
            </p>
            <div className="flex items-center gap-2 text-xs text-teal-400">
              <Lock className="w-3.5 h-3.5" />
              <span>Private & Client-isolated Architecture</span>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/dashboard" className="hover:text-teal-400 transition-colors">User Dashboard</Link></li>
              <li><Link to="/upload-vcf" className="hover:text-teal-400 transition-colors">VCF Upload & QC</Link></li>
              <li><Link to="/lifestyle" className="hover:text-teal-400 transition-colors">Lifestyle Factors</Link></li>
              <li><Link to="/family-history" className="hover:text-teal-400 transition-colors">Family Medical History</Link></li>
              <li><Link to="/results" className="hover:text-teal-400 transition-colors">Risk Assessment Reports</Link></li>
            </ul>
          </div>

          {/* Biomedical Library */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-4">Disease Library</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/diseases/type_2_diabetes" className="hover:text-teal-400 transition-colors">Type 2 Diabetes</Link></li>
              <li><Link to="/diseases/coronary_artery_disease" className="hover:text-teal-400 transition-colors">Coronary Artery Disease</Link></li>
              <li><Link to="/diseases/hereditary_breast_ovarian_cancer" className="hover:text-teal-400 transition-colors">HBOC (BRCA1/2)</Link></li>
              <li><Link to="/diseases/familial_hypercholesterolemia" className="hover:text-teal-400 transition-colors">Familial Hypercholesterolemia</Link></li>
              <li><Link to="/diseases/lynch_syndrome_colorectal" className="hover:text-teal-400 transition-colors">Lynch Syndrome</Link></li>
            </ul>
          </div>

          {/* Privacy & Governance */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-4">Ethics & Trust</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/privacy" className="hover:text-teal-400 transition-colors">Privacy & Data Erasure</Link></li>
              <li><Link to="/help" className="hover:text-teal-400 transition-colors">Clinical Guidance & FAQ</Link></li>
              <li><span className="text-slate-500">ClinVar & GWAS Catalog Linked</span></li>
              <li><span className="text-slate-500">GRCh37 / GRCh38 Explicit Support</span></li>
            </ul>
          </div>
        </div>

        {/* Disclaimer row */}
        <div className="pt-8 border-t border-slate-800 text-xs text-slate-500 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>
            &copy; {new Date().getFullYear()} GeneRisk Platform. For educational, non-diagnostic risk evaluation only.
          </p>
          <div className="flex gap-4">
            <Link to="/privacy" className="hover:text-slate-400">Data Minimization</Link>
            <Link to="/help" className="hover:text-slate-400">Physician Discussion Guide</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
