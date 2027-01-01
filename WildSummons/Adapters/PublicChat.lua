local _,a=...
local c={rx=0,tx=0,dropped=0}
local b={
id="chat",label="Public Chat (/Services)",prefix=nil,
enabledDefault=true,readOnly=true,stats=c
}
local o,y,q,j,z,t=math.floor,math.max,type,pcall,pairs,ipairs
local g,h,k,l,r,e=a.Str,a.Num,a.Sanitize,a.CleanName,a.Key,a.IsSecret
local i,m,d=nil,{},{}
local s,A,B=3600,8,30
local function f(a)return q(a)=="function"end
function b:Init(a)i=a end
function b.ActiveChannelName()local _,b=a.GetChannelIdBySubstr("services")return(q(b)=="string"and b~="")and b or"Services"end
function b:Stats()return{rx=c.rx,tx=c.tx,dropped=c.dropped,seen=i and i.GetSightingCount(b.id)or 0,channel=b.ActiveChannelName()}end
local n={"([^%w])%d+%.?%d*%s*sec[a-z]*([^%a])"}
for _,C in t({"in","within","under","after","every","takes"})do n[#n+1]="([^%w])"..C.."%s+%d+%.?%d*%s*s([^%a])"end
for _,C in t({"cd","cast","eta","wait"})do n[#n+1]="([^%w])%d+%.?%d*%s*s%s+"..C.."([^%a])"end
local function u(l)
local a,f=" "..g(l,"").." ",nil
for d=1,#n do a=a:gsub(n[d],"%1 %2")end
repeat f=a;a=a:gsub("(%d),(%d%d%d)(%D)","%1%2%3")until a==f
a=a:gsub("(%d),(%d)","%1.%2")
local b,c=a:match("[^%w](%d+)%s*g%s*(%d+)%s*s[^%a]")
if not b then b,c=a:match("[^%w](%d+)%s*gold%s*(%d+)%s*s[^%a]")end
if b and c then
local d,e=h(b,0),h(c,0)
if d>=0 and d<=10000 and e>=0 and e<=9999 then
local i=o(d*10000+e*100+0.5)
if i>0 then return i end
end
end
local j=a:match("[^%w](%d+%.?%d*)%s*g[^%a]")or a:match("[^%w](%d+%.?%d*)%s*gold[^%a]")
if j then local d=h(j,0)if d>0 and d<=10000 then return o(d*10000+0.5)end end
local k=a:match("[^%w](%d+%.?%d*)%s*s[^%a]")or a:match("[^%w](%d+%.?%d*)%s*silver[^%a]")
if k then local d=h(k,0)if d>0 and d<=99999 then return o(d*100+0.5)end end
return 0
end
local function p(b,a)
for c=1,#a do if b:find(a[c],1,true)then return true end end
return false
end
local D={" summon "," summons "," summoning "," sum "," sums "," summ "," wuber "}
local E={" tank "," healer "," heal "," dps "," lfg "," boost "," carry "," layer "," have summon "," got summon "}
local F={" wts "," selling "," offering "," clickers "}
local G={" 123 "," inv "}
local H={" need "," wtb "," lf "," looking "," buying "}
function b.ParseLine(i,n)
local f=g(i,""):lower()
if f:find("[wuber eats]",1,true)or not(f:find("sum",1,true)or f:find("wuber",1,true))then return nil end
local e=k(i,220)
if e==""then return nil end
local c=e:lower()
local b=" "..c:gsub("[%c%p]"," "):gsub("%s+"," ").." "
if not p(b,D)or p(b,E)or b:find(" lf%d+m ")then return nil end
local h=l(n)
if h==""then return nil end
local d=a.Places.Match(e)
if not d then return nil end
local o,j=p(b,H),p(b,F)
if o and not j then return{kind="demand",sender=h,dest=d.name,destKey=d.key}end
local m=u(c)
if j or p(b,G)or m>0
or(not c:find("?",1,true)and(c:find("summon to",1,true)or c:find("sum to",1,true)))then
return{kind="driver",sender=h,dest=d.name,destKey=d.key,price=m,note=e}
end
return nil
end
local function v(b,c,d,h)
local a=q(C_ChatInfo)=="table"and f(C_ChatInfo.SendChatMessage)and C_ChatInfo.SendChatMessage or nil
if a then
local i,g=j(a,b,c,nil,d)
if i and not e(g)and g~=false then return true end
if not h then return false,"send_failed"end
end
if f(_G.SendChatMessage)then
local i,g=j(_G.SendChatMessage,b,c,nil,d)
if i and not e(g)and g~=false then return true end
return false,"send_failed"
end
return false,a and"send_failed"or"send_unavailable"
end
local function w(g,h)
local b,d=l(g),k(h,220)
if b==""or d==""then return false,"invalid"end
if b:find("-",1,true)and f(a.CompactTarget)then local e=a.CompactTarget(b)if e~=""then b=e end end
if a.IsTestMode()then a.Print("[Test Mode] Blocked whisper to "..b..": "..a.TruncUtf8(d,80))return true,"test_mode"end
local i,j=v(d,"WHISPER",b,false)
if i then c.tx=c.tx+1;return true end
return false,j
end
function b.SendWhisperSafe(d,e)
if a.InCombat()or a.IsRestricted()then return false,"combat"end
local b,c=l(d),k(e,200)
if b==""or c==""then return false,"invalid"end
return w(b,c)
end
local function x(e)
local b=a.SERVICES_BASES
if q(b)~="table"then return false end
local c=g(e,""):gsub("^%d+%.%s*","")
local d=(c:match("^(.-)%s*%-%s*")or c):match("^%s*(.-)%s*$")or""
return b[d]==true or b[d:lower()]==true
end
function b.TryWhisperBack(n,C)
if a.IsTestMode()then a.Print("[Test Mode] Blocked auto-whisper back to "..l(n)..".")return false,"test_mode"end
a.EnsureDB()
local c=a.db.driver or{}
if not c.whisperBack then return false,"disabled"end
if not a.Driver or a.Driver.state~="open"then return false,"not_open"end
if a.Driver.ComputeSeats and a.Driver.ComputeSeats()<=0 then return false,"full"end
if a.InCombat()or a.IsRestricted()then return false,"combat"end
if a.PlayerIsDead and a.PlayerIsDead()then return false,"dead"end
if a.PlayerInInstance and a.PlayerInInstance()then return false,"instance"end
if f(IsInRaid)then local D,q=j(IsInRaid)if D and not e(q)and q then return false,"raid"end end
local t,b=l(n),r(n)
if t==""or b==""or b==r(a.PlayerName())then return false,"self"end
if a.Driver.rosterKeys and a.Driver.rosterKeys[b]then return false,"in_group"end
local E,u=a.Places.Normalize(c.dest or"")
if u==""or C~=u then return false,"dest_mismatch"end
if i and i.HasStructuredDriver(b)then return false,"driver"end
local g,o=a.Epoch(),{}
for q,D in z(m)do if(g-D)>=s then m[q]=nil end end
if m[b]and(g-m[b])<s then return false,"player_cd"end
for q=1,#d do if(g-d[q])<s then o[#o+1]=d[q]end end
d=o
if#d>=B then return false,"hourly_cap"end
if#d>0 and(g-d[#d])<A then return false,"gap"end
local p=k(c.whisperKeyword or"summon",20)
if p==""then p="summon"end
local v,x=a.DEFAULTS.driver.whisperBackText,k(c.whisperBackText,180)
local y={dest=E,price=a.FormatMoney(c.price or 0,c.acceptQuickRides and"Free"or nil),kw=p,driver=a.PlayerName()}
local h=a.FormatTemplate(x~=""and x or v,y,200)
if h==""then h=a.FormatTemplate(v,y,200)end
local F,G=w(t,h)
if not F then return false,G end
m[b],d[#d+1]=g,g
return true,h
end
function b.ResetWhisperBackLimits()m,d={},{}end
function b.HandleChatEvent(k,l,f,_,n,_,_,_,_,h)
if a.IsTestMode()or not i or not i.IsEnabled(b.id)or g(k,"")=="CHAT_MSG_WHISPER"then return end
if e(l)or e(f)then c.dropped=c.dropped+1;return end
local d=b.ParseLine(l,f)
if not d then return end
local j=d.kind=="demand"
if a.Block and a.Block.IsBlocked(f,j and"rider"or"driver")then return end
c.rx=c.rx+1
a.EnsureDB()
a.db.stats.chatAdsSeen=(a.db.stats.chatAdsSeen or 0)+1
if g(k,"")=="CHAT_MSG_CHANNEL"then
local m=(not e(h)and g(h,"")~="")and h or n
if not e(m)and x(m)then
if a.NoteChanAct and not a.IsSelf(f)then a.NoteChanAct(b.id,b.ActiveChannelName(),j and"r"or"d",r(f))end
if j then b.TryWhisperBack(f,d.destKey)end
end
end
if d.kind=="driver"then
i.ReportDriver(b.id,{
name=d.sender,rawName=a.FullName(f),dest=d.dest,price=d.price,
state="open",seats=nil,queue=0,faction=a.PlayerFaction(),note=d.note,readOnly=true
})
end
end
function b.OpenWhisper(d,i)
local e=l(d)
if e==""then return false end
local c=a.CompactTarget(d)or e
if c==""then c=e end
local g=a.CompactTarget(d,true)or""
if g==""then g=c end
local h=k(i or"",40)
local b="/w "..g.." "..(h~=""and("Hi, summon to "..h.."?")or"Hi, summon available?")
if a.IsTestMode()then a.Print("[Test Mode] Blocked OpenWhisper: "..b)return true,b end
if f(ChatFrame_SendTell)and j(ChatFrame_SendTell,c)then return true,b end
if f(ChatFrame_OpenChat)then j(ChatFrame_OpenChat,b)end
return true,b
end
function b.ServicesCooldownRemaining()
a.EnsureDB()
local d=y(300,o(h(a.db.driver and a.db.driver.adCooldown,900)))
local b,c=o(h(a.db.stats and a.db.stats.lastServicesPostAt,0)),a.Epoch()
return(b>0 and c>=b and(c-b)<d)and(d-(c-b))or 0
end
function b.PostServicesAd(l,r)
if a.IsTestMode()then a.Print("[Test Mode] Blocked /Services ad post (no chat traffic sent).")return false,"test_mode"end
a.EnsureDB()
local w,y=a.IsRestricted()
if w then return false,y or"restricted"end
local i=a.db.driver or{}
local z=(l~=nil and g(l,"")~="")and l or i.adText or"WTS Summon to {dest} - {price} (WildSummons)"
local m=(a.Driver and f(a.Driver.GetShift))and a.Driver.GetShift()or{}
local s=m.price~=nil and m.price or i.price or 0
local n=k(i.whisperKeyword or"summon",20)
if n==""then n="summon"end
local o=a.FormatTemplate(z,{
dest=m.dest or i.dest or"",price=(s==0 and i.acceptQuickRides)and"Free"or s,driver=a.PlayerName(),kw=n
},200)
if o==""then return false,"empty"end
local d,p=0,""
if r~=nil then
if f(GetChannelName)then
local A,q,t=j(GetChannelName,r)
if A and not e(q)and not e(t)and h(q,0)>0 then d,p=h(q,0),g(t,"")end
end
else d,p=a.GetChannelIdBySubstr("services")end
if d<=0 or not x(p)then return false,"services_only"end
local u=b.ServicesCooldownRemaining()
if u>0 then return false,"cooldown",u end
if v(o,"CHANNEL",d,true)then
c.tx=c.tx+1
a.db.stats.servicesPosts=(a.db.stats.servicesPosts or 0)+1
a.db.stats.lastServicesPostAt=a.Epoch()
return true,d
end
if f(ChatFrame_OpenChat)and j(ChatFrame_OpenChat,"/"..tostring(d).." "..o)then return true,d,"chatbox"end
return false,"send_unavailable"
end
b.ExtractPrice=u
a.RegisterEvent("CHAT_MSG_CHANNEL",b.HandleChatEvent)
a.RegisterEvent("CHAT_MSG_SAY",b.HandleChatEvent)
a.RegisterEvent("CHAT_MSG_YELL",b.HandleChatEvent)
a.AdapterHost.Register(b)
