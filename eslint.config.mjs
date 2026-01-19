import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  // 기본 ignore 설정
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
  ]),
  {
    rules: {
      // console.log 경고
      "no-console": ["warn", { allow: ["warn", "error"] }],
      // 사용하지 않는 변수 경고
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_" },
      ],
      // any 사용 경고
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
]);

export default eslintConfig;
