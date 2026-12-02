import type { Metadata } from "next";
import { hreflangMap } from "../../lib/i18n/routing";
import NepseMarketDashboard from "../../components/NepseMarketDashboard";

const localizedAlternates = hreflangMap("/market");

export const metadata: Metadata = {
  title: "NEPSE Market Dashboard, Stock Prices & Charts | Pdora",
  description: "Explore periodic NEPSE market snapshots, index and stock price charts, top gainers and losers, turnover, sector indices and historical daily data.",
  alternates: { canonical: "https://pdora.tech/market", ...(localizedAlternates ? { languages: localizedAlternates } : {}) },
  openGraph: {
    type: "website",
    title: "NEPSE Market Dashboard & Stock Charts | Pdora",
    description: "NEPSE index, listed company prices, market movers, sector indices and historical charts.",
    url: "https://pdora.tech/market",
    siteName: "Pdora",
  },
};

export default function MarketPage() {
  return <NepseMarketDashboard />;
}
