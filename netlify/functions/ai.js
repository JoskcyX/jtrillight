// Netlify Function: a private proxy to Groq (or any OpenAI-compatible API).
// Your AI key lives in Netlify environment variables and never reaches the browser.
const resp=(c,o)=>({statusCode:c,headers:{"Content-Type":"application/json"},body:JSON.stringify(o)});

exports.handler=async(event)=>{
  if(event.httpMethod!=="POST")return resp(405,{error:"Method not allowed"});
  try{
    const{prompt,idToken}=JSON.parse(event.body||"{}");
    if(!prompt||typeof prompt!=="string"||prompt.length>8000)return resp(400,{error:"Bad request"});

    // 1) Only signed-in people may use the AI (checks the Firebase login token)
    const fbKey=process.env.FIREBASE_API_KEY;
    if(!fbKey||!idToken)return resp(401,{error:"Sign in first"});
    const v=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+fbKey,{
      method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken})});
    const user=((await v.json()).users||[])[0];
    if(!user)return resp(401,{error:"Session expired. Sign in again"});

    // 2) Optional allow-list so only you can spend your AI credits
    const allow=(process.env.ALLOWED_EMAILS||"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean);
    if(allow.length&&!allow.includes((user.email||"").toLowerCase()))return resp(403,{error:"This account isn't allowed"});

    // 3) Ask the AI (defaults to Groq; change the two env vars to use xAI Grok or others)
    const base=process.env.AI_BASE_URL||"https://api.groq.com/openai/v1";
    const model=process.env.AI_MODEL||"llama-3.3-70b-versatile";
    const r=await fetch(base+"/chat/completions",{
      method:"POST",
      headers:{"Content-Type":"application/json",Authorization:"Bearer "+process.env.AI_API_KEY},
      body:JSON.stringify({model,temperature:1,max_tokens:600,messages:[{role:"user",content:prompt}]})});
    const j=await r.json();
    if(!r.ok)return resp(502,{error:(j.error&&j.error.message)||"AI request failed"});
    return resp(200,{text:j.choices[0].message.content});
  }catch(e){return resp(500,{error:"Server error"})}
};
