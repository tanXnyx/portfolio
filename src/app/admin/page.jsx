import { notFound } from "next/navigation";
import AdminStudioClient from "@/components/AdminStudioClient";

export const dynamic = "force-dynamic";

export default function UploadStudioPage() {
  if (process.env.ENABLE_ADMIN_STUDIO !== "true") {
    notFound();
  }
  return <AdminStudioClient />;
}
