export type PublicationState = "published" | "pending-review" | "draft";

export type IndustrySlug =
  | "oil-and-gas"
  | "power-and-renewables"
  | "telecommunications";

export type CapabilitySlug =
  | "engineering-and-design"
  | "procurement-and-supply"
  | "construction-and-installation"
  | "testing-and-commissioning"
  | "operations-and-maintenance"
  | "consultancy-and-training"
  | "critical-infrastructure-and-security";

export type ProductCategorySlug =
  | "electrical-equipment"
  | "instrumentation-and-control"
  | "mechanical-equipment"
  | "cable-management"
  | "safety-and-protection"
  | "power-systems"
  | "electronic-security";

export interface ContentMeta {
  id: string;
  slug: string;
  title: string;
  summary: string;
  publicationState: PublicationState;
  reviewedAt: string | null;
}

export interface Industry extends ContentMeta {
  slug: IndustrySlug;
  eyebrow: string;
  challenges: string[];
  capabilitySlugs: CapabilitySlug[];
  productCategorySlugs: ProductCategorySlug[];
  projectSlugs: string[];
  image: {
    src: string;
    alt: string;
    illustrative: true;
  };
}

export interface Capability extends ContentMeta {
  slug: CapabilitySlug;
  lifecycleStep?: number;
  crossCutting?: boolean;
  industrySlugs: IndustrySlug[];
  highlights: string[];
}

export interface CapabilityScopeItem {
  name: string;
  description: string;
}

export interface CapabilityStep {
  title: string;
  description: string;
}

/**
 * Detail shown on each capability page. Photography is representative (Wikimedia
 * Commons) and never shows Drais staff, sites or project work.
 */
export interface CapabilityDetails {
  gallery: ProductImage[];
  overview: string[];
  scope: CapabilityScopeItem[];
  process: CapabilityStep[];
  deliverables: string[];
  /** What a client should share to start an enquiry for this capability. */
  enquiryChecklist: string[];
  faqs: ProductFaq[];
  /** Partner ids (see content/partners.ts) whose brands this capability commonly handles. */
  partnerIds: string[];
}

export type ProductAvailability =
  | "stocked-locally"
  | "sourced-on-request"
  | "unconfirmed";

/** Attribution for third-party, freely licensed imagery (e.g. Wikimedia Commons). */
export interface ImageCredit {
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
}

export interface ProductImage {
  src: string;
  alt: string;
  /** True when the asset is stock/illustrative, not a Drais or OEM product photo. */
  illustrative: boolean;
  /** Required whenever the licence demands attribution (CC BY / CC BY-SA). */
  credit?: ImageCredit;
  /** ~640px variant for thumbnails/cards (static export serves files unoptimised). */
  thumbSrc?: string;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

/**
 * Educational, product-type level detail. Describes the general equipment class and
 * the standards it is commonly specified against — never Drais stock, SKUs or ratings.
 */
export interface ProductDetails {
  gallery: ProductImage[];
  overview: string[];
  variants: ProductVariant[];
  standards: string[];
  rfqChecklist: string[];
  faqs: ProductFaq[];
}

export interface ProductVariant {
  name: string;
  description?: string;
}

/** Only publish rows when the value is verified against approved documentation. */
export interface ProductSpecification {
  label: string;
  value: string;
  verified: boolean;
}

export interface ProductDocument {
  title: string;
  href: string;
  type: "datasheet" | "certificate" | "brochure" | "other";
}

export interface ProductManufacturer {
  name: string;
  /** Relationship status — never imply authorised distributorship without approval. */
  note: string;
}

export interface Product extends ContentMeta {
  slug: string;
  category: ProductCategorySlug;
  applications: string[];
  manufacturerNote: string;
  characteristics: string[];
  industrySlugs: IndustrySlug[];
  /** Category-appropriate imagery; prefer approved OEM/product photos when available. */
  image?: ProductImage;
  variants?: ProductVariant[];
  /** Additional product-type photos shown under the hero image. */
  gallery?: ProductImage[];
  overview?: string[];
  /** Standards commonly referenced for this equipment class (not a compliance claim). */
  standards?: string[];
  /** What a buyer should include in an RFQ for this product. */
  rfqChecklist?: string[];
  faqs?: ProductFaq[];
  specifications?: ProductSpecification[];
  documents?: ProductDocument[];
  manufacturers?: ProductManufacturer[];
  /**
   * Stocked locally vs sourced on request.
   * Default to `unconfirmed` until warehouse / sourcing policy is approved.
   */
  availability: ProductAvailability;
}

export interface Project extends ContentMeta {
  slug: string;
  scope: string;
  draisRole: string;
  relationshipLabel: string;
  location: string;
  year: string;
  status: string;
  statusAsOf: string;
  industrySlug: IndustrySlug;
  capabilitySlugs: CapabilitySlug[];
  image?: {
    src: string;
    alt: string;
    illustrative: true;
  };
}

export interface Partner {
  id: string;
  name: string;
  relationshipType:
    | "manufacturer"
    | "supplier"
    | "distributor"
    | "technical-partner"
    | "project-collaborator"
    | "unverified";
  publicationState: PublicationState;
  /** Filename under /public/brand/partners/ */
  logoAsset?: string;
  /** Optional light-mark filename for dark surfaces */
  logoOnDarkAsset?: string;
  /** Production mark-rights approval (independent of preview mode) */
  logoApproved?: boolean;
  /** Soften black wordmarks on dark backgrounds */
  invertOnDark?: boolean;
  productCategory?: string;
  website?: string;
  note: string;
}

export interface Credential {
  id: string;
  name: string;
  publicationState: PublicationState;
  note: string;
  issuer?: string;
  /** ISO date; shown so visitors can see the certificate is current. */
  validUntil?: string;
}
