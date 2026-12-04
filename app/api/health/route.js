import os from "os";
export const dynamic = "force-dynamic";
export function GET() {
  return Response.json({ status: "ok", server: os.hostname(), uptime: Math.round(process.uptime()), time: new Date().toISOString() });
}
