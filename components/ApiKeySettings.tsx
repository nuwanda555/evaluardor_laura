import React, { useState, useEffect } from 'react';
import { GEMINI_MODELS } from '../constants';

interface ApiKeySettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdate?: () => void;
}

export const ApiKeySettings: React.FC<ApiKeySettingsProps> = ({ isOpen, onClose, onConfigUpdate }) => {
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const currentKey = localStorage.getItem('GEMINI_API_KEY');
      if (currentKey) {
        setApiKey(currentKey);
        setSaved(true);
      } else {
        setApiKey('');
        setSaved(false);
      }

      const currentModel = localStorage.getItem('GEMINI_MODEL');
      if (currentModel) {
        setSelectedModel(currentModel);
      }
    }
  }, [isOpen]);

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem('GEMINI_API_KEY', apiKey.trim());
      localStorage.setItem('GEMINI_MODEL', selectedModel);
      setSaved(true);
      if (onConfigUpdate) onConfigUpdate();
      onClose();
    }
  };

  const handleDelete = () => {
    localStorage.removeItem('GEMINI_API_KEY');
    setApiKey('');
    setSaved(false);
    if (onConfigUpdate) onConfigUpdate();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-5 sm:p-6 relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h3 className="text-lg sm:text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11.536 12 10 10.586 8.586 12 6.414 9.828 5 11.243l-2.828-2.829a2 2 0 010-2.828 2.828 2.828 0 012.828 0L9 9l1.172-1.171a4 4 0 015.656 0l4 4z" />
          </svg>
          Configuración API Key
        </h3>

        <p className="text-sm text-slate-600 mb-4">
          Introduce tu API Key de Google Gemini. Esta clave se guardará localmente en tu navegador.
          <br />
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
            Obtener API Key
          </a>
        </p>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-1">Gemini API Key</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border"
          />

        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-1">Modelo de IA</label>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full border-slate-300 rounded-lg shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2.5 border bg-white"
          >
            {GEMINI_MODELS.map(model => (
              <option key={model.id} value={model.id}>{model.name}</option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-1">
            Recomendado: 2.5 Flash o 2.5 Pro para resultados óptimos. 3.0 es una versión previa.
          </p>
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-slate-100">
          {saved ? (
            <button
              onClick={handleDelete}
              className="text-red-600 text-sm font-medium hover:text-red-700 flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Borrar
            </button>
          ) : <div></div>}

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 sm:px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="px-3 sm:px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm transition-colors text-sm font-medium"
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};