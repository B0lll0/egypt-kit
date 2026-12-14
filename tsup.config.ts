import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'national-id': 'src/national-id.ts',
    phone: 'src/phone.ts',
    arabic: 'src/arabic.ts',
    currency: 'src/currency.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  splitting: false,
  target: 'es2022',
});
