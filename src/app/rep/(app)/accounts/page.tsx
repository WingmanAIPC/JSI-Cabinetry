import type { Metadata } from "next";
import { AccountList } from "@/components/rep/account-list";
import { PageHeader } from "@/components/rep/ui";
import { getTeam, getViewer, listAccounts } from "@/lib/rep/data";
import { money } from "@/lib/rep/format";

export const metadata: Metadata = { title: "Accounts" };

export default async function AccountsPage(props: PageProps<"/rep/accounts">) {
  const [accounts, viewer, team, query] = await Promise.all([
    listAccounts(),
    getViewer(),
    getTeam(),
    props.searchParams,
  ]);
  const total = accounts.reduce((sum, account) => sum + account.ytdSales, 0);
  // `?rep=` only picks a starting filter over accounts this session already
  // holds. An id that isn't on the caller's team simply matches nothing.
  const wanted = Array.isArray(query.rep) ? query.rep[0] : query.rep;
  const initialRep = team?.reps.find((rep) => rep.id === wanted)?.name ?? null;

  return (
    <>
      <PageHeader
        eyebrow={viewer.territory}
        title="Accounts"
        description={`${accounts.length} dealers · ${money(total)} purchased year to date.`}
      />
      <AccountList
        key={initialRep ?? "all"}
        accounts={accounts}
        showRep={viewer.role === "manager"}
        initialRep={initialRep}
      />
    </>
  );
}
