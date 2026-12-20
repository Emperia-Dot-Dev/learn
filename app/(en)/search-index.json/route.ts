import { searchIndexResponse } from "@/lib/content/responses";

export const dynamic = "force-static";

export const GET = () => searchIndexResponse("en");
