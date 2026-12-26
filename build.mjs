// Builds dist/: the component for browsers and the empty place for servers, each as an ES module and as CommonJS, and the
// door for Server Components.
import { build } from "esbuild";
import path from "node:path";
const root = import.meta.dirname;
await Promise.all(["index", "server", "boundary"].flatMap((name) => [["esm", "mjs"], ["cjs", "js"]].map(([format, end]) => build({
  entryPoints: [path.join(root, `src/${name}.js`)], outfile: path.join(root, `dist/${name}.${end}`), format, bundle: true, packages: "external", target: "es2020", banner: { js: '"use client";' }, logLevel: "warning",
}))));
