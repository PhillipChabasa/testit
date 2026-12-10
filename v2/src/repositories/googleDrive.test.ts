import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("./storage", () => ({ buildBackup: () => ({version:1, studyProgress:{}, customData:{}, settings:{}, lastModified:1}), parseBackup: (text:string) => { const p=JSON.parse(text); if(p.version!==1) throw Error("invalid"); return p; } }));
import { connectGoogle, disconnectGoogle, listCloudBackups, createCloudBackup, readCloudBackup } from "./googleDrive";
function google() {
  vi.stubGlobal("window", {google:{accounts:{oauth2:{initTokenClient:({callback}:{callback:(r:unknown)=>void}) => ({requestAccessToken:()=>callback({access_token:"test-token"})})}}}});
}
afterEach(()=>{disconnectGoogle();vi.unstubAllGlobals();});
describe("Google Drive backup",()=>{
  it("creates a new snapshot, keeping prior backups intact",async()=>{
    google(); const fetchMock=vi.fn().mockResolvedValue({ok:true,status:200}); vi.stubGlobal("fetch",fetchMock); await connectGoogle(); await createCloudBackup();
    expect(fetchMock.mock.calls[0][0]).toContain("uploadType=multipart");
    const options=fetchMock.mock.calls[0][1]; expect(options.method).toBe("POST");
    const meta=JSON.parse(await (options.body.get("metadata") as Blob).text());
    expect(meta.parents).toEqual(["appDataFolder"]); expect(meta.name).toMatch(/^testit_snapshot_/);
    expect(options.headers.Authorization).toBe("Bearer test-token");
  });
  it("lists snapshots and the original backup across pages, and validates restores",async()=>{
    google(); const fetchMock=vi.fn()
      .mockResolvedValueOnce({ok:true,json:async()=>({nextPageToken:"p2",files:[{id:"1",name:"unrelated",modifiedTime:"2020"},{id:"2",name:"testit_backup.json",modifiedTime:"2022"}]})})
      .mockResolvedValueOnce({ok:true,json:async()=>({files:[{id:"3",name:"testit_snapshot_x",modifiedTime:"2023"}]})})
      .mockResolvedValueOnce({ok:true,text:async()=>'{"version":1}'})
      .mockResolvedValueOnce({ok:true,text:async()=>'{"version":2}'});
    vi.stubGlobal("fetch",fetchMock); await connectGoogle(); const files=await listCloudBackups(); expect(files.map(x=>x.id)).toEqual(["3","2"]); expect(fetchMock.mock.calls[1][0]).toContain("pageToken=p2");
    expect(await readCloudBackup("3")).toEqual({version:1}); await expect(readCloudBackup("2")).rejects.toThrow("invalid");
  });
  it("does not send a request when not connected",async()=>{ const f=vi.fn();vi.stubGlobal("fetch",f);await expect(listCloudBackups()).rejects.toThrow("connect");expect(f).not.toHaveBeenCalled(); });
});
