export function plural(n: number, one: string, many: string): string {
  return `${n} ${new Intl.PluralRules('pt-BR').select(n) === 'one' ? one : many}`;
}
