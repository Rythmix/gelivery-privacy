"use strict";
(()=>{
 const PAGE="https://rythmix.github.io/gelivery-privacy/testers.html";
 const ENDPOINT="https://bwqqevoaorjdvrctcmgs.supabase.co/functions/v1/tester-request";
 const id=name=>document.getElementById(name);
 const form=id("tester-form"),email=id("tester-email"),consent=id("tester-consent"),button=id("request-button"),label=id("request-label"),spinner=button.querySelector(".spinner"),error=id("form-error"),status=id("request-status");
 let pending=null,working=false;
 if(location.search||location.hash)history.replaceState(null,"",location.pathname);
 const ua=navigator.userAgent||"";
 if(/Android/i.test(ua)&&/FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(ua))id("browser-help").hidden=false;
 if(/iPhone|iPad|iPod/i.test(ua))id("apple-help").hidden=false;
 function showError(message,field){error.textContent=message;error.hidden=false;status.hidden=true;if(field){field.focus();if(field===email)email.setAttribute("aria-invalid","true");}}
 function uuid(){if(globalThis.crypto&&typeof crypto.randomUUID==="function")return crypto.randomUUID();if(!globalThis.crypto||typeof crypto.getRandomValues!=="function")throw new Error("secure-browser-needed");const bytes=crypto.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const hex=[...bytes].map(b=>b.toString(16).padStart(2,"0")).join("");return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;}
 function setWorking(value){working=value;button.disabled=value;email.disabled=value;consent.disabled=value;spinner.hidden=!value;label.textContent=value?"Sending your request…":"Request tester access";form.setAttribute("aria-busy",String(value));}
 email.addEventListener("input",()=>{email.removeAttribute("aria-invalid");error.hidden=true;status.hidden=true;});
 consent.addEventListener("change",()=>{error.hidden=true;});
 button.disabled=false;
 form.addEventListener("submit",async event=>{
  event.preventDefault();if(working)return;
  error.hidden=true;email.removeAttribute("aria-invalid");status.hidden=true;
  const value=email.value.trim().toLowerCase();
  if(value.length>254||!value||/[\s\u0000-\u001f\u007f]/.test(value)||!email.checkValidity()||!value.includes("@")){showError("Enter the email you use in Google Play.",email);return;}
  if(!consent.checked){showError("Please agree to send your email to Gelivery.",consent);return;}
  try{if(!pending||pending.email!==value)pending={email:value,request_id:uuid()};}catch(_){showError("Open this page in an updated Chrome browser, or use the email request link below.");return;}
  setWorking(true);
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),25000);
  try{
   const response=await fetch(ENDPOINT,{method:"POST",mode:"cors",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({...pending,consent:true,website:id("website").value}),signal:controller.signal,redirect:"error",referrerPolicy:"no-referrer"});
   let result;try{result=await response.json();}catch(_){throw new Error("unconfirmed");}
   if(response.status===200&&result&&result.ok===true){
    status.classList.remove("pending");status.textContent="Request sent to Gelivery. Please wait for tester access to be approved, then use the links below with this same email.";status.hidden=false;
   }else if(response.status===202){
    status.classList.add("pending");status.textContent="Email delivery could not yet be confirmed. Please wait, then retry with the same email or use the email request link below. Tester access has not been granted.";status.hidden=false;
   }else if(response.status===429){showError("Too many requests right now. Please wait before trying again, or use the email request link below.");}
   else if(response.status===400){showError("Check your email and consent, then try again.");}
   else throw new Error("unconfirmed");
  }catch(_){showError("We could not confirm that your request was sent. Try again with the same email, or use the email request link below.");}
  finally{clearTimeout(timeout);setWorking(false);}
 });
 id("copy-link").addEventListener("click",async()=>{const feedback=id("copy-status");try{if(!navigator.clipboard||!navigator.clipboard.writeText)throw new Error("clipboard-unavailable");await navigator.clipboard.writeText(PAGE);feedback.textContent="Page link copied. It’s ready to share.";}catch(_){const input=id("page-url");input.focus();input.select();input.setSelectionRange(0,input.value.length);feedback.textContent="Press and hold the selected link to copy it.";}});
 if(typeof navigator.share==="function"){const share=id("share-link");share.hidden=false;share.addEventListener("click",async()=>{try{await navigator.share({title:"Try Gelivery",text:"Request tester access and install Gelivery on Android.",url:PAGE});}catch(e){if(!e||e.name!=="AbortError")id("copy-status").textContent="Use Copy page link to share this invitation.";}});}
})();
