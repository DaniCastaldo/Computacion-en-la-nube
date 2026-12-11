# Computacion-en-la-nube
Grupo:   
Antonela Lauria; C.I.:30.969.781  
Daniela Castaldo; C.I.: 30.906.448  
Mariadelia Finizola; C.I.: 30.693.341   
Violeta Semprúm; C.I.: 31.423.116  
Melanie Gamboa; C.I.:31.082.086  

SoyUCAB - Plataforma y Red Social Universitaria

El alcance de este proyecto abarca la creación de una plataforma segura donde estudiantes, egresados y profesores puedan registrarse y tener perfiles propios. La herramienta funciona como una red social interna que permite a la comunidad conectarse, seguirse e interactuar según sus intereses comunes. Además, facilita la vida académica al mostrar de forma clara qué tutores están disponibles, las materias que imparten y a qué facultad pertenecen. Un aspecto clave del sistema es que permite rastrear el éxito profesional de los egresados a través de un mapa interactivo que muestra en qué partes del mundo viven, junto con información sobre las empresas donde más trabajan. Por último, la plataforma cuenta con un espacio dedicado a registrar y destacar los premios y reconocimientos que recibe la comunidad universitaria año tras año.

Problemática que Resuelve:  
1.- Pérdida de contacto con egresados, debido a la dificultad de mantener un registro actualizado sobre la ubicación geográfica y la inserción laboral de sus graduados.  
2.- Limitada proyección y seguimiento del éxito profesional de los egresados ucabistas, debido a la falta de herramientas analíticas que muestren las principales empresas contratantes y el posicionamiento global de la comunidad universitaria.  
3.- Fragmentación de la información académica institucional, debido a la falta de un sistema unificado para consultar el catálogo de tutores activos del semestre, la oferta de asignaturas y la visualización de distinciones académicas por facultad.  

Funcionalidades principales: 
1.- Registro e inicio de sesión de miembros 
2.- Perfiles, portafolio, relaciones y grupos
3.- Publicaciones, interacciones, anuncios y encuestas
4.- Búsqueda avanzada
5.- Reportes: tutores, profesores, mapa de egresados, empresas y premios

Diagrama de arquitectura:  

<img width="3730" height="1925" alt="Diagrama en blanco - Página 4" src="https://github.com/user-attachments/assets/a7840236-62b5-46b1-be72-c153d3071f6f" />

<br><br>


| Capa | Tecnología | Servicio cloud | Modelo |
|---|---|---|---|
| Frontend | Vue 3 + Vite | Vercel | PaaS / hosting serverless |
| Backend / API | Node.js 18 + Express, en contenedor Docker | Render (Web Service) | PaaS (CaaS) |
| Persistencia | PostgreSQL (schema `soyucab`) | Supabase | DBaaS |
| Caché | Redis | Upstash | DBaaS / serverless |
| CI/CD | GitHub Actions + auto-deploy de Vercel y Render | GitHub | SaaS |
 
Flujo de una petición: El navegador carga el frontend desde Vercel, que llama por HTTPS a la API en Render. La API consulta primero Redis para los datos cacheables y si no están, se dirige a PostgreSQL en Supabase por una conexión SSL. 

# Despliegue en producción (Render)
Se realizó el despliegue del contenedor backend en la plataforma PaaS Render para su ejecución continua en la nube.
- **Plataforma:** Render (Web Service).
- **Runtime:** Docker (construido desde el Dockerfile en la carpeta `Backend-SoyUcab`).
- **Base de Datos:** Conexión remota activa con PostgreSQL en Supabase mediante TLS/SSL.
- **Endpoints de Verificación:**
  1. Estado del servicio (Health Check): https://soyucab-backend.onrender.com/api/health
  2. Catálogo de rutas de la API: https://soyucab-backend.onrender.com/api

## Observabilidad del backend

`GET /api/health` ejecuta `SELECT 1` en PostgreSQL con el mismo pool de conexiones que usa la API para acceder a Supabase. Devuelve `200 OK` con `database.status` igual a `ok` si la consulta responde, o `503 Service Unavailable` con `database.status` igual a `unavailable` si falla.

```powershell
curl.exe -i https://soyucab-backend.onrender.com/api/health
```

Respuesta de /api/health con HTTP 200 y conexión a Supabase confirmada:
<img width="3837" height="2224" alt="Screenshot 2026-12-10 235912" src="https://github.com/user-attachments/assets/f0171e3d-d429-4275-896d-9ffa6537b0f3" />


El backend registra cada respuesta HTTP completada como un evento JSON `http.request` con la hora (`timestamp`), el método (`method`), el patrón de la ruta (`route`), el código HTTP (`status`) y la duración en milisegundos (`durationMs`). Si falla la consulta del health check, también registra el evento `health.database_unavailable`.

Para verificarlo en producción, abre **Render → soyucab-backend → Logs → Live tail**, ejecuta el comando y busca la entrada `GET /api/health` con `status: 200` a la misma hora que la respuesta. Para la entrega, guarda el resultado del comando y la línea correspondiente del log.

# Despliegue del Frontend (Vercel)

El frontend de la aplicación se encuentra alojado y desplegado de manera continua mediante **Vercel** (PaaS/Serverless Hosting).

### Configuración e Integración
1. **Conexión al Repositorio:** Se vinculó el proyecto directamente con el repositorio de GitHub (`main` branch) para habilitar el despliegue automático ante nuevos cambios (Pipeline CI/CD).
2. **Directorio Raíz (Root Directory):** Se configuró la compilación apuntando al directorio `SoyUcab-Project/` donde reside el código del cliente.
3. **Dominio Público:** La interfaz web quedó disponible en producción a través del dominio generado por la plataforma:
   `https://computacion-en-la-nube-ten.vercel.app`

### Ajustes Técnicos Realizados
- **Compatibilidad de Rutas y Recursos (`Header.vue`):** Se corrigieron las referencias a URLs estáticas y rutas de imágenes en el componente `Header.vue` (`ffc96a2`) para cumplir con las políticas estrictas del motor de compilación y servidor estático de Vercel.
- **Integración Continua (CI/CD):** Cualquier commit o *pull request* integrado a la rama principal activa un build automatizado en Vercel que actualiza el entorno de producción en tiempo real.

## DBaaS Supabase

Se eligió trabajar con un DBaaS por el cero mantenimiento de servidores, no hay necesidad de instalar PostgreSQL o actualizar sistemas operativos. 
Backups automáticos con respaldos continuos. 
La nube garantiza que la base de datos se mantenga accesible sin caídas
Tiene una alta escalabilidad debido a que se puede aumentar la memoria o almacenamiento. 

En cuanto a supabase:
* No tiene vendor lock-in debido a que se puede descargar el .sql y migrarlo a otro servicio. 
* Maneja conexiones desde Node.js sin saturar la memoria. 
* Interfaz fácil de utilizar con baja curva de aprendizaje. 
* Plan gratuito ideal. 

## Contenerización (Docker)

Se creó un `Dockerfile` para empaquetar la API Backend (`Backend-SoyUcab`).

* **Imagen Base:** `node:18-alpine` (ligera y optimizada para producción).
* **Contenedor:** Aísla la ejecución del runtime Node.js, Express y sus dependencias.
* **Puertos:** Se expone el puerto `3000` (`EXPOSE 3000`), asociando las peticiones externas al proceso interno de Express.
* **Variables de Entorno:**
  * `PORT`: Puerto de escucha del servidor (3000 por defecto).
  * `NODE_ENV`: Entorno de producción (`production`).
  * `DATABASE_URL`: Inyectada en tiempo de ejecución para la conexión remota con Supabase (aislada del repositorio).
* **Ejecución local del contenedor:**
  ```bash
  docker build -t backend-soyucab .
  docker run -p 3000:3000 --env-file .env backend-soyucab
* **Verificar que está respondiendo:**
  1. Se abre el navegador web o Postman y se ingresa a: http://localhost:3000 (o la ruta de prueba de la API).
  2. Si responde, el contenedor está funcionando bien.
  3. Para ver los logs de lo que pasa dentro del contenedor, se puede usar: docker logs backend-container
  4. Para apagar el contenedor cuando se termine la prueba: docker stop backend-container

## Caché en Memoria con Redis (Upstash)
Para reducir la latencia de lectura del feed principal de publicaciones y disminuir la carga de consultas repetitivas sobre PostgreSQL en Supabase, se implementó una capa de caché distribuida utilizando **Redis** como servicio gestionado en la nube mediante **Upstash** (modelo DBaaS / Serverless).

### Arquitectura y Configuración
* **Proveedor:** Upstash Redis (conexión segura mediante TLS/SSL utilizando el protocolo `rediss://`).
* **Cliente en Node.js:** Paquete oficial `redis`, configurado en `Backend-SoyUcab/src/config/redis.js` mediante la variable de entorno `REDIS_URL`.
* **Tolerancia a fallos (Graceful Degradation):** Si el servicio de Redis llegara a estar temporalmente no disponible, el backend captura el error sin detener la aplicación y resuelve las peticiones directamente contra PostgreSQL.

### Estrategia Implementada: Patrón Cache-Aside
Se aplicó el patrón **Cache-Aside (Lazy Loading)** en el controlador de publicaciones (`Backend-SoyUcab/src/controllers/postController.js`) sobre la clave `soyucab:posts:home_feed`:

1. **Cache Hit:**
   * Al recibir una petición `GET /api/posts`, el servidor consulta primero la clave `soyucab:posts:home_feed` en Redis.
   * Si los datos existen en memoria, se devuelven directamente al cliente en formato JSON sin ejecutar consultas SQL en Supabase, reduciendo el tiempo de respuesta.
2. **Cache Miss:**
   * Si la clave no existe en Redis (primera consulta o tras expirar/invalidarse), el backend ejecuta la consulta en PostgreSQL, devuelve los resultados al cliente y almacena una copia serializada en Redis con un tiempo de expiración para evitar datos obsoletos indefinidos.
3. **Invalidación de Caché :**
   * Para garantizar la consistencia de los datos ante operaciones de escritura, cada vez que se crea (`POST /api/posts`) o elimina (`DELETE /api/posts/:email/:fecha`) una publicación, el controlador ejecuta `del('soyucab:posts:home_feed')`.
   * Esto fuerza a que la siguiente lectura regenere el caché con la información actualizada de la base de datos.

# CI/CD

**Archivo:** `.github/workflows/ci-cd.yml`
 
**Disparadores:** `push` y `pull request` a la rama `main`.
 
**Etapas:**

1. Checkout del código
2. Instalación de dependencias ('npm ci')
3. Despliegue:
   - **Frontend:** Vercel detecta el push a `main` y hace build y deploy automático (Root Directory: `SoyUcab-Project/`).
   - **Backend:** Render reconstruye la imagen desde el `Dockerfile` en `Backend-SoyUcab/` y la despliega.

## Pruebas Automatizadas y Seguridad (CI/CD)

El backend cuenta con una suite de pruebas automatizadas con **Jest** y **Supertest** (`Backend-SoyUcab/tests/`) que valida tanto la disponibilidad del servicio como sus controles de seguridad:

* **Pruebas Unitarias y Health Check (`tests/api.test.js`):**
  * Verificación de estado saludable (`200 OK`) y modo degradado (`503 Service Unavailable`) en `/api/health`.
  * Validación de endpoints de documentación (`/api`), manejo de rutas inexistentes (`404`) y filtros de búsqueda.
* **Pruebas de Seguridad (`tests/security.test.js`):**
  * Control de orígenes permitidos y bloqueados mediante **CORS**.
  * Presencia de cabeceras de protección HTTP con **Helmet**.
  * Bloqueo ante fuerza bruta y abuso de peticiones (`429 Too Many Requests`) mediante **Rate Limiting**.

### Ejecución local
```bash
cd Backend-SoyUcab
npm install
npm test
```

## Variables de entorno y secretos

Ninguna credencial está en el repositorio. Los archivos `.env` están ignorados en el `.gitignore` del backend y del frontend, y el repositorio incluye un `.env.example` con los nombres de las variables y valores de ejemplo. En el pipeline de GitHub Actions se usa una `DATABASE_URL` ficticia, porque las pruebas no se conectan a la base real.

| Variable | Dónde se usa | Dónde se configura |
|---|---|---|
| `DATABASE_URL` | Backend → Supabase | Render → Environment |
| `REDIS_URL` | Backend → Upstash Redis (`rediss://...`) | Render → Environment |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Backend → firma de tokens | Render → Environment |
| `ALLOWED_ORIGINS` | Backend → orígenes CORS permitidos (Vercel) | Render → Environment |
| `NODE_ENV` | Backend | Render → Environment (`production`) |
| `PORT` | Backend | Render (lo asigna la plataforma) |
| `RENDER` | Backend → activa `trust proxy` | Render (la define la plataforma) |
| `VITE_API_URL` | Frontend → URL de la API | Vercel → Environment Variables |


## Escalabilidad
 
### Componentes stateless y stateful
 
| Componente | Tipo | Por qué |
|---|---|---|
| Frontend (Vercel) | Stateless | Archivos estáticos servidos desde CDN. |
| API (Render) | Stateless | No guarda sesiones en memoria: cada petición trae lo necesario (el email del usuario) y el estado vive en la base. Se pueden levantar varias instancias iguales detrás de un balanceador. |
| PostgreSQL (Supabase) | Stateful | Es la fuente de verdad de todos los datos. |
| Redis (Upstash) | Stateful (volátil) | Guarda copias temporales; si se pierde, se reconstruye desde la base. |
 
### Cuellos de botella identificados
 
1. **Plan gratuito de Render:** el servicio se suspende tras un periodo sin tráfico y la primera petición después tarda en responder (*cold start*).
2. **Una sola instancia** del backend: todo el tráfico pasa por un único proceso.
3. **Conexiones a la base:** el plan gratuito de Supabase limita las conexiones simultáneas.
4. **Consultas pesadas:** la búsqueda avanzada usa un CTE recursivo para calcular grados de separación, que se encarece a medida que crece la red de relaciones.
5. **Reportes:** consultas con varios JOINs que se repiten mucho (mitigado con el caché).

### Propuesta ante alto tráfico
 
- **Backend:** pasar a un plan pago de Render y escalar horizontalmente a varias instancias. Es posible porque la API es stateless.
- **Base de datos:** subir el plan de Supabase, usar el pooler de conexiones en modo transacción, añadir índices en las columnas de búsqueda y relaciones, y considerar réplicas de solo lectura para los reportes.
- **Caché:** ampliar lo que se cachea y ajustar TTLs según el patrón de uso.
- **Archivos:** servir imágenes desde almacenamiento de objetos con CDN, no desde la API.
- **Frontend:** Vercel ya distribuye el contenido estático por CDN global.
 
