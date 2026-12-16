// Edge Function: explain a student's mistake with Claude. Deploy as "explain".
import { createClient } from "npm:@supabase/supabase-js@2";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Content-Type": "application/json" };
const FREE_PER_DAY = 3, PRO_PER_DAY = 40;
const cut = (v: unknown, n: number) => String(v ?? "").slice(0, n);
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return new Response(JSON.stringify({ error: "Please sign in." }), { status: 401, headers: CORS });
  const { data: ent } = await sb.from("entitlements").select("plan,expires_at").maybeSingle();
  const pro = ent?.plan === "pro" && (!ent.expires_at || new Date(ent.expires_at) > new Date());
  const { count } = await sb.from("explain_usage").select("id", { count: "exact", head: true }).eq("used_on", new Date().toISOString().slice(0, 10));
  if ((count ?? 0) >= (pro ? PRO_PER_DAY : FREE_PER_DAY))
    return new Response(JSON.stringify({ error: pro ? "Daily limit reached." : "Free limit reached. Upgrade to Pro for more explanations.", upgrade: !pro }), { status: 402, headers: CORS });
  const b = await req.json().catch(() => ({}));
  const prompt = `Question: ${cut(b.question, 1500)}\nOptions: ${cut(b.options, 600)}\nCorrect answer: ${cut(b.correct, 100)}\nStudent's answer: ${cut(b.studentAnswer, 100)}\nOfficial solution: ${cut(b.solution, 1500)}`;
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 600,
      system: "You are a kind, precise tutor for Indian Class 11-12 students. Explain in under 150 words why the student's answer is wrong, the exact slip or misconception, and one tip to avoid it next time. Do not just repeat the solution. Use plain text.",
      messages: [{ role: "user", content: prompt }] }),
  });
  if (!r.ok) return new Response(JSON.stringify({ error: "Explanation unavailable right now." }), { status: 502, headers: CORS });
  const j = await r.json();
  await sb.from("explain_usage").insert({ user_id: user.id });
  return new Response(JSON.stringify({ text: j.content?.[0]?.text ?? "" }), { headers: CORS });
});
