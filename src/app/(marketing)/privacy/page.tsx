import { getTranslations } from "next-intl/server";
import { MarketingHeader } from "@/components/layout/marketing-header";

export default async function PrivacyPage() {
  const t = await getTranslations("legal");

  return (
    <div className="min-h-screen">
      <MarketingHeader />
      <article className="mx-auto max-w-3xl px-4 py-12 prose prose-neutral dark:prose-invert">
        <h1>{t("privacyTitle")}</h1>
        <p>{t("notTaxAdvice")}</p>
        <p>{t("notPaymentInstitution")}</p>
        <p>{t("notFinancialAdvice")}</p>
        <p>
          CryptoLedger stores account data and transaction records you provide.
          We do not custody crypto assets. Payment flows are non-custodial:
          clients pay directly to your wallet address on-chain.
        </p>
      </article>
    </div>
  );
}
