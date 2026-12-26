import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { jsonError, jsonSuccess } from "@/lib/api-response";
import { requireAuthSession } from "@/lib/auth-session";
import { getDailyTrackerBundle } from "@/lib/nutritech/summary";
import {
  buildWeeklyReport,
  formatWeeklyReportCsv,
} from "@/lib/nutriher/weekly-report";

export async function GET(request: Request) {
  const authCheck = await requireAuthSession();
  if (!authCheck.authenticated) return authCheck.response;

  try {
    await connectToDatabase();
    const bundle = await getDailyTrackerBundle(authCheck.userId);
    const report = buildWeeklyReport(
      bundle.recentDays,
      bundle.targets,
      bundle.streak
    );

    const { searchParams } = new URL(request.url);
    if (searchParams.get("format") === "csv") {
      const csv = formatWeeklyReportCsv(report);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="wellher-weekly-nutrition-${report.endDate}.csv"`,
        },
      });
    }

    return jsonSuccess({ report }, "Weekly nutrition report ready");
  } catch (error) {
    console.error("GET /api/nutriher/weekly-report error:", error);
    return jsonError("Unable to generate weekly report right now.", 500);
  }
}
