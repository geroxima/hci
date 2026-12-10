/* ==========================================================================
   Ñangareko · Demo funcional
   Datos de semilla realistas + respuestas simuladas del Super Asistente.
   ========================================================================== */

window.Datos = (function () {
  "use strict";

  /* ---------- fechas ---------- */

  function iso(fecha) {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, "0");
    const d = String(fecha.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function hoy() {
    return iso(new Date());
  }

  function sumarDias(fechaIso, dias) {
    const partes = fechaIso.split("-");
    const f = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
    f.setDate(f.getDate() + dias);
    return iso(f);
  }

  function diasAtras(n) {
    return sumarDias(hoy(), -n);
  }

  function horaAhora() {
    const f = new Date();
    return (
      String(f.getHours()).padStart(2, "0") +
      ":" +
      String(f.getMinutes()).padStart(2, "0")
    );
  }

  /* ---------- semilla ---------- */

  function semilla() {
    const hoyIso = hoy();
    const ayerIso = diasAtras(1);
    const mananaIso = sumarDias(hoyIso, 1);

    return {
      version: 1,
      config: {
        escala: "normal",
        forzarError: false
      },
      cuidador: {
        id: "c0",
        nombre: "Mariana Ríos",
        parentesco: "Hija · cuidadora principal",
        ci: "4.231.876",
        telefono: "0981 220 118"
      },
      pacientes: [
        {
          id: "p1",
          nombre: "Sara",
          apellido: "Álvarez",
          altura: "164",
          peso: "58",
          genero: "Femenino",
          nacimiento: "2005-04-18",
          condicion:
            "Asma leve. Utiliza inhalador únicamente ante episodios de dificultad respiratoria.",
          emergencia: "+54 9 11 4455 8890",
          observaciones:
            "Prefiere recibir explicaciones claras antes de cada procedimiento. Contactar a su referente ante cualquier cambio en su estado general."
        },
        {
          id: "p2",
          nombre: "Abraham",
          apellido: "Gómez",
          altura: "172",
          peso: "79",
          genero: "Masculino",
          nacimiento: "1949-11-02",
          condicion:
            "Hipertensión controlada y diabetes tipo 2. Movilidad reducida: requiere ayuda para trasladarse.",
          emergencia: "+54 9 11 4455 8890",
          observaciones:
            "Se le olvidan las dosis si no se le recuerda en voz alta. Avisar a su hija Lucía ante cualquier cambio."
        }
      ],
      pacienteActivoId: "p1",
      cuidadores: [
        {
          id: "k1",
          nombre: "Mariana Ríos",
          ci: "4.231.876",
          parentesco: "Hija",
          descripcion:
            "Cuidadora principal. Define las rutinas y recibe los avisos de cumplimiento.",
          pacientes: ["p1", "p2"]
        },
        {
          id: "k2",
          nombre: "José Cardozo",
          ci: "3.987.214",
          parentesco: "Cuidador externo",
          descripcion:
            "Contratado por turnos de tarde. Tiene acceso solo a las rutinas de Sara.",
          pacientes: ["p1"]
        }
      ],
      rutinas: [
        {
          id: "r1",
          pacienteId: "p1",
          tipo: "control",
          nombre: "Medir la presión",
          categoria: "CONTROL",
          dias: [0, 1, 2, 3, 4, 5, 6],
          horas: ["07:00"],
          tipoDato: "Presión arterial",
          formaMedicion: "Ingresar valor manualmente",
          notas: "Tomar dos mediciones con 1 minuto de diferencia y anotar el promedio.",
          visto: { por: "José Cardozo", hora: "06:58" },
          progreso: {
            [diasAtras(1)]: { completada: "07:12", datos: { sistolica: "128", diastolica: "82", pulso: "70" } }
          }
        },
        {
          id: "r2",
          pacienteId: "p1",
          tipo: "medicamento",
          nombre: "Ácido valproico 500 mg",
          categoria: "MEDICAMENTO",
          dias: [0, 1, 2, 3, 4, 5, 6],
          horas: ["09:00"],
          presentacion: "Comprimido",
          concentracion: "500 mg",
          cantidad: "1",
          unidad: "Comprimido",
          metodo: "Vía oral",
          notas: "Tomar con el almuerzo. Si se olvida una toma, no duplicar la dosis.",
          progreso: {
            [diasAtras(1)]: { completada: "09:04" }
          }
        },
        {
          id: "r3",
          pacienteId: "p1",
          tipo: "medicamento",
          nombre: "Vitamina B",
          categoria: "MEDICAMENTO",
          dias: [1, 3, 5],
          horas: ["12:00"],
          presentacion: "Cápsula",
          concentracion: "1000 mcg",
          cantidad: "1",
          unidad: "Cápsula",
          metodo: "Vía oral",
          notas: "",
          progreso: {}
        },
        {
          id: "r4",
          pacienteId: "p1",
          tipo: "quehacer",
          nombre: "Almuerzo",
          categoria: "QUEHACER",
          dias: [0, 1, 2, 3, 4, 5, 6],
          horas: ["13:00"],
          descripcion: "Plato principal sin sal agregada y vaso de agua. Ayudar si se atraganta.",
          notas: "",
          progreso: {
            [diasAtras(1)]: { completada: "13:20" }
          }
        },
        {
          id: "r5",
          pacienteId: "p1",
          tipo: "quehacer",
          nombre: "Baño y aseo",
          categoria: "QUEHACER",
          dias: [0, 2, 4, 6],
          horas: ["18:00"],
          descripcion: "Ducha tibia, secado completo de pliegues y crema humectante.",
          notas: "Usar la silla de ducha; el piso se resbala.",
          visto: { por: "José Cardozo", hora: "18:02" },
          progreso: {
            [diasAtras(1)]: { completada: "18:35" }
          }
        },
        {
          id: "r6",
          pacienteId: "p2",
          tipo: "control",
          nombre: "Glucemia en ayunas",
          categoria: "CONTROL",
          dias: [0, 1, 2, 3, 4, 5, 6],
          horas: ["07:30"],
          tipoDato: "Glucemia",
          formaMedicion: "Ingresar valor manualmente",
          notas: "Registrar en mg/dL antes del desayuno.",
          progreso: {}
        },
        {
          id: "r7",
          pacienteId: "p2",
          tipo: "medicamento",
          nombre: "Metformina 850 mg",
          categoria: "MEDICAMENTO",
          dias: [0, 1, 2, 3, 4, 5, 6],
          horas: ["08:00", "20:00"],
          presentacion: "Comprimido",
          concentracion: "850 mg",
          cantidad: "1",
          unidad: "Comprimido",
          metodo: "Vía oral",
          notas: "Tomar con comida.",
          progreso: {}
        },
        {
          id: "r8",
          pacienteId: "p2",
          tipo: "quehacer",
          nombre: "Caminata en el patio",
          categoria: "QUEHACER",
          dias: [1, 3, 5],
          horas: ["17:00"],
          descripcion: "15 minutos acompañado, con bastón.",
          notas: "",
          progreso: {}
        }
      ],
      avisos: [
        {
          id: "a1",
          texto:
            "José Cardozo abrió las instrucciones de «Baño y aseo» a las 18:02 de ayer.",
          momento: "Ayer, 18:02"
        },
        {
          id: "a2",
          texto: "«Medir la presión» de hoy todavía no tiene datos cargados.",
          momento: "Hoy, 07:30"
        }
      ],
      chat: [
        {
          id: "m1",
          rol: "asistente",
          texto:
            "Hola Mariana. Puedo ayudarte con las rutinas de hoy, los medicamentos, los controles o qué hacer ante una urgencia. ¿Qué necesitás?",
          hora: horaAhora(),
          confianza: "alta",
          feedback: null
        }
      ],
      fechas: {
        hoy: hoyIso,
        ayer: ayerIso,
        manana: mananaIso
      }
    };
  }

  /* ---------- respuestas simuladas del asistente ----------
     Cada respuesta comunica su nivel de incertidumbre y ofrece
     una salida cuando no sirve (feedback + contacto humano).    */

  const respuestas = [
    {
      claves: ["mañana", "manana", "programa", "turno", "agenda", "qué hay", "que hay", "pendiente"],
      confianza: "alta",
      titulo: "Mañana",
      cuerpo:
        "<ul><li>07:00 · Medir la presión (control)</li><li>09:00 · Ácido valproico 500 mg</li><li>13:00 · Almuerzo</li><li>18:00 · Baño y aseo</li></ul>" +
        "<p>La primera es a las 07:00. Si a las 07:30 no hay datos de presión, te va a llegar un aviso.</p>",
      nota: "Salí de tus datos guardados, no de una predicción."
    },
    {
      claves: ["presión", "presion", "tensión", "tension", "arterial", "mmhg"],
      confianza: "media",
      titulo: "Cómo medir la presión",
      cuerpo:
        "<p>Para medir la presión:</p><ul>" +
        "<li>Que la persona esté sentada, con la espalda apoyada y los pies en el suelo, 5 minutos de reposo.</li>" +
        "<li>Colocá el brazalete a la altura del corazón, sobre el brazo descubierto.</li>" +
        "<li>Hacé dos mediciones con 1 minuto de diferencia y anotá las dos.</li>" +
        "</ul><p>Si la sistólica supera 180 o hay dolor de pecho, dificultad para respirar o desmayo, llamá al 911 y no esperes mi respuesta.</p>",
      nota: "Es orientación general. Los valores de referencia los define el médico de Sara."
    },
    {
      claves: ["medicamento", "medicación", "medicacion", "dosis", "valproico", "remedio", "pastilla", "farmaco", "fármaco"],
      confianza: "media",
      titulo: "Ácido valproico 500 mg",
      cuerpo:
        "<p>Está programado todos los días a las 09:00: <strong>1 comprimido de 500 mg por vía oral</strong>, con el almuerzo.</p>" +
        "<p>Si se le pasa una toma, no dupliques la dosis: tomala cuando se acuerde y avisá a Mariana. El horario lo definiste vos desde la rutina; yo no puedo modificarlo.</p>",
      nota: "Verificá la concentración en la caja del medicamento antes de administrarla."
    },
    {
      claves: ["urgencia", "emergencia", "fiebre", "dolor", "desmayo", "sangrado", "convulsión", "convulsion", "respirar", "malestar"],
      confianza: "alta",
      titulo: "Ante una urgencia",
      cuerpo:
        "<p><strong>Si hay falta de aire, dolor de pecho, desmayo, sangrado que no para, convulsiones o fiebre alta, llamá al 911</strong> (o al contacto de emergencia guardado: +54 9 11 4455 8890).</p>" +
        "<p>No esperes mi respuesta ni automediques. Mantené a la persona cómoda y anotá la hora en que empezó el síntoma.</p>",
      nota: "Esto es una guía general, no es una evaluación médica del caso."
    },
    {
      claves: ["cuidador", "josé", "jose", "mariana", "quién", "quien", "ayuda", "persona"],
      confianza: "alta",
      titulo: "Quién está a cargo",
      cuerpo:
        "<p>Hoy quedaron asignadas <strong>Mariana Ríos</strong> (hija, cuidadora principal) y <strong>José Cardozo</strong> (cuidador externo, turno de tarde).</p>" +
        "<p>José abrió las instrucciones de «Baño y aseo» ayer a las 18:02. Podés agregar o quitar cuidadores desde Ajustes → Cuidadores.</p>",
      nota: "Información de tu familia registrada en la app."
    },
    {
      claves: ["comida", "almuerzo", "desayuno", "cena", "baño", "aseo", "quehacer", "rutina de casa"],
      confianza: "media",
      titulo: "Rutinas de cuidado",
      cuerpo:
        "<p>Las rutinas de aseo, comida y quehaceres de Sara son: <strong>Almuerzo (13:00)</strong> y <strong>Baño y aseo (lunes, miércoles y sábado a las 18:00)</strong>.</p>" +
        "<p>En cada una podés dejarle una nota a quien la ejecute. Si querés agregar otra, creala desde Rutinas → + Crear rutina.</p>",
      nota: "Los días y horarios los definiste vos; pueden cambiar según la semana."
    },
    {
      claves: [],
      confianza: "baja",
      titulo: "No tengo información segura",
      cuerpo:
        "<p>No estoy seguro de poder responderte eso con lo que hay registrado en la app, y preferí no inventarte una respuesta.</p>" +
        "<p>Puedo ayudarte con las rutinas de hoy, los medicamentos, los controles o qué hacer ante una urgencia. Si es algo urgente, llamá al 911 o a Mariana Ríos al 0981 220 118.</p>",
      nota: "Ninguna respuesta de este asistente reemplaza al médico."
    }
  ];

  const preguntasRapidas = [
    "¿Qué hay para mañana?",
    "¿Cómo mido la presión?",
    "¿Qué hago si se le pasa una toma?",
    "¿Quién está a cargo hoy?"
  ];

  return {
    semilla: semilla,
    respuestas: respuestas,
    preguntasRapidas: preguntasRapidas,
    iso: iso,
    hoy: hoy,
    sumarDias: sumarDias,
    diasAtras: diasAtras
  };
})();
