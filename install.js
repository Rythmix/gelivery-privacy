"use strict";
(() => {
 const guide = "https://rythmix.github.io/gelivery-privacy/install.html";
 const invitation = "https://play.google.com/apps/internaltest/4701645128942052483";
 const byId = id => document.getElementById(id);
 // Messenger link tracking and other query/fragment values are not needed or retained.
 if (location.search || location.hash) history.replaceState(null, "", location.pathname);
 const userAgent = navigator.userAgent || "";
 const android = /Android/i.test(userAgent);
 const embedded = /FBAN|FBAV|FB_IAB|Messenger|Instagram/i.test(userAgent);
 if (android && embedded) {
  byId("in-app-help").hidden = false;
  byId("join-link").classList.replace("primary", "secondary");
  byId("join-link").firstChild.textContent = "Continue in this browser ";
 }
 if (/iPhone|iPad|iPod/i.test(userAgent)) byId("apple-help").hidden = false;
 // Fixed, public destinations only. No account details are inferred or supplied.
 byId("join-link").href = invitation;
 byId("copy-link").addEventListener("click", async () => {
  const status = byId("copy-status");
  try {
   if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("Clipboard unavailable");
   await navigator.clipboard.writeText(guide);
   status.textContent = "Link copied. It’s ready to send.";
  } catch (_) {
   const input = byId("install-url");
   input.focus(); input.select(); input.setSelectionRange(0, input.value.length);
   status.textContent = "Press and hold the selected link to copy it.";
  }
 });
 if (typeof navigator.share === "function") {
  const share = byId("share-link"); share.hidden = false;
  share.addEventListener("click", async () => {
   try {
    await navigator.share({title:"Install Gelivery",text:"Join the Gelivery Android test. This guide shows the steps.",url:guide});
   } catch (error) {
    if (error && error.name === "AbortError") return;
    byId("copy-status").textContent = "Use Copy install link to share this guide.";
   }
  });
 }
})();
