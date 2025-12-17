import React, { useState } from 'react';
import { ResultadoAprendizaje } from '../types';

interface CriteriaSelectorProps {
  allRAs: ResultadoAprendizaje[];
  selectedCriteriaIds: string[];
  onToggleCriteria: (id: string) => void;
  onToggleRA: (raId: number, allCriteriaIds: string[]) => void;
}

export const CriteriaSelector: React.FC<CriteriaSelectorProps> = ({
  allRAs,
  selectedCriteriaIds,
  onToggleCriteria,
  onToggleRA
}) => {
  const [expandedRAIds, setExpandedRAIds] = useState<number[]>([]);

  const toggleExpand = (id: number) => {
    setExpandedRAIds(prev =>
      prev.includes(id) ? prev.filter(raId => raId !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Selecciona los Criterios de Evaluación</h3>
      <p className="text-sm text-slate-500 mb-4">
        Despliega los Resultados de Aprendizaje (RA) para seleccionar criterios específicos.
      </p>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
        {allRAs && allRAs.length > 0 ? (
          allRAs.map((ra) => {
            if (!ra || !ra.criterios) return null;
            const raCriteriaIds = ra.criterios.map(c => c.id);
            const selectedCount = raCriteriaIds.filter(id => selectedCriteriaIds.includes(id)).length;
            const isAllSelected = selectedCount === raCriteriaIds.length && raCriteriaIds.length > 0;
            const isIndeterminate = selectedCount > 0 && selectedCount < raCriteriaIds.length;
            const isExpanded = expandedRAIds.includes(ra.id);

            return (
              <div
                key={ra.id}
                className={`rounded-lg border transition-all ${selectedCount > 0 ? 'border-indigo-200 bg-indigo-50/30' : 'border-slate-200 bg-white'
                  }`}
              >
                {/* Header / RA Row */}
                <div className="p-3 flex items-start gap-3">
                  {/* Checkbox for RA (Bulk Select) */}
                  <div className="mt-1 flex-shrink-0">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      ref={input => {
                        if (input) input.indeterminate = isIndeterminate;
                      }}
                      onChange={() => onToggleRA(ra.id, raCriteriaIds)}
                      className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                    />
                  </div>

                  {/* Title and Expand Toggle */}
                  <div className="flex-grow cursor-pointer" onClick={() => toggleExpand(ra.id)}>
                    <div className="flex justify-between items-start">
                      <p className={`text-sm font-medium ${selectedCount > 0 ? 'text-indigo-900' : 'text-slate-700'}`}>
                        {ra.title}
                      </p>
                      <button className="text-slate-400 hover:text-indigo-600 ml-2">
                        <svg
                          className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {selectedCount} / {ra.criterios.length} criterios seleccionados
                    </p>
                  </div>
                </div>

                {/* Body / Criteria List (Accordion) */}
                {isExpanded && (
                  <div className="border-t border-slate-100 p-3 pl-11 space-y-2 bg-white rounded-b-lg">
                    {ra.criterios.map((criterion) => (
                      <div key={criterion.id} className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          id={`criterion-${criterion.id}`}
                          checked={selectedCriteriaIds.includes(criterion.id)}
                          onChange={() => onToggleCriteria(criterion.id)}
                          className="mt-1 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                        />
                        <label
                          htmlFor={`criterion-${criterion.id}`}
                          className="text-sm text-slate-600 cursor-pointer select-none"
                        >
                          <span className="font-mono font-semibold text-xs text-indigo-600 mr-1">
                            {criterion.id}
                          </span>
                          {criterion.description}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <p className="text-sm text-slate-400 italic p-4 text-center">No hay criterios disponibles.</p>
        )}
      </div>
    </div>
  );
};
