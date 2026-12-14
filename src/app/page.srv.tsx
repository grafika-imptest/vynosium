import { redirect } from "next/navigation";

/**
 * Campaign traffic lands on /test, which is both the intro and the first
 * question (brief kap. 3). The root keeps whatever UTM parameters the ad
 * attached so the campaign variant and the CRM handoff still see them.
 */
export default async function RootPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") query.set(key, value);
    else if (Array.isArray(value) && value[0]) query.set(key, value[0]);
  }
  const suffix = query.toString();
  redirect(suffix ? `/test?${suffix}` : "/test");
}
