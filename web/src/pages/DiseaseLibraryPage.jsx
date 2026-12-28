import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { BookOpen, Search, Filter, ArrowRight, Dna, Loader2 } from 'lucide-react';

export default function DiseaseLibraryPage() {
  const [diseases, setDiseases] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getDiseases();
        setDiseases(data || []);
      } catch (err) {
        console.error('Failed to load disease library:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const categories = ['all', ...Array.from(new Set(diseases.map((d) => d.category).filter(Boolean)))];

  const filtered = diseases.filter((d) => {
    const matchesCategory = category === 'all' || d.category === category;
    const matchesSearch =
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.key_genes.some((g) => g.toLowerCase().includes(search.toLowerCase())) ||
      d.overview.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500 font-medium">Loading clinical disease catalog...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Disease Information Library</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
          Curated clinical genetics information, biological mechanisms, validated gene loci, and established medical guidelines.
        </p>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by condition name, associated gene (e.g. BRCA1, LDLR, TCF7L2)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                category === c
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c === 'all' ? 'All Conditions' : c}
            </button>
          ))}
        </div>
      </div>

      {/* Disease Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((d) => (
          <div
            key={d.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs hover:border-teal-300 hover:shadow-xs transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="px-2.5 py-1 text-[11px] font-semibold bg-teal-50 text-teal-700 rounded-md">
                  {d.category}
                </span>
                <Dna className="w-4 h-4 text-slate-400" />
              </div>

              <h3 className="text-lg font-bold text-slate-900 mb-2">{d.name}</h3>
              <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                {d.overview}
              </p>

              <div className="pt-3 border-t border-slate-100 space-y-1">
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Associated Genes & Loci:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {d.key_genes.map((g, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] text-slate-700">
                      {g}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-3">
              <Link
                to={`/diseases/${d.id}`}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold rounded-xl transition-colors"
              >
                <span>Read Clinical Evidence & Symptoms</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
