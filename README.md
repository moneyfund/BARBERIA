# FERRO OS — SaaS vertical de barberías | XARCON TECH

## Arquitectura
La web inicial de la competencia se conserva en `/studio` y su panel anterior en `/legacy-admin` (demostración local). FERRO OS tiene tres experiencias nuevas y un frontend sin dependencias de renderizado:
- `/`: web comercial, productos y tres planes.
- `/dashboard` (también `/admin`): entrada directa al espacio autorizado, onboarding, panel operativo con agenda, solicitudes, CRM derivado de reservas, servicios, equipo, sucursales, ingresos, personalización, jornada, membresías y accesos.
- `/shop?slug=ferro`: sitio público por tenant (catálogo, servicios, profesional, fecha, hora y solicitud). El slug se puede compartir cuando el servicio está conectado a Firebase.
- `/control`: superadministración XARCON; directorio de negocios, planes y estado, MRR nominal, solicitudes de cambios manuales. No lee expedientes de clientes.
- `/api/ferro?action=...`: función Vercel con Firebase Admin. El cliente no recibe secretos ni escribe directamente en Firestore.
- `saas/model.js`: modelo compartido, planes, validación, agenda y reglas de estados.
- `saas/client.js`: adaptador Firebase + demostración local independiente.
- `firestore.rules`: reglas cliente deny-all; todo acceso se valida en la API con ID tokens y roles de tenant.

## Ejecutar
Node 24.x (fijado en package.json).
```bash
npm ci
npm test
npm run build
npm run dev
```
Abra http://localhost:4173 . Si ninguna variable de Firebase está configurada, permite demostrar el flujo con datos ficticios locales. Si hay configuración parcial, falla con un mensaje (no cae silenciosamente a demo). El build copia únicamente los recursos web a dist; la función queda en api/.

## Activar Firebase de verdad
1. Crear un proyecto Firebase dedicado exclusivamente a FERRO OS. Crear Firestore en modo producción y activar Firebase Authentication con Google. Añadir el dominio real de Vercel a Authorized domains. No reutilizar la base de ACOS/XARCON.
2. Crear una app web Firebase y copiar los valores de proyecto/API key/authDomain/appId a las variables de Vercel (ver `.env.example`).
3. Crear una cuenta de servicio con permisos mínimos suficientes para Firestore y verificación/revocación de Auth. Guardar el correo y la clave privada solo como variables sensibles de Vercel. **Nunca pegar la clave en el chat ni en Git.** Si usas un JSON, extraer client_email y private_key localmente. La API normaliza los saltos de línea escapados de la clave.
   En Vercel Production configurar también `NODE_OPTIONS=--experimental-require-module` (opción documentada por Vercel para compatibilidad del módulo ESM `jose` con `jwks-rsa` en Firebase Admin 14.x); no es una credencial.
4. Publicar `firestore.rules` del repositorio en el proyecto dedicado. Regla de acceso directo: denegar al cliente; no abrir lecturas públicas de los datos privados. La API Admin valida los roles.
5. Habilitar Cloud Storage en el mismo proyecto Firebase y publicar `storage.rules` (acceso directo denegado). Dar a la cuenta de servicio permisos de objetos sobre ese bucket. La API usa el bucket predeterminado `PROJECT_ID.firebasestorage.app` o el legado `PROJECT_ID.appspot.com`; si tiene un nombre distinto, configurar `FERRO_FIREBASE_STORAGE_BUCKET` en Vercel. La subida valida sesión, rol, suscripción, tipo de archivo y tamaño; cada negocio guarda imágenes en `tenants/{slug}/public/`. Solo subir material autorizado destinado al sitio público. Las imágenes usan URLs de descarga públicas con token; no usar para expedientes privados. Desplegar de nuevo. Acceder con Google a /dashboard y crear un negocio de prueba usando datos ficticios. Verificar que /api/ferro?action=config devuelve mode=live. Registrar una cita desde otro navegador, aprobarla y comprobar el bloqueo de disponibilidad.
6. Crear manualmente `platformAdmins/{UID}` en Firestore, con `active: true` (booleano), solo para el usuario titular de XARCON. El UID debe obtenerse de Authentication después de que haya iniciado sesión. No habilitar autoasignación. /control se autoriza en el servidor mediante ese documento.
7. Antes de tráfico comercial: activar App Check web reCAPTCHA Enterprise en Firebase, configurar FERRO_APP_CHECK_SITE_KEY y comprobar reservas legítimas. Activar TTL de Firestore para collection group `rate`, campo expiresAt, y presupuestos/alertas de consumo. Configurar firewall/rate limit del dominio y logs sin PII. Revisar protección de datos, privacidad, consentimiento, retención y derechos de imagen, y pruebas de aislamiento en entorno de staging.

## Datos
- tenants/{slug}: identidad, plan, estado y fecha de prueba, sucursales, profesionales, servicios y horarios.
- tenants/{slug}/members/{uid}: owner, manager o barber; un profesional solo recibe sus propias citas.
- tenants/{slug}/appointments/{id}: PII y fechas, servicio y precio histórico, estado. El navegador público jamás recibe estos documentos.
- tenants/{slug}/locks/{barberId_date}: intervalos reservados; transacción atómica para comprobar solapamiento y crear cita. Cancelar/rechazar libera; completada mantiene la ocupación histórica. Se reserva también con solicitud pendiente.
- tenants/{slug}/rate/{key}: límites iniciales por IP y teléfono, hashes y TTL.
- tenants/{slug}/audit/{id}: actividad operativa (actor, acción, fecha, IDs; no notas privadas).
- users/{uid}/workspaces/{slug}: índice privado de membresías.
- invites/{hash}: token con vencimiento y correo autorizado, aceptado una sola vez con Google verificado. Solo el titular puede invitar y revocar.
- platformAdmins/{uid}: alta manual restringida al titular de plataforma.
- El panel comercial abre el espacio propio y solo ofrece un selector si existen varias membresías activas autorizadas; XARCON conserva el directorio exclusivamente en /control. No hay listado público de tenants; la ruta pública solo devuelve información de marketing y horarios disponibles del slug indicado.

## Planes
Essential USD 15: un profesional y una sucursal. Professional USD 29: hasta ocho profesionales y una sucursal. Elite USD 49: hasta treinta profesionales y cinco sucursales. Alta inicial en prueba de 14 días, con hasta tres negocios por cuenta. La plataforma puede activar, vencer, suspender y modificar planes manualmente. El endpoint comprueba límites para profesionales/sucursales; no se permite degradar un negocio que excede los límites.

## Próximos pasos para Astra
- Integrar proveedor de pago viable para Nicaragua (suscripción USD, webhooks verificados, idempotencia, facturación real, reintentos, grace periods, cancelación y conciliación). **Actualmente no se cobran tarjetas ni se emiten facturas.** MRR nominal no es un total cobrado.
- Configurar App Check y pruebas en staging con Firebase Emulator/Firestore real para aislamiento, simultaneidad, invitación y revocación. Las pruebas unitarias y de demostración no equivalen a un pentest.
- Dominios propios con verificación DNS y mapeo de tenant, SSL. Hoy se usa `/shop?slug=`; no se crean subdominios ni se asignan DNS automáticamente.
- Las cargas directas optimizan raster en el navegador, validan autorización y límites en servidor y permiten URL HTTPS como alternativa. Falta una política de eliminación de imágenes sustituidas y pruebas con el bucket real. Las fotos Pexels son ilustrativas, no representan locales reales. En el diseño legado hay referencias externas de estilos, verificar autorización comercial antes de reutilizarlo.
- Recordatorios automáticos, notificaciones de citas, horarios específicos por profesional/sucursal, descansos y excepciones feriados. Hoy jornada común por tenant, capacidad simultánea independiente por profesional, confirmación manual y mensajes WhatsApp iniciados por usuario.
- Añadir paginación de reportes/CRM, histórico superior a 90 días y búsqueda de plataforma a escala; la API limita a 1.000 citas por consulta y 500 negocios en control. El panel usa 90 días previos y 60 futuros por defecto. Tiempo local Managua.
- Implementar impuestos/contabilidad, copias de seguridad, eliminación/exportación de datos y política de retención antes de procesar PII real.
- Revisar los límites de plan por módulo e incluir soporte comercial; los límites de profesionales/sucursales ya se aplican en servidor.

## Experiencia de uso y recursos visuales
- Navegación inferior en pantallas pequeñas, menú de módulos complementarios, tablas en tarjetas, agenda en vista de citas u horarios y confirmación de reservas en dos pasos.
- La ruta `/shop?preview=1` es un catálogo explícitamente ilustrativo. No envía reservas ni altera Firestore.
- Fotografías de referencia de [Pexels](https://www.pexels.com/license/), servidas localmente desde `assets/` para mejorar disponibilidad y rendimiento: 1836983, 4730937, 5853394, 7518746, 34865582, 7447132, 19287848, 5568407, 4625641, 7697364 (corte infantil, RDNE Stock project) y 7447152 (corte con tijera, Gustavo Fring). No representan negocios, clientes ni empleados reales de FERRO. Las URLs de fotografías personalizadas de cada negocio se conservan.
- Instrument Serif, DM Sans y Manrope se sirven desde `assets/fonts/` junto con sus licencias OFL. La introducción se acorta al volver a una página en la misma pestaña. Con movimiento reducido se omiten la introducción y los desplazamientos decorativos.
