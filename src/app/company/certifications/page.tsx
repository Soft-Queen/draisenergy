import type { Metadata } from "next";
import { CertificateViewer } from "@/components/certificates/CertificateViewer";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/Button";
import { certificatePages } from "@/content/certificate-pages.generated";
import { credentials } from "@/content/partners";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Certificates",
  description:
    "View watermarked previews of Drais Energy company certificates online. Verified copies are provided to clients on request.",
  path: "/company/certifications",
});

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function CertificationsPage() {
  return (
    <>
      <PageHero
        eyebrow="Company"
        title="Certificates"
        description="Open a certificate to read a watermarked preview online. For tender or vendor-registration copies, request verified copies directly from our team."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Company", href: "/company" },
          { label: "Certificates" },
        ]}
      />
      <section className="section">
        <div className="container grid gap-10 lg:grid-cols-12">
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {credentials.map((credential) => {
              const pages = certificatePages[credential.id] ?? [];
              return (
                <li key={credential.id} className="flex flex-col border border-border p-5">
                  <h2 className="display text-xl">{credential.name}</h2>
                  {credential.issuer ? (
                    <p className="mt-2 text-sm text-steel">Issued by {credential.issuer}</p>
                  ) : null}
                  {credential.validUntil ? (
                    <p className="mt-1 text-sm text-steel">
                      Valid until {formatDate(credential.validUntil)}
                    </p>
                  ) : null}
                  <div className="mt-auto pt-5">
                    {pages.length > 0 ? (
                      <CertificateViewer title={credential.name} pages={pages} />
                    ) : (
                      <p className="text-sm text-steel">Certificate available on request.</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <aside className="space-y-6 lg:col-span-4">
            <div className="border border-border bg-surface p-5">
              <h2 className="display text-xl">Need a copy for a tender?</h2>
              <p className="mt-2 text-sm text-steel">
                Verified certificate copies are shared directly with clients and
                procurement teams for vendor registration and bid submissions.
              </p>
              <div className="mt-4">
                <Button href="/contact">Request certificates</Button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
