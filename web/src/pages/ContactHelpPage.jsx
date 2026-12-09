import React, { useState } from 'react';
import { 
  HelpCircle, HeartHandshake, FileText, CheckCircle2, 
  ExternalLink, Mail, MessageSquare, AlertCircle 
} from 'lucide-react';

export default function ContactHelpPage() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', message: '' });
    }, 4000);
  };

  const faqs = [
    {
      q: 'Does an "elevated risk" mean I will definitely develop the disease?',
      a: 'No. GeneRisk provides educational risk stratification. Having a polygenic score or risk allele indicates higher statistical susceptibility relative to baseline population averages, but onset is heavily modulated by environmental, lifestyle, and protective biological factors.'
    },
    {
      q: 'What should I do if a Pathogenic Variant is detected in BRCA1 or LDLR?',
      a: 'Do not panic, but do take actionable clinical steps: schedule an appointment with your primary physician or a certified genetic counselor. Clinical diagnostics require CLIA-certified Sanger or NGS confirmatory sequencing before any medical interventions are undertaken.'
    },
    {
      q: 'What is the difference between GRCh37 and GRCh38 assemblies?',
      a: 'GRCh37 (hg19) and GRCh38 (hg38) are distinct reference coordinate builds of the human genome. A variant at position 112,998,590 on chromosome 10 in GRCh38 corresponds to 114,758,349 in GRCh37. GeneRisk requires explicit assembly specification so coordinates are never erroneously transposed.'
    },
    {
      q: 'How is polygenic risk different from monogenic risk?',
      a: 'Monogenic conditions (like Lynch Syndrome or BRCA1 HBOC) are driven by rare, high-penetrance single-gene variants that carry substantial independent risk. Polygenic traits (like Type 2 Diabetes or common CAD) are influenced by hundreds of common alleles of modest individual effect interacting with lifestyle habits.'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Clinical Guidance & Support</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Resources for reviewing genomic findings with your healthcare team and understanding genetic risk principles
        </p>
      </div>

      {/* Physician Discussion Checklist Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <HeartHandshake className="w-5 h-5 text-teal-600" />
          <h2 className="text-lg font-bold text-slate-900">Physician Discussion Checklist</h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Bring your exported GeneRisk PDF report to your appointment. Consider asking your provider:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 pt-2">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2">
            <span className="text-teal-600 font-bold">1.</span>
            <span>Does my family history warrant referral to a medical genetics clinic or high-risk cancer screening?</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2">
            <span className="text-teal-600 font-bold">2.</span>
            <span>Should we order clinical diagnostic laboratory testing (e.g. fasting glucose, lipid panel, CAC scan)?</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2">
            <span className="text-teal-600 font-bold">3.</span>
            <span>How do my personal lifestyle habits (diet, exercise, smoking) interact with these genetic estimates?</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2">
            <span className="text-teal-600 font-bold">4.</span>
            <span>Would cascade testing or notification of biological relatives be recommended in my case?</span>
          </div>
        </div>
      </div>

      {/* Authoritative Genetics Directories */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Find a Board-Certified Genetic Counselor</h2>
        <p className="text-xs text-slate-600">
          Certified Genetic Counselors (CGC) specialize in translating complex genomic test results and evaluating hereditary cancer/cardiometabolic risk.
        </p>
        <div className="space-y-2 pt-2 text-xs">
          <a
            href="https://findageneticcounselor.nsgc.org"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-teal-400 hover:bg-slate-50 transition-colors"
          >
            <div>
              <div className="font-bold text-slate-800">National Society of Genetic Counselors (NSGC)</div>
              <div className="text-slate-500">Directory of certified genetic counselors across North America</div>
            </div>
            <ExternalLink className="w-4 h-4 text-teal-600 shrink-0" />
          </a>

          <a
            href="https://www.acmg.net"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-teal-400 hover:bg-slate-50 transition-colors"
          >
            <div>
              <div className="font-bold text-slate-800">American College of Medical Genetics and Genomics (ACMG)</div>
              <div className="text-slate-500">Clinical geneticist directory and clinical practice guidelines</div>
            </div>
            <ExternalLink className="w-4 h-4 text-teal-600 shrink-0" />
          </a>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-teal-600" />
          <h2 className="text-base font-bold text-slate-900">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4 divide-y divide-slate-100">
          {faqs.map((faq, idx) => (
            <div key={idx} className={idx > 0 ? 'pt-4' : ''}>
              <h4 className="text-xs font-bold text-slate-900 mb-1">{faq.q}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-teal-600" />
          <h2 className="text-base font-bold text-slate-900">Contact the GeneRisk Team</h2>
        </div>
        <p className="text-xs text-slate-500">
          Questions regarding platform usage, VCF parsing support, or scientific provenance citations
        </p>

        {submitted ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Thank you. Your inquiry has been transmitted to our bioinformatics support desk.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  placeholder="Alex Smith"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Your Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  placeholder="alex@domain.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message / Question</label>
              <textarea
                rows={3}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                placeholder="How can we assist you?"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              Send Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
