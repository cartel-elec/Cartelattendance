import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 try{
  const url=Deno.env.get("SUPABASE_URL")!, key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const auth=req.headers.get("Authorization")||"";
  const verifier=createClient(url,Deno.env.get("SUPABASE_ANON_KEY")||"",{global:{headers:{Authorization:auth}}});
  const {data:{user}}=await verifier.auth.getUser();if(!user)throw new Error("Authentication required");
  const b=await req.json();if(!b.confirmed)throw new Error("Password update confirmation required");
  const db=createClient(url,key);
  const {error}=await db.from("profiles").update({must_change_password:false}).eq("id",user.id);if(error)throw error;
  return Response.json({ok:true},{headers:cors});
 }catch(e){return Response.json({error:e.message||"Password update failed"},{status:400,headers:cors})}
});