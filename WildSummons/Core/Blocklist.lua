local _,OS=...
local Block,type,pairs,next={},type,pairs,next
OS.Block=Block
local Str,Key,Alt=OS.Str,OS.Key,OS.AltRealmlessKey
local ROLES={rider=true,driver=true,both=true}
local function NormR(r,d)r=Str(r,""):lower();return ROLES[r]and r or(d or"both")end
local function Store()OS.EnsureDB();if type(OS.db.blocklist)~="table"then OS.db.blocklist={}end;return OS.db.blocklist end
local function Emit()OS.Emit("BLOCKLIST_CHANGED");OS.Emit("DRIVERS_CHANGED");OS.Emit("DRIVER_CHANGED")end
function Block.Add(name,role,note,source)
local disp,k=OS.CleanName(name),Key(name)
if k==""then return false,"empty"end
local sk=Key(OS.PlayerName())
if(sk~=""and k==sk)or OS.IsSelf(name)then return false,"self"end
local st,alt,wr,cr=Store(),Alt(k),NormR(role,"both"),OS.db and OS.db.driver and OS.db.driver.crew
if wr~="driver"and type(cr)=="table"then
for i=1,#cr do local ck=Key(cr[i]);if ck==k or(alt and ck==alt)then return false,"crew"end end
end
local tk,ex=k,st[k]
if type(ex)~="table"and alt and type(st[alt])=="table"then tk,ex=alt,st[alt]end
local fr,fn,src=wr,OS.TruncUtf8(OS.Sanitize(note or""),80),OS.TruncUtf8(OS.Sanitize(source or"manual"),32)
if type(ex)=="table"and src~="manual"then
local er=NormR(ex.role,"both")
if er=="both"or er~=wr then fr="both"end
if fn==""then fn=Str(ex.note,"")end
end
local e={name=disp~=""and disp or tk,role=fr,note=fn,ts=OS.Epoch()}
st[tk]=e;Emit();return true,e
end
function Block.Remove(name)
local st,hit,raw=Store(),false,Str(name,"")
if raw~=""then
if st[raw]~=nil then st[raw],hit=nil,true end
local rl=raw:lower();if st[rl]~=nil then st[rl],hit=nil,true end
end
local k=Key(name)
if k~=""then
local alt=Alt(k)
if st[k]~=nil then st[k],hit=nil,true end
if alt and st[alt]~=nil then st[alt],hit=nil,true end
end
if not hit then return false end
Emit();return true
end
function Block.Get(name)
local st=OS.db and OS.db.blocklist
if type(st)~="table"or next(st)==nil then return nil end
local k=Key(name);if k==""then return nil end
local e=st[k]
if type(e)~="table"then local alt=Alt(k);e=alt and st[alt]or nil end
return type(e)=="table"and e or nil
end
function Block.IsBlocked(name,role)
local e=Block.Get(name);if not e then return false end
local er=NormR(e.role,"both")
if role==nil or role==""or role=="any"or er=="both"then return true end
return er==Str(role,""):lower()
end
function Block.List()
local st,out=Store(),{}
for k,e in pairs(st)do
if type(e)=="table"then out[#out+1]={key=k,name=Str(e.name,k),role=NormR(e.role,"both"),note=Str(e.note,""),ts=OS.Num(e.ts,0)}end
end
table.sort(out,function(a,b)if a.ts~=b.ts then return a.ts>b.ts end;return a.key<b.key end)
return out
end
function Block.Count()
local st=Store();if next(st)==nil then return 0 end
local n=0;for _,e in pairs(st)do if type(e)=="table"then n=n+1 end end;return n
end
