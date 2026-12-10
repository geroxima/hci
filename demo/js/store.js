/* ==========================================================================
   Ñangareko · Demo funcional
   Estado de la aplicación + persistencia en localStorage.
   ========================================================================== */

window.Store = (function () {
  "use strict";

  const CLAVE = "nangareko-demo-v1";
  let estado = null;

  function cargar() {
    try {
      const crudo = window.localStorage.getItem(CLAVE);
      if (crudo) {
        const guardado = JSON.parse(crudo);
        if (guardado && guardado.version === 1) {
          estado = guardado;
          return;
        }
      }
    } catch (e) {
      /* localStorage no disponible: seguimos con la semilla */
    }
    estado = window.Datos.semilla();
    persistir();
  }

  function persistir() {
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch (e) {
      /* sin persistencia: la demo sigue funcionando en memoria */
    }
  }

  function reiniciar() {
    estado = window.Datos.semilla();
    persistir();
  }

  function actualizar(fn) {
    fn(estado);
    persistir();
  }

  /* ---------- consultas ---------- */

  function pacienteActivo() {
    return (
      estado.pacientes.find((p) => p.id === estado.pacienteActivoId) ||
      estado.pacientes[0] ||
      null
    );
  }

  function pacientePorId(id) {
    return estado.pacientes.find((p) => p.id === id) || null;
  }

  function rutinaPorId(id) {
    return estado.rutinas.find((r) => r.id === id) || null;
  }

  function rutinasDe(pacienteId, fechaIso) {
    const diaSemana = diaDeLaSemana(fechaIso);
    return estado.rutinas
      .filter((r) => r.pacienteId === pacienteId)
      .filter((r) => r.dias.indexOf(diaSemana) !== -1)
      .sort((a, b) => a.horas[0].localeCompare(b.horas[0]));
  }

  function diaDeLaSemana(fechaIso) {
    const partes = fechaIso.split("-");
    const f = new Date(
      Number(partes[0]),
      Number(partes[1]) - 1,
      Number(partes[2])
    );
    /* 0 = lunes … 6 = domingo */
    return (f.getDay() + 6) % 7;
  }

  /* Estado de una rutina en una fecha concreta */
  function estadoRutina(rutina, fechaIso) {
    const progreso = rutina.progreso && rutina.progreso[fechaIso];
    if (progreso && progreso.completada) {
      return { estado: "completada", hora: progreso.completada, datos: progreso.datos || null };
    }

    const hoyIso = window.Datos.hoy();
    let atrasada = false;
    if (fechaIso < hoyIso) {
      atrasada = true;
    } else if (fechaIso === hoyIso) {
      const ahora = new Date();
      const actual = String(ahora.getHours()).padStart(2, "0") + ":" +
        String(ahora.getMinutes()).padStart(2, "0");
      const ultimaHora = rutina.horas[rutina.horas.length - 1];
      atrasada = actual > ultimaHora;
    }

    if (rutina.tipo === "control" && !atrasada) {
      /* los controles se consideran pendientes hasta tener datos */
    }

    return { estado: atrasada ? "atrasada" : "pendiente", hora: null, datos: (progreso && progreso.datos) || null };
  }

  function resumenDia(pacienteId, fechaIso) {
    const lista = rutinasDe(pacienteId, fechaIso);
    const resumen = { total: lista.length, completadas: 0, pendientes: 0, atrasadas: 0 };
    lista.forEach((r) => {
      const e = estadoRutina(r, fechaIso).estado;
      if (e === "completada") resumen.completadas += 1;
      else if (e === "atrasada") resumen.atrasadas += 1;
      else resumen.pendientes += 1;
    });
    return resumen;
  }

  function nuevoId(prefijo) {
    return prefijo + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
  }

  return {
    cargar: cargar,
    persistir: persistir,
    reiniciar: reiniciar,
    actualizar: actualizar,
    estado: function () { return estado; },
    pacienteActivo: pacienteActivo,
    pacientePorId: pacientePorId,
    rutinaPorId: rutinaPorId,
    rutinasDe: rutinasDe,
    estadoRutina: estadoRutina,
    resumenDia: resumenDia,
    diaDeLaSemana: diaDeLaSemana,
    nuevoId: nuevoId
  };
})();
