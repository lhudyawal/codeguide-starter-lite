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
  {
    rules: {
      // Allow unescaped quotes in template strings (for Indonesian text)
      "react/no-unescaped-entities": "off",
      // Allow unused vars prefixed with _ (for future use)
      "@typescript-eslint/no-unused-vars": "off",
      // Allow any type for form data handling
      "@typescript-eslint/no-explicit-any": "off",
      // Allow loose type checking for form data
      "@typescript-eslint/no-inferrable-types": "off",
    },
  },
  {
    files: ["**/*.tsx"],
    rules: {
      "react/prop-types": "off",
    },
  },
];

export default eslintConfig;
