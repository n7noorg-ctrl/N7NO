import { ResetView } from "./view";

export default async function ResetPage({ searchParams }: PageProps<"/[locale]/admin/reset">) {
  const { token } = await searchParams;
  return <ResetView token={typeof token === "string" ? token : ""} />;
}
