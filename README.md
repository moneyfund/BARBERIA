# FERRO — Barber Studio
Desarrollo XARCON TECH, web pública y panel de gestión.

## Páginas
- / — Catálogo de cortes, servicios, reservas y contacto.
- /admin — Agenda semanal, solicitudes, aprobación/rechazo, WhatsApp y jornada laboral.

## Modo demostración
No requiere instalación ni servidor de aplicación. Puede servirse como sitio estático; Vercel sirve admin.html en /admin mediante cleanUrls en vercel.json. Las citas y los horarios se conservan en localStorage del navegador. Utilizar únicamente datos de prueba; no hay una base compartida ni autenticación todavía. El formulario no confirma automáticamente la cita.

## Datos editables
config.js: marca, WhatsApp comercial (internacional), ubicación, moneda, horario.
data.js: servicios/cortes, precios y duraciones de referencia, disponibilidad y repositorio de datos local.
Las imágenes de estilos son referencias enlazadas a la fuente original; reemplazarlas por fotografías propias o autorizadas antes de la explotación comercial. Las imágenes de contexto son de Pexels. El botón público de WhatsApp comparte un mensaje si todavía no se ha configurado el número comercial.

## Siguiente paso: Firebase
Crear proyecto de Firebase y habilitar Firestore y autenticación (Google o correo). Implementar el adaptador de persistencia en data.js; modelos: appointments (datos personales privados), availability (bloques de horarios sin datos personales), settings (horario), admins (usuarios autorizados). Proteger /admin con Auth y reglas de Firestore que verifiquen rol de administrador. Para reservas, usar una transacción en un endpoint autorizado que valide las fechas, compruebe solapamientos y escriba disponibilidad y solicitud de forma atómica. No habilitar lecturas públicas de appointments. El cliente actual valida horarios y solapamientos solo dentro del navegador de demostración.
