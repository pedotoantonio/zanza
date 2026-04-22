// Type definitions for @zanza/config

declare module '@zanza/config' {
  interface ConfigPaths {
    eslint: {
      base: string;
      react: string;
      nest: string;
    };
    typescript: {
      base: string;
      react: string;
      nest: string;
    };
    tailwind: string;
  }

  export const paths: ConfigPaths;
}

declare module '@zanza/config/eslint/base' {
  const config: import('eslint').Linter.Config;
  export = config;
}

declare module '@zanza/config/eslint/react' {
  const config: import('eslint').Linter.Config;
  export = config;
}

declare module '@zanza/config/eslint/nest' {
  const config: import('eslint').Linter.Config;
  export = config;
}

declare module '@zanza/config/tailwind' {
  const preset: import('tailwindcss').Config;
  export = preset;
}
