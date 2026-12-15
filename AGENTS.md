<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

## Общие требования:
- Не хардкодить глобальные цвета, шрифты, градиенты и другие design tokens: использовать `src/app/tokens.css`, `src/app/globals.css`; уникальные значения конкретного компонента писать в его `.css`.
- Стили css оформлять нормально: в столбик, не в одну строку. 
- Код оформлять нормально: в столбик, не в одну строку.
- При работе и изучении Sanity используй Sanity MCP.
- Используй Playwright MCP для изучения, тестирования внесённых изменений, проверки конечного результата выполненных задач и т. д. (при необходимости / уместности).

<!-- END:nextjs-agent-rules -->
