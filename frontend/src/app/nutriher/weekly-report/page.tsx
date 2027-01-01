import { redirect } from "next/navigation";

export default function WeeklyReportRedirectPage() {
  redirect("/nutritech/tracker?tab=weekly");
}
