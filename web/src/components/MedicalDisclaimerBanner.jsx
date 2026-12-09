import React from 'react';
import { AlertCircle, Database } from 'lucide-react';
import { getStorageMode } from '../services/api';

export default function MedicalDisclaimerBanner() {
  const storage = getStorageMode();

  return (
    <div className="bg-sky-50 border-b border-sky-200 px-4 py-2 text-xs text-sky-900 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <AlertCircle className="w-4 h-4 text-sky-700 shrink-0" />
        <span>
          <strong>Educational Notice:</strong> GeneRisk is an educational risk-stratification platform, not a medical diagnostic test. Always consult a licensed physician or genetic counselor.
        </span>
      </div>
      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-sky-200 text-[11px] font-medium text-sky-800">
        <Database className="w-3 h-3 text-teal-600" />
        <span>{storage.label}</span>
      </div>
    </div>
  );
}
