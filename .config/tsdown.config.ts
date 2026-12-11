import { defineConfig } from 'tsdown';

/** Shared base for every package's `tsdown.config.ts`, which adds its own `entry` and any options only it needs. */
export default defineConfig({
  format: ['esm'],
  dts: true,
  // Source maps help debugging from a checkout. Each package's `files` keeps them out of the npm tarball.
  sourcemap: true,
  clean: true,
  // Single ESM format + "type": "module" makes plain .js/.d.ts unambiguous.
  fixedExtension: false,
  // The build writes package.json's `exports`, and `bin` for a package that has one, from `entry`, so every
  // published `src/*.ts` file must be an entry.
  exports: true,
  // Fail the build if it would copy anything from node_modules, code or types, into the build output. tsdown would
  // otherwise copy in a dev dependency's types that a public type reaches, such as `@types/mdast`. So a package's
  // public types use only its production dependencies, or its own copy of a third-party type, checked with
  // `satisfies` in a test.
  deps: { onlyBundle: [] },
});
