import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth";
import {
  getLandingPageData,
  getWhatsAppClickSummary,
  listMediaRecords,
  listSubscribers,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [landing, subscribers, clicks, media] = await Promise.all([
    getLandingPageData(),
    listSubscribers(),
    getWhatsAppClickSummary(),
    listMediaRecords(),
  ]);

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialData={landing}
      initialSubscribers={subscribers}
      initialClicks={clicks}
      initialMedia={media}
    />
  );
}
