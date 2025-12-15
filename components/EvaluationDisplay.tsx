import React, { useState, useEffect } from 'react';
import { EvaluationResponse, RubricRow } from '../types';
// @ts-ignore
import html2pdf from 'html2pdf.js';

interface EvaluationDisplayProps {
  evaluation: EvaluationResponse;
}

export const EvaluationDisplay: React.FC<EvaluationDisplayProps> = ({ evaluation }) => {
  // Local state to handle modifications
  const [currentRubric, setCurrentRubric] = useState<RubricRow[]>(evaluation.rubric || []);
  const [currentGrade, setCurrentGrade] = useState<number>(evaluation.grade);
  const [isModified, setIsModified] = useState(false);
  const [isRubricExpanded, setIsRubricExpanded] = useState(false);

  // Sync state if prop changes (new evaluation)
  useEffect(() => {
    setCurrentRubric(evaluation.rubric || []);
    setCurrentGrade(evaluation.grade);
    setIsModified(false);
  }, [evaluation]);

  const getGradeColor = (grade: number) => {
    if (grade >= 9) return 'text-green-600 bg-green-100 border-green-200';
    if (grade >= 7) return 'text-blue-600 bg-blue-100 border-blue-200';
    if (grade >= 5) return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    return 'text-red-600 bg-red-100 border-red-200';
  };

  const handleRubricClick = (rowIndex: number, levelIndex: number) => {
    const newRubric = [...currentRubric];
    newRubric[rowIndex].selectedLevel = levelIndex;
    setCurrentRubric(newRubric);
    setIsModified(true);
    recalculateGrade(newRubric);
  };

  const recalculateGrade = (rubric: RubricRow[]) => {
    if (rubric.length === 0) return;

    // Scale: 0 -> 2.5, 1 -> 5.0, 2 -> 7.5, 3 -> 10.0
    const totalScore = rubric.reduce((acc, row) => {
      const score = (row.selectedLevel + 1) * 2.5;
      return acc + score;
    }, 0);

    const newGrade = totalScore / rubric.length;
    // Round to 2 decimals
    setCurrentGrade(Math.round(newGrade * 100) / 100);
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('rubric-content');
    if (!element) return;

    const opt = {
      margin: 10,
      filename: 'rubrica_evaluacion.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };

    html2pdf().set(opt).from(element).save();
  };

  const levelLabels = ["Insuficiente", "Suficiente", "Notable", "Sobresaliente"];
  const levelColors = [
    "bg-red-50 text-red-800 border-red-100 hover:bg-red-100",
    "bg-yellow-50 text-yellow-800 border-yellow-100 hover:bg-yellow-100",
    "bg-blue-50 text-blue-800 border-blue-100 hover:bg-blue-100",
    "bg-green-50 text-green-800 border-green-100 hover:bg-green-100"
  ];
  const selectedColors = [
    "bg-red-500 text-white border-red-600 shadow-md transform scale-[1.02]",
    "bg-yellow-500 text-white border-yellow-600 shadow-md transform scale-[1.02]",
    "bg-blue-500 text-white border-blue-600 shadow-md transform scale-[1.02]",
    "bg-green-600 text-white border-green-700 shadow-md transform scale-[1.02]"
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header with Grade */}
      <div className="p-4 sm:p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-800">Resultado de la Evaluación</h2>
          {isModified && (
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full border border-indigo-100">
              Modificado manualmente
            </span>
          )}
        </div>
        <div className={`flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-full font-bold text-xl sm:text-3xl border-4 ${getGradeColor(currentGrade)}`}>
          {currentGrade}
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-8">

        {/* Rubric Section */}
        {currentRubric.length > 0 && (
          <section className={isRubricExpanded ? "fixed inset-0 z-50 bg-white p-6 overflow-auto flex flex-col" : ""}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base sm:text-lg font-semibold text-slate-800 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                Rúbrica Interactiva
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-1 text-sm text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors font-medium border border-slate-200"
                  title="Descargar Rúbrica en PDF"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  PDF
                </button>
                <button
                  onClick={() => setIsRubricExpanded(!isRubricExpanded)}
                  className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors font-medium border border-indigo-200"
                >
                  {isRubricExpanded ? (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Cerrar
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                      </svg>
                      Pantalla Completa
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-500 mb-4">Haz clic en las celdas para modificar la calificación.</p>

            <div className="overflow-x-auto pb-2" id="rubric-content">
              <div className="min-w-[800px]">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr>
                      <th className="w-1/4 p-3 text-left font-semibold text-slate-700 border-b-2 border-slate-100">Criterio</th>
                      {levelLabels.map((label, i) => (
                        <th key={i} className="w-[18.75%] p-3 text-center font-semibold text-slate-700 border-b-2 border-slate-100">
                          {label} <span className="text-xs text-slate-400 block font-normal">({(i + 1) * 2.5} pts)</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentRubric.map((row, rowIndex) => (
                      <tr key={rowIndex} className="border-b border-slate-50 last:border-0">
                        <td className="p-3 font-medium text-slate-800 align-top">
                          {row.criterion}
                        </td>
                        {row.levels.map((desc, levelIndex) => {
                          const isSelected = row.selectedLevel === levelIndex;
                          return (
                            <td
                              key={levelIndex}
                              onClick={() => handleRubricClick(rowIndex, levelIndex)}
                              className={`p-3 align-top cursor-pointer transition-all duration-200 border border-transparent rounded-lg m-1 ${isSelected ? selectedColors[levelIndex] : levelColors[levelIndex]}`}
                            >
                              <div className="text-xs leading-relaxed">
                                {desc}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Argumentation */}
        <section>
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-2 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Argumentación Original
          </h3>
          <div className="bg-slate-50 p-3 sm:p-4 rounded-lg text-slate-700 leading-relaxed text-sm whitespace-pre-line border border-slate-100">
            {evaluation.reasoning}
          </div>
        </section>

        {/* Teacher Section: Grid for Highlights and Improvements */}
        <section className="grid md:grid-cols-2 gap-4 md:gap-6">
          <div>
            <h3 className="text-sm sm:text-md font-semibold text-green-700 mb-2 sm:mb-3 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Aspectos a Destacar
            </h3>
            <ul className="space-y-2">
              {evaluation.teacherSection.highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                  <span className="text-green-500 mt-1 flex-shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm sm:text-md font-semibold text-amber-700 mb-2 sm:mb-3 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Aspectos a Mejorar
            </h3>
            <ul className="space-y-2">
              {evaluation.teacherSection.improvements.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                  <span className="text-amber-500 mt-1 flex-shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Student Feedback */}
        <section className="border-t border-slate-100 pt-6">
          <h3 className="text-base sm:text-lg font-semibold text-indigo-700 mb-3 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
            </svg>
            Feedback para el Alumnado
          </h3>
          <div className="bg-indigo-50 p-4 sm:p-5 rounded-lg border border-indigo-100">
            <p className="text-indigo-900 text-sm italic leading-relaxed whitespace-pre-line">
              "{evaluation.studentFeedback}"
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
