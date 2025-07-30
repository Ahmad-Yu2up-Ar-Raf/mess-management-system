import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  ...compat.config({
    extends: ['next'],
    rules: {
          "no-var": "off",
       "@typescript-eslint/no-explicit-any": "off",
                 "no-unused-vars": "off",
    "@typescript-eslint/no-unused-vars": "off",
    "no-unused-imports": "off",
    "react/no-unescaped-entities": "off",
      "@typescript-eslint/no-non-null-asserted-optional-chain": "off",
      "react-hooks/rules-of-hooks": "off",
      // "@typescript-eslint/ban-ts-comment": "off"
    },
  }),
];

export default eslintConfig;
