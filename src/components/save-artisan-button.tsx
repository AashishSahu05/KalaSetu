"use client";

import React, { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { Button } from "./ui/button";

export function SaveArtisanButton({
  artisanId,
  initiallySaved,
  canSave,
}: {
  artisanId: string;
  initiallySaved: boolean;
  canSave: boolean;
}) {
  const [saved, setSaved] = useState(initiallySaved);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!canSave) {
      window.location.href = "/auth";
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/saved-artisans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artisanId }),
      });
      if (res.ok) {
        const data = (await res.json()) as { saved: boolean };
        setSaved(data.saved);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={toggle} disabled={busy}>
      {saved ? (
        <>
          <BookmarkCheck className="h-4 w-4 text-[#163D30]" />
          Saved Workshop
        </>
      ) : (
        <>
          <Bookmark className="h-4 w-4" />
          Save Artisan
        </>
      )}
    </Button>
  );
}
