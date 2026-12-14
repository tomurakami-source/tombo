import type { Metadata } from "next";
import ArTestClient from "./ArTestClient";

export const metadata: Metadata = {
  title: "WebAR 動作検証 | The Tonbo Bunch",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ArTestPage() {
  return <ArTestClient />;
}
