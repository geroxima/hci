/* ==========================================================================
   Ñangareko · Demo funcional
   Router hash + vistas + validación + retroalimentación del sistema.
   ========================================================================== */

(function () {
  "use strict";

  const D = window.Datos;
  const S = window.Store;
  const A = window.Api;

  const contenido = document.getElementById("contenido");
  const cajaToasts = document.getElementById("toasts");
  const dlg = document.getElementById("dialogo");

  const ui = {
    fecha: D.hoy(),
    vista: "dia",
    chatCargando: false,
    ultimaRuta: null,
    pila: []
  };

  /* ------------------------------------------------------------------
     Utilidades
     ------------------------------------------------------------------ */

  function esc(valor) {
    return String(valor === null || valor === undefined ? "" : valor)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const DIAS_CORTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const DIAS_LARGOS = [
    "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"
  ];
  const DIAS_LABEL = [
    "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"
  ];
  const MESES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  function fechaPartes(iso) {
    const p = iso.split("-");
    return { anio: Number(p[0]), mes: Number(p[1]) - 1, dia: Number(p[2]) };
  }

  function fechaCorta(iso) {
    const f = fechaPartes(iso);
    return f.dia + " de " + MESES[f.mes];
  }

  function diaSemana(iso) {
    return S.diaDeLaSemana(iso);
  }

  function fechaLarga(iso) {
    const hoyIso = D.hoy();
    let prefijo = "";
    if (iso === hoyIso) prefijo = "Hoy, ";
    else if (iso === D.sumarDias(hoyIso, 1)) prefijo = "Mañana, ";
    else if (iso === D.sumarDias(hoyIso, -1)) prefijo = "Ayer, ";
    else prefijo = DIAS_LARGOS[diaSemana(iso)].replace(/^./, (c) => c.toUpperCase()) + ", ";
    return prefijo + fechaCorta(iso);
  }

  function horaAhora() {
    const n = new Date();
    return (
      String(n.getHours()).padStart(2, "0") +
      ":" +
      String(n.getMinutes()).padStart(2, "0")
    );
  }

  function nombreCompleto(p) {
    return p ? p.nombre + " " + p.apellido : "";
  }

  function listaDias(dias) {
    if (!dias || dias.length === 0) return "Sin días definidos";
    if (dias.length === 7) return "Todos los días";
    const ordenados = dias.slice().sort((a, b) => a - b);
    return ordenados.map((d) => DIAS_LARGOS[d]).join(", ");
  }

  /* ------------------------------------------------------------------
     Iconos
     ------------------------------------------------------------------ */

  const ICONOS = {
    casa: '<path d="M3.5 10.7 12 3.6l8.5 7.1"/><path d="M5.8 9.6V20a1 1 0 0 0 1 1h10.4a1 1 0 0 0 1-1V9.6"/><path d="M9.6 21v-6.4h4.8V21"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.6" cy="6" r="1.2"/><circle cx="4.6" cy="12" r="1.2"/><circle cx="4.6" cy="18" r="1.2"/>',
    chispa: '<path d="M12 3.4 13.9 8.8 19.3 10.7 13.9 12.6 12 18 10.1 12.6 4.7 10.7 10.1 8.8z"/>',
    engranaje: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.9v2.3M12 18.8v2.3M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.9 12h2.3M18.8 12h2.3M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    "chevron-izq": '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    "chevron-der": '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    "chevron-abajo": '<path d="M5.5 9.5 12 16l6.5-6.5"/>',
    lapiz: '<path d="M4 20.2h4.2L20 8.4a2.1 2.1 0 0 0-3-3L5.2 17.2z"/><path d="M15.5 6.5l3 3"/>',
    papelera: '<path d="M4 7h16"/><path d="M9.5 7V5.4A1.4 1.4 0 0 1 10.9 4h2.2a1.4 1.4 0 0 1 1.4 1.4V7"/><path d="M6.3 7l.9 12.1a1.5 1.5 0 0 0 1.5 1.4h6.6a1.5 1.5 0 0 0 1.5-1.4L17.7 7"/>',
    check: '<path d="M5 12.6 9.6 17 19 7"/>',
    reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>',
    persona: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 20.2c1.3-3.4 4-5.2 7.2-5.2s5.9 1.8 7.2 5.2"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    buscar: '<circle cx="11" cy="11" r="6.5"/><path d="M15.8 15.8 20.5 20.5"/>',
    camara: '<path d="M3.5 8.5h3.2l1.4-2h7.8l1.4 2h3.2a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.4"/>',
    clip: '<path d="M20 11.5 12.3 19.2a4.6 4.6 0 0 1-6.5-6.5l7.9-7.9a3.1 3.1 0 0 1 4.4 4.4l-7.9 7.9a1.6 1.6 0 0 1-2.2-2.2l7.2-7.2"/>',
    microfono: '<rect x="9" y="3.2" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/>',
    enviar: '<path d="M20.5 3.5 3.8 10.4l6.6 2.6 2.6 6.6z"/><path d="M20.5 3.5 10.4 13"/>',
    alerta: '<path d="M12 4.4 21 19.6H3z"/><path d="M12 10v4.2"/><circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11.2v5.4"/><circle cx="12" cy="7.9" r="0.9" fill="currentColor" stroke="none"/>',
    exito: '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3 11 15l5-5.6"/>',
    volver: '<path d="M19.5 12H5"/><path d="M11 5.8 4.8 12 11 18.2"/>',
    ojo: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.6h17M8 3.2v3.4M16 3.2v3.4"/>',
    flecha: '<path d="M5 12h13"/><path d="M13 6.5 18.5 12 13 17.5"/>'
  };

  function icono(nombre, tam) {
    const t = tam || 22;
    return (
      '<svg width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ' +
      'aria-hidden="true" focusable="false">' + (ICONOS[nombre] || "") + "</svg>"
    );
  }

  /* ------------------------------------------------------------------
     Retroalimentación: toasts
     ------------------------------------------------------------------ */

  function toast(tipo, titulo, texto, accion) {
    const nodo = document.createElement("div");
    nodo.className = "toast toast-" + tipo;
    const iconoNombre = tipo === "exito" ? "exito" : tipo === "error" ? "alerta" : "info";
    nodo.innerHTML =
      '<span class="toast-icono">' + icono(iconoNombre, 20) + "</span>" +
      '<div class="toast-cuerpo"><strong>' + esc(titulo) + "</strong>" + esc(texto || "");
    if (accion) {
      nodo.innerHTML +=
        '<button type="button" data-toast-accion="1">' + esc(accion.texto) + "</button>";
    }
    nodo.innerHTML += "</div>";
    cajaToasts.appendChild(nodo);

    if (accion) {
      nodo
        .querySelector("[data-toast-accion]")
        .addEventListener("click", function () {
          nodo.remove();
          accion.fn();
        });
    }

    window.setTimeout(function () {
      if (nodo.parentNode) nodo.remove();
    }, accion ? 9000 : 5200);
  }

  /* ------------------------------------------------------------------
     Diálogos de confirmación
     ------------------------------------------------------------------ */

  let accionDialogo = null;

  function abrirDialogo(opciones) {
    accionDialogo = opciones.onConfirmar || null;
    const esForm = Boolean(opciones.enviarFormulario);
    const tipoConfirmar = esForm ? "enviar" : "confirmar";

    const apertura = esForm
      ? '<form data-formo="' + esc(opciones.formulario.tipo) + '"' +
        (opciones.formulario.id ? ' data-id="' + esc(opciones.formulario.id) + '"' : "") +
        (opciones.formulario.fecha ? ' data-fecha="' + esc(opciones.formulario.fecha) + '"' : "") +
        " novalidate>"
      : "";
    const cierre = esForm ? "</form>" : "";

    const acciones =
      '<div class="dialogo-acciones">' +
      '<button type="button" class="boton boton-secundario" data-dialogo="cerrar">' +
      esc(opciones.cancelar || "Cancelar") + "</button>" +
      (opciones.confirmar
        ? '<button type="' + (esForm ? "submit" : "button") +
          '" class="boton ' + (opciones.clase || "boton-primario") +
          '" data-dialogo="' + tipoConfirmar + '">' + esc(opciones.confirmar) + "</button>"
        : "") +
      "</div>";

    dlg.innerHTML =
      '<h2 id="dialogo-titulo">' + esc(opciones.titulo) + "</h2>" +
      apertura +
      (opciones.cuerpo || "") +
      (esForm ? acciones : "") +
      cierre +
      (esForm ? "" : acciones);

    dlg.showModal();
    const primero = dlg.querySelector("input, textarea, [data-dialogo='cerrar']");
    if (primero) primero.focus();
  }

  function cerrarDialogo() {
    accionDialogo = null;
    if (dlg.open) dlg.close();
    dlg.innerHTML = "";
  }

  dlg.addEventListener("click", function (ev) {
    const btn = ev.target.closest("[data-dialogo]");
    if (!btn) return;
    if (btn.dataset.dialogo === "cerrar") {
      cerrarDialogo();
      return;
    }
    if (btn.dataset.dialogo === "enviar") {
      return; /* el submit nativo del formulario se encarga */
    }
    if (typeof accionDialogo === "function") {
      const fn = accionDialogo;
      const original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Procesando…';
      Promise.resolve()
        .then(fn)
        .then(function () {
          cerrarDialogo();
        })
        .catch(function (err) {
          btn.disabled = false;
          btn.innerHTML = original;
          toast(
            "error",
            "No se pudo completar la acción",
            (err && err.message ? err.message + " " : "") + "Reintentá en unos segundos."
          );
        });
    }
  });

  dlg.addEventListener("close", function () {
    accionDialogo = null;
  });

  /* ------------------------------------------------------------------
     Formularios: lectura, validación y errores
     ------------------------------------------------------------------ */

  function leerCampos(form) {
    const datos = {};
    const casillas = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      if (el.type === "checkbox") {
        if (!casillas[el.name]) casillas[el.name] = [];
        if (el.checked) casillas[el.name].push(el.value);
        return;
      }
      if (el.type === "radio") {
        if (el.checked) datos[el.name] = el.value;
        return;
      }
      datos[el.name] = String(el.value || "").trim();
    });
    Object.keys(casillas).forEach(function (k) {
      datos[k] = casillas[k];
    });
    return datos;
  }

  function limpiarErrores(form) {
    const resumen = form.querySelector(".resumen-errores");
    if (resumen) resumen.remove();
    Array.prototype.forEach.call(form.querySelectorAll(".campo"), function (campo) {
      const err = campo.querySelector(".campo-error");
      if (err) {
        err.hidden = true;
        err.innerHTML = "";
      }
      Array.prototype.forEach.call(
        campo.querySelectorAll("input, select, textarea"),
        function (el) {
          el.removeAttribute("aria-invalid");
          el.removeAttribute("aria-describedby");
        }
      );
    });
  }

  function mostrarErrores(form, errores) {
    limpiarErrores(form);
    const nombres = Object.keys(errores);
    if (!nombres.length) return;

    const resumen = document.createElement("div");
    resumen.className = "resumen-errores";
    resumen.setAttribute("role", "alert");
    resumen.innerHTML =
      "<strong>Revisá " +
      (nombres.length === 1 ? "1 campo" : nombres.length + " campos") +
      " antes de guardar.</strong><ul>" +
      nombres
        .map(function (n) {
          return '<li><button type="button" data-ir-campo="' + esc(n) + '">' +
            esc(errores[n]) + "</button></li>";
        })
        .join("") +
      "</ul>";
    form.insertBefore(resumen, form.firstChild);

    nombres.forEach(function (nombre) {
      const caja = form.querySelector('[data-campo="' + nombre + '"]');
      if (!caja) return;
      const err = caja.querySelector(".campo-error");
      if (err) {
        err.hidden = false;
        err.innerHTML = icono("alerta", 16) + "<span>" + esc(errores[nombre]) + "</span>";
      }
      Array.prototype.forEach.call(
        caja.querySelectorAll("input, select, textarea"),
        function (el) {
          el.setAttribute("aria-invalid", "true");
          if (err && err.id) el.setAttribute("aria-describedby", err.id);
        }
      );
    });

    const primero = form.querySelector(
      '[data-campo="' + nombres[0] + '"] input, [data-campo="' + nombres[0] +
        '"] select, [data-campo="' + nombres[0] + '"] textarea'
    );
    if (primero) primero.focus();
    else resumen.scrollIntoView({ block: "center" });
  }

  /* Generador de campo de formulario */
  function campo(nombre, etiqueta, controlHtml, op) {
    op = op || {};
    const idError = "err-" + op.id;
    return (
      '<div class="campo" data-campo="' + nombre + '">' +
      '<label for="' + op.id + '">' + etiqueta +
      (op.opcional ? ' <span class="opcional">(opcional)</span>' : "") +
      "</label>" +
      controlHtml +
      (op.ayuda ? '<p class="campo-ayuda">' + op.ayuda + "</p>" : "") +
      '<p class="campo-error" id="' + idError + '" hidden></p>' +
      "</div>"
    );
  }

  function conCarga(boton, texto, fn) {
    const original = boton.innerHTML;
    boton.disabled = true;
    boton.setAttribute("aria-busy", "true");
    boton.innerHTML = '<span class="spinner" aria-hidden="true"></span> ' + texto;
    return Promise.resolve()
      .then(fn)
      .then(function (resultado) {
        boton.disabled = false;
        boton.removeAttribute("aria-busy");
        boton.innerHTML = original;
        return resultado;
      })
      .catch(function (err) {
        boton.disabled = false;
        boton.removeAttribute("aria-busy");
        boton.innerHTML = original;
        throw err;
      });
  }

  /* ------------------------------------------------------------------
     Componente: tarjeta de rutina
     ------------------------------------------------------------------ */

  function textoEstado(info, rutina) {
    if (info.estado === "completada") {
      return {
        clase: "estado-completada",
        html: icono("check", 16) + "<span>Completada a las " + esc(info.hora) + "</span>"
      };
    }
    if (info.estado === "atrasada") {
      return {
        clase: "estado-atrasada",
        html: icono("alerta", 16) +
          "<span>Atrasada · programada a las " + esc(rutina.horas[0]) + "</span>"
      };
    }
    return {
      clase: "estado-pendiente",
      html: icono("reloj", 16) +
        "<span>Pendiente · " + esc(rutina.horas[0]) + " hs</span>"
    };
  }

  function tarjetaRutina(rutina, fechaIso) {
    const info = S.estadoRutina(rutina, fechaIso);
    const estado = textoEstado(info, rutina);
    const horas =
      rutina.horas[0] +
      (rutina.horas.length > 1 ? " +" + (rutina.horas.length - 1) : "");
    const esControl = rutina.tipo === "control";
    const tieneDatos = Boolean(info.datos);
    const nombreId = "rut-" + rutina.id;

    let acciones = "";
    if (esControl && !tieneDatos) {
      acciones +=
        '<button type="button" class="boton boton-secundario boton-chico" ' +
        'data-accion="agregar-datos" data-id="' + rutina.id + '" data-fecha="' + fechaIso + '">' +
        "Agregar datos " + icono("flecha", 16) + "</button>";
    }
    acciones +=
      '<button type="button" class="boton boton-secundario boton-chico" ' +
      'data-accion="editar-rutina" data-id="' + rutina.id + '">' +
      icono("lapiz", 16) + " Editar</button>";
    acciones +=
      '<button type="button" class="boton boton-secundario boton-chico boton-error" ' +
      'data-accion="eliminar-rutina" data-id="' + rutina.id + '">' +
      icono("papelera", 16) + " Eliminar</button>";

    let datoExtra = "";
    if (esControl && tieneDatos) {
      datoExtra =
        '<p class="texto-chico" style="margin-top:8px">Último valor: ' +
        esc(formatearDatos(rutina, info.datos)) + "</p>";
    }

    return (
      '<li class="tarjeta tarjeta-rutina" data-estado="' + info.estado + '">' +
      '<div class="rutina-cabecera">' +
      '<button type="button" class="casilla" aria-pressed="' +
      (info.estado === "completada" ? "true" : "false") +
      '" data-accion="completar" data-id="' + rutina.id +
      '" data-fecha="' + fechaIso + '">' +
      '<span class="visually-hidden">' +
      (info.estado === "completada" ? "Desmarcar" : "Marcar como hecha") +
      " " + esc(rutina.nombre) + "</span>" +
      icono("check", 24) +
      "</button>" +
      '<div class="rutina-datos">' +
      '<p class="rutina-nombre"><a class="rutina-nombre-enlace" id="' + nombreId +
      '" href="#/rutina/' + rutina.id + '">' + esc(rutina.nombre) + "</a></p>" +
      '<p class="rutina-categoria">' + esc(rutina.categoria) + "</p>" +
      "</div>" +
      '<span class="rutina-hora">' + esc(horas) + " hs</span>" +
      "</div>" +
      '<p class="rutina-estado ' + estado.clase + '">' + estado.html + "</p>" +
      datoExtra +
      '<div class="acciones-fila">' + acciones + "</div>" +
      "</li>"
    );
  }

  function formatearDatos(rutina, datos) {
    if (!datos) return "—";
    if (rutina.tipoDato === "Presión arterial") {
      return (
        (datos.sistolica || "—") + "/" + (datos.diastolica || "—") + " mmHg" +
        (datos.pulso ? " · pulso " + datos.pulso + " lpm" : "")
      );
    }
    const unidades = {
      "Glucemia": " mg/dL",
      "Temperatura": " °C",
      "Peso": " kg",
      "Presión arterial": " mmHg"
    };
    if (datos.valor !== undefined) {
      return datos.valor + (unidades[rutina.tipoDato] || "");
    }
    return Object.keys(datos)
      .map(function (k) { return k + ": " + datos[k]; })
      .join(" · ");
  }

  /* ------------------------------------------------------------------
     Vistas
     ------------------------------------------------------------------ */

  function vistaInicio() {
    const est = S.estado();
    const paciente = S.pacienteActivo();

    if (!paciente) {
      return {
        nav: "inicio",
        titulo: "Inicio",
        html:
          '<h1 class="visually-hidden">Inicio de Ñangareko</h1>' +
          '<div class="estado-vacio">' +
          "<h3>Todavía no hay pacientes cargados</h3>" +
          "<p>Registrá a la persona que vas a cuidar para empezar a organizar sus rutinas.</p>" +
          '<a class="boton boton-primario" href="#/paciente/nuevo">Registrar paciente</a>' +
          "</div>"
      };
    }

    const hoyIso = D.hoy();
    const rutinas = S.rutinasDe(paciente.id, hoyIso);
    const aviso = est.avisos && est.avisos[0];

    let html = '<h1 class="visually-hidden">Inicio de Ñangareko</h1>';

    html +=
      '<div class="fila-cuenta">' +
      '<span class="avatar" aria-hidden="true">' + icono("persona", 20) + "</span>" +
      "<span>" + esc(est.cuidador.nombre.split(" ")[0]) + " · Cuidadora principal</span>" +
      "</div>";

    html +=
      '<div class="bloque-paciente">' +
      '<div class="fila-etiqueta">' +
      '<span class="etiqueta">PACIENTE</span>' +
      '<a class="boton boton-secundario boton-chico" href="#/paciente/nuevo">' +
      icono("mas", 16) + " Nuevo paciente</a>" +
      "</div>" +
      '<div class="select-paciente">' +
      '<label class="visually-hidden" for="selector-paciente">Paciente activo</label>' +
      '<select id="selector-paciente">' +
      est.pacientes
        .map(function (p) {
          return (
            '<option value="' + p.id + '"' +
            (p.id === paciente.id ? " selected" : "") + ">" +
            esc(nombreCompleto(p)) + "</option>"
          );
        })
        .join("") +
      "</select>" +
      '<span class="icono-derecha">' + icono("chevron-abajo", 20) + "</span>" +
      "</div>" +
      "</div>";

    if (aviso) {
      html +=
        '<div class="aviso">' +
        '<span class="aviso-icono">' + icono("info", 20) + "</span>" +
        "<p><strong>Aviso para " + esc(paciente.nombre) + "</strong>" +
        esc(aviso.texto) + "</p>" +
        "</div>";
    }

    html +=
      '<div class="seccion-titulo"><h2>Rutinas de hoy</h2>' +
      '<a class="enlace-accion" href="#/rutinas">Ver todas</a></div>';

    if (rutinas.length) {
      html +=
        '<ul class="lista-sin-estilo">' +
        rutinas.map(function (r) { return tarjetaRutina(r, hoyIso); }).join("") +
        "</ul>";
    } else {
      html +=
        '<div class="estado-vacio">' +
        "<h3>Sin rutinas para hoy</h3>" +
        "<p>Crear la primera rutina tarda menos de 2 minutos.</p>" +
        '<a class="boton boton-primario" href="#/rutina/nueva">Crear rutina</a>' +
        "</div>";
    }

    html +=
      '<div class="seccion-titulo"><h2>Chats rápidos</h2></div>' +
      '<div class="chats-rapidos">' +
      D.preguntasRapidas
        .slice(0, 2)
        .map(function (p) {
          return (
            '<button type="button" class="chat-rapido" data-accion="chat-rapido" ' +
            'data-pregunta="' + esc(p) + '">' +
            '<span class="estrella">' + icono("chispa", 20) + "</span>" +
            esc(p) +
            "</button>"
          );
        })
        .join("") +
      "</div>";

    return { nav: "inicio", titulo: "Inicio", html: html };
  }

  /* ---------- Rutinas ---------- */

  function vistaRutinas() {
    const paciente = S.pacienteActivo();
    const fechaIso = ui.fecha;
    const esHoy = fechaIso === D.hoy();

    let html =
      '<div class="pantalla-cabecera"><div><h1>Rutinas</h1></div></div>';

    if (!paciente) {
      return {
        nav: "rutinas",
        titulo: "Rutinas",
        html:
          html +
          '<div class="estado-vacio"><h3>No hay pacientes cargados</h3>' +
          "<p>Antes de crear rutinas, registrá a la persona que vas a cuidar.</p>" +
          '<a class="boton boton-primario" href="#/paciente/nuevo">Registrar paciente</a></div>'
      };
    }

    html +=
      '<p class="etiqueta mb-16">Paciente: ' + esc(nombreCompleto(paciente)) + "</p>";

    html +=
      '<div class="navegar-fecha">' +
      '<button type="button" data-accion="fecha" data-delta="-1">' +
      '<span class="visually-hidden">Día anterior</span>' + icono("chevron-izq", 22) + "</button>" +
      '<span class="fecha-actual" aria-live="polite">' + esc(fechaLarga(fechaIso)) + "</span>" +
      '<button type="button" data-accion="fecha" data-delta="1">' +
      '<span class="visually-hidden">Día siguiente</span>' + icono("chevron-der", 22) + "</button>" +
      "</div>";

    html +=
      '<div class="conmutador-vista" role="group" aria-label="Vista del calendario">' +
      '<button type="button" data-accion="vista" data-valor="dia" aria-pressed="' +
      (ui.vista === "dia" ? "true" : "false") + '">Día</button>' +
      '<button type="button" data-accion="vista" data-valor="semana" aria-pressed="' +
      (ui.vista === "semana" ? "true" : "false") + '">Semana</button>' +
      "</div>";

    if (ui.vista === "semana") {
      html += vistaSemana(paciente, fechaIso);
    } else {
      const rutinas = S.rutinasDe(paciente.id, fechaIso);
      if (rutinas.length) {
        html +=
          '<ul class="lista-sin-estilo">' +
          rutinas.map(function (r) { return tarjetaRutina(r, fechaIso); }).join("") +
          "</ul>";
      } else {
        html +=
          '<div class="estado-vacio">' +
          "<h3>No hay rutinas para este día</h3>" +
          "<p>No hay nada programado para " + esc(fechaCorta(fechaIso)) +
          " de " + esc(nombreCompleto(paciente)) + ".</p>" +
          '<button type="button" class="boton boton-primario" data-accion="fecha" data-delta="0">Volver a hoy</button>' +
          "</div>";
      }
    }

    html +=
      '<div style="margin-top:20px">' +
      '<a class="boton boton-primario boton-bloque" href="#/rutina/nueva">' +
      icono("mas", 20) + " Crear rutina</a>" +
      (esHoy ? "" : '<p class="texto-chico" style="margin-top:8px">Estás viendo otro día. ' +
        '<button type="button" class="enlace-accion" data-accion="fecha" data-delta="0" ' +
        'style="background:none;border:none;padding:0;font:inherit;text-decoration:underline;cursor:pointer">' +
        "Volver a hoy</button></p>") +
      "</div>";

    return { nav: "rutinas", titulo: "Rutinas", html: html };
  }

  function vistaSemana(paciente, fechaIso) {
    const inicio = D.sumarDias(fechaIso, -S.diaDeLaSemana(fechaIso));
    let html = '<div class="semana">';

    for (let i = 0; i < 7; i++) {
      const diaIso = D.sumarDias(inicio, i);
      const resumen = S.resumenDia(paciente.id, diaIso);
      const rutinas = S.rutinasDe(paciente.id, diaIso);
      const esActual = diaIso === fechaIso;

      let listaHtml = "";
      if (!rutinas.length) {
        listaHtml = '<span class="dia-item">Sin rutinas</span>';
      } else {
        listaHtml = rutinas
          .slice(0, 4)
          .map(function (r) {
            const info = S.estadoRutina(r, diaIso);
            return (
              '<span class="dia-item"><span class="punto punto-' + info.estado +
              '" aria-hidden="true"></span>' +
              "<span>" + esc(r.nombre) + " · " + esc(r.horas[0]) + "</span></span>"
            );
          })
          .join("");
        if (rutinas.length > 4) {
          listaHtml +=
            '<span class="dia-item">+' + (rutinas.length - 4) + " rutinas más</span>";
        }
      }

      html +=
        '<button type="button" class="dia-semana" data-accion="dia-semana" ' +
        'data-fecha="' + diaIso + '"' +
        (esActual ? ' aria-current="date"' : "") + ">" +
        '<span class="dia-nombre">' + DIAS_CORTOS[i] +
        "<span>" + fechaCorta(diaIso) + "</span></span>" +
        '<span class="dia-resumen">' + listaHtml + "</span>" +
        '<span class="contador-dias">' + resumen.completadas + "/" + resumen.total +
        '<span class="visually-hidden"> rutinas completadas</span></span>' +
        "</button>";
    }

    html += "</div>";
    html +=
      '<p class="texto-chico" style="margin-top:12px">' +
      '<span class="punto punto-completada" aria-hidden="true"></span> completada · ' +
      '<span class="punto punto-pendiente" aria-hidden="true"></span> pendiente · ' +
      '<span class="punto punto-atrasada" aria-hidden="true"></span> atrasada</p>';
    return html;
  }

  /* ---------- Selector de tipo de rutina ---------- */

  function vistaNuevaRutina() {
    const tipos = [
      {
        href: "#/rutina/medicamento",
        titulo: "Medicamento",
        texto: "Horarios, dosis, método de ingesta y notas para quien lo administre.",
        icono: "reloj"
      },
      {
        href: "#/rutina/control",
        titulo: "Control",
        texto: "Presión, glucemia, temperatura o peso, con valores que se registran.",
        icono: "info"
      },
      {
        href: "#/rutina/quehacer",
        titulo: "Aseo, comida y quehaceres",
        texto: "Baño, alimentación y tareas del hogar con descripción para el cuidador.",
        icono: "lista"
      }
    ];

    return {
      nav: "rutinas",
      titulo: "Nueva rutina",
      html:
        '<div class="pantalla-cabecera">' +
        '<button type="button" class="volver" data-accion="volver">' +
        '<span class="visually-hidden">Volver</span>' + icono("volver", 22) + "</button>" +
        "<div><h1>Nueva rutina</h1>" +
        '<p class="entradilla">Elegí qué tipo de rutina querés definir para ' +
        esc(nombreCompleto(S.pacienteActivo())) + ".</p></div></div>" +
        '<ul class="lista-sin-estilo">' +
        tipos
          .map(function (t) {
            return (
              '<li><a class="tarjeta enlace-tarjeta" href="' + t.href + '">' +
              '<span class="persona-fila">' +
              '<span class="avatar" aria-hidden="true">' + icono(t.icono, 20) + "</span>" +
              '<span class="persona-datos"><strong>' + esc(t.titulo) + "</strong>" +
              "<span>" + esc(t.texto) + "</span></span>" +
              icono("chevron-der", 20) +
              "</span></a></li>"
            );
          })
          .join("") +
        "</ul>"
    };
  }

  /* ---------- Bloques compartidos de formulario ---------- */

  function bloqueDias(idBase, dias, conTodos) {
    let html = '<div class="campo" data-campo="dias">' +
      '<span class="campo-etiqueta" id="' + idBase + '-dias-label">Días de la semana</span>' +
      '<div class="dias" role="group" aria-labelledby="' + idBase + '-dias-label">';

    DIAS_LABEL.forEach(function (nombre, i) {
      const marcado = dias.indexOf(i) !== -1;
      html +=
        '<label class="chip-dia"><input type="checkbox" name="dias" value="' + i + '"' +
        (marcado ? " checked" : "") +
        ' aria-label="' + DIAS_LARGOS[i] + '"><span aria-hidden="true">' + nombre + "</span></label>";
    });

    html += "</div>";
    if (conTodos) {
      html +=
        '<div class="fila-dias"><p class="campo-ayuda">Elegí los días en que se realiza.</p>' +
        '<button type="button" class="boton boton-secundario boton-chico" ' +
        'data-accion="dias-todos">Todos</button></div>';
    } else {
      html += '<p class="campo-ayuda">Elegí los días en que se realiza.</p>';
    }
    html += '<p class="campo-error" id="err-' + idBase + '-dias" hidden></p></div>';
    return html;
  }

  function bloqueHoras(idBase, horas) {
    let html = '<div class="campo" data-campo="horas">' +
      '<span class="campo-etiqueta" id="' + idBase + '-horas-label">Horas</span>' +
      '<div class="horas" aria-labelledby="' + idBase + '-horas-label">';

    if (!horas.length) {
      html += '<p class="campo-ayuda" style="margin:0">Todavía no agregaste horarios.</p>';
    } else {
      horas.forEach(function (h, i) {
        html +=
          '<span class="hora-item">' + icono("reloj", 16) + " " + esc(h) +
          '<button type="button" data-accion="quitar-hora" data-index="' + i + '">' +
          '<span class="visually-hidden">Quitar las ' + esc(h) + "</span>×</button></span>";
      });
    }

    html += "</div>" +
      '<div class="fila-hora">' +
      '<div class="con-icono" style="flex:1">' +
      '<label class="visually-hidden" for="' + idBase + '-hora">Nueva hora</label>' +
      '<input class="entrada" type="time" id="' + idBase + '-hora" name="horaNueva" step="300">' +
      "</div>" +
      '<button type="button" class="boton boton-secundario" data-accion="agregar-hora" ' +
      'data-base="' + idBase + '">' + icono("mas", 20) +
      '<span class="visually-hidden">Agregar hora</span></button>' +
      "</div>" +
      '<p class="campo-ayuda">Usá el reloj del dispositivo para cargar la hora.</p>' +
      '<p class="campo-error" id="err-' + idBase + '-horas" hidden></p></div>';
    return html;
  }

  function bloqueNotas(idBase, notas) {
    return campo(
      "notas",
      "Notas para el cuidador",
      '<textarea id="' + idBase + '-notas" name="notas" placeholder="Ej: Tomar con el almuerzo. Avisar si aparece somnolencia.">' +
      esc(notas || "") + "</textarea>",
      { id: idBase + "-notas", opcional: true }
    );
  }

  function accionesFormulario() {
    return (
      '<div class="formulario-acciones">' +
      '<button type="button" class="boton boton-secundario" data-accion="volver">Cancelar</button>' +
      '<button type="submit" class="boton boton-primario">Guardar</button>' +
      "</div>"
    );
  }

  /* ---------- Formulario: medicamento ---------- */

  function vistaFormMedicamento(rutina) {
    const editando = Boolean(rutina);
    const r = rutina || {
      nombre: "", presentacion: "Comprimido", concentracion: "",
      dias: [0, 1, 2, 3, 4, 5, 6], horas: [], cantidad: "", unidad: "Comprimido",
      metodo: "Vía oral", notas: ""
    };
    const idBase = "fm";
    const horasMostrar = r.horas;

    let html =
      '<div class="pantalla-cabecera">' +
      '<button type="button" class="volver" data-accion="volver">' +
      '<span class="visually-hidden">Volver</span>' + icono("volver", 22) + "</button>" +
      "<div><h1>" + (editando ? "Editar medicamento" : "Nueva rutina de medicamento") + "</h1></div></div>";

    html +=
      '<form data-formo="medicamento" data-id="' + (editando ? r.id : "") +
      "\" data-horas='" + JSON.stringify(horasMostrar) + "' novalidate>";

    html += "<h2>1. Datos del medicamento</h2>";

    html +=
      '<div class="campo" data-campo="escaneo">' +
      '<label for="fm-escaneo">Código de barras</label>' +
      '<div class="fila-escaneo">' +
      '<input class="entrada" id="fm-escaneo" name="codigo" placeholder="Escanear o ingresar el código" value="' +
      esc(r.codigo || "") + '">' +
      '<button type="button" class="boton boton-secundario" data-accion="escanear">' +
      icono("camara", 20) + " Escanear</button>" +
      "</div>" +
      '<p class="campo-ayuda" id="fm-escaneo-ayuda">Opcional: si escaneás, se completan los datos del medicamento.</p>' +
      "</div>";

    html += campo(
      "nombre",
      "Nombre del medicamento",
      '<input class="entrada" id="fm-nombre" name="nombre" type="text" placeholder="Ej: Ácido valproico" value="' +
      esc(r.nombre) + '" autocomplete="off">',
      { id: "fm-nombre" }
    );

    html += campo(
      "presentacion",
      "Presentación",
      '<select id="fm-presentacion" name="presentacion">' +
      ["Comprimido", "Cápsula", "Solución", "Gotas", "Inyectable", "Sobre"]
        .map(function (o) {
          return '<option' + (r.presentacion === o ? " selected" : "") + ">" + o + "</option>";
        })
        .join("") +
      "</select>",
      { id: "fm-presentacion" }
    );

    html += campo(
      "concentracion",
      "Concentración",
      '<input class="entrada" id="fm-concentracion" name="concentracion" type="text" placeholder="Ej: 500 mg" value="' +
      esc(r.concentracion) + '">',
      { id: "fm-concentracion" }
    );

    html += "<h2>2. Frecuencia y horario</h2>";
    html += bloqueDias(idBase, r.dias, true);
    html += bloqueHoras(idBase, horasMostrar);

    html +=
      '<div class="campo" data-campo="calculo">' +
      '<span class="campo-etiqueta" id="fm-calc-label">Calcular horarios automáticamente</span>' +
      '<div class="fila-hora">' +
      '<div style="flex:1">' +
      '<label class="visually-hidden" for="fm-cada">Cada cuántas horas se toma</label>' +
      '<input class="entrada" id="fm-cada" name="cadaHoras" type="number" min="1" max="24" placeholder="Ej: 8">' +
      "</div>" +
      '<button type="button" class="boton boton-secundario" data-accion="calcular-horas" ' +
      'data-base="' + idBase + '">Calcular</button>' +
      "</div>" +
      '<p class="campo-ayuda">Si se toma cada X horas, calculamos las tomas del día a partir de la primera.</p>' +
      "</div>";

    html += "<h2>3. Dosis y método</h2>";

    html += campo(
      "cantidad",
      "Cantidad por toma",
      '<div class="con-unidad">' +
      '<input class="entrada" id="fm-cantidad" name="cantidad" type="number" min="1" step="1" placeholder="Ej: 1" value="' +
      esc(r.cantidad) + '">' +
      "</div>",
      { id: "fm-cantidad", ayuda: "Número de unidades en cada toma." }
    );

    html += campo(
      "unidad",
      "Unidad",
      '<select id="fm-unidad" name="unidad">' +
      ["Comprimido", "Cápsula", "ml", "mg", "Gotas", "Sobre"]
        .map(function (o) {
          return '<option' + (r.unidad === o ? " selected" : "") + ">" + o + "</option>";
        })
        .join("") +
      "</select>",
      { id: "fm-unidad" }
    );

    html +=
      '<div class="campo" data-campo="metodo">' +
      '<span class="campo-etiqueta" id="fm-metodo-label">Método de ingesta</span>' +
      '<div class="opciones" role="radiogroup" aria-labelledby="fm-metodo-label">' +
      ["Vía oral", "Por sonda", "Tópica", "Otro método"]
        .map(function (o, i) {
          return (
            '<label class="opcion"><input type="radio" name="metodo" value="' + o + '"' +
            (r.metodo === o ? " checked" : "") + "><span>" + o + "</span></label>"
          );
        })
        .join("") +
      "</div></div>";

    html += "<h2>4. Notas para el cuidador</h2>";
    html += bloqueNotas(idBase, r.notas);

    html += accionesFormulario();
    html += "</form>";

    return {
      nav: "rutinas",
      titulo: editando ? "Editar medicamento" : "Nueva rutina de medicamento",
      html: html
    };
  }

  /* ---------- Formulario: control ---------- */

  function vistaFormControl(rutina) {
    const editando = Boolean(rutina);
    const r = rutina || {
      nombre: "", dias: [0, 1, 2, 3, 4, 5, 6], horas: [],
      tipoDato: "Presión arterial", formaMedicion: "Ingresar valor manualmente", notas: ""
    };
    const idBase = "fc";
    const horasMostrar = r.horas;

    let html =
      '<div class="pantalla-cabecera">' +
      '<button type="button" class="volver" data-accion="volver">' +
      '<span class="visually-hidden">Volver</span>' + icono("volver", 22) + "</button>" +
      "<div><h1>" + (editando ? "Editar control" : "Nueva rutina de control") + "</h1></div></div>";

    html += '<form data-formo="control-rutina" data-id="' + (editando ? r.id : "") +
      "\" data-horas='" + JSON.stringify(horasMostrar) + "' novalidate>";

    html += "<h2>1. Nombre de la rutina</h2>";
    html += campo(
      "nombre",
      "Nombre",
      '<input class="entrada" id="fc-nombre" name="nombre" type="text" placeholder="Ej: Control de presión arterial" value="' +
      esc(r.nombre) + '">',
      { id: "fc-nombre", ayuda: "Cómo se va a ver en la agenda del día." }
    );

    html += "<h2>2. Frecuencia y horario</h2>";
    html += bloqueDias(idBase, r.dias, true);
    html += bloqueHoras(idBase, horasMostrar);

    html += "<h2>3. Dato a controlar</h2>";

    html +=
      '<div class="campo" data-campo="tipoDato">' +
      '<span class="campo-etiqueta" id="fc-tipo-label">Tipo</span>' +
      '<div class="opciones" role="radiogroup" aria-labelledby="fc-tipo-label">' +
      ["Presión arterial", "Glucemia", "Temperatura", "Peso", "Otro"]
        .map(function (o) {
          return (
            '<label class="opcion"><input type="radio" name="tipoDato" value="' + o + '"' +
            (r.tipoDato === o ? " checked" : "") + "><span>" + o + "</span></label>"
          );
        })
        .join("") +
      "</div></div>";

    html += campo(
      "formaMedicion",
      "Forma de medición",
      '<select id="fc-forma" name="formaMedicion">' +
      ["Ingresar valor manualmente", "Desde un dispositivo conectado", "Lo realiza el profesional"]
        .map(function (o) {
          return '<option' + (r.formaMedicion === o ? " selected" : "") + ">" + o + "</option>";
        })
        .join("") +
      "</select>",
      { id: "fc-forma" }
    );

    html +=
      '<div class="campo" data-campo="datosEjemplo">' +
      '<span class="campo-etiqueta">Datos que se registran</span>' +
      '<p class="campo-ayuda" style="margin-top:0">El cuidador cargará estos valores al finalizar la rutina: ' +
      esc(camposDeDato(r.tipoDato)) + ".</p></div>";

    html += "<h2>4. Notas para el cuidador</h2>";
    html += bloqueNotas(idBase, r.notas);

    html += accionesFormulario();
    html += "</form>";

    return {
      nav: "rutinas",
      titulo: editando ? "Editar control" : "Nueva rutina de control",
      html: html
    };
  }

  function camposDeDato(tipo) {
    switch (tipo) {
      case "Presión arterial": return "presión sistólica, diastólica y pulso";
      case "Glucemia": return "valor en mg/dL";
      case "Temperatura": return "temperatura en °C";
      case "Peso": return "peso en kg";
      default: return "un valor libre con unidad";
    }
  }

  /* ---------- Formulario: quehacer ---------- */

  function vistaFormQuehacer(rutina) {
    const editando = Boolean(rutina);
    const r = rutina || {
      nombre: "", dias: [0, 1, 2, 3, 4, 5, 6], horas: [], descripcion: "", notas: ""
    };
    const idBase = "fq";

    let html =
      '<div class="pantalla-cabecera">' +
      '<button type="button" class="volver" data-accion="volver">' +
      '<span class="visually-hidden">Volver</span>' + icono("volver", 22) + "</button>" +
      "<div><h1>" + (editando ? "Editar quehacer" : "Nueva rutina de quehacer") + "</h1></div></div>";

    html += '<form data-formo="quehacer" data-id="' + (editando ? r.id : "") +
      "\" data-horas='" + JSON.stringify(r.horas) + "' novalidate>";

    html += "<h2>1. Nombre</h2>";
    html += campo(
      "nombre",
      "Nombre",
      '<input class="entrada" id="fq-nombre" name="nombre" type="text" placeholder="Ej: Baño" value="' +
      esc(r.nombre) + '">',
      { id: "fq-nombre", ayuda: "Cómo se va a ver en la agenda del día." }
    );

    html += "<h2>2. Frecuencia</h2>";
    html += bloqueDias(idBase, r.dias, true);
    html += bloqueHoras(idBase, r.horas);

    html += "<h2>3. Descripción</h2>";
    html += campo(
      "descripcion",
      "Descripción",
      '<textarea id="fq-descripcion" name="descripcion" placeholder="Ej: Ducha tibia, secado completo de pliegues y crema humectante.">' +
      esc(r.descripcion || "") + "</textarea>",
      { id: "fq-descripcion", opcional: true, ayuda: "Qué debe hacer quien realice la rutina." }
    );

    html += "<h2>4. Notas</h2>";
    html += bloqueNotas(idBase, r.notas);

    html += accionesFormulario();
    html += "</form>";

    return {
      nav: "rutinas",
      titulo: editando ? "Editar quehacer" : "Nueva rutina de quehacer",
      html: html
    };
  }

  /* ---------- Detalle de rutina ---------- */

  function vistaDetalleRutina(id) {
    const r = S.rutinaPorId(id);
    if (!r) return vistaNoEncontrada("No encontramos esa rutina.");

    const fechaIso = ui.fecha;
    const info = S.estadoRutina(r, fechaIso);
    const estado = textoEstado(info, r);
    const paciente = S.pacientePorId(r.pacienteId);

    let html =
      '<div class="pantalla-cabecera">' +
      '<button type="button" class="volver" data-accion="volver">' +
      '<span class="visually-hidden">Volver</span>' + icono("volver", 22) + "</button>" +
      "<div><p class=\"etiqueta\">" + esc(r.categoria) + "</p><h1>" + esc(r.nombre) + "</h1></div></div>";

    html +=
      '<p class="etiqueta mb-16">Paciente: ' + esc(nombreCompleto(paciente)) +
      " · " + esc(fechaLarga(fechaIso)) + "</p>";

    html +=
      '<div class="tarjeta mb-16">' +
      '<p class="rutina-estado ' + estado.clase + '" style="margin-top:0">' + estado.html + "</p>" +
      '<dl class="ficha-lista" style="margin-top:12px">' +
      "<div><dt>Días</dt><dd>" + esc(listaDias(r.dias)) + "</dd></div>" +
      "<div><dt>Horas</dt><dd>" + esc(r.horas.join(" · ")) + " hs</dd></div>" +
      (paciente ? "<div><dt>Paciente</dt><dd>" + esc(nombreCompleto(paciente)) + "</dd></div>" : "") +
      "</dl>" +
      (r.visto
        ? '<p class="visto">' + icono("ojo", 16) + " Instrucciones vistas por " +
          esc(r.visto.por) + " a las " + esc(r.visto.hora) + "</p>"
        : "") +
      "</div>";

    /* Detalle según tipo */
    html += '<div class="tarjeta mb-16"><dl class="ficha-lista">';
    if (r.tipo === "medicamento") {
      html +=
        "<div><dt>Presentación</dt><dd>" + esc(r.presentacion) + "</dd></div>" +
        "<div><dt>Concentración</dt><dd>" + esc(r.concentracion) + "</dd></div>" +
        "<div><dt>Dosis por toma</dt><dd>" + esc(r.cantidad + " " + r.unidad) + "</dd></div>" +
        "<div><dt>Método</dt><dd>" + esc(r.metodo) + "</dd></div>";
    } else if (r.tipo === "control") {
      html +=
        "<div><dt>Dato a controlar</dt><dd>" + esc(r.tipoDato) + "</dd></div>" +
        "<div><dt>Forma de medición</dt><dd>" + esc(r.formaMedicion) + "</dd></div>" +
        "<div><dt>Último valor</dt><dd>" + esc(formatearDatos(r, info.datos)) + "</dd></div>";
    } else {
      html +=
        "<div><dt>Descripción</dt><dd>" +
        esc(r.descripcion || "Sin descripción cargada.") + "</dd></div>";
    }
    if (r.notas) {
      html += "<div><dt>Notas para el cuidador</dt><dd>" + esc(r.notas) + "</dd></div>";
    }
    html += "</dl></div>";

    /* Acciones */
    html += '<div class="tarjeta mb-16">';
    html +=
      '<button type="button" class="boton boton-bloque ' +
      (info.estado === "completada" ? "boton-secundario" : "boton-primario") +
      '" data-accion="completar" data-id="' + r.id + '" data-fecha="' + fechaIso + '">' +
      (info.estado === "completada" ? "Desmarcar como pendiente" : "Marcar como hecha") +
      "</button>";

    html += '<div class="acciones-fila">';
    if (r.tipo === "control" && !info.datos) {
      html +=
        '<button type="button" class="boton boton-secundario boton-chico" ' +
        'data-accion="agregar-datos" data-id="' + r.id + '" data-fecha="' + fechaIso + '">' +
        "Registrar control</button>";
    }
    html +=
      '<button type="button" class="boton boton-secundario boton-chico" ' +
      'data-accion="observacion" data-id="' + r.id + '">Añadir observación</button>' +
      '<button type="button" class="boton boton-secundario boton-chico" ' +
      'data-accion="editar-rutina" data-id="' + r.id + '">' + icono("lapiz", 16) + " Editar</button>" +
      '<button type="button" class="boton boton-secundario boton-chico boton-error" ' +
      'data-accion="eliminar-rutina" data-id="' + r.id + '">' + icono("papelera", 16) + " Eliminar</button>";
    html += "</div></div>";

    /* Observaciones */
    const obs = (r.observaciones || []).slice().reverse();
    html += '<div class="seccion-titulo"><h2>Observaciones</h2></div>';
    if (obs.length) {
      html += '<ul class="lista-sin-estilo">' +
        obs.map(function (o) {
          return (
            '<li class="tarjeta"><p style="margin-bottom:6px">' + esc(o.texto) + "</p>" +
            '<p class="texto-chico" style="margin:0">' + esc(o.autor) + " · " +
            esc(o.fecha) + " · " + esc(o.hora) + "</p></li>"
          );
        }).join("") + "</ul>";
    } else {
      html +=
        '<div class="estado-vacio"><h3>Sin observaciones</h3>' +
        "<p>Si notaste algo del estado de ánimo o un síntoma, anotalo acá para quien venga.</p>" +
        '<button type="button" class="boton boton-secundario" data-accion="observacion" data-id="' +
        r.id + '">Añadir observación</button></div>';
    }

    return { nav: "rutinas", titulo: r.nombre, html: html };
  }

  /* ---------- Super Asistente ---------- */

  function vistaAsistente(params) {
    const est = S.estado();
    const prefill = params.get("p");

    let html =
      '<div class="pantalla-cabecera">' +
      '<button type="button" class="volver" data-accion="volver">' +
      '<span class="visually-hidden">Volver</span>' + icono("volver", 22) + "</button>" +
      "<div><h1>Super Asistente</h1>" +
      '<p class="entradilla">Orientación rápida sobre las rutinas de tu ser querido.</p></div></div>';

    html += '<div class="mensajes" id="mensajes">';

    est.chat.forEach(function (m) {
      if (m.rol === "usuario") {
        html +=
          '<div class="mensaje mensaje-usuario">' + esc(m.texto) +
          (m.hora ? '<span class="mensaje-hora">' + esc(m.hora) + "</span>" : "") +
          "</div>";
        return;
      }

      if (m.error) {
        html +=
          '<div class="mensaje mensaje-asistente" style="border-color:var(--error);background:var(--error-suave)">' +
          "<strong>No pudimos responder.</strong> " + esc(m.texto) +
          '<div class="feedback"><button type="button" class="boton boton-secundario" ' +
          'data-accion="reintentar" data-pregunta="' + esc(m.pregunta || "") + '">' +
          "Reintentar</button></div></div>";
        return;
      }

      const confianza = m.confianza;
      html +=
        '<div class="mensaje mensaje-asistente">' +
        (confianza
          ? '<span class="confianza ' +
            (confianza === "baja" ? "confianza-baja" : confianza === "media" ? "confianza-media" : "") +
            '">Confianza ' + esc(confianza) + "</span>"
          : "") +
        (m.titulo ? "<strong>" + esc(m.titulo) + "</strong>" : "") +
        (m.cuerpo || (m.texto ? "<p>" + esc(m.texto) + "</p>" : "")) +
        '<p class="aviso-ia">' + icono("info", 16) +
        "<span>" + esc(m.nota || "Esto es orientación general y no reemplaza la consulta médica.") +
        "</span></p>" +
        (m.hora ? '<span class="mensaje-hora">' + esc(m.hora) + "</span>" : "") +
        feedbackHtml(m) +
        "</div>";
    });

    if (ui.chatCargando) {
      html +=
        '<div class="mensaje mensaje-asistente escribiendo" aria-live="polite">' +
        '<span class="visually-hidden">El asistente está escribiendo</span>' +
        "<i></i><i></i><i></i></div>";
    }

    html += "</div>";

    /* Preguntas predefinidas */
    html += '<div class="seccion-titulo"><h2>Asistencias predefinidas</h2></div>' +
      '<div class="chats-rapidos mb-24">' +
      D.preguntasRapidas.map(function (p) {
        return (
          '<button type="button" class="chat-rapido" data-accion="chat-rapido" ' +
          'data-pregunta="' + esc(p) + '">' +
          '<span class="estrella">' + icono("chispa", 20) + "</span>" + esc(p) + "</button>"
        );
      }).join("") +
      "</div>";

    /* Redacción */
    html +=
      '<form class="redaccion" data-formo="chat" novalidate>' +
      '<div class="campo-redaccion">' +
      '<label class="visually-hidden" for="chat-texto">Pregunta para el asistente</label>' +
      '<textarea id="chat-texto" name="pregunta" rows="1" placeholder="Preguntá lo que quieras…">' +
      (prefill ? esc(prefill) : "") +
      "</textarea>" +
      '<div class="herramientas">' +
      '<button type="button" data-accion="herramienta-chat" data-nombre="cámara">' +
      '<span class="visually-hidden">Adjuntar una foto</span>' + icono("camara", 20) + "</button>" +
      '<button type="button" data-accion="herramienta-chat" data-nombre="archivo">' +
      '<span class="visually-hidden">Adjuntar un archivo</span>' + icono("clip", 20) + "</button>" +
      '<button type="button" data-accion="herramienta-chat" data-nombre="nota de voz">' +
      '<span class="visually-hidden">Grabar una nota de voz</span>' + icono("microfono", 20) + "</button>" +
      "</div></div>" +
      '<button type="submit" class="boton boton-primario enviar">' +
      '<span class="visually-hidden">Enviar pregunta</span>' + icono("enviar", 22) + "</button>" +
      "</form>";

    return { nav: "asistente", titulo: "Super Asistente", html: html, chat: true };
  }

  function feedbackHtml(m) {
    if (m.rol !== "asistente" || m.error || !m.confianza) return "";
    if (m.feedback === null || m.feedback === undefined) {
      return (
        '<div class="feedback"><p>¿Te sirvió esta respuesta?</p>' +
        '<button type="button" class="boton boton-secundario" data-accion="feedback" ' +
        'data-id="' + m.id + '" data-valor="si">Sí</button>' +
        '<button type="button" class="boton boton-secundario" data-accion="feedback" ' +
        'data-id="' + m.id + '" data-valor="no">No</button></div>'
      );
    }
    if (m.feedback === "si") {
      return '<div class="feedback"><p>Gracias por confirmar.</p></div>';
    }
    if (m.feedback === "corregido") {
      return (
        '<div class="feedback"><p>Recibimos tu corrección y la vamos a revisar con el equipo.</p></div>'
      );
    }
    if (m.feedback === "no") {
      return (
        '<div class="feedback"><p>Qué lástima. ¿Qué estaba mal?</p></div>' +
        '<form class="feedback-form" data-formo="correccion" data-id="' + m.id + '" novalidate>' +
        '<label class="visually-hidden" for="corr-' + m.id + '">Qué estaba mal en la respuesta</label>' +
        '<textarea id="corr-' + m.id + '" name="correccion" placeholder="Ej: La dosis que indicó no corresponde a Sara."></textarea>' +
        '<div class="feedback" style="margin-top:0">' +
        '<button type="submit" class="boton boton-primario">Enviar corrección</button>' +
        '<a class="boton boton-secundario" href="tel:+5491144558890">Pedir ayuda a un cuidador</a>' +
        "</div></form>"
      );
    }
    return "";
  }

  /* ---------- Paciente ---------- */

  function vistaFormPaciente(paciente) {
    const editando = Boolean(paciente);
    const p = paciente || {
      nombre: "", apellido: "", altura: "", peso: "", genero: "",
      nacimiento: "", condicion: "", emergencia: "", observaciones: ""
    };

    let html =
      '<div class="pantalla-cabecera"><div>' +
      '<p class="etiqueta">PACIENTES</p>' +
      "<h1>" + (editando ? "Modificar paciente" : "Registrar paciente") + "</h1>" +
      '<p class="entradilla">' +
      (editando
        ? "Actualizá los datos de la persona a cargo."
        : "Completá los datos de la persona que estará a tu cuidado.") +
      "</p></div></div>";

    html += '<form data-formo="paciente" data-id="' + (editando ? p.id : "") + '" novalidate>';

    html += campo(
      "nombre",
      "Nombre",
      '<input class="entrada" id="fp-nombre" name="nombre" type="text" placeholder="Ingresá el nombre" value="' +
      esc(p.nombre) + '" autocomplete="given-name">',
      { id: "fp-nombre" }
    );

    html += campo(
      "apellido",
      "Apellido",
      '<input class="entrada" id="fp-apellido" name="apellido" type="text" placeholder="Ingresá el apellido" value="' +
      esc(p.apellido) + '" autocomplete="family-name">',
      { id: "fp-apellido" }
    );

    html +=
      '<div class="formulario-fila">' +
      campo(
        "altura",
        "Altura",
        '<div class="con-unidad"><input class="entrada" id="fp-altura" name="altura" type="number" ' +
        'inputmode="decimal" placeholder="170" value="' + esc(p.altura) + '">' +
        '<span class="unidad">cm</span></div>',
        { id: "fp-altura", opcional: true }
      ) +
      campo(
        "peso",
        "Peso",
        '<div class="con-unidad"><input class="entrada" id="fp-peso" name="peso" type="number" ' +
        'inputmode="decimal" placeholder="70" value="' + esc(p.peso) + '">' +
        '<span class="unidad">kg</span></div>',
        { id: "fp-peso", opcional: true }
      ) +
      campo(
        "genero",
        "Género",
        '<select id="fp-genero" name="genero">' +
        ["", "Femenino", "Masculino", "Otro", "Prefiero no decirlo"]
          .map(function (o) {
            return '<option value="' + o + '"' + (p.genero === o ? " selected" : "") + ">" +
              (o || "Elegir") + "</option>";
          })
          .join("") +
        "</select>",
        { id: "fp-genero", opcional: true }
      ) +
      "</div>";

    html += campo(
      "nacimiento",
      "Fecha de nacimiento",
      '<input class="entrada" id="fp-nacimiento" name="nacimiento" type="date" value="' +
      esc(p.nacimiento) + '">',
      { id: "fp-nacimiento" }
    );

    html += campo(
      "condicion",
      "Condición",
      '<textarea id="fp-condicion" name="condicion" placeholder="Describí diagnósticos, alergias o necesidades de cuidado.">' +
      esc(p.condicion) + "</textarea>",
      { id: "fp-condicion" }
    );

    html += campo(
      "emergencia",
      "Número de emergencia",
      '<input class="entrada" id="fp-emergencia" name="emergencia" type="tel" ' +
      'inputmode="tel" placeholder="+54 9 11 0000 0000" value="' + esc(p.emergencia) + '">',
      { id: "fp-emergencia", ayuda: "Persona a llamar si ocurre algo urgente." }
    );

    html += campo(
      "observaciones",
      "Observaciones",
      '<textarea id="fp-observaciones" name="observaciones" placeholder="Agregá información importante para otros cuidadores">' +
      esc(p.observaciones) + "</textarea>",
      { id: "fp-observaciones", opcional: true }
    );

    html += accionesFormulario();
    html += "</form>";

    return {
      nav: editando ? "ajustes" : "inicio",
      titulo: editando ? "Modificar paciente" : "Registrar paciente",
      html: html
    };
  }

  function vistaFichaPaciente(id) {
    const p = S.pacientePorId(id);
    if (!p) return vistaNoEncontrada("No encontramos ese paciente.");

    const est = S.estado();
    const activo = est.pacienteActivoId === p.id;
    const edad = calcularEdad(p.nacimiento);

    let html =
      '<div class="pantalla-cabecera"><div>' +
      '<p class="etiqueta">FICHA CLÍNICA</p>' +
      "<h1>" + esc(nombreCompleto(p)) + "</h1></div></div>";

    html += '<dl class="ficha-lista mb-24">' +
      "<div><dt>NOMBRE</dt><dd>" + esc(nombreCompleto(p)) + "</dd></div>" +
      "<div><dt>EDAD</dt><dd>" + (edad ? edad + " años" : "Sin fecha cargada") + "</dd></div>" +
      "<div><dt>CONTACTO DE EMERGENCIA</dt><dd><span class=\"en-linea\">" +
      esc(p.emergencia || "Sin número cargado") + "</span></dd></div>" +
      "<div><dt>ENFERMEDAD / CONDICIÓN</dt><dd>" + esc(p.condicion || "Sin condición cargada.") + "</dd></div>" +
      "<div><dt>OBSERVACIONES</dt><dd>" +
      esc(p.observaciones || "Sin observaciones.") + "</dd></div>" +
      "</dl>";

    html += '<div class="formulario-acciones">';
    if (!activo) {
      html +=
        '<button type="button" class="boton boton-secundario" data-accion="usar-paciente" data-id="' +
        p.id + '">Usar este paciente</button>';
      html +=
        '<a class="boton boton-primario" href="#/paciente/' + p.id + '/editar">Modificar</a>';
    } else {
      html +=
        '<button type="button" class="boton boton-secundario" data-accion="volver">Volver</button>' +
        '<a class="boton boton-primario" href="#/paciente/' + p.id + '/editar">Modificar</a>';
    }
    html += "</div>";

    html +=
      '<p class="texto-chico" style="margin-top:16px">Las rutinas y el historial de ' +
      esc(p.nombre) + " se conservan por 12 meses.</p>";

    return { nav: "ajustes", titulo: nombreCompleto(p), html: html };
  }

  function calcularEdad(nacimiento) {
    if (!nacimiento) return null;
    const partes = nacimiento.split("-");
    const nac = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
    const hoy = new Date();
    let edad = hoy.getFullYear() - nac.getFullYear();
    const m = hoy.getMonth() - nac.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad -= 1;
    return edad >= 0 ? edad : null;
  }

  /* ---------- Cuidadores ---------- */

  function vistaListaCuidadores() {
    const est = S.estado();

    let html =
      '<div class="pantalla-cabecera">' +
      '<button type="button" class="volver" data-accion="volver">' +
      '<span class="visually-hidden">Volver</span>' + icono("volver", 22) + "</button>" +
      "<div><h1>Cuidadores</h1>" +
      '<p class="entradilla">Personas con acceso al perfil de tus pacientes.</p></div></div>';

    html += '<ul class="lista-sin-estilo">' +
      est.cuidadores
        .map(function (k) {
          const pacientes = k.pacientes
            .map(function (id) {
              const p = S.pacientePorId(id);
              return p ? p.nombre : null;
            })
            .filter(Boolean)
            .join(", ");
          return (
            '<li class="tarjeta"><div class="persona-fila">' +
            '<span class="avatar" aria-hidden="true">' + icono("persona", 20) + "</span>" +
            '<span class="persona-datos"><strong>' + esc(k.nombre) + "</strong>" +
            "<span>" + esc(k.parentesco) + " · CI " + esc(k.ci) + "</span></span></div>" +
            '<p class="texto-chico" style="margin-top:10px">' + esc(k.descripcion) + "</p>" +
            '<p class="texto-chico" style="margin-top:6px">Pacientes: ' +
            esc(pacientes || "sin pacientes asignados") + "</p></li>"
          );
        })
        .join("") +
      "</ul>";

    html +=
      '<div style="margin-top:20px">' +
      '<a class="boton boton-primario boton-bloque" href="#/cuidador/nuevo">' +
      icono("mas", 20) + " Asignar nuevo cuidador</a></div>";

    return { nav: "ajustes", titulo: "Cuidadores", html: html };
  }

  function vistaFormCuidador() {
    const paciente = S.pacienteActivo();

    let html =
      '<div class="pantalla-cabecera">' +
      '<button type="button" class="volver" data-accion="volver">' +
      '<span class="visually-hidden">Volver</span>' + icono("volver", 22) + "</button>" +
      "<div><p class=\"etiqueta\">PACIENTE · " +
      esc(nombreCompleto(paciente).toUpperCase()) + "</p>" +
      "<h1>Asignar cuidador</h1></div></div>";

    html += '<form data-formo="cuidador" novalidate>';

    html += campo(
      "ci",
      "Número de cédula del Cuidador",
      '<div class="fila-escaneo">' +
      '<input class="entrada" id="fk-ci" name="ci" type="text" inputmode="numeric" ' +
      'placeholder="Ej. 4.567.890-1" value="" autocomplete="off">' +
      '<button type="button" class="boton boton-primario" data-accion="buscar-ci">' +
      '<span class="visually-hidden">Buscar cuidador por cédula</span>' + icono("buscar", 20) + "</button>" +
      "</div>",
      {
        id: "fk-ci",
        ayuda: "Buscá a la persona y sus datos se completarán automáticamente."
      }
    );

    html += campo(
      "nombre",
      "Nombre",
      '<input class="entrada" id="fk-nombre" name="nombre" type="text" ' +
      'placeholder="Se completa al buscar el CI" value="" readonly>',
      { id: "fk-nombre" }
    );

    html += campo(
      "descripcion",
      "Descripción",
      '<textarea id="fk-descripcion" name="descripcion" readonly ' +
      'placeholder="La información del cuidador aparecerá aquí"></textarea>',
      { id: "fk-descripcion", opcional: true }
    );

    html +=
      '<div id="resultado-busqueda" aria-live="polite"></div>';

    html += accionesFormulario();
    html += "</form>";

    return { nav: "ajustes", titulo: "Asignar cuidador", html: html };
  }

  /* ---------- Ajustes ---------- */

  function vistaAjustes() {
    const est = S.estado();
    const escala = est.config.escala || "normal";

    let html = '<div class="pantalla-cabecera"><div><h1>Ajustes</h1></div></div>';

    html +=
      '<div class="tarjeta mb-16"><div class="persona-fila">' +
      '<span class="avatar" aria-hidden="true">' + icono("persona", 20) + "</span>" +
      '<span class="persona-datos"><strong>' + esc(est.cuidador.nombre) + "</strong>" +
      "<span>" + esc(est.cuidador.parentesco) + " · CI " + esc(est.cuidador.ci) + "</span></span>" +
      "</div></div>";

    html += '<h2>Familia</h2><div class="tarjeta mb-16">';
    est.pacientes.forEach(function (p, i) {
      const activo = p.id === est.pacienteActivoId;
      html +=
        '<div class="ajuste-fila">' +
        '<span class="ajuste-texto"><strong>' + esc(nombreCompleto(p)) + "</strong>" +
        "<span>" + (activo ? "Paciente activo" : "Paciente en pausa") + "</span></span>" +
        '<span style="display:flex;gap:8px;flex-wrap:wrap">' +
        (activo
          ? ""
          : '<button type="button" class="boton boton-secundario boton-chico" ' +
            'data-accion="usar-paciente" data-id="' + p.id + '">Usar</button>') +
        '<a class="boton boton-secundario boton-chico" href="#/paciente/' + p.id + '">Ver ficha</a>' +
        "</span></div>";
    });
    html +=
      '<div class="ajuste-fila"><span class="ajuste-texto">' +
      "<strong>Agregar un paciente</strong><span>Registra a otra persona a cargo.</span></span>" +
      '<a class="boton boton-primario boton-chico" href="#/paciente/nuevo">Nuevo paciente</a></div>';
    html += "</div>";

    html += '<h2>Cuidadores</h2><div class="tarjeta mb-16">' +
      '<div class="ajuste-fila"><span class="ajuste-texto">' +
      "<strong>" + est.cuidadores.length + " personas con acceso</strong>" +
      "<span>" + esc(est.cuidadores.map(function (k) { return k.nombre; }).join(" · ")) +
      "</span></span>" +
      '<a class="boton boton-secundario boton-chico" href="#/cuidadores">Ver</a></div>' +
      '<div class="ajuste-fila"><span class="ajuste-texto">' +
      "<strong>Compartir el cuidado</strong><span>Da de alta a un familiar o cuidador externo.</span></span>" +
      '<a class="boton boton-primario boton-chico" href="#/cuidador/nuevo">Asignar</a></div>' +
      "</div>";

    html += '<h2>Accesibilidad</h2><div class="tarjeta mb-16">' +
      '<div class="ajuste-fila"><span class="ajuste-texto">' +
      "<strong>Tamaño del texto</strong><span>Aumentá la letra de toda la aplicación.</span></span>" +
      '<span class="escala-texto" role="group" aria-label="Tamaño del texto">' +
      ["normal", "grande", "muy-grande"].map(function (v, i) {
        const etiquetas = ["A", "A+", "A++"];
        return (
          '<button type="button" data-accion="escala" data-valor="' + v + '" ' +
          'aria-pressed="' + (escala === v ? "true" : "false") + '" ' +
          'aria-label="' + ["Tamaño normal", "Texto grande", "Texto muy grande"][i] + '">' +
          etiquetas[i] + "</button>"
        );
      }).join("") +
      "</span></div></div>";

    html += '<h2>Demo</h2><div class="tarjeta mb-16">' +
      '<div class="ajuste-fila"><span class="ajuste-texto">' +
      "<strong>Forzar error de red</strong>" +
      "<span>Para ver los mensajes de error y el reintento, activá esto y guardá algo.</span></span>" +
      '<label class="conmutador"><input type="checkbox" data-accion="forzar-error"' +
      (est.config.forzarError ? " checked" : "") +
      '><span class="pista" aria-hidden="true"></span>' +
      '<span class="visually-hidden">Forzar error de red</span></label></div>' +
      '<div class="ajuste-fila"><span class="ajuste-texto">' +
      "<strong>Reiniciar datos de la demo</strong>" +
      "<span>Vuelve al estado inicial con los pacientes y rutinas de ejemplo.</span></span>" +
      '<button type="button" class="boton boton-peligro boton-chico" ' +
      'data-accion="reiniciar">Reiniciar</button></div>' +
      "</div>";

    html +=
      '<p class="texto-chico texto-centrado" style="margin-top:24px">' +
      "Ñangareko · demo funcional · los datos se guardan solo en este navegador.</p>";

    return { nav: "ajustes", titulo: "Ajustes", html: html };
  }

  /* ---------- 404 ---------- */

  function vistaNoEncontrada(mensaje) {
    return {
      nav: null,
      titulo: "Pantalla no encontrada",
      html:
        '<div class="pantalla-cabecera"><div><h1>Pantalla no encontrada</h1></div></div>' +
        '<div class="estado-vacio"><h3>No llegamos a esa sección</h3>' +
        "<p>" + esc(mensaje || "El enlace puede estar incompleto.") + "</p>" +
        '<a class="boton boton-primario" href="#/inicio">Ir al inicio</a></div>'
    };
  }

  /* ------------------------------------------------------------------
     Router
     ------------------------------------------------------------------ */

  function parseRuta() {
    const crudo = window.location.hash.replace(/^#\/?/, "");
    const partesCrudas = crudo.split("?");
    const path = partesCrudas[0];
    const params = new URLSearchParams(partesCrudas[1] || "");
    return { partes: path.split("/").filter(Boolean), params: params, path: path };
  }

  function resolver(ruta) {
    const p = ruta.partes;

    if (!p.length || p[0] === "inicio") return vistaInicio();
    if (p[0] === "rutinas") return vistaRutinas();
    if (p[0] === "asistente") return vistaAsistente(ruta.params);

    if (p[0] === "rutina") {
      if (p.length === 1 || p[1] === "nueva") return vistaNuevaRutina();
      if (p[1] === "medicamento") return vistaFormMedicamento(null);
      if (p[1] === "control") return vistaFormControl(null);
      if (p[1] === "quehacer") return vistaFormQuehacer(null);

      const rutina = S.rutinaPorId(p[1]);
      if (!rutina) return vistaNoEncontrada("No encontramos esa rutina.");

      if (p[2] === "editar") {
        if (rutina.tipo === "medicamento") return vistaFormMedicamento(rutina);
        if (rutina.tipo === "control") return vistaFormControl(rutina);
        return vistaFormQuehacer(rutina);
      }
      return vistaDetalleRutina(rutina.id);
    }

    if (p[0] === "paciente") {
      if (p[1] === "nuevo") return vistaFormPaciente(null);
      const paciente = S.pacientePorId(p[1]);
      if (!paciente) return vistaNoEncontrada("No encontramos ese paciente.");
      if (p[2] === "editar") return vistaFormPaciente(paciente);
      return vistaFichaPaciente(paciente.id);
    }

    if (p[0] === "cuidadores") return vistaListaCuidadores();
    if (p[0] === "cuidador" && p[1] === "nuevo") return vistaFormCuidador();
    if (p[0] === "ajustes") return vistaAjustes();

    return vistaNoEncontrada();
  }

  function marcarNav(nav) {
    document.querySelectorAll(".nav-enlace").forEach(function (enlace) {
      if (nav && enlace.dataset.nav === nav) {
        enlace.setAttribute("aria-current", "page");
      } else {
        enlace.removeAttribute("aria-current");
      }
    });
  }

  function render() {
    const ruta = parseRuta();
    const vista = resolver(ruta);
    const cambioRuta = ruta.path !== ui.ultimaRuta;

    contenido.innerHTML = vista.html;
    document.title = vista.titulo + " · Ñangareko";
    marcarNav(vista.nav);

    const h1 = contenido.querySelector("h1");
    if (h1) h1.setAttribute("tabindex", "-1");

    if (cambioRuta) {
      ui.ultimaRuta = ruta.path;
      window.scrollTo(0, 0);
      if (h1) h1.focus({ preventScroll: true });
    }

    if (vista.chat) {
      /* Baja solo lo necesario para que el último mensaje quede visible
         por encima de la barra inferior. Si el último mensaje ya se ve,
         no scrollea y el título queda completo. */
      const mensajes = contenido.querySelector("#mensajes");
      const ultimo = mensajes && mensajes.lastElementChild;
      const nav = document.querySelector(".nav-inferior");
      if (ultimo) {
        const limite = window.innerHeight - (nav ? nav.offsetHeight : 0) - 12;
        const excedente = ultimo.getBoundingClientRect().bottom - limite;
        if (excedente > 0) window.scrollBy(0, excedente);
      }
    }

    if (typeof vista.post === "function") vista.post();
  }

  function navegar(hash) {
    if (window.location.hash === hash) {
      render();
      return;
    }
    window.location.hash = hash;
  }

  function volver() {
    if (ui.pila.length > 1) {
      ui.pila.pop();
      const anterior = ui.pila[ui.pila.length - 1];
      window.location.hash = anterior;
    } else {
      navegar("#/inicio");
    }
  }

  /* ------------------------------------------------------------------
     Acciones
     ------------------------------------------------------------------ */

  async function completarRutina(id, fechaIso, forzarEstado) {
    const rutina = S.rutinaPorId(id);
    if (!rutina) return;

    const info = S.estadoRutina(rutina, fechaIso);
    const deseado =
      typeof forzarEstado === "boolean" ? forzarEstado : info.estado !== "completada";
    const hora = horaAhora();

    try {
      await A.marcarRutina(id, deseado);
      S.actualizar(function (est) {
        const r = est.rutinas.find(function (x) { return x.id === id; });
        if (!r) return;
        if (!r.progreso) r.progreso = {};
        if (deseado) {
          const anterior = r.progreso[fechaIso] || {};
          r.progreso[fechaIso] = {
            completada: hora,
            datos: anterior.datos || null
          };
        } else {
          delete r.progreso[fechaIso];
        }
      });

      render();

      if (deseado) {
        let mensaje = "Se registró «" + rutina.nombre + "» a las " + hora + ".";
        if (rutina.tipo === "control" && !info.datos) {
          mensaje =
            "Quedó marcada como hecha. Si tenés el valor, cargalo con «Agregar datos».";
        }
        toast("exito", "Rutina completada", mensaje, {
          texto: "Deshacer",
          fn: function () { completarRutina(id, fechaIso, false); }
        });
      } else {
        toast("info", "Rutina marcada como pendiente",
          "«" + rutina.nombre + "» vuelve a aparecer en la lista del día.");
      }
    } catch (err) {
      toast("error", "No se pudo actualizar la rutina",
        "No pudimos conectar con el servidor. Reintentá en unos segundos.");
    }
  }

  function dialogoEliminar(rutina) {
    abrirDialogo({
      titulo: "Eliminar la rutina",
      cuerpo:
        "<p>Se va a eliminar «" + esc(rutina.nombre) +
        "» de la agenda de " + esc(nombreCompleto(S.pacientePorId(rutina.pacienteId))) +
        ", junto con sus datos registrados. Esta acción no se puede deshacer.</p>",
      confirmar: "Eliminar",
      clase: "boton-peligro",
      onConfirmar: async function () {
        await A.eliminarRutina(rutina.id);
        S.actualizar(function (est) {
          est.rutinas = est.rutinas.filter(function (r) { return r.id !== rutina.id; });
        });
        if (parseRuta().path === "rutina/" + rutina.id) {
          navegar("#/rutinas");
        } else {
          render();
        }
        toast("exito", "Rutina eliminada",
          "«" + rutina.nombre + "» ya no aparece en la agenda.");
      }
    });
  }

  function dialogoControl(rutina, fechaIso) {
    const esPresion = rutina.tipoDato === "Presión arterial";
    let campos = "";

    if (esPresion) {
      campos =
        '<label for="dc-sis">Presión sistólica (mmHg)</label>' +
        '<input class="entrada" id="dc-sis" name="sistolica" type="number" inputmode="numeric" placeholder="120" required>' +
        '<label for="dc-dia">Presión diastólica (mmHg)</label>' +
        '<input class="entrada" id="dc-dia" name="diastolica" type="number" inputmode="numeric" placeholder="80" required>' +
        '<label for="dc-pulso">Pulso (lpm) <span class="opcional">(opcional)</span></label>' +
        '<input class="entrada" id="dc-pulso" name="pulso" type="number" inputmode="numeric" placeholder="72">';
    } else {
      const unidades = {
        "Glucemia": "mg/dL", "Temperatura": "°C", "Peso": "kg"
      };
      const u = unidades[rutina.tipoDato] || "";
      campos =
        '<label for="dc-valor">' + esc(rutina.tipoDato) +
        (u ? " (" + esc(u) + ")" : "") + "</label>" +
        '<input class="entrada" id="dc-valor" name="valor" type="number" inputmode="decimal" placeholder="Ej: 95" required>';
    }

    abrirDialogo({
      titulo: "Registrar control",
      cuerpo:
        "<p>" + esc(rutina.nombre) + " · " + esc(fechaLarga(fechaIso)) + "</p>" +
        '<div class="campo" data-campo="datos">' + campos +
        '<p class="campo-error" hidden></p></div>',
      enviarFormulario: true,
      formulario: { tipo: "control-datos", id: rutina.id, fecha: fechaIso },
      confirmar: "Guardar datos",
      cancelar: "Cancelar"
    });
  }

  function dialogoObservacion(rutina) {
    abrirDialogo({
      titulo: "Añadir observación",
      cuerpo:
        "<p>Contale a quien venga qué notaste: estado de ánimo, síntomas o cambios.</p>" +
        '<div class="campo" data-campo="texto">' +
        '<label for="do-texto">Observación</label>' +
        '<textarea id="do-texto" name="texto" placeholder="Ej: Comió poco y pidió descansar después del almuerzo." required></textarea>' +
        '<p class="campo-error" hidden></p></div>',
      enviarFormulario: true,
      formulario: { tipo: "observacion", id: rutina.id },
      confirmar: "Guardar observación",
      cancelar: "Cancelar"
    });
  }

  /* ---------- Asistente ---------- */

  async function enviarPregunta(texto) {
    const pregunta = String(texto || "").trim();
    if (!pregunta) {
      toast("info", "Escribí una pregunta",
        "Contale al asistente qué necesitás saber.");
      return;
    }

    const hora = horaAhora();
    S.actualizar(function (est) {
      est.chat.push({
        id: S.nuevoId("m"),
        rol: "usuario",
        texto: pregunta,
        hora: hora
      });
    });

    ui.chatCargando = true;
    render();

    try {
      const respuesta = await A.preguntarAsistente(pregunta);
      ui.chatCargando = false;
      S.actualizar(function (est) {
        est.chat.push({
          id: S.nuevoId("m"),
          rol: "asistente",
          titulo: respuesta.titulo,
          cuerpo: respuesta.cuerpo,
          nota: respuesta.nota,
          confianza: respuesta.confianza,
          hora: horaAhora(),
          feedback: null
        });
      });
      render();
    } catch (err) {
      ui.chatCargando = false;
      S.actualizar(function (est) {
        est.chat.push({
          id: S.nuevoId("m"),
          rol: "asistente",
          error: true,
          pregunta: pregunta,
          texto: "No pudimos conectar con el servicio del asistente.",
          hora: horaAhora()
        });
      });
      render();
    }
  }

  /* ------------------------------------------------------------------
     Manejo de eventos
     ------------------------------------------------------------------ */

  document.addEventListener("click", async function (ev) {
    const irCampo = ev.target.closest("[data-ir-campo]");
    if (irCampo) {
      ev.preventDefault();
      const nombre = irCampo.dataset.irCampo;
      const form = irCampo.closest("form");
      const caja = form && form.querySelector('[data-campo="' + nombre + '"]');
      const control = caja && caja.querySelector("input, select, textarea");
      if (control) control.focus();
      return;
    }

    const enlace = ev.target.closest("a[href^='#/']");
    if (enlace) {
      return; /* la pila se actualiza en hashchange */
    }

    const el = ev.target.closest("[data-accion]");
    if (!el) return;
    const accion = el.dataset.accion;

    switch (accion) {
      case "volver":
        ev.preventDefault();
        volver();
        break;

      case "fecha": {
        const delta = Number(el.dataset.delta);
        ui.fecha = delta === 0 ? D.hoy() : D.sumarDias(ui.fecha, delta);
        render();
        break;
      }

      case "vista":
        ui.vista = el.dataset.valor;
        render();
        break;

      case "dia-semana":
        ui.fecha = el.dataset.fecha;
        ui.vista = "dia";
        render();
        break;

      case "completar":
        el.setAttribute("aria-busy", "true");
        await completarRutina(el.dataset.id, el.dataset.fecha);
        break;

      case "editar-rutina": {
        const r = S.rutinaPorId(el.dataset.id);
        if (r) navegar("#/rutina/" + r.id + "/editar");
        break;
      }

      case "eliminar-rutina": {
        const r = S.rutinaPorId(el.dataset.id);
        if (r) dialogoEliminar(r);
        break;
      }

      case "agregar-datos": {
        const r = S.rutinaPorId(el.dataset.id);
        if (r) dialogoControl(r, el.dataset.fecha || D.hoy());
        break;
      }

      case "observacion": {
        const r = S.rutinaPorId(el.dataset.id);
        if (r) dialogoObservacion(r);
        break;
      }

      case "dias-todos": {
        const form = el.closest("form");
        const casillas = form.querySelectorAll('input[name="dias"]');
        const todas = Array.prototype.every.call(casillas, function (c) { return c.checked; });
        casillas.forEach(function (c) { c.checked = !todas; });
        break;
      }

      case "agregar-hora": {
        const form = el.closest("form");
        const input = form.querySelector('input[name="horaNueva"]');
        if (!input.value) {
          toast("info", "Falta la hora", "Elegí una hora con el reloj del dispositivo.");
          input.focus();
          break;
        }
        const horasActuales = leerHorasFormulario(form);
        if (horasActuales.indexOf(input.value) !== -1) {
          toast("info", "Esa hora ya está cargada", "Agregá otro horario distinto.");
          break;
        }
        horasActuales.push(input.value);
        horasActuales.sort();
        actualizarHorasEnFormulario(form, horasActuales);
        break;
      }

      case "quitar-hora": {
        const form = el.closest("form");
        const horas = leerHorasFormulario(form);
        horas.splice(Number(el.dataset.index), 1);
        actualizarHorasEnFormulario(form, horas);
        break;
      }

      case "calcular-horas": {
        const form = el.closest("form");
        const base = form.querySelector('input[name="horaNueva"]');
        const cada = form.querySelector('input[name="cadaHoras"]');
        const horas = leerHorasFormulario(form);
        const primera = horas.length ? horas[0] : base && base.value;
        const intervalo = Number(cada && cada.value);
        if (!primera || !intervalo || intervalo < 1) {
          toast("info", "No pudimos calcular",
            "Cargá la primera hora y las horas entre tomas (ej: 8).");
          break;
        }
        const calculadas = [];
        let [hh, mm] = primera.split(":").map(Number);
        for (let i = 0; i < 6 && hh < 24; i++) {
          calculadas.push(
            String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0")
          );
          hh += intervalo;
        }
        actualizarHorasEnFormulario(form, calculadas);
        toast("exito", "Horarios calculados",
          "Se generaron " + calculadas.length + " tomas cada " + intervalo + " horas.");
        break;
      }

      case "escanear": {
        const form = el.closest("form");
        const ayuda = form.querySelector("#fm-escaneo-ayuda");
        await conCarga(el, "Escaneando…", async function () {
          const resultado = await A.escanearCodigoBarras();
          form.querySelector("#fm-escaneo").value = resultado.codigo;
          form.querySelector("#fm-nombre").value = resultado.nombre;
          form.querySelector("#fm-concentracion").value = resultado.concentracion;
          form.querySelector("#fm-presentacion").value = resultado.presentacion;
          if (ayuda) {
            ayuda.textContent =
              "Código " + resultado.codigo + ": se completaron los datos del medicamento.";
          }
          toast("exito", "Medicamento identificado",
            "Completamos nombre, concentración y presentación. Revisá la dosis.");
        }).catch(function (err) {
          if (ayuda) {
            ayuda.textContent =
              "No pudimos leer el código. Cargá los datos a mano o reintentá.";
          }
          toast("error", "No se pudo escanear",
            "Reintentá con más luz o completá el formulario manualmente.");
        });
        break;
      }

      case "chat-rapido":
        enviarPregunta(el.dataset.pregunta);
        break;

      case "reintentar":
        enviarPregunta(el.dataset.pregunta);
        break;

      case "feedback": {
        const id = el.dataset.id;
        const valor = el.dataset.valor;
        S.actualizar(function (est) {
          const m = est.chat.find(function (x) { return x.id === id; });
          if (m) m.feedback = valor;
        });
        render();
        if (valor === "si") {
          toast("exito", "Gracias por tu respuesta",
            "Nos ayuda a mejorar las respuestas del asistente.");
        }
        break;
      }

      case "herramienta-chat":
        toast("info", "Adjuntos no disponibles en la demo",
          "En la aplicación final vas a poder adjuntar fotos y notas de voz: " +
          el.dataset.nombre + ".");
        break;

      case "usar-paciente":
        S.actualizar(function (est) { est.pacienteActivoId = el.dataset.id; });
        toast("exito", "Paciente activo actualizado",
          "Ahora mostramos las rutinas de " +
          nombreCompleto(S.pacientePorId(el.dataset.id)) + ".");
        render();
        break;

      case "escala": {
        const valor = el.dataset.valor;
        S.actualizar(function (est) { est.config.escala = valor; });
        aplicarEscala();
        render();
        toast("info", "Tamaño del texto actualizado",
          "El cambio se aplica en toda la aplicación.");
        break;
      }

      case "reiniciar":
        abrirDialogo({
          titulo: "Reiniciar los datos de la demo",
          cuerpo:
            "<p>Se borran los pacientes, rutinas y respuestas guardados en este navegador " +
            "y vuelve el contenido de ejemplo. No se envía nada a ningún servidor.</p>",
          confirmar: "Reiniciar",
          clase: "boton-peligro",
          onConfirmar: function () {
            S.reiniciar();
            aplicarEscala();
            ui.fecha = D.hoy();
            ui.vista = "dia";
            navegar("#/inicio");
            render();
            toast("exito", "Datos reiniciados",
              "La demo vuelve a su estado inicial.");
          }
        });
        break;

      case "buscar-ci": {
        const form = el.closest("form");
        const ci = form.querySelector("#fk-ci").value.trim();
        const caja = form.querySelector("#resultado-busqueda");
        if (!ci) {
          mostrarErrores(form, { ci: "Ingresá el número de cédula del cuidador." });
          break;
        }
        limpiarErrores(form);
        await conCarga(el, "Buscando…", async function () {
          try {
            const persona = await A.buscarCuidadorPorCI(ci);
            form.querySelector("#fk-nombre").value = persona.nombre;
            const desc = form.querySelector("#fk-descripcion");
            desc.value = persona.descripcion;
            desc.readOnly = false;
            form.querySelector("#fk-nombre").readOnly = false;
            caja.innerHTML =
              '<div class="aviso" style="border-color:var(--exito);background:var(--exito-suave)">' +
              '<span class="aviso-icono" style="color:var(--exito)">' + icono("exito", 20) + "</span>" +
              "<p><strong>Persona encontrada</strong>" + esc(persona.nombre) +
              " · " + esc(persona.parentesco) +
              ". Ya está asignada a otros pacientes; al guardar se suma a " +
              esc(nombreCompleto(S.pacienteActivo())) + ".</p></div>";
            toast("exito", "Cuidador encontrado",
              "Completamos los datos. Revisá la descripción y guardá.");
          } catch (err) {
            if (err.tipo === "no-encontrado") {
              caja.innerHTML =
                '<div class="mensaje-error-caja" role="alert">' +
                "<strong>No encontramos esa cédula.</strong>" +
                "<p>Verificá el número o dala de alta manualmente: completá el nombre y la descripción y guardá.</p>" +
                '<div class="acciones-fila"><button type="button" class="boton boton-secundario boton-chico" ' +
                'data-accion="cargar-manual">Cargar manualmente</button></div></div>';
              form.querySelector("#fk-nombre").readOnly = false;
              form.querySelector("#fk-descripcion").readOnly = false;
              form.querySelector("#fk-nombre").focus();
            } else {
              caja.innerHTML =
                '<div class="mensaje-error-caja" role="alert">' +
                "<strong>No pudimos buscar la cédula.</strong>" +
                "<p>No pudimos conectar con el servidor. Reintentá en unos segundos.</p>" +
                '<div class="acciones-fila"><button type="button" class="boton boton-secundario boton-chico" ' +
                'data-accion="buscar-ci-reintentar">Reintentar</button></div></div>';
            }
          }
        });
        break;
      }

      case "buscar-ci-reintentar": {
        const form = el.closest("form");
        const btn = form.querySelector('[data-accion="buscar-ci"]');
        if (btn) btn.click();
        break;
      }

      case "cargar-manual": {
        const form = el.closest("form");
        form.querySelector("#resultado-busqueda").innerHTML = "";
        form.querySelector("#fk-nombre").focus();
        toast("info", "Carga manual habilitada",
          "Completá el nombre y la descripción del cuidador.");
        break;
      }

      default:
        break;
    }
  });

  /* Selectores y conmutadores */

  document.addEventListener("change", function (ev) {
    const el = ev.target;

    if (el.id === "selector-paciente") {
      S.actualizar(function (est) { est.pacienteActivoId = el.value; });
      toast("exito", "Paciente cambiado",
        "Ahora mostramos las rutinas de " +
        nombreCompleto(S.pacientePorId(el.value)) + ".");
      render();
      return;
    }

    if (el.dataset.accion === "forzar-error") {
      const activado = el.checked;
      S.actualizar(function (est) { est.config.forzarError = activado; });
      if (activado) {
        toast("info", "Errores de red forzados",
          "Los próximos guardados y búsquedas van a fallar a propósito. Desactivá el interruptor para volver a la normalidad.");
      } else {
        toast("exito", "Conexión restaurada",
          "Los guardados vuelven a funcionar con normalidad.");
      }
      return;
    }
  });

  /* Envío de formularios */

  document.addEventListener("submit", async function (ev) {
    const form = ev.target;
    const tipo = form.dataset.formo;
    if (!tipo) return;

    /* Los formularios dentro del diálogo cierran con sus propios botones */
    if (dlg.contains(form)) {
      ev.preventDefault();
      await guardarFormularioDialogo(form);
      return;
    }

    ev.preventDefault();
    const boton = form.querySelector('[type="submit"]');
    const datos = leerCampos(form);

    try {
      switch (tipo) {
        case "paciente":
          await guardarPaciente(form, datos, boton);
          break;
        case "medicamento":
          await guardarRutinaForm(form, datos, boton, "medicamento");
          break;
        case "control-rutina":
          await guardarRutinaForm(form, datos, boton, "control");
          break;
        case "quehacer":
          await guardarRutinaForm(form, datos, boton, "quehacer");
          break;
        case "cuidador":
          await guardarCuidador(form, datos, boton);
          break;
        case "chat": {
          const texto = datos.pregunta;
          form.reset();
          await enviarPregunta(texto);
          break;
        }
        case "correccion": {
          const id = form.dataset.id;
          const texto = datos.correccion;
          if (!texto) {
            mostrarErrores(form, { correccion: "Contanos qué estaba mal en la respuesta." });
            break;
          }
          await conCarga(form.querySelector('[type="submit"]'), "Enviando…", async function () {
            await A.enviarCorreccion(texto);
          });
          S.actualizar(function (est) {
            const m = est.chat.find(function (x) { return x.id === id; });
            if (m) m.feedback = "corregido";
          });
          render();
          toast("exito", "Corrección enviada",
            "Gracias. Vamos a revisar esa respuesta con el equipo.");
          break;
        }
        default:
          break;
      }
    } catch (err) {
      toast("error", "No se pudo guardar",
        "No pudimos conectar con el servidor. Tus datos siguen en el formulario: reintentá en unos segundos.");
    }
  });

  async function guardarFormularioDialogo(form) {
    const tipo = form.dataset.formo;
    const datos = leerCampos(form);
    const btn = dlg.querySelector('[data-dialogo="confirmar"]') ||
      dlg.querySelector('[data-dialogo="enviar"]');
    if (btn) btn.disabled = true;

    try {
      if (tipo === "control-datos") {
        const errores = {};
        if (datos.sistolica !== undefined && !datos.sistolica) {
          errores.datos = "Ingresá la presión sistólica.";
        } else if (datos.valor !== undefined && !datos.valor) {
          errores.datos = "Ingresá el valor medido.";
        } else if (datos.diastolica !== undefined && !datos.diastolica) {
          errores.datos = "Ingresá la presión diastólica.";
        }
        if (Object.keys(errores).length) {
          mostrarErrores(form, errores);
          if (btn) btn.disabled = false;
          return;
        }

        const rutina = S.rutinaPorId(form.dataset.id);
        const fecha = form.dataset.fecha;
        await conCarga(btn, "Guardando…", async function () {
          await A.registrarControl(rutina.id, datos);
        });

        S.actualizar(function (est) {
          const r = est.rutinas.find(function (x) { return x.id === rutina.id; });
          if (!r) return;
          if (!r.progreso) r.progreso = {};
          const anterior = r.progreso[fecha] || {};
          r.progreso[fecha] = {
            completada: anterior.completada || horaAhora(),
            datos: datos
          };
        });

        cerrarDialogo();
        render();
        toast("exito", "Control registrado",
          "El valor quedó guardado y la rutina figura como completada.");
        return;
      }

      if (tipo === "observacion") {
        if (!datos.texto) {
          mostrarErrores(form, { texto: "Escribí qué notaste antes de guardar." });
          if (btn) btn.disabled = false;
          return;
        }
        const rutina = S.rutinaPorId(form.dataset.id);
        await conCarga(btn, "Guardando…", async function () {
          await A.agregarObservacion(rutina.id, datos.texto);
        });
        S.actualizar(function (est) {
          const r = est.rutinas.find(function (x) { return x.id === rutina.id; });
          if (!r) return;
          if (!r.observaciones) r.observaciones = [];
          r.observaciones.push({
            fecha: D.hoy(),
            hora: horaAhora(),
            autor: est.cuidador.nombre,
            texto: datos.texto
          });
        });
        cerrarDialogo();
        render();
        toast("exito", "Observación guardada",
          "Quien entre a la rutina va a poder leerla.");
      }
    } catch (err) {
      if (btn) btn.disabled = false;
      toast("error", "No se pudo guardar",
        "No pudimos conectar con el servidor. Reintentá en unos segundos.");
    }
  }

  /* ---------- Validadores y guardado ---------- */

  /* Las horas viven en un atributo del formulario para no perderlas al re-render */
  function leerHorasFormulario(form) {
    if (!form.dataset.horas) return [];
    try {
      return JSON.parse(form.dataset.horas);
    } catch (e) {
      return [];
    }
  }

  function actualizarHorasEnFormulario(form, horas) {
    form.dataset.horas = JSON.stringify(horas);
    const contenedor = form.querySelector('[data-campo="horas"] .horas');
    if (!contenedor) return;
    if (!horas.length) {
      contenedor.innerHTML =
        '<p class="campo-ayuda" style="margin:0">Todavía no agregaste horarios.</p>';
      return;
    }
    contenedor.innerHTML = horas
      .map(function (h, i) {
        return (
          '<span class="hora-item">' + icono("reloj", 16) + " " + esc(h) +
          '<button type="button" data-accion="quitar-hora" data-index="' + i + '">' +
          '<span class="visually-hidden">Quitar las ' + esc(h) + "</span>×</button></span>"
        );
      })
      .join("");
  }

  async function guardarPaciente(form, datos, boton) {
    const errores = {};
    if (!datos.nombre) errores.nombre = "Ingresá el nombre.";
    if (!datos.apellido) errores.apellido = "Ingresá el apellido.";
    if (!datos.nacimiento) errores.nacimiento = "Elegí la fecha de nacimiento.";
    if (!datos.condicion) {
      errores.condicion = "Describí la condición o la necesidad de cuidado.";
    }
    if (Object.keys(errores).length) {
      mostrarErrores(form, errores);
      return;
    }

    const id = form.dataset.id;
    await conCarga(boton, "Guardando…", async function () {
      await A.guardarPaciente(datos);
    });

    S.actualizar(function (est) {
      if (id) {
        const p = est.pacientes.find(function (x) { return x.id === id; });
        if (p) Object.assign(p, datos);
      } else {
        const nuevo = Object.assign({ id: S.nuevoId("p") }, datos);
        est.pacientes.push(nuevo);
        est.pacienteActivoId = nuevo.id;
      }
    });

    const guardado = id ? S.pacientePorId(id) : S.pacienteActivo();
    if (id) {
      navegar("#/paciente/" + id);
    } else {
      navegar("#/inicio");
    }
    render();
    toast("exito", id ? "Paciente actualizado" : "Paciente registrado",
      "Los datos de " + nombreCompleto(guardado) + " quedaron guardados.");
  }

  async function guardarRutinaForm(form, datos, boton, tipo) {
    const errores = {};
    if (!datos.nombre) errores.nombre = "Ingresá un nombre para la rutina.";
    if (!datos.dias || !datos.dias.length) {
      errores.dias = "Elegí al menos un día de la semana.";
    }

    const horas = leerHorasFormulario(form);
    if (!horas.length) errores.horas = "Agregá al menos un horario.";

    if (tipo === "medicamento") {
      if (!datos.concentracion) {
        errores.concentracion = "Ingresá la concentración (ej: 500 mg).";
      }
      if (!datos.cantidad || Number(datos.cantidad) < 1) {
        errores.cantidad = "Ingresá la cantidad por toma (mínimo 1).";
      }
    }

    if (Object.keys(errores).length) {
      mostrarErrores(form, errores);
      return;
    }

    const id = form.dataset.id;
    const est = S.estado();
    const categoria =
      tipo === "medicamento" ? "MEDICAMENTO" :
      tipo === "control" ? "CONTROL" : "QUEHACER";

    const modelo = {
      tipo: tipo,
      nombre: datos.nombre,
      categoria: categoria,
      dias: (datos.dias || []).map(Number).sort(function (a, b) { return a - b; }),
      horas: horas.slice().sort(),
      notas: datos.notas || ""
    };

    if (tipo === "medicamento") {
      modelo.presentacion = datos.presentacion;
      modelo.concentracion = datos.concentracion;
      modelo.cantidad = datos.cantidad;
      modelo.unidad = datos.unidad;
      modelo.metodo = datos.metodo || "Vía oral";
      modelo.codigo = datos.codigo || "";
    } else if (tipo === "control") {
      modelo.tipoDato = datos.tipoDato || "Presión arterial";
      modelo.formaMedicion = datos.formaMedicion || "Ingresar valor manualmente";
    } else {
      modelo.descripcion = datos.descripcion || "";
    }

    await conCarga(boton, "Guardando…", async function () {
      await A.guardarRutina(modelo);
    });

    S.actualizar(function (estado) {
      if (id) {
        const r = estado.rutinas.find(function (x) { return x.id === id; });
        if (r) Object.assign(r, modelo);
      } else {
        estado.rutinas.push(
          Object.assign(
            {
              id: S.nuevoId("r"),
              pacienteId: estado.pacienteActivoId,
              progreso: {}
            },
            modelo
          )
        );
      }
    });

    ui.fecha = D.hoy();
    ui.vista = "dia";
    navegar("#/rutinas");
    render();
    toast("exito", id ? "Rutina actualizada" : "Rutina creada",
      "«" + modelo.nombre + "» quedó programada " + listaDias(modelo.dias) +
      " a las " + modelo.horas.join(", ") + " hs.");
  }

  async function guardarCuidador(form, datos, boton) {
    const errores = {};
    if (!datos.ci) errores.ci = "Ingresá el número de cédula del cuidador.";
    if (!datos.nombre) {
      errores.nombre =
        "Buscá la cédula o cargá el nombre del cuidador manualmente.";
    }
    if (Object.keys(errores).length) {
      mostrarErrores(form, errores);
      return;
    }

    const est = S.estado();
    const paciente = S.pacienteActivo();

    await conCarga(boton, "Guardando…", async function () {
      await A.guardarCuidador(datos);
    });

    S.actualizar(function (estado) {
      const existente = estado.cuidadores.find(function (k) {
        return k.ci.replace(/\D/g, "") === datos.ci.replace(/\D/g, "");
      });
      if (existente) {
        existente.descripcion = datos.descripcion || existente.descripcion;
        if (existente.pacientes.indexOf(estado.pacienteActivoId) === -1) {
          existente.pacientes.push(estado.pacienteActivoId);
        }
      } else {
        estado.cuidadores.push({
          id: S.nuevoId("k"),
          nombre: datos.nombre,
          ci: datos.ci,
          parentesco: "Cuidador designado",
          descripcion:
            datos.descripcion || "Sin descripción cargada.",
          pacientes: [estado.pacienteActivoId]
        });
      }
    });

    navegar("#/cuidadores");
    render();
    toast("exito", "Cuidador asignado",
      datos.nombre + " ya tiene acceso al perfil de " +
      nombreCompleto(paciente) + ".");
  }

  /* ------------------------------------------------------------------
     Escala de texto y arranque
     ------------------------------------------------------------------ */

  function aplicarEscala() {
    const est = S.estado();
    const escala = (est && est.config && est.config.escala) || "normal";
    const valor = escala === "grande" ? 1.15 : escala === "muy-grande" ? 1.3 : 1;
    document.documentElement.style.setProperty("--escala", String(valor));
  }

  function iniciar() {
    S.cargar();
    aplicarEscala();

    if (!window.location.hash) {
      window.location.hash = "#/inicio";
    }

    ui.pila.push(window.location.hash);
    render();

    window.addEventListener("hashchange", function () {
      const hash = window.location.hash;
      if (ui.pila[ui.pila.length - 1] !== hash) ui.pila.push(hash);
      render();
    });
  }

  iniciar();
})();
