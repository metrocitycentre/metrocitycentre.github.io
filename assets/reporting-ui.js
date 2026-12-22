/* Report form controller. Submission is fail-closed until the service is ready. */
(()=>{'use strict';
const api=window.MCCReporting,dialog=document.querySelector('#report-dialog');if(!api||!dialog)return;
const $=id=>document.getElementById(id);
const projectSelect=$('request-project');const form=$('report-form'),submit=$('report-submit'),open=$('open-report'),close=$('report-close'),feedback=$('report-feedback'),turnstileHost=$('report-turnstile'),trackForm=$('report-track-form'),trackResult=$('report-track-result');
let routingReady=false,enabled=false,serviceReady=false,widgetId=null,sitekey=null,turnstileToken='',turnstileScript=null;
function message(text,kind='info'){feedback.textContent=text;feedback.dataset.kind=kind}
function setReady(value){enabled=Boolean(value);submit.disabled=!enabled}
function configKey(config){return config?.turnstile_site_key||config?.turnstile?.site_key||config?.turnstile?.siteKey||null}
function availability(health,config){return health?.reporting_available===true&&config?.reporting_available===true&&config?.enabled!==false}
async function loadProjects(){try{const map=await window.MCCProjects.load();projectSelect.replaceChildren(new Option('Select a project',''),...[...map].map(([repo,name])=>new Option(name,repo)));projectSelect.disabled=false;return true}catch(error){projectSelect.replaceChildren(new Option('Project list unavailable',''));projectSelect.disabled=true;message('Unable to load project destinations. Reporting is unavailable.','warning');return false}}
function loadTurnstile(key){return new Promise((resolve,reject)=>{
if(!/^[\w-]{8,120}$/.test(key)){reject(Error('Invalid Turnstile site key'));return}
if(window.turnstile){resolve(window.turnstile);return}
if(turnstileScript){turnstileScript.addEventListener('load',()=>resolve(window.turnstile),{once:true});turnstileScript.addEventListener('error',()=>reject(Error('Turnstile unavailable')),{once:true});return}
turnstileScript=document.createElement('script');turnstileScript.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';turnstileScript.async=true;turnstileScript.defer=true;turnstileScript.onload=()=>window.turnstile?resolve(window.turnstile):reject(Error('Turnstile unavailable'));turnstileScript.onerror=()=>reject(Error('Turnstile unavailable'));document.head.append(turnstileScript)
})}
async function initialize(){
setReady(false);message('Checking reporting service availability…');
if(!await loadProjects())return;
try{const [health,config]=await Promise.all([api.health(),api.config()]);
if(!availability(health,config)){message('Online reporting is currently unavailable. You can still browse issues or use GitHub.','warning');return}
// A destination selector is not proof the backend can route to that repository.
routingReady=config?.repository_routing_enabled===true;
if(!routingReady){message('Reporting service does not yet confirm repository routing support. Submissions remain disabled to prevent misrouted tickets.','warning');return}
sitekey=configKey(config);
if(!sitekey){message('Reporting is not ready: CAPTCHA configuration is missing.','warning');return}
const turnstile=await loadTurnstile(sitekey);
widgetId=turnstile.render(turnstileHost,{sitekey,callback:token=>{turnstileToken=token},'expired-callback':()=>{turnstileToken=''},'error-callback':()=>{turnstileToken='';setReady(false);message('CAPTCHA could not be verified. Please retry.','warning')}});
serviceReady=true;setReady(true);message('Reporting is available. Complete the form and CAPTCHA to submit.')
}catch(error){setReady(false);message(error.message||'Reporting is currently unavailable.','warning')}
}
open?.addEventListener('click',()=>{dialog.showModal();if(!dialog.dataset.initialized){dialog.dataset.initialized='true';initialize()}});
close?.addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
form.addEventListener('submit',async event=>{
event.preventDefault();if(!enabled)return;
if(!form.reportValidity())return;
if(!turnstileToken){message('Please complete the CAPTCHA before submitting.','warning');return}
const selectedRepo=projectSelect.value;if(!selectedRepo){message('Select the project that should receive this report.','warning');return}
const payload={repository:selectedRepo,email:$('request-email').value.trim(),category:$('request-type').value,subject:$('request-title').value.trim(),description:$('request-description').value.trim(),diagnostics:$('request-diagnostics').value.trim(),turnstile_token:turnstileToken};
setReady(false);message('Submitting your report…');
try{const response=await api.submit(payload);const tracking=response?.tracking_id||response?.trackingId;
if(typeof tracking!=='string'||!tracking.trim())throw Error('The server did not return a tracking ID. Check your email or contact support before trying again.');
$('report-result').hidden=false;$('report-tracking-id').textContent=tracking;$('report-tracking-link').href='/support/?tracking_id='+encodeURIComponent(tracking)+'#track-report';
message('Report received. Confirm the email we send you before a GitHub issue can be created.','success');form.reset();turnstileToken='';if(window.turnstile&&widgetId!==null)window.turnstile.reset(widgetId);
}catch(error){message(error.status===429?'Rate limit reached. Please wait before trying again.':error.message,'error');turnstileToken='';if(window.turnstile&&widgetId!==null)window.turnstile.reset(widgetId)}
finally{setReady(serviceReady&&routingReady)}
});
trackForm?.addEventListener('submit',async event=>{event.preventDefault();const id=$('tracking-id').value.trim();if(!id)return;trackResult.textContent='Checking report status…';try{const result=await api.track(id);const state=result.status||result.state||'Pending';trackResult.textContent='Tracking '+id+': '+state+(result.message?' — '+result.message:'')}catch(error){trackResult.textContent=error.message}});
const initial=new URLSearchParams(location.search).get('tracking_id');if(initial&&initial.length<200){$('tracking-id').value=initial}
})();
