import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth";
import {
  checkDbHealth,
  getLandingPageData,
  getWhatsAppClickSummary,
  listCapiEventLogs,
  listMediaRecords,
  listSubscribers,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const health = await checkDbHealth();
  if (!health.ok) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-xl rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <h1 className="text-lg font-extrabold text-red-700">
            Database Connection Error ({health.driver})
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Admin panel cannot load because PostgreSQL / database failed to connect:
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-red-300">
            {health.error || "Unknown error"}
          </pre>
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-xs text-slate-600">
            <li>
              Check Vercel → <strong>Settings → Environment Variables</strong> and verify{" "}
              <code>DATABASE_URL</code> (use Supabase <strong>Transaction Pooler</strong> port{" "}
              <code>6543</code>, not direct IPv6 host).
            </li>
            <li>
              Make sure special characters in the DB password are URL-encoded and{" "}
              <code>[YOUR-PASSWORD]</code> placeholder is replaced.
            </li>
            <li>Redeploy on Vercel after saving environment variables.</li>
          </ul>
          <a
            href="/"
            className="mt-6 inline-block rounded-lg bg-[#1D63FF] px-4 py-2 text-xs font-bold text-white"
          >
            Back to Landing Page
          </a>
        </div>
      </div>
    );
  }

  const [landing, subscribers, clicks, media, capiLogs] = await Promise.all([
    getLandingPageData(),
    listSubscribers(),
    getWhatsAppClickSummary(),
    listMediaRecords(),
    listCapiEventLogs(),
  ]);

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialData={landing}
      initialSubscribers={subscribers}
      initialClicks={clicks}
      initialMedia={media}
      initialCapiLogs={capiLogs}
    />
  );
}
