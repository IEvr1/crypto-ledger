import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";

export default async function LandingPage() {
  const t = await getTranslations("landing");
  const nav = await getTranslations("nav");
  const legal = await getTranslations("legal");

  const features = [
    { title: t("feature1Title"), desc: t("feature1Desc") },
    { title: t("feature2Title"), desc: t("feature2Desc") },
    { title: t("feature3Title"), desc: t("feature3Desc") },
    { title: t("feature4Title"), desc: t("feature4Desc") },
    { title: t("feature5Title"), desc: t("feature5Desc") },
  ];

  const plans = [
    { name: t("pricingFree"), desc: t("pricingFreeDesc"), highlight: false },
    { name: t("pricingPro"), desc: t("pricingProDesc"), highlight: false },
    { name: t("pricingTax"), desc: t("pricingTaxDesc"), highlight: false },
    { name: t("pricingBundle"), desc: t("pricingBundleDesc"), highlight: true },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,oklch(0.95_0.02_200),var(--background)_50%)]">
      <MarketingHeader />

      <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 text-center md:pt-24">
        <p className="animate-fade-up font-display text-sm uppercase tracking-[0.2em] text-primary">
          CryptoLedger
        </p>
        <h1 className="animate-fade-up-delay-1 font-display mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
          {t("headline")}
        </h1>
        <p className="animate-fade-up-delay-2 mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          {t("subheadline")}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button size="lg" asChild>
            <Link href="/register">{t("cta")}</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">{nav("login")}</Link>
          </Button>
        </div>
        <p className="mt-8 text-xs text-muted-foreground">
          {legal("notTaxAdvice")} {legal("notPaymentInstitution")}
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-xl border bg-card/60 p-6 backdrop-blur-sm">
              <div className="mb-3 flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="size-4" />
              </div>
              <h3 className="font-medium">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display mb-8 text-center text-3xl font-semibold">
          {t("pricingTitle")}
        </h2>
        <p className="mb-8 text-center text-sm text-muted-foreground">
          {t("pricingNote")}
        </p>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={plan.highlight ? "border-primary ring-1 ring-primary/30" : ""}
            >
              <CardHeader>
                <CardTitle className="text-lg">{plan.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{plan.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <div className="flex justify-center gap-4">
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
        </div>
      </footer>
    </div>
  );
}
