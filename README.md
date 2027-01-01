<div align="center">
  <img src=".github/resources/github-banner.svg" alt="Tarang Rian Banner" width="830">
</div>

<br />

# Tarang Rian ตารางเรียน

An academic course planning platform for browsing and scheduling general elective courses, built with React and TanStack Router.

## Add a Course

Students maintain the course list. To add or correct a course, follow [Add a course](docs/add-a-course.md).

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) 1.5.0 or later
- [Node.js](https://nodejs.org) 26 (see `.node-version`; 22.18+ and 24.11+ also work)

[Vite+](https://viteplus.dev) runs the tasks, checks, tests, and Git hooks. It installs with the other dependencies, so a global `vp` is optional.

### Installation

Install dependencies:

```bash
bun install
```

This also generates the course data and sets up the Git hooks.

### Development

Start the development server:

```bash
bun run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the web application.

## Project Structure

```
tarang-rian/
├── apps/
│   └── web/         # Frontend application (React + TanStack Router)
├── packages/
│   ├── config/      # Shared TypeScript configuration
│   └── env/         # Typed environment access
├── docs/adr/        # Architecture decisions
├── .vite-hooks/     # Git hooks
└── vite.config.ts   # Format, lint, type check, and staged file rules
```

## Available Scripts

- `bun run dev`: Start the web application in development mode
- `bun run check`: Check formatting, lint rules, and types
- `bun run fix`: Run the same checks and fix what can be fixed automatically
- `bun run check-types`: Check types only
- `bun run test`: Run all tests
- `bun run build`: Build all applications
- `bun run deploy:web`: Build and deploy the web application to Cloudflare

`test` and `build` are cached: when nothing they read has changed, Vite+ replays the last result. Run `bunx vp cache clean` to clear the cache.
