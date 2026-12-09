const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors }
});
const validId = value => typeof value === "string" && /^[a-zA-Z0-9_-]{16,80}$/.test(value);
const keyFor = id => `aghil:v1:${id}`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, {status:204, headers:cors});
    if (request.method === "GET" && url.pathname === "/") {
      return json({ok:true,name:"Aghil Worker",version:"2.1.0",status:"online",memory:!!env.MEMORY,ai:!!env.AI});
    }
    if (!env.MEMORY) return json({ok:false,error:"MEMORY KV binding is not configured"},500);

    if (url.pathname === "/api/memory" && request.method === "GET") {
      const clientId = url.searchParams.get("clientId") || "";
      if (!validId(clientId)) return json({ok:false,error:"Valid clientId is required"},400);
      const data = await env.MEMORY.get(keyFor(clientId), "json") || {history:[],memories:[]};
      return json({ok:true,history:data.history||[],memories:data.memories||[]});
    }

    if (url.pathname === "/api/memory" && request.method === "POST") {
      const body = await request.json().catch(()=>({}));
      if (!validId(body.clientId)) return json({ok:false,error:"Valid clientId is required"},400);
      const key = keyFor(body.clientId);
      const data = await env.MEMORY.get(key,"json") || {history:[],memories:[]};
      const item = body.memory;
      if (!item || typeof item.text !== "string" || !item.text.trim()) return json({ok:false,error:"memory.text is required"},400);
      const memories = data.memories || [];
      memories.push({id:item.id || crypto.randomUUID(),text:item.text.trim().slice(0,2000),createdAt:item.createdAt || new Date().toISOString()});
      data.memories = memories.slice(-100);
      await env.MEMORY.put(key, JSON.stringify(data));
      return json({ok:true,memories:data.memories});
    }

    if (request.method === "POST" && url.pathname === "/api/chat") {
      try {
        const body = await request.json();
        const message = typeof body.message === "string" ? body.message.trim().slice(0,4000) : "";
        if (!message) return json({ok:false,error:"Message is required"},400);
        if (!validId(body.clientId)) return json({ok:false,error:"Valid clientId is required"},400);
        if (!env.AI) return json({ok:false,error:"Workers AI binding is not configured"},500);

        const key = keyFor(body.clientId);
        const saved = await env.MEMORY.get(key,"json") || {history:[],memories:[]};
        const incoming = Array.isArray(body.memory) ? body.memory : [];
        const byText = new Map((saved.memories||[]).map(x=>[x.text,x]));
        for (const item of incoming) if (item && typeof item.text==="string" && item.text.trim()) {
          byText.set(item.text.trim(), {id:item.id || crypto.randomUUID(),text:item.text.trim().slice(0,2000),createdAt:item.createdAt || new Date().toISOString()});
        }
        const memories = [...byText.values()].slice(-100);
        const history = (saved.history||[]).filter(x=>x && (x.role==="user"||x.role==="assistant") && typeof x.content==="string").slice(-20);
        const memoryText = memories.map(x=>"- "+x.text).join("\n").slice(0,12000);
        const systemPrompt = `تو یک دستیار هوش مصنوعی فارسی‌زبان هستی. طبیعی، روشن و کاربردی پاسخ بده. اگر کاربر زبان دیگری داشت، متناسب با آن پاسخ بده. اطلاعات حافظه پایدار کاربر را در پاسخ‌های مرتبط لحاظ کن؛ اگر موردی نامرتبط است نادیده بگیر.\n\nحافظه کاربر:\n${memoryText || "هنوز حافظه‌ای ثبت نشده است"}`;
        const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fp8", {
          messages:[{role:"system",content:systemPrompt},...history,{role:"user",content:message}],
          max_tokens:1024,temperature:0.7
        });
        const reply = typeof result?.response==="string" ? result.response.trim() :
          result?.choices?.[0]?.message?.content?.trim() || result?.text?.trim() || "";
        if (!reply) return json({ok:false,error:"AI returned an empty response"},502);
        saved.history = [...history,{role:"user",content:message},{role:"assistant",content:reply}].slice(-20);
        saved.memories = memories;
        saved.updatedAt = new Date().toISOString();
        await env.MEMORY.put(key,JSON.stringify(saved));
        return json({ok:true,reply,model:"@cf/meta/llama-3.1-8b-instruct-fp8",memoryCount:memories.length});
      } catch (error) {
        console.error("CHAT_ERROR",error);
        return json({ok:false,error:"AI request failed",message:error?.message||String(error)},500);
      }
    }
    return json({ok:false,error:"Route not found"},404);
  }
};