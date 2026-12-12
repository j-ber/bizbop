import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Experience } from "@/components/Experience";
import { accountIds, accounts, isAccountId } from "@/components/accounts";

export const dynamicParams = false;

export function generateStaticParams() {
  return accountIds.map((account) => ({ account }));
}

export async function generateMetadata(props: PageProps<"/[account]">): Promise<Metadata> {
  const { account } = await props.params;
  if (!isAccountId(account)) return {};
  const a = accounts[account];
  return { title: `BizBop · ${account === "buyer" ? a.person : a.business}` };
}

export default async function AccountPage(props: PageProps<"/[account]">) {
  const { account } = await props.params;
  if (!isAccountId(account)) notFound();
  return <Experience account={account} />;
}
