"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CatalogDetail } from "@/components/catalog/CatalogViews";
import { getDesign } from "@/lib/catalog";

export default function DesignDetailPage() {
  const params = useParams();
  const item = getDesign(String(params.room || ""), Number(params.id));
  if (!item) {
    return (
      <main className="flex-1 p-10">
        <p>Design not found.</p>
        <Link href="/browse-designs/living-room">Browse designs</Link>
      </main>
    );
  }
  return <CatalogDetail item={item} />;
}
