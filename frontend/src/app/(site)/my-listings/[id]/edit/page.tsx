import type { Metadata } from "next";
import RequireAuth from "@/components/RequireAuth";
import EditLoader from "./EditLoader";

export const metadata: Metadata = { title: "Edit listing" };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-8 pb-[72px] pt-10">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[44px] font-bold leading-[1.1]">Edit listing</h1>
          <p className="text-base text-[#4A4658]">Update what buyers see. Changes go live as soon as you save.</p>
        </div>
        <EditLoader id={id} />
      </div>
    </RequireAuth>
  );
}
