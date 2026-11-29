import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { ProjectCatalogue } from "@/components/projects/ProjectCatalogue";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Project portfolio with precise Drais role attribution across oil & gas, power and telecommunications.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow="Projects"
        title="Project portfolio"
        description="Each entry states scope and Drais role. Do not interpret equipment supply as delivery of an entire facility."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Projects" },
        ]}
      />
      <section className="section">
        <div className="container">
          <Suspense
            fallback={
              <p className="text-steel" role="status">
                Loading projects…
              </p>
            }
          >
            <ProjectCatalogue />
          </Suspense>
        </div>
      </section>
    </>
  );
}
