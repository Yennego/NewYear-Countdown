import type { Metadata } from "next";
import { ControlConsole } from "@/components/control/ControlConsole";

export const metadata: Metadata = {
  title: "Watchnight Control",
};

export default function ControlPage() {
  return <ControlConsole />;
}
