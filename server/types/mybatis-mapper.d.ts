declare module 'mybatis-mapper' {
  export function createMapper(files: string[]): void;
  export function getStatement(namespace: string, id: string): string;
}
