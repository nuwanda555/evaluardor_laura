import React from 'react';
import { ResultadoAprendizaje } from '../types';

interface CriteriaSelectorProps {
  allRAs: ResultadoAprendizaje[];
  selectedRAIds: number[];
  onToggleRA: (id: number) => void;
}

export const CriteriaSelector: React.FC<CriteriaSelectorProps> = ({ allRAs, selectedRAIds, onToggleRA }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-slate-800">Selecciona los Resultados de Aprendizaje (RA)</h3>
      <p className="text-sm text-slate-500 mb-4">La IA evaluará la ficha basándose solo en los RA seleccionados.</p>
      
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {allRAs.map((ra) => {
          const isSelected = selectedRAIds.includes(ra.id);
          return (
            <div 
              key={ra.id} 
              className={`p-3 rounded-lg border transition-all cursor-pointer ${isSelected ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
              onClick={() => onToggleRA(ra.id)}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-1 w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                  {isSelected && (
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div>
                  <p className={`text-sm font-medium ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>
                    {ra.title.substring(0, 100)}...
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {ra.criterios.length} criterios de evaluación
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
