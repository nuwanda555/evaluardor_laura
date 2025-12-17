import React from 'react';
import { Module } from '../types';

interface ModuleSelectorProps {
    modules: Module[];
    selectedModule: Module | null;
    onSelect: (module: Module) => void;
    isLoading?: boolean;
}

export const ModuleSelector: React.FC<ModuleSelectorProps> = ({ modules, selectedModule, onSelect, isLoading }) => {
    if (!modules || modules.length === 0) return null;

    return (
        <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-200 mb-6">
            <h2 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs sm:text-sm">M</span>
                Selecciona el Módulo
            </h2>

            <div className="flex flex-wrap gap-3">
                {modules.map((mod, index) => {
                    const isSelected = selectedModule?.modulo_id === mod.modulo_id && selectedModule?.ciclo_id === mod.ciclo_id && selectedModule?.grupo_id === mod.grupo_id;
                    const label = `${mod.ciclo_id} - ${mod.modulo_id} (${mod.grupo_id})`;

                    return (
                        <button
                            key={`${mod.ciclo_id}-${mod.modulo_id}-${mod.grupo_id}-${index}`}
                            onClick={() => onSelect(mod)}
                            disabled={isLoading}
                            className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-all border
                ${isSelected
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
                                }
                ${isLoading ? 'opacity-50 cursor-wait' : ''}
              `}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>
            {isLoading && (
                <div className="mt-2 text-xs text-indigo-600 animate-pulse">
                    Cargando criterios...
                </div>
            )}
        </div>
    );
};
