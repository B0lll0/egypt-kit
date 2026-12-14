# egypt-kit

Zero-dependency TypeScript toolkit for Egyptian & Arabic web and Node.js apps:

- **Egyptian National ID (`الرقم القومي`)**: Validate 14-digit IDs, extract birth date, age, adult status, gender, and governorate (all 27 governorates + `88` Outside Egypt), with Arabic-Indic digit support and masking.
- **Egyptian Phone Numbers**: Validate, detect carrier (`Vodafone`, `e&`, `Orange`, `WE`), distinguish WE mobiles (`015` + 8 digits) from 10th of Ramadan landlines (`015` + 7 digits), parse all Egyptian landline area codes, and format to E.164 / local / readable styles.
- **Arabic Text & Numerals**: Convert between Western (`0-9`) and Arabic-Indic (`٠-٩`) / Persian (`۰-۹`) digits, strip tashkeel & tatweel, normalize Arabic text for search/indexing, and detect Arabic script.
- **Egyptian Pounds (EGP)**: Consistent formatting and parsing for English (`1,250.50 EGP`) and Arabic (`١٬٢٥٠٫٥٠ ج.م`).

Dual **ESM + CommonJS**, tree-shakeable subpath exports, strict TypeScript types, and **0 runtime dependencies**.

---

## Installation

```bash
npm install egypt-kit
```

```bash
pnpm add egypt-kit
# or
yarn add egypt-kit
```

---

## Quick Start

### 1. Egyptian National ID

```ts
import { parseNationalId, isValidNationalId, maskNationalId } from 'egypt-kit';
// Or tree-shakeable subpath import:
// import { parseNationalId } from 'egypt-kit/national-id';

const result = parseNationalId('29901150101234');

if (result.valid) {
  console.log(result.data.birthDateISO);       // "1999-01-15"
  console.log(result.data.governorate.nameEn); // "Cairo"
  console.log(result.data.governorate.nameAr); // "القاهرة"
  console.log(result.data.gender);             // "male"
  console.log(result.data.age);                // e.g. 27
  console.log(result.data.isAdult);            // true
} else {
  console.error(result.errorCode, result.error);
}

// Supports Arabic-Indic digits and spaces/hyphens
isValidNationalId('٣٠٥١٠٢٠ ٠٢ ٠١٢٤ ٩'); // true

// Mask for safe UI / logging
maskNationalId('29901150101234'); // "2990115****234"
```

### 2. Egyptian Phone Numbers (Mobile & Landline)

```ts
import {
  parseEgyptianPhone,
  isValidEgyptianMobile,
  formatEgyptianPhone,
  getMobileCarrier,
} from 'egypt-kit';
// Or: import { parseEgyptianPhone } from 'egypt-kit/phone';

parseEgyptianPhone('010-1234-5678');
// {
//   type: 'mobile',
//   carrier: 'Vodafone',
//   prefix: '010',
//   local: '01012345678',
//   e164: '+201012345678',
//   international: '+20 10 1234 5678',
//   readable: '010 1234 5678'
// }

getMobileCarrier('+20 11 9876 5432');         // "e&"
formatEgyptianPhone('٠١٢١٢٣٤٥٦٧٨', 'e164');   // "+201212345678"
isValidEgyptianMobile('01512345678');         // true (WE mobile)
parseEgyptianPhone('0223456789')?.area;       // { code: '02', nameEn: 'Cairo & Giza', ... }
```

### 3. Arabic Text & Digits

```ts
import {
  normalizeArabic,
  stripTashkeel,
  stripTatweel,
  toArabicDigits,
  toWesternDigits,
  hasArabic,
  isArabicOnly,
} from 'egypt-kit';
// Or: import { normalizeArabic } from 'egypt-kit/arabic';

normalizeArabic('أَحْمَدُ إِبْرَاهِيمَ القَاهِرَةُ ١٢٣');
// "احمد ابراهيم القاهره 123"

stripTashkeel('مَرْحَباً بِكُمْ'); // "مرحبا بكم"
stripTatweel('القاهــــرة');       // "القاهرة"
toArabicDigits('2026');            // "٢٠٢٦"
toWesternDigits('٢٠٢٦');           // "2026"
hasArabic('Hello مصر');            // true
isArabicOnly('مرحباً بكم');        // true
```

### 4. Egyptian Currency (EGP)

```ts
import { formatEGP, parseEGP } from 'egypt-kit';
// Or: import { formatEGP, parseEGP } from 'egypt-kit/currency';

formatEGP(1250.5);                                // "1,250.50 EGP"
formatEGP(1250.5, { locale: 'ar' });              // "١٬٢٥٠٫٥٠ ج.م"
formatEGP(500, { symbol: 'LE', decimals: 0 });    // "500 LE"

parseEGP('1,250.50 EGP'); // 1250.5
parseEGP('١٬٢٥٠٫٥٠ ج.م'); // 1250.5
```

### Using with Zod (Next.js / React Hook Form / Express / NestJS)

```ts
import { z } from 'zod';
import { isValidNationalId, isValidEgyptianMobile, formatEgyptianPhone } from 'egypt-kit';

const registrationSchema = z.object({
  nationalId: z.string().refine(isValidNationalId, 'Invalid Egyptian National ID'),
  phone: z
    .string()
    .refine(isValidEgyptianMobile, 'Invalid Egyptian mobile number')
    .transform((val) => formatEgyptianPhone(val, 'e164')!),
});
```

---

## Subpath Exports

| Import Path | Contents |
| --- | --- |
| `egypt-kit` | All utilities and types |
| `egypt-kit/national-id` | National ID validation, parsing, governorates, masking |
| `egypt-kit/phone` | Mobile & landline validation, carrier detection, formatting |
| `egypt-kit/arabic` | Digit conversion, tashkeel/tatweel stripping, normalization, detection |
| `egypt-kit/currency` | EGP formatting and parsing |

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) to get started.

## License

MIT
