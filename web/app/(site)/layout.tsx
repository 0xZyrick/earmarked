import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import "./landing.css";

export default function SiteLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="lm">
      <Nav />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
