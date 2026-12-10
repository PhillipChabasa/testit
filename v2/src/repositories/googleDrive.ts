import { buildBackup, parseBackup } from "./storage";
import type { Backup } from "../domain/types";

// The existing TESTIT client is a public OAuth client, not a client secret.
export const GOOGLE_CLIENT_ID = "545150214161-1smf98p8lh1otefhfh2skfs12lqr28vs.apps.googleusercontent.com";
const scope = "https://www.googleapis.com/auth/drive.appdata";
type TokenResponse = { access_token?: string; error?: string; error_description?: string; expires_in?: number };
type GoogleIdentity = { accounts: { oauth2: { initTokenClient: (config: {client_id:string; scope:string; callback:(r:TokenResponse)=>void; error_callback:(e:{type?:string})=>void}) => {requestAccessToken:(options?:{prompt:string})=>void}; revoke:(token:string, cb:()=>void)=>void } } };
declare global { interface Window { google?: GoogleIdentity } }
let token: string | null = null;
let tokenUntil = 0;
let loading: Promise<void> | null = null;
export type CloudFile = { id:string; name:string; modifiedTime:string };
export function loadGoogle(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.onload = () => window.google?.accounts?.oauth2 ? resolve() : reject(Error("Google sign-in did not load."));
    script.onerror = () => reject(Error("Could not load Google sign-in. Check your connection."));
    document.head.appendChild(script);
  }).catch((e) => { loading = null; throw e; });
  return loading;
}
/** Invoke synchronously from a user click after loadGoogle resolves. Tokens stay in memory. */
export function connectGoogle(): Promise<void> {
  if (!window.google?.accounts?.oauth2) return Promise.reject(Error("Google sign-in is still loading."));
  return new Promise((resolve,reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({client_id:GOOGLE_CLIENT_ID,scope,
      callback:(r) => { if(r.error || !r.access_token) { reject(Error(r.error_description || r.error || "Google did not grant access.")); return; } token=r.access_token; tokenUntil=Date.now()+Math.max(0, (Number(r.expires_in) || 3600) - 60)*1000; resolve(); },
      error_callback:(e) => reject(Error(e.type === "popup_closed" ? "Sign-in window closed." : "Google sign-in could not open or was interrupted.")),
    });
    client.requestAccessToken({prompt:"consent"});
  });
}
export function disconnectGoogle(): void { token=null; tokenUntil=0; }
export function googleConnected(): boolean { return !!token && Date.now() < tokenUntil; }
async function driveFetch(url:string, init:RequestInit = {}): Promise<Response> {
  if (!googleConnected()) throw Error("Please connect to Google again; access has expired.");
  const response=await fetch(url,{...init,headers:{...init.headers,Authorization:`Bearer ${token}`}});
  if (response.status === 401) { disconnectGoogle(); throw Error("Google access expired. Please connect again."); }
  if (!response.ok) throw Error(`Google Drive request failed (${response.status}).`);
  return response;
}
export async function listCloudBackups():Promise<CloudFile[]> {
  const files:CloudFile[]=[]; let next="";
  do {
    const params=new URLSearchParams({spaces:"appDataFolder",fields:"nextPageToken,files(id,name,modifiedTime)",pageSize:"100"});
    if(next) params.set("pageToken",next);
    const data=await (await driveFetch(`https://www.googleapis.com/drive/v3/files?${params}`)).json() as {nextPageToken?:string;files?:CloudFile[]};
    files.push(...(data.files||[]).filter(x => x.name === "testit_backup.json" || x.name.startsWith("testit_snapshot_"))); next=data.nextPageToken || "";
  } while(next);
  return files.sort((a,b)=>b.modifiedTime.localeCompare(a.modifiedTime));
}
export async function createCloudBackup():Promise<void> {
  const backup=buildBackup();
  // Never replace an existing cloud copy: another device may have unsynced progress.
  const form=new FormData();
  form.append("metadata",new Blob([JSON.stringify({name:`testit_snapshot_${new Date().toISOString()}.json`,parents:["appDataFolder"]})],{type:"application/json"}));
  form.append("media",new Blob([JSON.stringify(backup)],{type:"application/json"}));
  await driveFetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",{method:"POST",body:form});
}
export async function readCloudBackup(id:string):Promise<Backup> {
  const raw=await (await driveFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`)).text();
  return parseBackup(raw);
}
