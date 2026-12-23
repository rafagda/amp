# Contribuir

Fuente única de verdad para personas y agentes. El [README](README.md) describe el proyecto y el arranque local.

## Criterio

Mantén el código, los assets, las dependencias y la documentación lo más simples, finos y ligeros posible. Evita abstracciones y peso innecesarios.

## Build y verificación

Requisitos: Hugo 0.163.1 extended y Node.js 22 (igual que CI).

```bash
npm ci
hugo --minify --cleanDestinationDir --ignoreCache
test -f dist/.htaccess
grep -q "Strict-Transport-Security" dist/.htaccess
```

La salida queda en `dist/`. Vista previa: `hugo server -D` → http://localhost:1313/

## Flujo de trabajo

1. Crea una rama de feature desde `master`.
2. Abre un pull request contra `master`.
3. El merge requiere el check `build` y una review.
4. Borra la rama head después del merge.

Un push a `master` construye y despliega el sitio (`.github/workflows/deploy.yml`).

## Commits y títulos de PR

Usa [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `perf:`, `ci:`, etc.

## Releases

Crea un GitHub Release por cada cambio mergeado en `master`.
