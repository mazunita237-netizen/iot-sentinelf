export interface Theme {
  name: string;
  label: string;
  icon: string;
  description: string;
  colorScheme: 'light' | 'dark';
  swatches: string[]; // [bg, card, primary, success]
  variables: Record<string, string>;
}
