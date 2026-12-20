import { HomePage } from "@/components/pages/HomePage";
import { alternates } from "@/lib/i18n/metadata";

export const metadata = { alternates: alternates("en", "/") };

export default function Page() {
  return <HomePage language="en" />;
}
