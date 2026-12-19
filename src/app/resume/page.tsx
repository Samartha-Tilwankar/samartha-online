import type { Metadata } from "next";
import { NitTrichyResume } from "@/components/NitTrichyResume";

export const metadata: Metadata = {
  title: "Resume — Samartha Tilwankar (NIT Trichy)",
  description:
    "Official NIT Trichy format resume for Samartha Tilwankar — Quantitative Research, Live 24/7 Quant Terminal, GitHub Projects & 6 Verified Coursera Certifications.",
};

export default function ResumePage() {
  return <NitTrichyResume />;
}
