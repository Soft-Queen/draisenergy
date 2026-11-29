"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import {
  CardBody,
  CardMedia,
  CardMediaImage,
  InteractiveCardLink,
} from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import { getFeaturedProjects } from "@/content/projects";
import { getIndustry } from "@/content/industries";
import type { IndustrySlug } from "@/content/types";

function isSector(value: string | null): value is IndustrySlug {
  return (
    value === "oil-and-gas" ||
    value === "power-and-renewables" ||
    value === "telecommunications"
  );
}

const filters: { label: string; value?: IndustrySlug }[] = [
  { label: "All" },
  { label: "Oil & Gas", value: "oil-and-gas" },
  { label: "Power", value: "power-and-renewables" },
  { label: "Telecoms", value: "telecommunications" },
];

export function ProjectCatalogue() {
  const searchParams = useSearchParams();
  const sector = isSector(searchParams.get("sector"))
    ? searchParams.get("sector")!
    : undefined;

  const projects = useMemo(
    () =>
      getFeaturedProjects().filter((project) =>
        sector ? project.industrySlug === sector : true,
      ),
    [sector],
  );

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => {
          const href = filter.value
            ? `/projects?sector=${filter.value}`
            : "/projects";
          const active =
            filter.value === sector || (!filter.value && !sector);
          return (
            <Link
              key={filter.label}
              href={href}
              className={cn("chip-filter", active && "chip-filter--active")}
              scroll={false}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      <ul className="mt-10 grid gap-5 lg:grid-cols-3">
        {projects.map((project) => {
          const industry = getIndustry(project.industrySlug);
          return (
            <li key={project.slug}>
              <InteractiveCardLink
                href={`/projects/${project.slug}`}
                ariaLabel={project.title}
                className="h-full overflow-hidden"
              >
                {project.image ? (
                  <CardMedia>
                    <CardMediaImage
                      src={project.image.src}
                      alt={project.image.alt}
                      sizes="(max-width: 1024px) 100vw, 33vw"
                    />
                  </CardMedia>
                ) : null}
                <CardBody>
                  {industry ? (
                    <p className="text-xs text-steel">{industry.title}</p>
                  ) : null}
                  <h2 className="display mt-3 text-xl">{project.title}</h2>
                  <p className="mt-3 text-sm text-steel">{project.scope}</p>
                </CardBody>
              </InteractiveCardLink>
            </li>
          );
        })}
      </ul>
    </>
  );
}
