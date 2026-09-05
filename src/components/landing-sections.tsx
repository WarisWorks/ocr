import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Camera, FileStack, Languages, LayoutTemplate, ShieldCheck, Wand2 } from "lucide-react";
import { useI18n, type TranslationKey } from "@/lib/i18n";

type Feature = { icon: typeof Languages; title: TranslationKey; body: TranslationKey };

const FEATURES: Feature[] = [
  { icon: Languages, title: "feature1Title", body: "feature1Body" },
  { icon: FileStack, title: "feature2Title", body: "feature2Body" },
  { icon: LayoutTemplate, title: "feature3Title", body: "feature3Body" },
  { icon: ShieldCheck, title: "feature4Title", body: "feature4Body" },
];

const STEPS = [
  { icon: Camera, title: "step1Title", body: "step1Body" },
  { icon: Wand2, title: "step2Title", body: "step2Body" },
  { icon: LayoutTemplate, title: "step3Title", body: "step3Body" },
] as const;

const FAQS = [
  { q: "faq1Q", a: "faq1A" },
  { q: "faq2Q", a: "faq2A" },
  { q: "faq3Q", a: "faq3A" },
] as const;

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-6 text-center sm:mb-8">
      <div className="ikat-band mx-auto mb-5 w-56 opacity-60" aria-hidden />
      <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
      {subtitle && (
        <p className="mx-auto mt-2 max-w-lg text-pretty text-sm text-muted-foreground">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function FeatureSection() {
  const { t } = useI18n();

  return (
    <section className="mt-14 sm:mt-20" id="features">
      <SectionHeading title={t("featuresTitle")} subtitle={t("featuresSubtitle")} />
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {FEATURES.map(({ icon: Icon, title, body }, index) => (
          <article
            key={title}
            className="glass lift fade-up rounded-2xl p-5 sm:p-6"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-lapis/15 to-saffron/20 text-lapis dark:text-primary">
              <Icon className="size-5" />
            </div>
            <h3 className="text-sm font-semibold sm:text-base">{t(title)}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const { t } = useI18n();

  return (
    <section className="mt-14 sm:mt-20" id="how-it-works">
      <SectionHeading title={t("howTitle")} subtitle={t("howSubtitle")} />
      <ol className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {STEPS.map(({ icon: Icon, title, body }, index) => (
          <li
            key={title}
            className="glass brand-ring fade-up relative overflow-hidden rounded-2xl p-5 sm:p-6"
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -end-2 -top-3 text-6xl font-bold leading-none text-foreground/[0.05]"
            >
              {index + 1}
            </span>
            <Icon className="mb-3 size-5 text-saffron" />
            <h3 className="text-sm font-semibold sm:text-base">{t(title)}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FaqSection() {
  const { t } = useI18n();

  return (
    <section className="mt-14 sm:mt-20" id="faq">
      <SectionHeading title={t("faqTitle")} />
      <Accordion type="single" collapsible className="glass rounded-2xl px-4 sm:px-6">
        {FAQS.map(({ q, a }) => (
          <AccordionItem key={q} value={q} className="border-border/70 last:border-b-0">
            <AccordionTrigger className="text-start text-sm font-medium hover:no-underline sm:text-base">
              {t(q)}
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {t(a)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
