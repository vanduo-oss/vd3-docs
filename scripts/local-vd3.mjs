/** Backwards-compatible wrapper: `node scripts/local-vd3.mjs stage|restore` stages the vd3 package. */
process.argv.push("vd3");
await import("./local-pkg.mjs");
