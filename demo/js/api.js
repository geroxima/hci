/* ==========================================================================
   Ñangareko · Demo funcional
   API simulada: funciones que imitan un backend con una pequeña demora.
   Nunca se envía información a ningún servidor ni se usa ninguna clave.
   ========================================================================== */

window.Api = (function () {
  "use strict";

  const espera = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const aleatorio = (min, max) => Math.round(min + Math.random() * (max - min));

  function hayErrorDeRed() {
    const estado = window.Store ? window.Store.estado() : null;
    return Boolean(estado && estado.config && estado.config.forzarError);
  }

  function errorDeRed() {
    const err = new Error("No pudimos conectar con el servidor.");
    err.tipo = "red";
    return err;
  }

  /* Simula la ida y vuelta de una llamada real. */
  async function llamada(min, max) {
    await espera(aleatorio(min, max));
    if (hayErrorDeRed()) throw errorDeRed();
  }

  /* ------------------------------------------------------------------
     Pacientes
     ------------------------------------------------------------------ */

  async function guardarPaciente(paciente) {
    await llamada(450, 900);
    return { ok: true, paciente: paciente };
  }

  /* ------------------------------------------------------------------
     Rutinas
     ------------------------------------------------------------------ */

  async function guardarRutina(rutina) {
    await llamada(450, 900);
    return { ok: true, rutina: rutina };
  }

  async function eliminarRutina(id) {
    await llamada(350, 700);
    return { ok: true, id: id };
  }

  async function marcarRutina(id, completada) {
    await llamada(250, 550);
    return { ok: true, id: id, completada: completada };
  }

  async function registrarControl(rutinaId, datos) {
    await llamada(450, 850);
    return { ok: true, rutinaId: rutinaId, datos: datos };
  }

  async function agregarObservacion(rutinaId, texto) {
    await llamada(350, 700);
    return { ok: true, rutinaId: rutinaId, texto: texto };
  }

  /* ------------------------------------------------------------------
     Cuidadores
     ------------------------------------------------------------------ */

  async function buscarCuidadorPorCI(ci) {
    await llamada(500, 950);
    if (hayErrorDeRed()) throw errorDeRed();

    const limpio = String(ci).replace(/\D/g, "");
    const estado = window.Store.estado();
    const encontrado = estado.cuidadores.find(
      (k) => k.ci.replace(/\D/g, "") === limpio
    );

    if (!encontrado) {
      const err = new Error(
        "No encontramos ninguna persona con esa cédula en la plataforma."
      );
      err.tipo = "no-encontrado";
      throw err;
    }

    return encontrado;
  }

  async function guardarCuidador(cuidador) {
    await llamada(500, 950);
    return { ok: true, cuidador: cuidador };
  }

  /* ------------------------------------------------------------------
     Super Asistente (LLM simulado)
     ------------------------------------------------------------------ */

  function buscarRespuesta(pregunta) {
    const texto = String(pregunta)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    let mejor = null;
    let mejorPuntaje = 0;

    window.Datos.respuestas.forEach((respuesta) => {
      if (!respuesta.claves.length) return;
      let puntaje = 0;
      respuesta.claves.forEach((clave) => {
        const claveNormalizada = clave
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        if (texto.indexOf(claveNormalizada) !== -1) puntaje += 1;
      });
      if (puntaje > mejorPuntaje) {
        mejorPuntaje = puntaje;
        mejor = respuesta;
      }
    });

    if (!mejor) {
      mejor = window.Datos.respuestas[window.Datos.respuestas.length - 1];
    }
    return mejor;
  }

  async function preguntarAsistente(pregunta) {
    await espera(aleatorio(700, 1500));
    if (hayErrorDeRed()) throw errorDeRed();
    return buscarRespuesta(pregunta);
  }

  async function enviarCorreccion(texto) {
    await espera(aleatorio(400, 800));
    if (hayErrorDeRed()) throw errorDeRed();
    return { ok: true };
  }

  /* ------------------------------------------------------------------
     Escaneo de código de barras (simulado)
     ------------------------------------------------------------------ */

  async function escanearCodigoBarras() {
    await espera(1200);
    if (hayErrorDeRed()) throw errorDeRed();
    return {
      codigo: "7791234567890",
      nombre: "Ácido valproico",
      concentracion: "500 mg",
      presentacion: "Comprimido"
    };
  }

  return {
    llamada: llamada,
    guardarPaciente: guardarPaciente,
    guardarRutina: guardarRutina,
    eliminarRutina: eliminarRutina,
    marcarRutina: marcarRutina,
    registrarControl: registrarControl,
    agregarObservacion: agregarObservacion,
    buscarCuidadorPorCI: buscarCuidadorPorCI,
    guardarCuidador: guardarCuidador,
    preguntarAsistente: preguntarAsistente,
    enviarCorreccion: enviarCorreccion,
    escanearCodigoBarras: escanearCodigoBarras
  };
})();
