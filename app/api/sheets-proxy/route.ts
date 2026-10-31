import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(req: Request) {
  try {
    const { session } = await getSessionWithOrg();
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const gid = searchParams.get("gid") || "0";

    if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
      return new Response("Invalid sheet ID", { status: 400 });
    }

    const csvUrl = `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;

    const res = await fetch(csvUrl, {
      headers: { "User-Agent": "AtelierOS/1.0" },
    });

    if (res.status === 401 || res.status === 403) {
      return new Response(
        "This Google Sheet is not publicly accessible. " +
          'Set the sharing to "Anyone with the link can view" and try again.',
        { status: 403 }
      );
    }

    if (!res.ok) {
      return new Response(`Google Sheets returned HTTP ${res.status}`, { status: res.status });
    }

    const csv = await res.text();
    return new Response(csv, {
      status: 200,
      headers: { "Content-Type": "text/csv; charset=utf-8" },
    });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("Sheets proxy error:", err);
    return new Response("Failed to fetch sheet", { status: 502 });
  }
}
