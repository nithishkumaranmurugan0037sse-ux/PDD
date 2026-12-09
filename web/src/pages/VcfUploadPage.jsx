import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { 
  UploadCloud, FileCode2, CheckCircle2, AlertCircle, 
  Loader2, Sparkles, Shield, Info, DownloadCloud 
} from 'lucide-react';

export default function VcfUploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [assembly, setAssembly] = useState('GRCh38');
  const [uploading, setUploading] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setError('');
    const selected = e.target.files[0];
    if (!selected) return;

    if (!selected.name.endsWith('.vcf') && !selected.name.endsWith('.vcf.gz')) {
      setError('Please select a valid .vcf or compressed .vcf.gz genetic file.');
      return;
    }

    if (selected.size > 50 * 1024 * 1024) {
      setError('File exceeds maximum upload size of 50 MB.');
      return;
    }

    setFile(selected);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a VCF file to upload.');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('genome_assembly', assembly);

      const res = await api.uploadVcf(formData);
      navigate(`/analysis-status/${res.id}`);
    } catch (err) {
      setError(err.message || 'File upload or parsing failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    setError('');

    try {
      const sampleText = await api.getSampleVcf();
      const sampleBlob = new Blob([sampleText], { type: 'text/plain' });
      const sampleFile = new File([sampleBlob], 'sample_synthetic_grch38.vcf', { type: 'text/plain' });

      const formData = new FormData();
      formData.append('file', sampleFile);
      formData.append('genome_assembly', 'GRCh38');

      const res = await api.uploadVcf(formData);
      navigate(`/analysis-status/${res.id}`);
    } catch (err) {
      setError(err.message || 'Failed to process sample synthetic VCF.');
    } finally {
      setLoadingSample(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upload Genetic VCF File</h1>
        <p className="text-xs text-slate-500 mt-1">
          Standard Variant Call Format (VCF v4.1/4.2) sequencing data from whole-genome or targeted exome tests
        </p>
      </div>

      {/* Privacy and Verification Note */}
      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 text-xs text-sky-900 flex items-start gap-3">
        <Shield className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
        <div>
          <strong>Genomic Data Isolation:</strong> Your genetic variant coordinates are parsed in memory, checked against public clinical repositories (ClinVar / GWAS Catalog), and never sent to external AI models or third-party ad networks. You may delete your file and findings at any time in Privacy Settings.
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1-Click Instant Synthetic Testing Banner */}
      <div className="bg-gradient-to-r from-teal-50 to-indigo-50 border border-teal-200 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="px-2 py-0.5 text-[10px] uppercase font-bold bg-teal-200 text-teal-800 rounded">Instant Demo</span>
          <h3 className="text-sm font-bold text-slate-900 mt-1">Don't have a personal VCF file right now?</h3>
          <p className="text-xs text-slate-600 max-w-lg mt-0.5">
            Test the entire platform instantly using our bundled synthetic GRCh38 sample file containing clearly marked, non-identifiable test variants across all 5 disease models.
          </p>
        </div>
        <button
          onClick={handleLoadSample}
          disabled={loadingSample || uploading}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors shrink-0 disabled:opacity-50"
        >
          {loadingSample ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>Load Synthetic Sample VCF</span>
        </button>
      </div>

      {/* Upload Box Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-2xs space-y-6">
        <form onSubmit={handleUpload} className="space-y-6">
          {/* Dropzone container */}
          <div className="border-2 border-dashed border-slate-300 hover:border-teal-400 rounded-2xl p-8 text-center transition-colors">
            <input
              type="file"
              id="vcfInput"
              accept=".vcf,.vcf.gz"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="vcfInput" className="cursor-pointer flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
                <UploadCloud className="w-8 h-8" />
              </div>
              <span className="text-sm font-bold text-slate-800">
                {file ? file.name : 'Choose a VCF file or drag & drop here'}
              </span>
              <span className="text-xs text-slate-400 mt-1">
                Supports .vcf and .vcf.gz (gzip compressed) up to 50 MB
              </span>
              {file && (
                <span className="mt-2 text-xs font-semibold text-teal-600 bg-teal-50 px-3 py-1 rounded-full">
                  Selected: {(file.size / 1024).toFixed(1)} KB
                </span>
              )}
            </label>
          </div>

          {/* Assembly Selector */}
          <div className="max-w-md mx-auto">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reference Genome Assembly *
            </label>
            <select
              value={assembly}
              onChange={(e) => setAssembly(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
            >
              <option value="GRCh38">GRCh38 / hg38 (Modern Standard Reference)</option>
              <option value="GRCh37">GRCh37 / hg19 (Legacy Reference)</option>
            </select>
            <span className="text-[11px] text-slate-400 mt-1 block">
              Ensure assembly matches your sequencing provider to avoid coordinate mismatch errors.
            </span>
          </div>

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={!file || uploading}
              className="py-3 px-8 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl shadow-xs flex items-center gap-2 disabled:opacity-50 transition-colors"
            >
              {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{uploading ? 'Validating & Parsing VCF...' : 'Upload & Start QC Analysis'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
