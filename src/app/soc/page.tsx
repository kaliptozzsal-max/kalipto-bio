import type { Metadata } from "next";
import { SocApp } from "@/components/soc/SocApp";

export const metadata: Metadata = {
  title: "SOC Dashboard",
  description:
    "Cyber security operations dashboard — threats, vulnerabilities, network telemetry and audit logs.",
};

export default function SocPage() {
  return <SocApp />;
}
