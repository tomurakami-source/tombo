import type { Metadata } from "next";
import PortalHeader from "@/components/PortalHeader";
import ArTestClient from "./ArTestClient";

export const metadata: Metadata = {
  title: "WebAR 動作検証 | The Tonbo Bunch",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ArTestPage() {
  return (
    <>
      <PortalHeader />
      <ArTestClient />
    </>
  );
}
