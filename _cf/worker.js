const UA='com.google.android.apps.youtube.vr.oculus/1.60.19 (Linux; U; Android 12; en_US; Quest 3 Build/SQ3A.220605.009.A1) gzip';
const CLIENT={clientName:'ANDROID_VR',clientVersion:'1.60.19',deviceMake:'Oculus',deviceModel:'Quest 3',osName:'Android',osVersion:'12',androidSdkVersion:32,userAgent:UA,hl:'en',timeZone:'UTC',utcOffsetMinutes:0};
const KEY='AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8';
function j(o,st){return new Response(JSON.stringify(o),{status:st||200,headers:{'content-type':'application/json;charset=utf-8','access-control-allow-origin':'*','cache-control':'no-store'}})}
async function resolve(id){
  const body={context:{client:CLIENT},videoId:id,contentCheckOk:true,racyCheckOk:true};
  const r=await fetch('https://www.youtube.com/youtubei/v1/player?key='+KEY,{method:'POST',headers:{'content-type':'application/json','user-agent':UA,'x-goog-api-format-version':'2','accept-language':'en-US,en'},body:JSON.stringify(body)});
  const d=await r.json();
  const st=d.streamingData||{},af=st.adaptiveFormats||[];
  const aud=af.filter(function(f){return (f.mimeType||'').indexOf('audio')===0}).sort(function(a,b){return (b.bitrate||0)-(a.bitrate||0)});
  return {d:d,aud:aud};
}
export default {
  async fetch(req){
    const u=new URL(req.url);
    if(req.method==='OPTIONS')return new Response('',{headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-max-age':'86400'}});
    const id=(u.searchParams.get('id')||'').trim();
    if(!/^[A-Za-z0-9_-]{11}$/.test(id))return j({ok:false,err:'bad id'},400);
    let r;
    try{r=await resolve(id)}catch(e){return j({ok:false,err:'upstream',detail:String(e).slice(0,120)},502)}
    const d=r.d,aud=r.aud,ps=d.playabilityStatus||{};
    if(!aud.length)return j({ok:false,err:'noaudio',status:ps.status||'',reason:ps.reason||'',title:(d.videoDetails||{}).title||''},200);
    const a=aud[0];
    if(u.searchParams.get('json'))return j({ok:true,title:(d.videoDetails||{}).title||'',mime:a.mimeType,itag:a.itag,bitrate:a.bitrate,length:(d.videoDetails||{}).lengthSeconds||''});
    const h={'user-agent':UA,'range':req.headers.get('range')||'bytes=0-'};
    const g=await fetch(a.url,{headers:h});
    const out=new Headers(g.headers);
    out.set('access-control-allow-origin','*');
    out.set('access-control-expose-headers','content-range,content-length,accept-ranges');
    out.set('accept-ranges','bytes');
    out.set('cache-control','no-store');
    if(!out.get('content-type')||out.get('content-type').indexOf('video')===0)out.set('content-type',a.mimeType||'audio/mp4');
    return new Response(g.body,{status:g.status,headers:out});
  }
};
