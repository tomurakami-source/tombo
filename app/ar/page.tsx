import type { Metadata } from "next";
import PortalHeader from "@/components/PortalHeader";
import ArProductionClient from "./ArProductionClient";

export const metadata: Metadata = {
  title: "AR特典体験 | The Tonbo Bunch",
  description:
    "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR特典。",
  openGraph: {
    title: "AR特典体験 | The Tonbo Bunch",
    description:
      "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR特典。",
    images: ["/images/hero-main.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "AR特典体験 | The Tonbo Bunch",
    description:
      "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR特典。",
    images: ["/images/hero-main.jpg"],
  },
};

export default function ArProductionPage() {
  return (
    <>
      <PortalHeader />
      <ArProductionClient />
    </>
  );
}
