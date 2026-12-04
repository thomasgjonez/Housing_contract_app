"use client";

import { useState } from "react";
import { deleteListingAction } from "@/lib/actions/listings";

export function DeleteListingButton({ listingId }: { listingId: number }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button type="button" className="btn-ghost w-full !py-1.5 text-rose-700" onClick={() => setConfirming(true)}>
        Delete listing
      </button>
    );
  }

  return (
    <form action={deleteListingAction} className="space-y-2 rounded-2xl bg-rose-50 p-3">
      <input type="hidden" name="listingId" value={listingId} />
      <p className="text-xs text-rose-800">This can&apos;t be undone. Delete this listing for good?</p>
      <div className="flex gap-2">
        <button type="button" className="btn-ghost flex-1 !py-1.5" onClick={() => setConfirming(false)}>Cancel</button>
        <button className="btn flex-1 !py-1.5 bg-rose-600 text-white hover:bg-rose-700">Yes, delete</button>
      </div>
    </form>
  );
}
