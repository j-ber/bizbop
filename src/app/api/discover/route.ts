import { discoverSchema } from "@/lib/contracts";
import { route } from "@/server/provider";
import { discover } from "@/server/research";

export const POST = route(discoverSchema, 15000, discover);
