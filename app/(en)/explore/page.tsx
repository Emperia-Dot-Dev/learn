import { ExplorePage, exploreMetadata } from "@/components/pages/ExplorePage";

export const metadata = exploreMetadata("en");

export default function Page() {
  return <ExplorePage language="en" />;
}
