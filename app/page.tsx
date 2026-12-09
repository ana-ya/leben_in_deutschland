import { Suspense } from "react";
import { connection } from "next/server";
import { loadContent } from "@/lib/content/loader";
import { screenForContent } from "@/lib/app-shell/content-state";
import { SetupScreen } from "@/lib/app-shell/SetupScreen";
import { Shell } from "@/lib/app-shell/Shell";

// Rendered per request (cacheComponents): the dataset is read at request time, so "Neu laden" on
// the setup screen S0 shows S1/S2 once content has been added after the build (FR-86).
async function Home() {
  await connection();
  const content = await loadContent();
  if (screenForContent(content).kind === "setup") return <SetupScreen />;
  // Dataset provenance marker for the fixture-only vision capture (FR-88, NFR-20): emitted only
  // when the loaded dataset is the committed synthetic fixture; never for generated content.
  const fixture = content.status === "ok" && content.dataset.manifest.kind === "fixture";
  return (
    <>
      {fixture && <meta name="lid-dataset" content="synthetic-fixture" />}
      <Shell />
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Home />
    </Suspense>
  );
}
