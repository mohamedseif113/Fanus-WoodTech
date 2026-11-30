"use client";

import { useParams } from "next/navigation";
import { DesignByRoom } from "@/components/catalog/CatalogViews";
import { roomBySlug } from "@/lib/catalog";
import Link from "next/link";

export default function DesignByRoomPage() {
  const params = useParams();
  const room = roomBySlug(String(params.room || ""));
  if (!room) {
    return (
      <main className="flex-1 p-10">
        <p>Room not found.</p>
        <Link href="/design-by-room/living-room">Living room</Link>
      </main>
    );
  }
  return <DesignByRoom room={room} />;
}
