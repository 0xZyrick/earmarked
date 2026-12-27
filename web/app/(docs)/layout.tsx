import type { Metadata } from "next";
import DocsShell from "@/components/DocsShell";

export const metadata: Metadata = {
  title: "Docs · Earmarked",
  description:
    "Quickstart, reference, errors and rules for the Earmarked SDK on Stellar testnet.",
};

export default function DocsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <DocsShell>{children}</DocsShell>;
}
