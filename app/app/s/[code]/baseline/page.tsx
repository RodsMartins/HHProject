import { BaselineFlow } from "./BaselineFlow";
import { getResolvedContent } from "@/lib/resolve-content";

export default async function BaselinePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { baseline } = await getResolvedContent();
  return <BaselineFlow code={code} sections={baseline} />;
}
