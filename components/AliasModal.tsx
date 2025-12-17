import React, { useState } from 'react';

interface AliasModalProps {
    isOpen: boolean;
    onSave: (alias: string) => void;
    initialAlias?: string;
    onClose?: () => void;
}

export const AliasModal: React.FC<AliasModalProps> = ({ isOpen, onSave, initialAlias = '', onClose }) => {
    const [alias, setAlias] = useState(initialAlias);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (alias.trim()) {
            onSave(alias.trim());
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 transform transition-all">
                <h2 className="text-xl font-bold text-slate-800 mb-4">
                    {initialAlias ? 'Cambiar Alias de Profesor' : 'Bienvenido'}
                </h2>
                <p className="text-slate-600 mb-6">
                    Por favor, introduce tu código de profesor (alias) para cargar tus módulos.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="mb-6">
                        <label htmlFor="alias" className="block text-sm font-medium text-slate-700 mb-2">
                            Alias / Código
                        </label>
                        <input
                            type="text"
                            id="alias"
                            value={alias}
                            onChange={(e) => setAlias(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            placeholder="Ej: PROF123"
                            autoFocus
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        {onClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                Cancelar
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={!alias.trim()}
                            className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
