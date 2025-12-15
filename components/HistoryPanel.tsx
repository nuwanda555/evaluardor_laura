import React from 'react';
import { EvaluationRecord } from '../types';

interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
    history: EvaluationRecord[];
    onLoad: (record: EvaluationRecord) => void;
    onDelete: (id: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
    isOpen,
    onClose,
    history,
    onLoad,
    onDelete
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* Panel */}
            <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Historial de Evaluaciones
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {history.length === 0 ? (
                        <div className="text-center py-10 text-slate-500">
                            <p>No hay evaluaciones guardadas.</p>
                        </div>
                    ) : (
                        history.map((record) => (
                            <div
                                key={record.id}
                                className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow group"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h3 className="font-semibold text-slate-800 line-clamp-1" title={record.fileName}>
                                            {record.fileName}
                                        </h3>
                                        <p className="text-xs text-slate-500">
                                            {new Date(record.timestamp).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                    ${record.grade >= 5 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}
                  `}>
                                        {record.grade}
                                    </div>
                                </div>

                                <div className="flex gap-2 mt-3 pt-3 border-t border-slate-50">
                                    <button
                                        onClick={() => {
                                            onLoad(record);
                                            onClose();
                                        }}
                                        className="flex-1 text-xs font-medium bg-indigo-50 text-indigo-700 py-2 rounded-lg hover:bg-indigo-100 transition-colors flex items-center justify-center gap-1"
                                    >
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                        Ver
                                    </button>
                                    <button
                                        onClick={() => onDelete(record.id)}
                                        className="flex-1 text-xs font-medium bg-red-50 text-red-700 py-2 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center gap-1"
                                    >
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        Borrar
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
