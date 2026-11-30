"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BrowseDesigns } from "@/components/catalog/CatalogViews";
import { roomBySlug } from "@/lib/catalog";

export default function BrowseDesignsPage() {
  const params = useParams();
  const room = roomBySlug(String(params.room || ""));
  if (!room) {
    return (
      <main className="flex-1 p-10">
        <p>Room not found.</p>
        <Link href="/browse-designs/living-room">Living room</Link>
      </main>
    );
  }
  return <BrowseDesigns room={room} />;
}
