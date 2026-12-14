# Contributing to `egypt-kit`

Thanks for your interest in contributing! Pull requests, bug reports, and feature ideas are very welcome.

## Getting Started

```bash
git clone https://github.com/B0lll0/egypt-kit.git
cd egypt-kit
npm install
npm test
```

## Development Scripts

- `npm run typecheck` — Run strict TypeScript type checking
- `npm test` — Run all unit tests with Vitest
- `npm run test:watch` — Watch mode for local development
- `npm run build` — Build ESM, CommonJS, and `.d.ts` bundles via `tsup`

## Guidelines

1. Keep runtime dependencies at **zero**.
2. Add or update unit tests in `tests/` for every bug fix or new feature.
3. Preserve full TypeScript strictness (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
4. Ensure `npm run typecheck && npm test && npm run build` passes before opening a PR.
