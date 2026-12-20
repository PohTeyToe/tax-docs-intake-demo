// What each supported slip carries, in plain words, and where its amounts go on the return.
// Return lines come from the back of each CRA slip ("Report these amounts on your tax return").
import templatesJson from "../data/templates.json";

export type Form = "T4" | "T4A" | "T5";
export const RETURN_YEAR = 2026;

export interface BoxDef {
  code: string;
  label: string;
  line?: string; // return line, when the slip back names one
  lineLabel?: string;
  main?: boolean; // shown on the manual-entry fallback
}

export const FORM_NAMES: Record<Form, string> = {
  T4: "Statement of Remuneration Paid",
  T4A: "Statement of Pension, Retirement, Annuity, and Other Income",
  T5: "Statement of Investment Income",
};

export const PLAIN_NAMES: Record<Form, string> = {
  T4: "Employment income slip",
  T4A: "Pension and other income slip",
  T5: "Investment income slip",
};

export const BOXES: Record<Form, BoxDef[]> = {
  T4: [
    { code: "14", label: "Employment income", line: "10100", lineLabel: "Employment income", main: true },
    { code: "22", label: "Income tax deducted", line: "43700", lineLabel: "Tax already deducted", main: true },
    { code: "16", label: "CPP contributions", line: "30800", lineLabel: "CPP contributions", main: true },
    { code: "16A", label: "Second CPP contributions", line: "22215", lineLabel: "Second CPP contributions" },
    { code: "17", label: "QPP contributions", line: "30800", lineLabel: "CPP contributions" },
    { code: "17A", label: "Second QPP contributions", line: "22215", lineLabel: "Second CPP contributions" },
    { code: "18", label: "EI premiums", line: "31200", lineLabel: "EI premiums", main: true },
    { code: "20", label: "RPP contributions", line: "20700", lineLabel: "Pension plan deduction" },
    { code: "24", label: "EI insurable earnings" },
    { code: "26", label: "CPP pensionable earnings" },
    { code: "44", label: "Union dues", line: "21200", lineLabel: "Union dues" },
    { code: "46", label: "Charitable donations" },
    { code: "52", label: "Pension adjustment", line: "20600", lineLabel: "Pension adjustment" },
    { code: "55", label: "PPIP premiums" },
    { code: "56", label: "PPIP insurable earnings" },
  ],
  T4A: [
    { code: "016", label: "Pension", line: "11500", lineLabel: "Pension income", main: true },
    { code: "018", label: "Lump-sum payments", line: "13000", lineLabel: "Other income" },
    { code: "020", label: "Self-employed commissions", line: "13899", lineLabel: "Commission income" },
    { code: "022", label: "Income tax deducted", line: "43700", lineLabel: "Tax already deducted", main: true },
    { code: "024", label: "Annuities" },
    { code: "028", label: "Other income", line: "13000", lineLabel: "Other income" },
    { code: "048", label: "Fees for services", lineLabel: "Business income" },
  ],
  T5: [
    { code: "24", label: "Eligible dividends paid" },
    { code: "25", label: "Eligible dividends, taxable", line: "12000", lineLabel: "Taxable dividends", main: true },
    { code: "26", label: "Dividend tax credit (eligible)", line: "40425", lineLabel: "Dividend tax credit", main: true },
    { code: "10", label: "Other dividends paid" },
    { code: "11", label: "Other dividends, taxable", line: "12000", lineLabel: "Taxable dividends" },
    { code: "12", label: "Dividend tax credit (other)", line: "40425", lineLabel: "Dividend tax credit" },
    { code: "13", label: "Interest", line: "12100", lineLabel: "Interest and investment income", main: true },
    { code: "14", label: "Other income from Canadian sources", line: "12100", lineLabel: "Interest and investment income" },
    { code: "15", label: "Foreign income", line: "12100", lineLabel: "Interest and investment income" },
    { code: "16", label: "Foreign tax paid", line: "40500", lineLabel: "Foreign tax credit" },
    { code: "17", label: "Royalties from Canadian sources", line: "12100", lineLabel: "Interest and investment income" },
    { code: "18", label: "Capital gains dividends", line: "17400", lineLabel: "Capital gains (Schedule 3)" },
  ],
};

export function boxDef(form: Form, code: string): BoxDef | undefined {
  return BOXES[form].find((b) => b.code === normCode(form, code));
}

export function normCode(form: Form, code: string): string {
  const c = code.trim().toUpperCase().replace(/^0+(?=\d)/, "");
  if (form === "T4A") return c.padStart(3, "0");
  return c;
}

export interface TemplateWidget {
  full: string;
  leaf: string;
  key: string;
  label: string;
  type: string;
  rect: [number, number, number, number];
}
export interface Template {
  file: string;
  page: [number, number];
  pitch: number;
  slipBox: [number, number, number, number];
  widgets: TemplateWidget[];
  anchors: { word: string; rect: number[] }[];
  words: { t: string; r: [number, number, number, number] }[];
  otherAll: { copy: number; full: string; leaf: string; label: string; rect: [number, number, number, number] }[];
}
export const TEMPLATES = templatesJson as unknown as Record<Form, Template>;

export const CRA_LINKS: Record<Form, string> = {
  T4: "https://www.canada.ca/en/revenue-agency/services/forms-publications/forms/t4.html",
  T4A: "https://www.canada.ca/en/revenue-agency/services/forms-publications/forms/t4a.html",
  T5: "https://www.canada.ca/en/revenue-agency/services/forms-publications/forms/t5.html",
};
