import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageMeta from "@/components/shared/PageMeta";
import MarketHero from "@/components/democracymarket/MarketHero";
import MarketDoors from "@/components/democracymarket/MarketDoors";
import MarketProviders from "@/components/democracymarket/MarketProviders";
import MarketTechnology from "@/components/democracymarket/MarketTechnology";
import MarketListCta from "@/components/democracymarket/MarketListCta";

export default function DemocracyMarket() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(`/democracydirectory/marketplace${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  };

  return (
    <div>
      <PageMeta
        title="Democracy Market"
        description="Political consultants, freelancers, technology, and vendors for the people who power democracy."
      />
      <MarketHero query={query} setQuery={setQuery} onSubmit={handleSearch} />
      <MarketDoors />
      <MarketProviders />
      <MarketTechnology />
      <MarketListCta />
    </div>
  );
}