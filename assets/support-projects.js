/* Shared public-facing labels for GitHub repository routing. */
(function(global){'use strict';
let cache;
async function load(){if(!cache)cache=fetch('/content/support-projects.json',{cache:'no-cache'}).then(async response=>{if(!response.ok)throw Error('Project list unavailable');const data=await response.json();if(!Array.isArray(data.projects))throw Error('Invalid project list');const map=new Map();for(const item of data.projects){if(typeof item.repo==='string'&&/^[a-zA-Z0-9_.-]+$/.test(item.repo)&&typeof item.name==='string'&&item.name.trim())map.set(item.repo,item.name.trim())}return map}).catch(error=>{cache=null;throw error});return cache}
global.MCCProjects=Object.freeze({load,name:(map,repo)=>map?.get(repo)||repo});
})(window);
