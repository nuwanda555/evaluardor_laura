import React, { useState, useEffect } from 'react';
import { FileUploader } from './components/FileUploader';
import { CriteriaSelector } from './components/CriteriaSelector';
import { EvaluationDisplay } from './components/EvaluationDisplay';
import { ChatBot } from './components/ChatBot';
import { ApiKeySettings } from './components/ApiKeySettings';
import { HistoryPanel } from './components/HistoryPanel';
import { RESULTADOS_APRENDIZAJE, WORD_COUNT_OPTIONS } from './constants';
import { EvaluationConfig, EvaluationResponse, RubricRow, EvaluationRecord } from './types';
import { evaluateWorksheet } from './services/geminiService';
import { AliasModal } from './components/AliasModal';
import { ModuleSelector } from './components/ModuleSelector';

const App: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCriteriaIds, setSelectedCriteriaIds] = useState<string[]>([]);

  // New state for Alias and Modules
  const [alias, setAlias] = useState<string>('');
  const [isAliasModalOpen, setIsAliasModalOpen] = useState(false);
  const [modules, setModules] = useState<any[]>([]);
  const [selectedModule, setSelectedModule] = useState<any | null>(null);
  const [availableRAs, setAvailableRAs] = useState(RESULTADOS_APRENDIZAJE);
  const [isLoadingModules, setIsLoadingModules] = useState(false);
  const [isLoadingRAs, setIsLoadingRAs] = useState(false);
  const [config, setConfig] = useState<EvaluationConfig>({
    teacherWordCount: 'medium',
    studentWordCount: 'medium'
  });

  const [lastRubric, setLastRubric] = useState<RubricRow[] | null>(null);
  const [shouldRegenerateRubric, setShouldRegenerateRubric] = useState(true);

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<EvaluationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [history, setHistory] = useState<EvaluationRecord[]>([]);
  const [currentModel, setCurrentModel] = useState<string>('gemini-2.5-flash');

  useEffect(() => {
    const savedModel = localStorage.getItem('GEMINI_MODEL');
    const savedHistory = localStorage.getItem('EVALUATION_HISTORY');
    const savedAlias = localStorage.getItem('TEACHER_ALIAS');
    const savedRAs = localStorage.getItem('SELECTED_MODULE_RAS');
    const savedModule = localStorage.getItem('SELECTED_MODULE');

    if (savedModel) {
      setCurrentModel(savedModel);
    }

    if (savedAlias) {
      setAlias(savedAlias);
      fetchModules(savedAlias);
    } else {
      setIsAliasModalOpen(true);
    }

    if (savedRAs) {
      try {
        setAvailableRAs(JSON.parse(savedRAs));
      } catch (e) {
        console.error('Failed to parse saved RAs', e);
      }
    }

    if (savedModule) {
      try {
        setSelectedModule(JSON.parse(savedModule));
      } catch (e) {
        console.error('Failed to parse saved module', e);
      }
    }

    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  const fetchModules = async (teacherAlias: string) => {
    setIsLoadingModules(true);
    try {
      const response = await fetch(`/gestion/api/modulos/${teacherAlias}`);
      if (response.ok) {
        const data = await response.json();
        setModules(data);
      } else {
        console.error('Failed to fetch modules');
        // If fetch fails (e.g. invalid alias), maybe we should clear alias? 
        // For now, let's just log error.
      }
    } catch (error) {
      console.error('Error fetching modules:', error);
    } finally {
      setIsLoadingModules(false);
    }
  };

  const handleSaveAlias = (newAlias: string) => {
    setAlias(newAlias);
    localStorage.setItem('TEACHER_ALIAS', newAlias);
    setIsAliasModalOpen(false);
    fetchModules(newAlias);
    // Reset selection when alias changes
    setSelectedModule(null);
    setAvailableRAs(RESULTADOS_APRENDIZAJE); // Reset to default or empty
    localStorage.removeItem('SELECTED_MODULE');
    localStorage.removeItem('SELECTED_MODULE_RAS');
  };

  const handleSelectModule = async (module: any) => {
    setSelectedModule(module);
    localStorage.setItem('SELECTED_MODULE', JSON.stringify(module));
    setIsLoadingRAs(true);

    try {
      const response = await fetch(`/gestion/api/modulo/${module.ciclo_id}/${module.modulo_id}`);
      if (response.ok) {
        const data = await response.json();
        console.log('RAs/CEs fetched:', data.ras);

        if (data.ras && Array.isArray(data.ras)) {
          // Map API response to internal types
          const mappedRAs = data.ras.map((ra: any) => ({
            id: ra.id,
            title: `${ra.pos}) ${ra.ra}`, // Combine pos and text for title
            criterios: ra.criterios.map((ce: any) => ({
              id: ce.id.toString(), // Use DB ID as string
              description: ce.ce // Map 'ce' to 'description'
            }))
          }));

          setAvailableRAs(mappedRAs);
          localStorage.setItem('SELECTED_MODULE_RAS', JSON.stringify(mappedRAs));
          // Clear selected RAs as the list has changed
          setSelectedCriteriaIds([]);
        }
      } else {
        console.error('Failed to fetch module details');
      }
    } catch (error) {
      console.error('Error fetching module details:', error);
    } finally {
      setIsLoadingRAs(false);
    }
  };

  const updateModelDisplay = () => {
    const savedModel = localStorage.getItem('GEMINI_MODEL');
    if (savedModel) setCurrentModel(savedModel);
  };

  const saveToHistory = (evaluation: EvaluationResponse, file: File) => {
    const newRecord: EvaluationRecord = {
      ...evaluation,
      id: Date.now().toString(),
      timestamp: Date.now(),
      fileName: file.name
    };

    const newHistory = [newRecord, ...history];
    setHistory(newHistory);
    localStorage.setItem('EVALUATION_HISTORY', JSON.stringify(newHistory));
  };

  const handleDeleteHistory = (id: string) => {
    const newHistory = history.filter(h => h.id !== id);
    setHistory(newHistory);
    localStorage.setItem('EVALUATION_HISTORY', JSON.stringify(newHistory));
  };

  const handleLoadHistory = (record: EvaluationRecord) => {
    setResult(record);
    setLastRubric(record.rubric);
    setError(null);
  };

  const handleToggleCriteria = (id: string) => {
    setSelectedCriteriaIds(prev =>
      prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]
    );
  };

  const handleToggleRA = (raId: number, allCriteriaIds: string[]) => {
    setSelectedCriteriaIds(prev => {
      const allSelected = allCriteriaIds.every(id => prev.includes(id));
      if (allSelected) {
        // Deselect all
        return prev.filter(id => !allCriteriaIds.includes(id));
      } else {
        // Select all (add missing ones)
        const newIds = [...prev];
        allCriteriaIds.forEach(id => {
          if (!newIds.includes(id)) newIds.push(id);
        });
        return newIds;
      }
    });
  };

  const handleEvaluate = async () => {
    if (!selectedFile) {
      setError("Por favor, sube un archivo primero.");
      return;
    }
    if (selectedCriteriaIds.length === 0) {
      setError("Por favor, selecciona al menos un Criterio de Evaluación.");
      return;
    }

    setIsEvaluating(true);
    setError(null);
    setResult(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);

      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        const mimeType = selectedFile.type || 'application/pdf'; // Default to PDF if empty, though file input restricts

        // Filter RAs to only include selected criteria
        const selectedRAs = availableRAs
          .map(ra => ({
            ...ra,
            criterios: ra.criterios.filter(c => selectedCriteriaIds.includes(c.id))
          }))
          .filter(ra => ra.criterios.length > 0);

        try {
          const evaluation = await evaluateWorksheet(
            base64Data,
            mimeType,
            selectedRAs,
            config,
            shouldRegenerateRubric ? undefined : (lastRubric || undefined)
          );
          setResult(evaluation);
          setLastRubric(evaluation.rubric);
          saveToHistory(evaluation, selectedFile);
        } catch (err: any) {
          console.error("Error detallado:", err);
          const errorMessage = err?.message || "Error desconocido";
          setError(`Error: ${errorMessage}. Verifica tu API Key y que tengas acceso al modelo.`);
        } finally {
          setIsEvaluating(false);
        }
      };

      reader.onerror = () => {
        setError("Error leyendo el archivo.");
        setIsEvaluating(false);
      };

    } catch (e) {
      setError("Error procesando la solicitud.");
      setIsEvaluating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shrink-0">
              E
            </div>
            <span className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight truncate">EvalúaFácil AI</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:block text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">
              Powered by {currentModel.replace('gemini-', 'Gemini ')}
            </div>
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-slate-200"
              title="Historial de Evaluaciones"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Historial</span>
            </button>
            <button
              onClick={() => setIsAliasModalOpen(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-slate-200"
              title="Cambiar Alias"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="hidden sm:inline">{alias || 'Alias'}</span>
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-slate-200"
              title="Configuración API Key"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11.536 12 10 10.586 8.586 12 6.414 9.828 5 11.243l-2.828-2.829a2 2 0 010-2.828 2.828 2.828 0 012.828 0L9 9l1.172-1.171a4 4 0 015.656 0l4 4z" />
              </svg>
              <span>API Key</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* Intro */}
        <div className="mb-6 sm:mb-8 text-center max-w-2xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">Evaluación Inteligente</h1>
          <p className="text-sm sm:text-base text-slate-600 px-2">
            Sube la ficha, selecciona criterios y obtén feedback instantáneo con IA.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">

          {/* LEFT COLUMN: Controls & Input */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-6">

            <ModuleSelector
              modules={modules}
              selectedModule={selectedModule}
              onSelect={handleSelectModule}
              isLoading={isLoadingRAs}
            />

            {/* 1. File Upload */}
            <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs sm:text-sm">1</span>
                Sube la Ficha
              </h2>
              <FileUploader
                selectedFile={selectedFile}
                onFileSelect={(f) => {
                  setSelectedFile(f);
                  setError(null);
                }}
              />
            </div>

            {/* 2. Criteria Selection */}
            <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs sm:text-sm">2</span>
                Criterios de Evaluación
              </h2>
              <CriteriaSelector
                allRAs={availableRAs}
                selectedCriteriaIds={selectedCriteriaIds}
                onToggleCriteria={handleToggleCriteria}
                onToggleRA={handleToggleRA}
              />
            </div>

            {/* 3. Configuration */}
            <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-xs sm:text-sm">3</span>
                Configuración del Informe
              </h2>
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Extensión sección Profesor</label>
                  <select
                    value={config.teacherWordCount}
                    onChange={(e) => setConfig({ ...config, teacherWordCount: e.target.value as any })}
                    className="w-full border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2 border"
                  >
                    {Object.entries(WORD_COUNT_OPTIONS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Extensión Feedback Alumno</label>
                  <select
                    value={config.studentWordCount}
                    onChange={(e) => setConfig({ ...config, studentWordCount: e.target.value as any })}
                    className="w-full border-slate-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2 border"
                  >
                    {Object.entries(WORD_COUNT_OPTIONS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Rubric Regeneration Option */}
            <div className="flex items-center space-x-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <input
                type="checkbox"
                id="regenerateRubric"
                checked={shouldRegenerateRubric}
                onChange={(e) => setShouldRegenerateRubric(e.target.checked)}
                disabled={!lastRubric} // If no rubric exists yet, we must generate one
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 disabled:opacity-50"
              />
              <div className="flex flex-col">
                <label htmlFor="regenerateRubric" className={`text-sm font-medium ${!lastRubric ? 'text-slate-400' : 'text-slate-700'} cursor-pointer`}>
                  Generar nueva rúbrica para este trabajo
                </label>
                <span className="text-xs text-slate-500">
                  {lastRubric
                    ? "Desmarca para usar la misma estructura de rúbrica del análisis anterior (útil para mismos trabajos)."
                    : "Se generará una rúbrica inicial automáticamente."}
                </span>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleEvaluate}
              disabled={isEvaluating}
              className={`w-full py-3 sm:py-4 px-6 rounded-xl text-white font-semibold text-base sm:text-lg shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] ${isEvaluating
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700'
                }`}
            >
              {isEvaluating ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Analizando...</span>
                </span>
              ) : (
                "Evaluar Ficha"
              )}
            </button>

            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 text-sm">
                {error}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Results */}
          <div className="lg:col-span-7">
            {result ? (
              <EvaluationDisplay evaluation={result} />
            ) : (
              <div className="h-64 sm:h-full min-h-[300px] sm:min-h-[400px] flex flex-col items-center justify-center bg-white rounded-xl border-2 border-dashed border-slate-200 text-slate-400 p-6 text-center">
                <svg className="w-16 h-16 sm:w-24 sm:h-24 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <p className="text-base sm:text-lg">Resultados de la evaluación</p>
                <p className="text-xs sm:text-sm mt-2">Sube un archivo y configura la evaluación</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <ChatBot />
      <ApiKeySettings
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onConfigUpdate={updateModelDisplay}
      />

      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onLoad={handleLoadHistory}
        onDelete={handleDeleteHistory}
      />

      <AliasModal
        isOpen={isAliasModalOpen}
        onSave={handleSaveAlias}
        initialAlias={alias}
        onClose={alias ? () => setIsAliasModalOpen(false) : undefined}
      />
    </div>
  );
};

export default App;