module.exports = async (req,res) => {
 if(req.method !== 'GET') return res.status(405).json({posts:[]});
 const token=process.env.INSTAGRAM_ACCESS_TOKEN;
 const version=process.env.INSTAGRAM_API_VERSION;
 const id=process.env.INSTAGRAM_USER_ID;
 if(!token || !id || !/^\d+$/.test(id) || !/^v\d+\.\d+$/.test(version||'')) return res.status(503).json({posts:[]});
 try {
  const url=new URL(`https://graph.instagram.com/${version}/${id}/media`);
  url.searchParams.set('fields','id,caption,media_type,media_url,thumbnail_url,permalink,timestamp');url.searchParams.set('limit','12');
  const r=await fetch(url,{headers:{Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(8000)});
  if(!r.ok) throw Error('Instagram unavailable');
  const data=await r.json();
  const https=x=>typeof x==='string' && x.startsWith('https://');
  const posts=(data.data||[]).map(p=>({image:p.media_type==='VIDEO'?p.thumbnail_url:p.media_url,link:p.permalink,caption:String(p.caption||'Fuller’s Bakes Instagram post').slice(0,250),type:p.media_type})).filter(p=>https(p.image)&&https(p.link)).slice(0,6);
  res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=120');return res.status(200).json({posts});
 } catch {res.setHeader('Cache-Control','no-store');return res.status(502).json({posts:[]});}
};
