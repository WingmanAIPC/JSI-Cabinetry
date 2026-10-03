import type { Metadata } from "next";
import { AccountList } from "@/components/rep/account-list";
import { PageHeader } from "@/components/rep/ui";
import { getViewer, listAccounts } from "@/lib/rep/data";
import { money } from "@/lib/rep/format";

export const metadata: Metadata = { title: "Accounts" };

export default async function AccountsPage() {
  const [accounts, viewer] = await Promise.all([listAccounts(), getViewer()]);
  const total = accounts.reduce((sum, account) => sum + account.ytdSales, 0);

  return (
    <>
      <PageHeader
        eyebrow={viewer.territory}
        title="Accounts"
        description={`${accounts.length} dealers · ${money(total)} purchased year to date.`}
      />
      <AccountList accounts={accounts} showRep={viewer.role === "manager"} />
    </>
  );
}
