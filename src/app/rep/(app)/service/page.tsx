import type { Metadata } from "next";
import { ClaimDesk } from "@/components/rep/claim-desk";
import { PageHeader } from "@/components/rep/ui";
import { getToolkit, getViewer, listClaims } from "@/lib/rep/data";

export const metadata: Metadata = { title: "Service" };

export default async function ServicePage() {
  const [claims, toolkit, viewer] = await Promise.all([listClaims(), getToolkit(), getViewer()]);

  return (
    <>
      <PageHeader
        eyebrow={viewer.territory}
        title="Service"
        description="Damage, missing parts and warranty. The faster a claim is in, the faster the replacement ships."
      />
      <ClaimDesk claims={claims} accounts={toolkit.accounts} />
    </>
  );
}
