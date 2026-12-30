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
failed=0
for f in dist/tags/*/index.html dist/categories/*/index.html; do
  if grep -qE "No hay etiquetas disponibles aún|No hay categorías disponibles aún" "$f"; then
    echo "Empty taxonomy term page: $f"
    failed=1
  fi
done
test "$failed" -eq 0
```

La salida queda en `dist/`. Vista previa: `hugo server -D` → http://localhost:1313/

## Flujo de trabajo

1. Crea una rama de feature desde `master`.
2. Abre un pull request contra `master`.
3. El merge requiere el check `build` y una review.
4. Borra la rama head después del merge.

Un push a `master` construye y despliega el sitio (`.github/workflows/build.yml`): `lftp mirror --reverse --delete` sube `dist/` al document root y borra en el servidor lo que ya no está en el build. En pull requests del mismo repo el mismo mirror corre con `--dry-run` y deja el listado en el resumen del job. No borra ficheros del hosting que el build no genera: `google*.html`, `BingSiteAuth.xml`, `.well-known/`, `defaultsite/`, `logs/`, `log/`, `*.log`, `error_log`, `cgi-bin/`, `php.ini`, `.user.ini`, `.ftpquota`.

## Commits y títulos de PR

Usa [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `perf:`, `ci:`, etc.

## Releases

Crea un GitHub Release por cada cambio mergeado en `master`.
