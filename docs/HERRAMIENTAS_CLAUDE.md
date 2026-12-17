# Herramientas de Claude Code para este proyecto

Configuración compartida de plugins, servidores MCP y skills que usa Claude Code al
desarrollar la web de CLUB PÁDEL LA RODA. Está versionada en el repositorio para que
funcione igual en el ordenador del propietario y en las sesiones de Claude Code en la nube.

## Qué hay instalado

| Herramienta | Tipo | Para qué sirve | Dónde se configura |
|---|---|---|---|
| frontend-design (Anthropic) | Plugin | Diseño de interfaz propio, sin aspecto de plantilla | `.claude/settings.json` |
| Playwright (Microsoft) | Plugin con MCP | Abrir la web, capturas móvil/escritorio, probar flujos | `.claude/settings.json` |
| Context7 (Upstash) | Plugin con MCP | Documentación actual de Next.js, Tailwind, shadcn, Supabase | `.claude/settings.json` |
| typescript-lsp (Anthropic) | Plugin | Análisis de código TypeScript | `.claude/settings.json` |
| security-guidance (Anthropic) | Plugin | Revisión de seguridad de los cambios | `.claude/settings.json` |
| shadcn | MCP | Buscar y añadir componentes de shadcn/ui | `.mcp.json` |
| next-devtools (Vercel) | MCP | Errores, rutas y logs del servidor de desarrollo (Next.js 16+) | `.mcp.json` |
| Supabase | MCP remoto | Consultar esquema, documentación y avisos. **Solo lectura** | `.mcp.json` |
| vercel-react-best-practices | Skill | Reglas de rendimiento React/Next.js de Vercel | `.claude/skills/` |
| web-design-guidelines | Skill | Revisión de UI: accesibilidad, formularios, UX | `.claude/skills/` |

## Primer uso

1. Abre Claude Code en la carpeta del repositorio y acepta confiar en el proyecto.
2. Claude Code ofrecerá instalar los plugins del marketplace oficial `claude-plugins-official`. Acepta.
3. `typescript-lsp` necesita el servidor de lenguaje: `npm install -g typescript-language-server typescript`.
4. Supabase: al primer uso del MCP se abrirá el inicio de sesión de Supabase (OAuth). Elige la
   organización del club. No hace falta guardar ningún token en el repositorio.
5. Comprueba el estado con `/mcp` y `/plugin` dentro de Claude Code.

## Decisiones de seguridad

- El MCP de Supabase va en modo `read_only=true`. Las migraciones se escriben como archivos SQL en
  el repositorio y se aplican con la CLI de Supabase, no a través del MCP.
- Cuando exista el proyecto de Supabase, añadir `&project_ref=<ref>` a la URL en `.mcp.json` para
  limitar el acceso a ese proyecto.
- No se guarda ninguna clave ni token en estos archivos.

## Sesiones en la nube

La red del entorno en la nube solo permite ciertos dominios. Para usar Context7 y Supabase desde
ahí, el propietario debe permitir `mcp.context7.com`, `context7.com` y `mcp.supabase.com` en la
configuración de red del entorno.

## Pendiente para fases posteriores

- Chrome DevTools MCP para medir rendimiento (fase 9).
- Plugins oficiales de Resend, Stripe y Vercel cuando lleguen esas integraciones.

## Origen de las skills incluidas

Copiadas de [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills), commit
`18e8440f8e9eebe072fe1617bf19af957e942a97`, licencia MIT (Copyright (c) Vercel). Para
actualizarlas: `npx skills add vercel-labs/agent-skills` o volver a copiar las carpetas.
