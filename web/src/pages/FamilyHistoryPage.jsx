import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Users, Plus, Trash2, Heart, CheckCircle2, AlertCircle, Loader2, Info } from 'lucide-react';

export default function FamilyHistoryPage() {
  const [relatives, setRelatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    condition_name: 'Type 2 Diabetes',
    relationship: 'parent',
    age_of_onset: '',
    is_maternal: true,
    notes: '',
  });

  const loadFamily = async () => {
    try {
      const data = await api.getFamilyHistory();
      setRelatives(data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch family medical history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFamily();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await api.addFamilyMember({
        condition_name: form.condition_name,
        relationship: form.relationship,
        age_of_onset: form.age_of_onset ? parseInt(form.age_of_onset, 10) : null,
        is_maternal: form.is_maternal,
        notes: form.notes || null,
      });
      setSuccess('Relative condition added to family history pedigree.');
      setShowAddForm(false);
      setForm({
        condition_name: 'Type 2 Diabetes',
        relationship: 'parent',
        age_of_onset: '',
        is_maternal: true,
        notes: '',
      });
      await loadFamily();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to add relative.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to remove this family history record?')) return;
    try {
      await api.deleteFamilyMember(id);
      setRelatives(relatives.filter((r) => r.id !== id));
      setSuccess('Record removed.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete record.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500 font-medium">Loading family history pedigree...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Family Medical Pedigree</h1>
          <p className="text-xs text-slate-500 mt-1">
            First- and second-degree biological relatives provide critical hereditary context for multi-factorial risk models
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Relative Condition</span>
        </button>
      </div>

      <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 text-xs text-sky-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
        <div>
          <strong>Clinical Significance:</strong> A first-degree relative (parent, sibling, child) diagnosed with premature CAD (&lt;55 for men, &lt;65 for women), early-onset breast cancer (&lt;50), or Type 2 Diabetes substantially increases baseline prior probabilities before considering genetic loci.
        </div>
      </div>

      {success && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Add Record Form */}
      {showAddForm && (
        <div className="bg-white rounded-2xl border border-teal-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Add Relative Medical History</h3>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Condition Name *</label>
                <select
                  value={form.condition_name}
                  onChange={(e) => setForm({ ...form, condition_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="Type 2 Diabetes">Type 2 Diabetes Mellitus</option>
                  <option value="Coronary Artery Disease">Coronary Artery Disease / Early Myocardial Infarction</option>
                  <option value="Breast Cancer">Breast Cancer</option>
                  <option value="Ovarian Cancer">Ovarian Cancer</option>
                  <option value="Familial Hypercholesterolemia">Severe Hypercholesterolemia (LDL &gt; 190)</option>
                  <option value="Colorectal Cancer">Colorectal / Lynch Syndrome Cancer</option>
                  <option value="Hypertension">Essential Hypertension</option>
                  <option value="Other">Other Chronic Condition</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Biological Relationship *</label>
                <select
                  value={form.relationship}
                  onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="parent">Parent (Father / Mother)</option>
                  <option value="sibling">Sibling (Brother / Sister)</option>
                  <option value="child">Biological Child</option>
                  <option value="maternal_grandparent">Maternal Grandparent</option>
                  <option value="paternal_grandparent">Paternal Grandparent</option>
                  <option value="aunt_uncle">Aunt / Uncle</option>
                  <option value="other">Other Relative</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Age of Onset / Diagnosis (Years)</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  placeholder="e.g. 48"
                  value={form.age_of_onset}
                  onChange={(e) => setForm({ ...form, age_of_onset: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lineage</label>
                <select
                  value={form.is_maternal ? 'maternal' : 'paternal'}
                  onChange={(e) => setForm({ ...form, is_maternal: e.target.value === 'maternal' })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="maternal">Maternal Side (Mother's lineage)</option>
                  <option value="paternal">Paternal Side (Father's lineage)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Additional Clinical Details</label>
              <input
                type="text"
                placeholder="e.g. Required stent placement at age 52; non-smoker"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save to History</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Relatives List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Documented Relatives ({relatives.length})
          </span>
        </div>

        {relatives.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {relatives.map((r) => (
              <div key={r.id} className="p-4 flex items-center justify-between hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs uppercase">
                    {r.relationship.slice(0, 2)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{r.condition_name}</h4>
                    <p className="text-xs text-slate-500">
                      Relationship: <span className="font-semibold text-slate-700 capitalize">{r.relationship.replace('_', ' ')}</span>
                      {r.age_of_onset ? ` • Diagnosed at age ${r.age_of_onset}` : ''}
                      {r.is_maternal !== null ? ` • ${r.is_maternal ? 'Maternal' : 'Paternal'}` : ''}
                    </p>
                    {r.notes && <p className="text-[11px] text-slate-400 mt-0.5 italic">"{r.notes}"</p>}
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(r.id)}
                  title="Remove record"
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center space-y-3">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No family health history recorded yet. Adding close relatives diagnosed with diabetes, heart disease, or cancer ensures calibrated risk estimation.
            </p>
            <button
              onClick={() => setShowAddForm(true)}
              className="text-xs font-semibold text-teal-600 hover:underline"
            >
              + Add your first relative record
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
