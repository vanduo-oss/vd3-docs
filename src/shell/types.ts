export interface NavSection {
  id: string;
  title: string;
  route: string;
  icon?: string;
  keywords: string[];
}

export interface NavCategory {
  id: string;
  title: string;
  icon?: string;
  sections: NavSection[];
}

export interface NavTab {
  id: string;
  title: string;
  icon?: string;
  categories: NavCategory[];
}

export interface NavPage {
  id: string;
  title: string;
  route: string;
  icon?: string;
  keywords: string[];
  /** Optional hidden sub-pages owned by this top-level page (excluded from sidebar). */
  children?: NavSection[];
}

export interface NavTree {
  pages: NavPage[];
  tabs: NavTab[];
}

export interface SidebarModeConfig {
  id: string;
  label: string;
  /** Phosphor icon class (e.g. "ph-cube" or "ph-compass"). */
  icon: string;
  /** Route prefixes that auto-activate this mode (e.g. ["/guides/"]). */
  routePrefixes?: string[];
  /** Include only matching category IDs (if omitted, includes all except `excludeCategoryIds`). */
  includeCategoryIds?: string[];
  excludeCategoryIds?: string[];
}

export interface SiteDockLink {
  id: string;
  label: string;
  narrowLabel?: string;
  icon: string;
  to: string;
}

export interface BrandWordmark {
  lead: string;
  accent?: string;
  accessibleName: string;
}

export interface SearchRouteOverride {
  headings?: string[];
  bodyText: string;
}

export interface DocsConfig {
  site: {
    name: string;
    taglineTitle: string;
    titleSuffix: string;
    legacyRootTitles?: string[];
    defaultDescription: string;
    subpageDescriptionTemplate: string;
    baseUrl: string;
  };
  brand: {
    wordmark: BrandWordmark;
  };
  dock: {
    storageKey: string;
    links: SiteDockLink[];
  };
  sidebar?: {
    /** 2 modes -> renders water-morph toggle; 0/1 mode -> hides toggle cleanly. */
    modes?: SidebarModeConfig[];
  };
  theme: {
    storagePrefix?: string;
    defaultPrimaryLight: string;
    defaultPrimaryDark: string;
    defaultFont: string;
    neutralLight?: string;
    neutralDark?: string;
    legacySharedPrimary?: string;
  };
  search?: {
    routeOverrides?: Record<string, SearchRouteOverride>;
  };
}

export function defineDocsConfig(config: DocsConfig): DocsConfig {
  return config;
}
