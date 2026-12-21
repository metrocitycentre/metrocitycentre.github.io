/* METROCITYCENTRE Reporting Service — public browser client. No credentials. */
(function(global){
'use strict';
const origin='https://api.metrocitycentre.com',appId='metrocitycentre-website';
class ReportingError extends Error{constructor(message,status=0){super(message);this.name='ReportingError';this.status=status}}
async function request(path,options={}){
const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
try{const response=await fetch(origin+path,{...options,signal:controller.signal,headers:{Accept:'application/json',...(options.body?{'Content-Type':'application/json'}:{}),...options.headers},credentials:'omit',cache:'no-store'});
let data;try{data=await response.json()}catch{throw new ReportingError('The reporting service returned an invalid response.',response.status)}
if(!response.ok){const message=typeof data?.message==='string'?data.message:typeof data?.error==='string'?data.error:response.status===429?'Too many requests. Please try again later.':'The reporting service could not process the request.';throw new ReportingError(message,response.status)}
return data
}catch(error){if(error.name==='AbortError')throw new ReportingError('The reporting service timed out.');if(error instanceof ReportingError)throw error;throw new ReportingError('Could not reach the reporting service. Please try again later.')}finally{clearTimeout(timer)}
}
const client=Object.freeze({
appId,origin,
health:()=>request('/api/v1/health'),
config:()=>request('/api/v1/config/'+encodeURIComponent(appId)),
submit:(payload)=>request('/api/v1/reports',{method:'POST',body:JSON.stringify({...payload,application_id:appId})}),
track:(trackingId)=>request('/api/v1/reports/'+encodeURIComponent(trackingId)),
ReportingError
});
global.MCCReporting=client;
})(window);
