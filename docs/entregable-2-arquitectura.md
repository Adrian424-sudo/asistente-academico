# Entregable 2: Arquitectura de la aplicación web inteligente
**Proyecto:** Asistente virtual académico

## 1. Descripción general de la arquitectura
La aplicación sigue una arquitectura cliente-servidor ligera pensada para separarse limpiamente entre interfaz de usuario, lógica de backend/optimización y consumo de la API de inteligencia artificial:

- **Frontend (`src/frontend`):** Interfaz web responsiva con chat interactivo, botones de consulta rápida y manejo de estados (cargando, error, respuesta).
- **Backend (`src/backend`):** Servidor API que recibe las consultas del usuario, aplica optimizaciones (caché simple, límite de tokens y *system prompt* con `datos-academicos.json`) y consulta el modelo de IA sin exponer la `API_KEY` en el navegador.
- **Modelo de IA:** Servicio externo mediante API (por ejemplo, Gemini API) encargado de generar respuestas contextualizadas sobre materias, horarios y servicios escolares.

## 2. Diagrama de flujo (Mermaid)
```mermaid
flowchart LR
    U[Usuario en Navegador] -->|1. Envía consulta HTTP POST| FE[Frontend Web]
    FE -->|2. JSON: mensaje e historial corto| BE[Backend API]
    BE -->|3. Revisa caché y carga contexto| KB[(datos-academicos.json)]
    BE -->|4. Petición con system prompt + API Key| IA[Modelo de IA vía API]
    IA -->|5. Respuesta generada| BE
    BE -->|6. Respuesta optimizada y logs| FE
    FE -->|7. Muestra respuesta en chat| U