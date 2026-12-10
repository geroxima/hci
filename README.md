# Ñangareko

Aplicación de rutinas y seguimiento para el cuidado integral de tus seres queridos.

## Integrantes

- Adán Alvarez
- Christopher Mendoza
- Alan Valenzuela

## Portafolio

https://geroxima.github.io/hci/

## Demo

https://geroxima.github.io/hci/demo/

Aplicación web funcional en `demo/` que cubre de punta a punta las 11 tareas del producto: registro de pacientes, creación y edición de rutinas (medicamento, control y quehacer), agenda del día y de la semana, registro de datos, ficha clínica, asignación de cuidadores, Super Asistente con retroalimentación y ajustes de accesibilidad.

- Es una SPA con enrutamiento por hash: no necesita build ni dependencias.
- Los datos son simulados (`js/data.js`, `js/api.js`) y se guardan en `localStorage`. Las llamadas tienen demora a propósito para mostrar estados de carga, y en **Ajustes → Demo** se puede forzar un error de red para ver los mensajes de error.
- El Super Asistente está simulado al 100 %: no usa claves de API. Cada respuesta comunica su nivel de confianza, aclara que no reemplaza la consulta médica y ofrece «¿Te sirvió?» con una salida hacia una persona.

Para correrla en local, desde la raíz del repositorio:

```sh
python3 -m http.server 8000
# abrir http://localhost:8000/demo/
```

## Organización del repositorio

`index.html` es el portafolio. `css/estilos.css` tiene los estilos. `img/` guarda las capturas y diagramas en WebP. `anexos/` reúne los materiales de trabajo que sirven como evidencia. `demo/` es la aplicación funcional descrita arriba.
