import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Activity, Heart, CheckCircle2, AlertCircle, Loader2, Info } from 'lucide-react';

export default function LifestyleQuestionnairePage() {
  const [formData, setFormData] = useState({
    smoking_status: 'never',
    alcohol_intake: 'none',
    physical_activity_level: 'moderate',
    sleep_hours_avg: 7.5,
    dietary_pattern: 'balanced',
    bmi: 23.5,
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    fasting_glucose_mg_dl: '',
    notes: '',
  });

  // Height & Weight helper state for calculating BMI
  const [useMetric, setUseMetric] = useState(true);
  const [heightCm, setHeightCm] = useState(175);
  const [weightKg, setWeightKg] = useState(72);
  const [heightIn, setHeightIn] = useState(69);
  const [weightLbs, setWeightLbs] = useState(160);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadLifestyle() {
      try {
        const latest = await api.getLifestyle();
        if (latest) {
          setFormData({
            smoking_status: latest.smoking_status || 'never',
            alcohol_intake: latest.alcohol_intake || 'none',
            physical_activity_level: latest.physical_activity_level || 'moderate',
            sleep_hours_avg: latest.sleep_hours_avg || 7.5,
            dietary_pattern: latest.dietary_pattern || 'balanced',
            bmi: latest.bmi || 23.5,
            blood_pressure_systolic: latest.blood_pressure_systolic || '',
            blood_pressure_diastolic: latest.blood_pressure_diastolic || '',
            fasting_glucose_mg_dl: latest.fasting_glucose_mg_dl || '',
            notes: latest.notes || '',
          });
        }
      } catch (err) {
        console.error('Failed to load lifestyle data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLifestyle();
  }, []);

  const calculateBmi = () => {
    let calc = 0;
    if (useMetric) {
      const hM = heightCm / 100;
      if (hM > 0) calc = weightKg / (hM * hM);
    } else {
      if (heightIn > 0) calc = (weightLbs / (heightIn * heightIn)) * 703;
    }
    if (calc > 10 && calc < 80) {
      const rounded = Math.round(calc * 10) / 10;
      setFormData((prev) => ({ ...prev, bmi: rounded }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess(false);

    try {
      const payload = {
        ...formData,
        bmi: parseFloat(formData.bmi),
        sleep_hours_avg: parseFloat(formData.sleep_hours_avg),
        blood_pressure_systolic: formData.blood_pressure_systolic ? parseInt(formData.blood_pressure_systolic, 10) : null,
        blood_pressure_diastolic: formData.blood_pressure_diastolic ? parseInt(formData.blood_pressure_diastolic, 10) : null,
        fasting_glucose_mg_dl: formData.fasting_glucose_mg_dl ? parseFloat(formData.fasting_glucose_mg_dl) : null,
      };

      await api.saveLifestyle(payload);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      setError(err.message || 'Failed to submit questionnaire.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm text-slate-500 font-medium">Loading questionnaire responses...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lifestyle & Environmental Factors</h1>
        <p className="text-xs text-slate-500 mt-1">
          Behavioral metrics interact with genetic variants to modulate disease penetrance and risk ratios
        </p>
      </div>

      {success && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Lifestyle assessment saved. Risk models have been updated.</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Anthropometrics / BMI */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600" />
              <span>1. Body Mass Index (BMI)</span>
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUseMetric(true)}
                className={`px-2.5 py-1 text-xs rounded font-medium ${useMetric ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                Metric (cm/kg)
              </button>
              <button
                type="button"
                onClick={() => setUseMetric(false)}
                className={`px-2.5 py-1 text-xs rounded font-medium ${!useMetric ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600'}`}
              >
                Imperial (in/lb)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {useMetric ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Height (inches)</label>
                  <input
                    type="number"
                    value={heightIn}
                    onChange={(e) => setHeightIn(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Weight (lbs)</label>
                  <input
                    type="number"
                    value={weightLbs}
                    onChange={(e) => setWeightLbs(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </>
            )}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-700">Calculated BMI</label>
                <button
                  type="button"
                  onClick={calculateBmi}
                  className="text-[11px] text-teal-600 font-semibold hover:underline"
                >
                  Calculate Now
                </button>
              </div>
              <input
                type="number"
                step="0.1"
                required
                value={formData.bmi}
                onChange={(e) => setFormData({ ...formData, bmi: e.target.value })}
                className="w-full px-3 py-2 border border-teal-400 bg-teal-50/50 rounded-lg text-sm font-bold text-teal-900"
              />
            </div>
          </div>
          <div className="text-[11px] text-slate-500">
            Reference Ranges: Underweight &lt;18.5 | Normal 18.5-24.9 | Overweight 25.0-29.9 | Obese &ge;30.0
          </div>
        </div>

        {/* Card 2: Lifestyle Habits */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Heart className="w-5 h-5 text-teal-600" />
            <span>2. Behavioral & Environmental Factors</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Smoking & Tobacco Status *</label>
              <select
                value={formData.smoking_status}
                onChange={(e) => setFormData({ ...formData, smoking_status: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
              >
                <option value="never">Never smoked (&lt;100 cigarettes in lifetime)</option>
                <option value="former">Former smoker (quit &ge;1 year ago)</option>
                <option value="current_light">Current smoker (light / occasional)</option>
                <option value="current_heavy">Current smoker (heavy / &ge;10/day)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Alcohol Intake *</label>
              <select
                value={formData.alcohol_intake}
                onChange={(e) => setFormData({ ...formData, alcohol_intake: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
              >
                <option value="none">None / Rare (0 drinks/week)</option>
                <option value="moderate">Moderate (&le;7 drinks/wk for women, &le;14 for men)</option>
                <option value="heavy">Heavy (&gt;7 drinks/wk for women, &gt;14 for men)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Physical Activity Level *</label>
              <select
                value={formData.physical_activity_level}
                onChange={(e) => setFormData({ ...formData, physical_activity_level: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
              >
                <option value="sedentary">Sedentary (&lt;30 min intentional movement/week)</option>
                <option value="moderate">Moderate (75-150 min aerobic exercise/week)</option>
                <option value="active">Active (150-300 min moderate/vigorous/week)</option>
                <option value="high">High (&gt;300 min + resistance training/week)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Dietary Pattern *</label>
              <select
                value={formData.dietary_pattern}
                onChange={(e) => setFormData({ ...formData, dietary_pattern: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
              >
                <option value="balanced">Balanced / Mixed Diet</option>
                <option value="mediterranean">Mediterranean (rich in legumes, olive oil, fish)</option>
                <option value="plant_based">Plant-Predominant / Whole-Food Vegan/Vegetarian</option>
                <option value="standard_western">Standard Western (high refined carbs/processed meats)</option>
                <option value="high_fat_low_carb">High-Fat Low-Carb / Ketogenic</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Average Nightly Sleep (Hours) *</label>
              <input
                type="number"
                step="0.5"
                min="2.0"
                max="18.0"
                required
                value={formData.sleep_hours_avg}
                onChange={(e) => setFormData({ ...formData, sleep_hours_avg: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Clinical optimum: 7.0 - 9.0 hours nightly</span>
            </div>
          </div>
        </div>

        {/* Card 3: Optional Clinical Vitals */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-bold text-slate-900">3. Optional Clinical Vitals (If Known)</h3>
          </div>
          <p className="text-xs text-slate-500">
            If you have recent measurements from a physician or home monitor, they will further refine cardiometabolic risk scores.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Systolic BP (mmHg)</label>
              <input
                type="number"
                placeholder="e.g. 120"
                value={formData.blood_pressure_systolic}
                onChange={(e) => setFormData({ ...formData, blood_pressure_systolic: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Diastolic BP (mmHg)</label>
              <input
                type="number"
                placeholder="e.g. 80"
                value={formData.blood_pressure_diastolic}
                onChange={(e) => setFormData({ ...formData, blood_pressure_diastolic: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fasting Glucose (mg/dL)</label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 95.0"
                value={formData.fasting_glucose_mg_dl}
                onChange={(e) => setFormData({ ...formData, fasting_glucose_mg_dl: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="py-2.5 px-6 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-lg shadow-xs flex items-center gap-2 disabled:opacity-50 transition-colors"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Save & Recalculate Risk</span>
          </button>
        </div>
      </form>
    </div>
  );
}
