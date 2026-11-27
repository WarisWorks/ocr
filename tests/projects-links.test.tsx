import { expect, mock, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { Locale } from "@/lib/i18n";

let locale: Locale = "en";
mock.module("@/lib/i18n", () => ({
  useI18n: () => ({ locale, t: (key: string) => key }),
}));
const { AppFooter } = await import("../src/components/app-footer");

for (const [language, path] of [
  ["en", "/en/projects"],
  ["ug", "/projects"],
  ["ja", "/projects"],
] as const) {
  test(`the footer links to Projects for the ${language} interface`, () => {
    locale = language;
    const html = renderToStaticMarkup(<AppFooter />);
    expect(html.match(/<a href="([^"]+)">Projects<\/a>/)?.[1]).toBe(`https://www.idirak.com${path}`);
    expect(html).toContain('<strong lang="ug" dir="rtl">');
  });
}
