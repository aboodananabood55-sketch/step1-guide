/* Gemini through Firebase AI Logic, the same connection as the OB/GYN site (project obgyn-study). There is no Gemini key here: App Check signs each request, for this domain only. */
import{initializeApp}from'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import{initializeAppCheck,ReCaptchaEnterpriseProvider}from'https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js';
import{getAI,getGenerativeModel,GoogleAIBackend}from'https://www.gstatic.com/firebasejs/13.5.1/firebase-ai.js';
const app=initializeApp({apiKey:'AIzaSyCqIIGQLwMe50xNCxt5YaoRNwuE5hZz14c',authDomain:'obgyn-study.firebaseapp.com',projectId:'obgyn-study',storageBucket:'obgyn-study.firebasestorage.app',messagingSenderId:'492267534275',appId:'1:492267534275:web:58b8e464d95ad4b77e2f76'},'ai');
initializeAppCheck(app,{provider:new ReCaptchaEnterpriseProvider('6Lfhck4uAAAAAKAnoJklnGIo5MhIVGXQRwddUaqS'),isTokenAutoRefreshEnabled:false});
const ai=getAI(app,{backend:new GoogleAIBackend()});
const M=['gemini-3.5-flash-lite','gemini-3.8-flash'].map(model=>getGenerativeModel(ai,{model,generationConfig:{responseMimeType:'application/json',temperature:.2}}));
export async function define(w,ctx,ch){
 const p=`You are a medical dictionary for a medical student preparing for USMLE Step 1.\nTerm: "${w}"\n${ch?`Chapter: "${ch}"\n`:''}${ctx?`It appears in: "${ctx}"\n`:''}Always give the medical or biological meaning, never the everyday one. Reply ONLY with JSON: {"definition": one or two short precise sentences defining the term itself in medical wording, "here": ${ctx?'one short sentence saying what it means in the text above':'""'}, "example": one short high-yield medical example sentence, "ar": the Arabic medical term for this meaning, two to four words, "wiki": the exact title of the English Wikipedia article on this medical meaning, or of the closest article that explains it (for margination: "Leukocyte extravasation"; for binding: "Molecular binding"), "" only if nothing fits}. Write abbreviations in full.`;
 let err;for(const m of M){try{const t=(await m.generateContent(p)).response.text().trim().replace(/^```(json)?|```$/g,'');const j=JSON.parse(t);if(j&&j.definition)return j;}catch(e){err=e;}}
 throw err;}
