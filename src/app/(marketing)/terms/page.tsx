import { getTranslations } from "next-intl/server";
import { MarketingHeader } from "@/components/layout/marketing-header";

export default async function TermsPage() {
  const t = await getTranslations("legal");

  return (
    <div className="min-h-screen">
      <MarketingHeader />
      <article className="mx-auto max-w-3xl px-4 py-12 prose prose-neutral dark:prose-invert">
        <h1>{t("termsTitle")}</h1>
        <p>{t("notTaxAdvice")}</p>
        <p>{t("notPaymentInstitution")}</p>
        <p>{t("notFinancialAdvice")}</p>
        <p>
          By using CryptoLedger you acknowledge that tax calculations are
          estimates based on data you provide. Card on-ramp integrations (when
          available) are provided by third parties; funds are sent directly to
          your wallet and never held by CryptoLedger.
        </p>
      </article>
    </div>
  );
}
