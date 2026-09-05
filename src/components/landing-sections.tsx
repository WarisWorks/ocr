import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Camera, FileStack, Languages, LayoutTemplate, ShieldCheck, Wand2 } from "lucide-react";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Tile = { icon: typeof Languages; title: TranslationKey; body: TranslationKey };

const FEATURES: Tile[] = [
  { icon: Languages, title: "feature1Title", body: "feature1Body" },
  { icon: FileStack, title: "feature2Title", body: "feature2Body" },
  { icon: LayoutTemplate, title: "feature3Title", body: "feature3Body" },
  { icon: ShieldCheck, title: "feature4Title", body: "feature4Body" },
];

/* Asymmetric bento: a wide lead tile, two squares, then a wide closer. */
const FEATURE_SPANS = [
  "sm:col-span-3 lg:col-span-3 lg:row-span-2",
  "sm:col-span-3 lg:col-span-3",
  "sm:col-span-3 lg:col-span-2",
  "sm:col-span-3 lg:col-span-4",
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

/**
 * Left-aligned section head: an ikat rule and section index, then the
 * oversized title. The index is a numeral rather than a word so it needs
 * no translation and reads the same in every script.
 */
function SectionHead({
  index,
  title,
  subtitle,
}: {
  index: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-8 sm:mb-12">
      <div className="mb-4 flex items-center gap-3">
        <span className="ikat-rule w-14 rounded-full" aria-hidden />
        <span className="eyebrow" aria-hidden dir="ltr">
          {index}
        </span>
      </div>
      <h2 className="display-lg max-w-2xl text-balance">{title}</h2>
      {subtitle && (
        <p className="mt-4 max-w-xl text-pretty text-base text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}

export function FeatureSection() {
  const { t } = useI18n();

  return (
    <section className="mt-20 sm:mt-32" id="features">
      <SectionHead index="01 / 03" title={t("featuresTitle")} subtitle={t("featuresSubtitle")} />
      <div className="grid auto-rows-[minmax(11rem,auto)] grid-cols-1 gap-3 sm:grid-cols-6 sm:gap-4">
        {FEATURES.map(({ icon: Icon, title, body }, index) => (
          <article
            key={title}
            className={cn(
              "tile fade-up flex flex-col justify-between rounded-3xl p-6 sm:p-8",
              FEATURE_SPANS[index],
            )}
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <Icon className="size-6 text-ember dark:text-saffron" />
            <div className="mt-8">
              <h3 className="display text-xl sm:text-2xl">{t(title)}</h3>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
                {t(body)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const { t } = useI18n();

  return (
    <section className="mt-20 sm:mt-32" id="how-it-works">
      <SectionHead index="02 / 03" title={t("howTitle")} subtitle={t("howSubtitle")} />
      <ol className="grid gap-8 sm:grid-cols-3 sm:gap-10">
        {STEPS.map(({ icon: Icon, title, body }, index) => (
          <li
            key={title}
            className="fade-up border-t-2 border-foreground pt-5"
            style={{ animationDelay: `${index * 90}ms` }}
          >
            <div className="flex items-start justify-between gap-4">
              <Icon className="mt-1 size-5 text-ember dark:text-saffron" />
              <span className="numeral text-7xl leading-none sm:text-8xl" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="display mt-5 text-xl sm:text-2xl">{t(title)}</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function FaqSection() {
  const { t } = useI18n();

  return (
    <section className="mt-20 sm:mt-32" id="faq">
      <SectionHead index="03 / 03" title={t("faqTitle")} />
      <Accordion type="single" collapsible className="border-t border-foreground/20">
        {FAQS.map(({ q, a }) => (
          <AccordionItem key={q} value={q} className="border-b border-foreground/20">
            <AccordionTrigger className="display py-6 text-start text-lg hover:no-underline sm:text-2xl">
              {t(q)}
            </AccordionTrigger>
            <AccordionContent className="max-w-2xl pb-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t(a)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
