import type { Metadata } from "next";
import ArTestClient from "@/app/ar-test/ArTestClient";

export const metadata: Metadata = {
  title: "WebAR | The Tonbo Bunch",
  description:
    "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR。",
  openGraph: {
    title: "WebAR | The Tonbo Bunch",
    description:
      "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR。",
    images: ["/images/hero-main.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "WebAR | The Tonbo Bunch",
    description:
      "アプリ不要・スマホカメラをかざすだけで楽しめる The Tonbo Bunch 公式WebAR。",
    images: ["/images/hero-main.jpg"],
  },
};

export default function ArProductionPage() {
  return <ArTestClient />;
}
