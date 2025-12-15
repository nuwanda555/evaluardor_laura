import { ResultadoAprendizaje } from './types';

export const RESULTADOS_APRENDIZAJE: ResultadoAprendizaje[] = [
  {
    id: 1,
    title: "1) Planifica y pone en marcha estrategias en los diferentes procesos selectivos de empleo que le permiten mejorar sus posibilidades de inserción laboral.",
    criterios: [
      { id: '1a', description: "Se han determinado las técnicas utilizadas actualmente en el sector para el proceso de selección de personal." },
      { id: '1b', description: "Se han desarrollado estrategias para la búsqueda de empleo relacionadas con las técnicas actuales más utilizadas contextualizadas al sector." },
      { id: '1c', description: "Se han valorado las actitudes y aptitudes que permiten superar procesos selectivos en el sector privado y en el sector público." },
      { id: '1d', description: "Se ha construido una marca personal identificando las necesidades del mercado actual, sus habilidades, destrezas y su aporte de valor." }
    ]
  },
  {
    id: 2,
    title: "2) Aplica estrategias relacionadas con las competencias personales, sociales y emocionales para el empleo en búsqueda de la mejora de su empleabilidad.",
    criterios: [
      { id: '2a', description: "Se ha valorado la importancia de las competencias personales y sociales en la empleabilidad en el sector de referencia." },
      { id: '2b', description: "Se ha participado activamente en el establecimiento de los objetivos del equipo y en la toma de decisiones del mismo y asumido la responsabilidad de las acciones y decisiones del grupo..." },
      { id: '2c', description: "Se han incorporado al propio proceso de aprendizaje las técnicas y recursos de presentación y comunicación..." },
      { id: '2d', description: "Se han aplicado técnicas y estrategias para la gestión del tiempo disponible para alcanzar los objetivos..." },
      { id: '2e', description: "Se han aplicado estrategias para canalizar las emociones mostrando una actitud flexible en las relaciones con otras personas." },
      { id: '2f', description: "Se han desarrollado estrategias para la programación de actividades atendiendo a criterios de organización eficiente..." },
      { id: '2g', description: "Se ha reaccionado de forma flexible y positiva ante conflictos y situaciones nuevas..." }
    ]
  },
  {
    id: 3,
    title: "3) Pone en práctica las habilidades emprendedoras necesarias para el desarrollo de procesos de innovación e investigación aplicadas...",
    criterios: [
      { id: '3a', description: "Se ha identificado el concepto de innovación y su relación con la construcción de una sociedad más sostenible..." },
      { id: '3b', description: "Se han analizado las distintas metodologías para emprender y su importancia para favorecer la innovación..." },
      { id: '3c', description: "Se han aplicado las habilidades emprendedoras necesarias para promover el emprendimiento y el intraemprendimiento." },
      { id: '3d', description: "Se ha puesto en práctica el trabajo colaborativo como requisito para el desarrollo de procesos de innovación." },
      { id: '3e', description: "Se ha desarrollado la competencia digital necesaria para la mejora de los procesos de innovación..." },
      { id: '3f', description: "Se han incorporado los objetivos de las políticas e iniciativas relacionadas con la sostenibilidad..." }
    ]
  },
  {
    id: 4,
    title: "4) Identifica, define y valida ideas de emprendimiento generadoras de nuevas oportunidades a partir de estrategias de análisis del entorno...",
    criterios: [
      { id: '4a', description: "Se han identificado los problemas de las personas destinatarias potenciales del proyecto emprendedor..." },
      { id: '4b', description: "Se ha puesto en práctica el proceso creativo con el fin de conseguir una idea emprendedora..." },
      { id: '4c', description: "Se ha diseñado un modelo de negocio y/o gestión derivado de la idea emprendedora." },
      { id: '4d', description: "Se han incorporado valores éticos y sociales a la idea emprendedora analizando modelos de balance social." },
      { id: '4e', description: "Se ha analizado la contribución de la Economía Circular y la Economía del Bien Común..." },
      { id: '4f', description: "Se han analizado los principales componentes del entorno general y específico, y su impacto en la idea emprendedora." },
      { id: '4g', description: "Se han realizado entrevistas de problema para validar el perfil y el problema de las personas destinatarias..." },
      { id: '4h', description: "Se ha validado la solución mediante la creación de prototipos buscando el encaje problema-solución." },
      { id: '4i', description: "Se ha experimentado con la puesta en práctica de estrategias de marketing para desarrollar destrezas..." }
    ]
  },
  {
    id: 5,
    title: "5) Desarrolla un proyecto emprendedor de innovación social y/o tecnológica aplicada en colaboración con el entorno.",
    criterios: [
      { id: '5a', description: "Se han analizado los conceptos básicos del emprendimiento y la innovación social." },
      { id: '5b', description: "Se ha reflexionado sobre la necesidad del liderazgo ético y sostenible en las organizaciones." },
      { id: '5c', description: "Se ha reflexionado sobre la tecnología como base para el cambio del modelo productivo." },
      { id: '5d', description: "Se han puesto en marcha las estrategias propias del pensamiento de diseño para detectar necesidades..." },
      { id: '5e', description: "Se han analizado los elementos del diseño de modelos de negocio ecosociales y/o de base tecnológica." },
      { id: '5f', description: "Se han alineado metas de desarrollo sostenible con el diseño de modelos de negocio ecosociales..." },
      { id: '5g', description: "Se han aplicado las estrategias necesarias para analizar la viabilidad del proyecto emprendedor." },
      { id: '5h', description: "Se han investigado las opciones financieras socialmente responsables." },
      { id: '5i', description: "Se han definido los agentes implicados en el proyecto, así como su participación en el mismo." }
    ]
  }
];

export const WORD_COUNT_OPTIONS = {
  short: "Breve (aprox. 50 palabras)",
  medium: "Normal (aprox. 150 palabras)",
  long: "Detallado (aprox. 300 palabras)"
};

export const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Recomendado)' },
  { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite (Rápido)' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro (Potente)' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Estable)' },
  { id: 'gemini-2.0-flash-lite', name: 'Gemini 2.0 Flash Lite' },
  { id: 'gemini-3-pro-preview', name: 'Gemini 3.0 Pro Preview (Experimental)' }
];
