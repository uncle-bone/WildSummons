local aB,b=...local a={}b.Rider=a
local j,r,X,z,q,ak,A,Z=b.AdapterHost,b.Places,b.FairSort,b.Str,b.Num,b.Sanitize,b.FormatMoney,b.TruncUtf8
local u,R,aw,E,y,v=b.Key,b.CleanName,b.FullName,b.IsSecret,b.EnsureDB,b.RegisterEvent
local G,H,aA=math.floor,math.max,math.min
local aj,a_,aO,aG=600,8,40,150
local aS,aP,aY,aL=3,6,5,90
local o,ar,F=600,180,16
local aT,aU,aV=5000,500000,10000
local ai,aW,aq,aX=1800,300,60,6
local g={queued=1,accepted=2,invited=3,ingroup=4,summoning=5,portal=6,summon_accepted=7,arrived=8,paid=9,done=10}a.STAGE_RANK=g
a.active,a.pendingInviteFrom,a.pendingSummon,a.pendingSummonFrom=nil,nil,false,nil
local ay,_,ao,ap,e,af,ag=nil,nil,nil,nil,nil,nil,nil
local ac,L=false,{}local h={open=false,partner=nil,isPeer=false,wOver=false,wStr=false,offered=0,closedAt=0}local aE={["aq20"]="aq",["aq40"]="aq",["molten core"]="brm",["blackwing lair"]="brm",["blackrock depths"]="brm",["blackrock spire"]="brm"}local function c()return b.db and b.db.rider end
local function f(a)return type(a)=="function"end
local function k(a)return type(a)=="table"end
local function M(a)return type(a)=="string"end
local function d(a)b.Print(a)end
local function I()return b.IsRestricted()end
local function V()return b.InCombat()end
local function s()return b.IsTestMode()end
local function O()return b.Now()end
local function w()return b.Epoch()end
local function l()b.Emit("RIDER_CHANGED")end
local function K()b.Emit("DRIVERS_CHANGED")end
local function m(b,a)local b=H(0,G(q(b,0)))return(a and b>a)and a or b end
local function i(a)return g[z(a,""):lower()]or 0 end
local function n(a,...)if not f(a)then
return false end
local b,a=pcall(a,...)return(b and not E(a)and a)and true or false end
local function x()return n(IsInGroup)end
local function t()return n(IsInRaid)end
local function aC()if f(GetRealZoneText)then
local a,b=pcall(GetRealZoneText)if a then
return z(b,"")end end
return""end
local function aD()if f(GetSubZoneText)then
local a,b=pcall(GetSubZoneText)if a then
return z(b,"")end end
return""end
local function aR()local b=40
if f(GetNumGroupMembers)then
local c,a=pcall(GetNumGroupMembers)if c and not E(a)and type(a)=="number"and a>0 and a<=40 then
b=G(a)end end
return b end
local function n(a)return(a:gsub("%-+$",""))end
local function U(a,c)if not a or not c or a==""or c==""then
return false end
if a==c then
return true end
local a,c=n(a),n(c)if a==""or c==""then
return false end
if a==c then
return true end
if b.PlayerRealm()==""or a:find(" ",1,true)or c:find(" ",1,true)then
return a:gsub("%s+","-")==c:gsub("%s+","-")end
return false end
local function n(a,d,c)for d=1,d do
local a=a..d
local b=b.UnitFullNameKey(a)if b and U(b,c)then
return a end end end
local function ad(a)if not a or a==""then
return nil end
if t()then
local a=n("raid",aR(),a)if a then
return a end end
return n("party",4,a)end
local function aa()local a,b=u(b.PlayerName()),b.PlayerRealm():lower()return(a==""and"default"or a).."@"..b end
local function aQ()local a=(k(C_SummonInfo)and C_SummonInfo.GetSummonConfirmTimeLeft)or GetSummonConfirmTimeLeft
if not f(a)then
return nil end
local b,a=pcall(a)return(b and not E(a)and type(a)=="number")and a or nil end
local function aJ()local a=(k(C_SummonInfo)and C_SummonInfo.GetSummonConfirmSummoner)or GetSummonConfirmSummoner
if not f(a)then
return nil end
local b,a=pcall(a)return(b and not E(a)and M(a)and a~="")and R(a)or nil end
local function P()a.pendingSummon,a.pendingSummonFrom=false,nil end
local function aH()local b=a.active
if not b or b.stage=="done"or b.arrivalSent or(i(b.stage)>=g.summon_accepted and b.stage~="paid")then
return false end
local c=aQ()if c and c>0 then
a.pendingSummon,a.pendingSummonFrom=true,aJ()or b.driver
return true end
return false end
local function S(b)a.pendingInviteFrom=nil
P()if b then
h.isPeer,h.offered=false,0 end end
local function n(a)if a and f(a.Cancel)then
a.Cancel()end
return nil end
local function at()ay=n(ay)end
local function J()ao=n(ao)end
local function al()ap=n(ap)end
local function N()ag=n(ag)af=nil end
local function D()at()al()_=n(_)end
local an,Y,ab,ah,am,p,ax,B,ae
local function Q(a,c)local d=a[c]if d~=nil then
return d end
local b=b.AltRealmlessKey(c)return b and a[b]or nil end
local function au(a,d)local c=false
if a[d]~=nil then
a[d],c=nil,true end
local b=b.AltRealmlessKey(d)if b and a[b]~=nil then
a[b],c=nil,true end
return c end
local function aN(b)local a=j and j.Get("sumunion")return(a and f(a.CancelPendingReq)and a.CancelPendingReq(b))and true or false end
local function aF(d)y()local a=c().freeCooldown
if not k(a)then
a={}c().freeCooldown=a
return a,nil end
local b=nil
for e,c in pairs(a)do
local c=m(c)if c<=d then
a[e]=nil elseif not b or c<b then
b=c end end
return a,b end
local function n(a)return a~=nil and a.adapterId=="sumunion"end
local function T(a)return(a and(a.isQuickRide or a.adapterId=="sumunion"or a.adapterId=="wyft"or a.gifted))and"Free"or nil end
a.PriceZeroLabel=T
local function az(a)if not a or a.quickRide~=true then
return false end
if a.adapterId=="native"then
return true end
if k(a.sources)then
for b=1,#a.sources do
if a.sources[b]=="native"then
return true end end end
return false end
local function C(a)return a~=nil and a.isQuickRide==true and m(a.price)==0 end
local function aM(a)if not C(a)or not a.driverKey or a.driverKey==""then
return end
y()if not k(c().freeCooldown)then
c().freeCooldown={}end
c().freeCooldown[a.driverKey]=w()+o
ah()end
local function aZ(a)if not a or not a.driverKey or a.driverKey==""then
return end
local b=b.db and b.db.rider and c().freeCooldown
if k(b)and au(b,a.driverKey)then
ah()end end
local function o(b)ah()local c,b=r.Normalize(b)if b~=""then
local a=a.GetQuickBookLocations()for c=1,#a do
local a=a[c]if a.key==b then
if a.qrAvailable and not a.qrIsFree and a.qrPrice and a.qrPrice>0 then
d("Free Quick Ride unavailable — paid Quick Ride is "..A(a.qrPrice).." (click again to book)")end
break end end end
K()end
local function W(a)if not a or not a.id or not a.driverKey or n(a)then
return end
local f=a.rawDriver or a.driver
local g=j.SendCancel(a.adapterId,f,a.id)and true or false
local d,e,b,c=O(),0,nil,nil
for f,a in pairs(L)do
if(d-a.ts)>ar then
L[f]=nil else
e=e+1
if not c or a.ts<c then
b,c=f,a.ts end end end
if e>=F and b and not L[a.id]then
L[b]=nil end
L[a.id]={id=a.id,adapterId=a.adapterId,target=f,driverKey=a.driverKey,sent=g,retries=0,lastRetryAt=g and d or 0,ts=d}end
local function aI(a,b)if j.SendCancel(a.adapterId,a.target,a.id)then
a.sent,a.retries,a.lastRetryAt=true,a.retries+1,b end end
local function F(d,i,f,j)local h,g=C(d),d.dest
if n(d)then
aN(d.rawDriver or d.driver)end
aM(d)D()J()N()a.active=nil
S(true)p()if f then
ax(f,j)end
l()if i and e then
if f and(x()or t())then
if not s()and(b.db and b.db.rider and c().autoLeaveOnCancel)then
af={wasFree=h,dest=g}ag=b.After(2,function()local b=af
af,ag=nil,nil
if not b or a.active or not e then
return end
if not(x()or t())then
an()else
e=nil
if b.wasFree then
o(b.dest)end end end)else
e=nil
if h then
o(g)end end else
an()end else
if not i then
e=nil end
if h then
o(g)end end end
local function ag(a)local c={}if k(a.crewKeys)then
for a,b in pairs(a.crewKeys)do
if b then
c[a]=true end end end
return{id=a.id,driver=a.driver,rawDriver=a.rawDriver or a.driver,driverKey=a.driverKey,adapterId=a.adapterId,dest=a.dest,destMapID=m(a.destMapID),price=a.price,requestedPrice=a.requestedPrice or a.price,maxPrice=a.maxPrice,priceVerified=a.priceVerified and true or false,paid=a.paid and true or false,status=a.status,stage=a.stage,queuePos=a.queuePos or 0,eta=a.eta or 0,epochTs=a.epochTs or w(),acceptedAt=b.OptNum(a.acceptedAt),expiresAt=w()+aj,resent=a.resent and true or false,arrivalSent=a.arrivalSent and true or false,_arrivedLocal=a._arrivedLocal and true or nil,_needLanded=a._needLanded and true or nil,_needSummonAcc=a._needSummonAcc and true or nil,_testMode=a._testMode and true or nil,fromZone=a.fromZone or"",fromSubZone=a.fromSubZone or"",payee=a.payee,thanked=a.thanked and true or false,isQuickRide=a.isQuickRide and true or false,freePromised=a.freePromised and true or false,gifted=a.gifted and true or false,startedInGroup=a.startedInGroup and true or false,_recorded=a._recorded and true or false,crewKeys=c}end
p=function()y()if not k(c().activeByChar)then
c().activeByChar={}end
local b=aa()if a.active then
a.active.expiresAt=w()+aj
c().activeByChar[b]=ag(a.active)else
c().activeByChar[b]=nil end end
function a.RestoreActive()y()if not k(c().activeByChar)then
c().activeByChar={}return nil end
local e=w()for b,a in pairs(c().activeByChar)do
if not k(a)or e>q(a.expiresAt,0)or a.stage=="done"then
c().activeByChar[b]=nil end end
local d=c().activeByChar[aa()]if k(d)and d.id and d.driverKey then
local h=d.isQuickRide and aP or(m(d.queuePos)>0 and aG or aO)local f,j=H(0,e-q(d.epochTs,e)),(d.priceVerified or i(d.stage)>=g.ingroup)if d.status=="requested"and not j and f>h then
c().activeByChar[aa()]=nil
return nil end
local c=ag(d)c.expiresAt=q(d.expiresAt,e+aj)if c.status=="requested"and j then
c.status="accepted"end
D()a.active=c
ae(c)if c.status=="requested"or(n(c)and i(c.stage)<g.ingroup and not B(c))then
local a=n(c)and c.status=="accepted"and b.OptNum(c.acceptedAt)or nil
local a=n(c)and c.status=="accepted"and(a and(65-H(0,e-a))or(65-f))or(h-f)Y(c.id,H(1,a),c.isQuickRide)end
aH()if C(c)and c.status=="accepted"and not c.arrivalSent and i(c.stage)<g.summon_accepted and not a.pendingSummon then
ab(c.id,H(1,aL-H(0,e-(b.OptNum(c.acceptedAt)or q(c.epochTs,e)))))end
l()return a.active end
return nil end
local function aK(b,a)local a=aw(a)if a==""or a:find("-",1,true)then
return a end
local b=b and aw(b.rawDriver or""):match("^.-%-(.+)$")or nil
return(b and b~="")and(a.."-"..b)or a end
local function av(a,b)if not a or not b then
return end
local b=u(aK(a,b))if b==""or b==a.driverKey then
return end
if not k(a.crewKeys)then
a.crewKeys={}end
if a.crewKeys[b]then
return end
local c=0
for a in pairs(a.crewKeys)do
c=c+1 end
if c<6 then
a.crewKeys[b]=true end end
local function as(a,b)if not a then
return false end
local b=u(b)if b==""then
return false end
if U(b,a.driverKey)then
return true end
if k(a.crewKeys)then
if a.crewKeys[b]then
return true end
for a,c in pairs(a.crewKeys)do
if c and U(b,a)then
return true end end end
return false end
local function ag(c,a,d)for d=1,d do
local b,a=b.UnitFullNameKey(a..d)if a and as(c,a)then
return true end end
return false end
B=function(a)if not a or not(x()or t())then
return false end
if t()and ag(a,"raid",aR())then
return true end
return ag(a,"party",4)end
local function ag()if s()then
if b.TestMode and f(b.TestMode.SimulateLeave)then
return b.TestMode.SimulateLeave()end
d("[Test Mode] Simulated leaving party.")return true end
if I()then
return false,"restricted"end
if k(C_PartyInfo)and f(C_PartyInfo.LeaveParty)then
return pcall(C_PartyInfo.LeaveParty)and true or false elseif f(LeaveParty)then
return pcall(LeaveParty)and true or false end
return false,"unavailable"end
ax=function(e,d)if s()or not e or not(b.db and b.db.rider and c().autoLeaveOnCancel)or not(x()or t())then
return end
if d then
if not V()and not I()then
local a=(k(C_SummonInfo)and C_SummonInfo.CancelSummon)or CancelSummon
if f(a)then
pcall(a)end
if f(StaticPopup_Hide)then
pcall(StaticPopup_Hide,"CONFIRM_SUMMON")end end
b.After(0.2,function()if not a.active and(x()or t())then
local b,a=ag()if not b and a=="restricted"then
ac=true end end end)return end
local b,a=ag()if not b and a=="restricted"then
ac=true end end
local function aR(c)D()J()N()local b=a.active
if not b then
return false end
local f,e=c and B(b)or false,a.pendingSummon
local d=C(b)and not b.arrivalSent
if d then
aM(b)end
if n(b)then
aN(b.rawDriver or b.driver)end
W(b)a.active=nil
S(true)p()if c then
ax(f,e)end
l()if c and d then
K()end
return true end
Y=function(e,c,h)if _ and f(_.Cancel)then
_.Cancel()end
_=b.After(c,function()local a=a.active
if not a or a.id~=e then
return end
if a.status~="requested"and not(n(a)and i(a.stage)<g.ingroup and not B(a))then
return end
d(h and(a.driver.." did not accept Quick Ride in time.")or(a.driver.." did not reply within "..G(c).."s."))W(a)F(a,true)end)end
ab=function(c,e)al()ap=b.After(e or aL,function()ap=nil
local b=a.active
if not b or b.id~=c or not C(b)or b.arrivalSent or i(b.stage)>=g.summon_accepted or a.pendingSummon then
return end
d(b.driver.." did not summon within 90s.")local a,c=B(b),a.pendingSummon
W(b)F(b,true,a,c)end)end
ae=function(b)if not b then
return false end
local d=i(b.stage)if(b.status=="requested"or d<g.ingroup or a.pendingInviteFrom~=nil)and B(b)then
if b.status=="requested"and b.startedInGroup then
return false end
local c,f=false,not C(b)and(n(b)or b.priceVerified)if b.status=="requested"then
D()if C(b)then
ab(b.id)elseif f then
e=nil end
b.status,b.acceptedAt,c="accepted",b.acceptedAt or w(),true
if n(b)then
b.priceVerified=true
if not C(b)then
e=nil end end elseif f then
D()e=nil end
if a.pendingInviteFrom~=nil then
a.pendingInviteFrom,c=nil,true end
if b.stage~="failed"and d<g.ingroup then
b.stage,c="ingroup",true
if not C(b)and(n(b)or b.priceVerified)then
e=nil end end
if c then
p()end
return c end
return false end
local function _(e,f,c)D()local d=(c and c.isQuickRide)and true or false
if not d and not n(f)then
ay=b.After(a_,function()local a=a.active
if not a or a.id~=e or a.status~="requested"or a.resent or n(a)then
return end
a.resent=true
p()j.SendRequest(f,c)end)end
Y(e,d and aP or aO,d)end
function a.BookDriver(c,v,n)if not k(c)or not c.name then
return false,"invalid"end
n=k(n)and n or{}if c.readOnly then
d(c.name.." is a [Chat] listing. Use Whisper to contact manually.")return false,"readonly"end
if c.state=="paused"then
return false,"paused"end
local h=aw(c.rawName or c.name)local o,k=u(h),u(b.PlayerName())if o==""or(k~=""and o==k)or b.IsSelf(h)then
d("You cannot book yourself.")return false,"self"end
if b.Block and b.Block.IsBlocked(h,"driver")then
d(R(h).." is on your blocklist.")return false,"blocked"end
if b.PlayerIsDead()then
d("Cannot book a summon while dead or ghost.")return false,"dead"end
if V()or I()then
d("Cannot book a summon while in combat or restricted.")return false,"combat"end
local k=x()or t()local q=k and(ad(o)~=nil)if k and not q then
d("Leave your current group before booking a summon with another driver.")return false,"in_group"end
local k=n.isQuickRide and true or false
local r=m((k and n.overridePrice~=nil)and n.overridePrice or c.price)if f(j.CanSendRequest)and not j.CanSendRequest(c,k)then
return false,"no_adapter"end
if not v then
e=nil
N()end
ac=false
if a.active then
if i(a.active.stage)<g.arrived then
aR(false)else
D()J()N()a.active=nil
S(true)p()end end
local i,t=aC(),aD()local e={id=b.NewId(),dest=c.dest or"",price=r,isQuickRide=k,fromZone=i}local u,j,g=j.SendRequest(c,e)if not u then
if g=="cooldown"then
d("Please wait before messaging "..R(h).." again.")elseif g=="rate_limit"then
d("Summoners Union request limit reached (5 per 10m). Try again shortly.")end
return false,g or"send_failed"end
local d=w()local g=(c.quickRide==true and r==0)and true or false
a.active={id=e.id,driver=R(h),rawDriver=h,driverKey=o,adapterId=j or c.adapterId or"native",dest=e.dest,destMapID=m(c.mapID),price=e.price,requestedPrice=e.price,maxPrice=n.maxAcceptedPrice~=nil and m(n.maxAcceptedPrice)or nil,priceVerified=false,paid=false,isQuickRide=k,freePromised=g,gifted=false,startedInGroup=q,_testMode=s()and true or nil,status="requested",stage="queued",queuePos=0,eta=0,epochTs=d,expiresAt=d+aj,resent=false,arrivalSent=false,fromZone=i,fromSubZone=t,crewKeys={}}y()if a.GetRideBounty()then
a.CancelRideBounty("booked")end
p()_(e.id,{name=h,rawName=h,adapterId=a.active.adapterId,sources=c.sources},e)l()if s()and b.TestMode and f(b.TestMode.OnRiderBook)then
pcall(b.TestMode.OnRiderBook,c,e.dest,e.price,k)end
return true,a.active end
local function aj(f,b)b=k(b)and b or{}local h,d,g,c=b.maxTries or aS,b.maxAcceptedPrice,b.isQuickRide and true or false,{}for a=1,#f do
local a=f[a]local b=g and q(b.overridePrice,a.price)or q(a.price,0)if d==nil or(b<=d and(g or d==0 or b>0))then
c[#c+1]=a end end
if#c==0 then
e=nil
return false,"none"end
e={cands=c,idx=0,tries=0,maxT=h,opts=b,destKey=b.exactDestKey,maxP=d}for d=1,#c do
if e.tries>=h then
break end
e.idx=d
local b,a=a.BookDriver(c[d],true,b)if b then
e.tries=e.tries+1
return true,a end
if a=="dead"or a=="combat"or a=="in_group"then
e=nil
return false,a end end
e=nil
if b.isFreeQr then
o(b.exactDestKey)end
return false,"send_failed"end
an=function()if not e or not k(e.cands)then
return false end
local c,h,f,g=e.opts or{},e.maxP,e.destKey,e.maxT or aS
if(e.tries or 0)>=g then
e=nil
if c.isFreeQr then
o(f)end
return false,"exhausted"end
local i,b=j.GetDrivers("",false),{}for a=1,#i do
local a=i[a]if a then
local c=u(a.key or a.name)if c~=""then
b[c]=a end end end
local i=w()local j=c.isFreeQr and aF(i)or nil
while e.idx<#e.cands and(e.tries or 0)<g do
e.idx=e.idx+1
local g=e.cands[e.idx]local k=u(g.key or g.name)local b=Q(b,k)if b and not b.readOnly and b.state=="open"and(b.seats==nil or q(b.seats,1)>0)then
local g=m(b.price)local j=(not c.isQuickRide)or(az(b)and q(b.queue,0)==0 and((c.isFreeQr and g==0 and((j and Q(j,k))or 0)<=i)or(not c.isFreeQr and g>0)))local i=c.isQuickRide and q(c.overridePrice,g)or g
local g=b.destKey
if not g or g==""then
aB,g=r.Normalize(b.dest)end
if j and(not f or g==f)and(h==nil or(i<=h and(c.isQuickRide or h==0 or i>0)))then
local c,a=a.BookDriver(b,true,c)if c then
e.tries=(e.tries or 0)+1
d("Trying next driver: "..b.name..".")return true,a end
if a=="dead"or a=="combat"or a=="in_group"then
e=nil
return false,a end end end end
e=nil
if c.isFreeQr then
o(f)end
return false,"exhausted"end
local o={entries={},count=0}local function _(e,f,d,a,b,c)o.ver,o.hour,o.selfKey,o.faction,o.nextLdExp,o.nextFreeCdExp=e,f,d,a,b,c
o.entries,o.count={},0 end
ah=function()_(nil,nil,nil,nil,nil,nil)end
for c,a in ipairs({"DRIVERS_CHANGED","BLOCKLIST_CHANGED","TESTMODE_CHANGED","DB_READY"})do
b.On(a,ah)end
local function ah(a)for b=#a,2,-1 do
local c=math.random(1,b)a[b],a[c]=a[c],a[b]end end
function a.GetQuickBookLocations(a)y()a=k(a)and a or{}local g,i=u(b.PlayerName()),b.PlayerFaction()local e=z(a.filter,""):lower():match("^%s*(.-)%s*$")or""local d,h=w(),b.CurrentHour()local l=f(j.GetDriversVersion)and j.GetDriversVersion()or nil
if l~=nil then
if o.ver~=l or o.hour~=h or o.selfKey~=g or o.faction~=i or(o.nextLdExp~=nil and d>=o.nextLdExp)or(o.nextFreeCdExp~=nil and d>=o.nextFreeCdExp)then
_(l,h,g,i,nil,nil)end
local a=o.entries[e]if a then
return a.list,a.meta end end
local k=j.GetDrivers("",false)local p,n,a=(b.db.rider and c().letDown)or{},X.IsLetDownActive,nil
for c,b in pairs(p)do
if type(b)=="number"and n(b,d)then
local b=G(b)+86401
if not a or b<a then
a=b end end end
local t,c=aF(d)local s,f={},{}for a=1,#k do
local a=k[a]if g==""or a.key~=g then
local b,e=a.destKey,a.dest
if not b or b==""then
e,b=r.Normalize(a.dest)end
if b and b~=""then
local c=s[b]if not c then
local a=r.ByKey(b)local d,g=r.MiniMapPos(a or b)c={key=b,name=(a and a.name)or e or b,zone=(a and a.zone)or"",ax=d,ay=g,freeQr={},paidQr={},paidP={},norm={{},{},{},{},{}}}s[b],f[#f+1]=c,b end
local b=(a.seats==nil)or(q(a.seats,1)>0)if az(a)and not a.readOnly and a.state=="open"and b and a.queue==0 then
local b=m(a.price)if b==0 then
if(Q(t,a.key)or 0)<=d then
c.freeQr[#c.freeQr+1]=a end else
c.paidQr[#c.paidQr+1]=a
c.paidP[#c.paidP+1]=b end end
local b=a.readOnly and 4 or(a.state=="open"and b and(a.queue==0 and 1 or 2))or(((a.state=="open"and not b)or a.state=="busy")and 3)or 5
local b=c.norm[b]b[#b+1]=a end end end
local k,m={},0
for a=1,#f do
local a=s[f[a]]local f,c,g,l,b,o={},0,nil,false,false,nil
if#a.freeQr>0 then
f,c,g,l,b=a.freeQr,#a.freeQr,0,true,true
if#a.paidQr>0 then
o=X.QuickRidePrice(#a.paidQr,a.paidP)end elseif#a.paidQr>0 then
f,c=a.paidQr,#a.paidQr
g=X.QuickRidePrice(c,a.paidP)b=(g~=nil)end
if c>1 then
local g,e={},{}for b=1,c do
local b=f[b].key
g[b]=n(Q(p,b),d)e[b]=X.TieHash(b,a.key,h)end
table.sort(f,function(a,b)local c,d=g[a.key],g[b.key]if c~=d then
return not c end
local c,d=e[a.key],e[b.key]if c~=d then
return c<d end
return a.key<b.key end)end
local h,i=nil,nil
for b=1,5 do
if#a.norm[b]>0 then
h,i=b,a.norm[b]break end end
if b or i then
if e==""or a.name:lower():find(e,1,true)or a.key:lower():find(e,1,true)or a.zone:lower():find(e,1,true)then
local j=i and i[1]or nil
local s,r,e=j and j.price or 0,#a.norm[1]+#a.norm[2],0
if r>0 then
e=999
for b=1,2 do
for c=1,#a.norm[b]do
local a=q(a.norm[b][c].queue,0)if a<e then
e=a end end end end
local i,q=b and f or i,true
for a=1,#i do
if not n(Q(p,i[a].key),d)then
q=false
break end end
if b then
m=m+1 end
k[#k+1]={key=a.key,name=a.name,ax=a.ax,ay=a.ay,availTier=b and 1 or(h+1),qrAvailable=b,qrCount=c,qrPrice=g,qrIsFree=l,paidQrPrice=o,qrDrivers=f,normalWinTier=h,normalTopDriver=j,normalBookPrice=s,freeCount=b and c or#a.norm[1],queuedCount=#a.norm[2],busyCount=#a.norm[3],chatCount=#a.norm[4],pausedCount=#a.norm[5],openBookableCount=r,minQueue=e,displayPrice=b and g or s,allPenalized=q,canBookNormal=(h==1 or h==2),drivers=i}end end end
local d,f=X.SortLocations(k),{totalLocations=#k,qrLocations=m}if l~=nil then
local b=j.GetDriversVersion()if b~=nil then
if o.ver~=b or o.hour~=h or o.selfKey~=g or o.faction~=i or o.count>=16 then
_(b,h,g,i,a,c)else
o.nextLdExp,o.nextFreeCdExp=a,c end
o.entries[e],o.count={list=d,meta=f},o.count+1 end end
return d,f end
function a.QuickRideLocation(e,g)local f,a=a.GetQuickBookLocations(),nil
for b=1,#f do
if f[b].key==e then
a=f[b]break end end
if not a or not a.qrAvailable then
d("No Quick Ride available for "..z(e,"location")..".")K()return false,"no_quickride"end
if g~=nil and a.qrPrice>g then
d("Quick Ride price changed to "..A(a.qrPrice,"Free").." — click again to confirm.")K()return false,"price_changed",a.qrPrice end
y()local i,g,h=(b.db.rider and c().letDown)or{},X.IsLetDownActive,w()local b,c,f,d={},{},a.qrDrivers or{},{}for a=1,#f do
local a=f[a]if g(Q(i,a.key),h)then
c[#c+1]=a else
b[#b+1]=a end end
ah(b)ah(c)for a=1,#b do
d[#d+1]=b[a]end
for a=1,#c do
d[#d+1]=c[a]end
return aj(d,{exactDestKey=e,overridePrice=a.qrPrice,maxAcceptedPrice=a.qrPrice,isQuickRide=true,isFreeQr=a.qrIsFree,maxTries=aY})end
function a.QuickBookLocation(e,f)y()local a,g,b,c=j.GetDrivers("",false),u(b.PlayerName()),{},{}for d=1,#a do
local a=a[d]local d=a.destKey
if not d or d==""then
aB,d=r.Normalize(a.dest)end
if d==e and not a.readOnly and a.state=="open"and(a.seats==nil or q(a.seats,1)>0)and a.key~=g then
if q(a.queue,0)==0 then
b[#b+1]=a else
c[#c+1]=a end end end
for a=1,#c do
b[#b+1]=c[a]end
if#b==0 then
K()return false,"none"end
local a=b[1]if f~=nil and a.price>f then
d("Price changed to "..A(a.price).." — click again to confirm.")K()return false,"price_changed",a.price end
return aj(b,{exactDestKey=e,maxAcceptedPrice=a.price,isQuickRide=false})end
function a.Cancel()e=nil
N()return aR(true)end
function a.EndRide()local b=a.active
if not b then
return false end
if b._needLanded and not b.arrivalSent and not n(b)and not I()then
if j.SendLanded(b.adapterId,b.rawDriver or b.driver,b.id)then
b.arrivalSent,b._needLanded=true,nil end end
if i(b.stage)<g.arrived or(C(b)and not b.arrivalSent and not b._arrivedLocal)then
return a.Cancel()end
e=nil
N()D()J()a.active=nil
S(true)p()l()return true end
function a.OpenTradeWithDriver()local a=a.active
if not a then
return false,"no_active"end
if s()then
if b.TestMode and f(b.TestMode.SimulateTrade)then
return b.TestMode.SimulateTrade(a.rawDriver or a.driver)end
d("[Test Mode] Simulated opening trade with "..z(a.driver,"driver").." ("..A(a.price,T(a))..").")return true end
if V()or I()then
d("Cannot open trade during combat.")return false,"combat"end
local b=(a.payee and a.payee~="")and ad(u(a.payee))or ad(a.driverKey)if not b and k(a.crewKeys)then
for c,a in pairs(a.crewKeys)do
if a then
b=ad(c)if b then
break end end end end
if not b then
d(a.driver.." is not in your party or raid.")return false,"not_in_group"end
if f(CheckInteractDistance)then
local c,b=pcall(CheckInteractDistance,b,2)if not c or E(b)or not b then
d(a.driver.." is too far away to trade.")return false,"out_of_range"end end
if not f(InitiateTrade)then
return false,"unavailable"end
if not pcall(InitiateTrade,b)then
return false,"trade_failed"end
return true end
function a.AcceptPendingInvite()if not a.pendingInviteFrom then
return false,"no_invite"end
if s()then
if b.TestMode and f(b.TestMode.SimulateAccept)then
b.TestMode.SimulateAccept()else
d("[Test Mode] Simulated accepting invite from "..z(a.pendingInviteFrom,"driver")..".")end
a.pendingInviteFrom=nil
l()return true end
if I()then
return false,"restricted"end
local b=(k(C_PartyInfo)and f(C_PartyInfo.AcceptGroup)and C_PartyInfo.AcceptGroup)or(f(AcceptGroup)and AcceptGroup)or nil
if not b then
return false,"unavailable"end
if not pcall(b)then
return false,"failed"end
if a.active then
a.active._acceptSentAt=O()end
if f(StaticPopup_FindVisible)then
for b,a in ipairs({"PARTY_INVITE","PARTY_INVITE_XREALM"})do
local b,a=pcall(StaticPopup_FindVisible,a)if b and k(a)then
a.inviteAccepted=1 end end end
if f(StaticPopup_Hide)then
pcall(StaticPopup_Hide,"PARTY_INVITE")pcall(StaticPopup_Hide,"PARTY_INVITE_XREALM")end
a.pendingInviteFrom=nil
if a.active and i(a.active.stage)<g.invited then
a.active.stage="invited"p()end
l()return true end
local function o()local c=a.active
if not c or not a.pendingSummon or I()or b.PlayerIsDead()then
return end
P()al()e=nil
c.fromMapID,c.fromX,c.fromY=r.Coords()if n(c)or j.SendSummonAccepted(c.adapterId,c.rawDriver or c.driver,c.id)then
c._needSummonAcc=nil else
c._needSummonAcc=true end
if i(c.stage)<g.summon_accepted then
c.stage=c.paid and"paid"or"summon_accepted"end
p()J()local c=c.id
ao=b.After(3,function()ao=nil
local a=a.active
if not a or a.id~=c or a.arrivalSent or i(a.stage)<g.summon_accepted then
return end
local b,c,d,e=false,r.Coords()if c>0 and a.fromMapID and a.fromMapID>0 then
local d,e=d-q(a.fromX,0),e-q(a.fromY,0)if c~=a.fromMapID or(d*d+e*e)>=0.0004 then
b=true end end
if not b and f(CheckInteractDistance)then
local a=ad(a.driverKey)if a then
local c,a=pcall(CheckInteractDistance,a,2)if c and not E(a)and a then
b=true end end end
if b then
am("INTRA_SUBZONE")end end)l()end
local function _()local a=a.active
if a then
a._acceptSentAt=O()end end
local function X()if not a.pendingInviteFrom then
return end
a.pendingInviteFrom=nil
local a=a.active
if a and n(a)and not x()and not t()and not B(a)then
d(a.driver.."'s invite was declined.")F(a,true)return end
l()end
if f(hooksecurefunc)then
if k(C_SummonInfo)and f(C_SummonInfo.ConfirmSummon)then
pcall(hooksecurefunc,C_SummonInfo,"ConfirmSummon",o)end
if f(ConfirmSummon)then
pcall(hooksecurefunc,"ConfirmSummon",o)end
if k(C_PartyInfo)and f(C_PartyInfo.AcceptGroup)then
pcall(hooksecurefunc,C_PartyInfo,"AcceptGroup",_)end
if f(AcceptGroup)then
pcall(hooksecurefunc,"AcceptGroup",_)end
if k(C_PartyInfo)and f(C_PartyInfo.DeclineGroup)then
pcall(hooksecurefunc,C_PartyInfo,"DeclineGroup",X)end
if f(DeclineGroup)then
pcall(hooksecurefunc,"DeclineGroup",X)end end
function a.AcceptPendingSummon()if not a.pendingSummon then
return false,"no_summon"end
if s()then
if b.TestMode and f(b.TestMode.SimulateSummon)then
b.TestMode.SimulateSummon()else
d("[Test Mode] Simulated accepting summon to "..z(a.active and a.active.dest,"destination")..".")end
P()if a.active then
p()end
l()return true end
if I()then
return false,"restricted"end
if b.PlayerIsDead()then
return false,"dead"end
local a=aQ()if a~=nil and a<=0 then
P()l()return false,"expired"end
local a=(k(C_SummonInfo)and C_SummonInfo.ConfirmSummon)or ConfirmSummon
if not f(a)then
return false,"unavailable"end
if not pcall(a)then
return false,"failed"end
if f(StaticPopup_Hide)then
pcall(StaticPopup_Hide,"CONFIRM_SUMMON")end
o()return true end
function a.ToggleFav(a)local b=u(a)if b==""then
return false end
y()local a=c().favs
if not k(a)then
a={}c().favs=a end
if Q(a,b)then
au(a,b)K()return false end
a[b]=true
K()return true end
function a.ClearLetDown(a)y()local b=c().letDown
if not k(b)then
return false end
if a==nil then
c().letDown={}K()return true end
local a=u(a)if a~=""and au(b,a)then
K()return true end
return false end
b.On("DB_READY",function()a.RestoreActive()end)b.On("DRIVER_UNREACHABLE",function(b)local a=a.active
if not a or a.status~="requested"then
return end
local b=u(b)if b==""or not U(b,a.driverKey)then
return end
d(a.driver.." is offline or unreachable.")F(a,true)end)local function o()if I()then
return end
local b=O()for c,a in pairs(L)do
if(b-a.ts)>ar then
L[c]=nil elseif not a.sent and a.retries<3 then
aI(a,b)end end
if ac then
if a.active or not(x()or t())or ag()then
ac=false end end
local a=a.active
if a and not n(a)then
if a._needSummonAcc and not a.arrivalSent and not a._needLanded and j.SendSummonAccepted(a.adapterId,a.rawDriver or a.driver,a.id)then
a._needSummonAcc=nil
p()end
if a._needLanded and not a.arrivalSent and j.SendLanded(a.adapterId,a.rawDriver or a.driver,a.id)then
a.arrivalSent,a._needLanded=true,nil
p()l()end end end
v("PLAYER_REGEN_ENABLED",o)v("ADDON_RESTRICTION_STATE_CHANGED",function()o()if a.active then
l()end end)b.Every(5,o)b.On("BLOCKLIST_CHANGED",function()local c=a.active
if c and i(c.stage)<g.arrived and b.Block and b.Block.IsBlocked(c.rawDriver or c.driver,"driver")then
d("Cancelled ride with blocked driver "..c.driver..".")a.Cancel()end end)v("CHAT_MSG_SYSTEM",function(e,c)local a=a.active
if not a or a.status~="requested"then
return end
local b=b.MatchPlayerNotFound(c)if b and U(u(b),a.driverKey)then
d(a.driver.." is offline or unreachable.")F(a,true)end end)for c,b in ipairs({"PLAYER_DEAD","PLAYER_ALIVE","PLAYER_UNGHOST"})do
v(b,function(b)if b=="PLAYER_DEAD"then
P()end
if a.active then
l()end end)end
b.On("RIDE_EVENT",function(h)if not k(h)then
return end
if h.from and b.Block and b.Block.IsBlocked(h.from,"driver")then
return end
local c=a.active
local o=c and n(c)and c.status=="requested"and h.adapterId=="sumunion"and h.kind=="A"and h.id==nil
if not c or(not o and h.id~=c.id)then
if(h.kind=="A"or h.kind=="P"or h.kind=="S")and h.id and L[h.id]then
local a,b=L[h.id],O()if(b-a.ts)>ar then
L[h.id]=nil elseif U(u(h.from),a.driverKey)and a.retries<3 and(b-a.lastRetryAt)>=5 then
aI(a,b)end end
return end
local o=u(h.from)if o==""or not U(o,c.driverKey)then
return end
if h.kind=="A"then
if c.priceVerified or c.status=="done"or i(c.stage)>=g.ingroup then
return end
local b=b.OptNum(h.price)local k=m(c.requestedPrice~=nil and c.requestedPrice or c.price)if c.isQuickRide and k>0 and(b==nil or b<0)then
return end
local j=(b and b>=0)and aA(999999999,G(b))or 0
local l=(c.maxPrice~=nil)and m(c.maxPrice)or k
local q=(c.freePromised and j>0)local o=c.isQuickRide or n(c)or c.adapterId=="wyft"if q or((l>0 or o)and j>l)or(l==0 and not o and j>500000)then
d("Warning: "..c.driver.." quoted "..A(j).." (higher than allowed). Request cancelled.")local a,b=B(c),a.pendingSummon
W(c)if not V()and f(StaticPopup_Hide)then
pcall(StaticPopup_Hide,"PARTY_INVITE")pcall(StaticPopup_Hide,"PARTY_INVITE_XREALM")end
F(c,true,a,b)return end
local f=n(c)and not B(c)if f then
at()Y(c.id,65,false)else
D()end
c.status="accepted"c.priceVerified=true
c.acceptedAt=c.acceptedAt or w()if i(c.stage)<g.accepted then
c.stage=(n(c)and a.pendingInviteFrom)and"invited"or"accepted"end
if c.startedInGroup and B(c)and i(c.stage)<g.ingroup then
c.stage="ingroup"end
if n(c)then
c.price=k elseif j>0 or((c.isQuickRide or h.free or(b~=nil and b==0))and j==0)then
c.price=j end
if C(c)then
ab(c.id)elseif not f then
e=nil end
c.eta=m(h.eta,3600)p()d(c.driver.." accepted your ride ("..A(c.price,T(c))..").")elseif h.kind=="N"then
local b=ak(h.reason,32)if b==""then
b="busy"end
local e=i(c.stage)if b=="kicked"then
if e>=g.arrived then
return end elseif e>=g.summoning then
return end
local e=(c.status=="requested")if e and b=="closed"and f(j.List)then
local a=j.List()for b=1,#a do
local a=a[b]if a and j.IsEnabled(a.id)and not a.readOnly then
j.RemoveDriver(a.id,c.rawDriver or c.driver)end end end
d(c.driver.." declined: "..b..".")F(c,e and b~="kicked",B(c),a.pendingSummon)return elseif h.kind=="C"then
if i(c.stage)>=g.arrived then
return end
d(c.driver.." cancelled the ride.")b.PlayAlert("cancel")F(c,c.status=="requested",B(c),a.pendingSummon)return elseif h.kind=="P"then
if c.status=="requested"then
at()if not c.isQuickRide then
Y(c.id,aG,false)end end
c.queuePos,c.eta=m(h.pos,99),m(h.eta,3600)p()elseif h.kind=="S"then
local a=z(h.stage,""):lower()if a=="gift"or h.free then
c.price=0
if a=="gift"then
c.gifted=true
p()d(c.driver.." gifted your ride (Free)!")l()return end end
if h.payee and h.payee~=""and h.payee~="g"then
local a=aK(c,h.payee)c.payee=R(a)av(c,a)end
if k(h.crew)then
for a=1,#h.crew do
av(c,h.crew[a])end elseif M(h.crew)and h.crew~=""then
av(c,h.crew)end
if a=="done"then
if i(c.stage)<g.accepted then
return end
D()J()e=nil
if i(c.stage)>=g.arrived and not c._recorded and b.RecordRide then
c._recorded=true
b.RecordRide()end
c.stage,c.status="done","done"S(true)d("Summon completed with "..c.driver.." — click Finish.")p()elseif a=="failed"then
if c.stage=="done"or c.arrivalSent or(i(c.stage)>=g.arrived and c.stage~="paid")then
return end
c.stage="failed"J()P()p()d("Summon failed with "..c.driver..".")elseif a~=""then
if a=="arrived"and C(c)and not c.arrivalSent then
return end
local b=i(a)if b>0 then
if b>=g.accepted then
if c.status=="requested"and(c.priceVerified or b>=g.ingroup)then
D()c.status="accepted"c.acceptedAt=c.acceptedAt or w()if C(c)then
ab(c.id)elseif n(c)or c.priceVerified then
e=nil end end
if b>=g.ingroup and not C(c)and(n(c)or c.priceVerified)then
e=nil end end
local d=i(c.stage)if b>=d or d==0 or((a=="summoning"or a=="portal")and d<g.summon_accepted)then
c.stage=(c.paid and(a=="summon_accepted"or a=="arrived"))and"paid"or a end
p()end end end
l()end)v("PARTY_INVITE_REQUEST",function(e,f)if E(f)then
return end
if b.Block and b.Block.IsBlocked(f,"driver")then
return end
local h,e=R(f),a.active
if e and e.stage~="done"and as(e,f)then
if n(e)and i(e.stage)<g.ingroup then
Y(e.id,65,false)end
a.pendingInviteFrom=h
b.PlayAlert("invite")y()if(b.db.rider and c().autoAcceptInvite~=false)and not x()and not t()and not V()and not I()and not b.PlayerIsDead()and a.AcceptPendingInvite()then
d("Auto-accepted invite from "..h..".")return end
d("Invite received from "..h..". Click Accept Invite in WildSummons.")l()end end)v("PARTY_INVITE_CANCEL",function()local e,c=a.pendingInviteFrom~=nil,a.active
if e then
a.pendingInviteFrom=nil end
if c and n(c)and not x()and not t()and not B(c)and(e or c.stage=="invited")then
local f=O()if c._acceptSentAt and f>=c._acceptSentAt and(f-c._acceptSentAt)<=2 then
local c=c.id
b.After(1,function()local a=a.active
if not a or a.id~=c or not n(a)then
return end
if x()or t()or B(a)or i(a.stage)>=g.ingroup then
return end
d(a.driver.."'s invite was closed.")F(a,true)end)if e then
l()end
return end
d(c.driver.."'s invite was closed.")F(c,true)return end
if e then
l()end end)v("GROUP_ROSTER_UPDATE",function()if not a.active and af and not x()and not t()then
N()if e then
an()end
return end
local b=a.active
if b then
if ae(b)then
l()return end
local a=i(b.stage)if(a>=g.ingroup or b.stage=="failed")and a<g.summon_accepted and not x()and not t()then
W(b)F(b,false)return end end
if a.pendingInviteFrom and(x()or t())then
a.pendingInviteFrom=nil
l()end end)v("UNIT_NAME_UPDATE",function(c,b)local a=a.active
if not a or E(b)or not M(b)then
return end
if(b:match("^party%d+$")or b:match("^raid%d+$"))and ae(a)then
l()end end)v("CONFIRM_SUMMON",function()local c=a.active
if not c or c.stage=="done"or c.arrivalSent or(i(c.stage)>=g.arrived and c.stage~="paid")then
return end
a.pendingSummon,a.pendingSummonFrom=true,aJ()or c.driver
b.PlayAlert("summon")d("Summon ready from "..a.pendingSummonFrom.."! Click Accept Summon to port to "..c.dest..".")l()end)v("CANCEL_SUMMON",function()if not a.pendingSummon then
return end
P()if a.active and a.active.stage=="portal"then
a.active.stage="ingroup"p()end
l()end)local function B(a)local a=z(a,""):gsub("\226\128\153","'"):lower():gsub("['`]",""):gsub("[%c%p]"," "):gsub("%s+"," "):match("^%s*(.-)%s*$")or""return(a:gsub("^the%s+",""))end
am=function(o)local a=a.active
if not a or a.arrivalSent or a._needLanded or i(a.stage)<g.summon_accepted then
return end
local k,h,f,c=aC(),aD(),r.Current(),z(a.dest,"")if c==""then
return end
local f=(f~=""and(r.GoesTo(f,c)or r.GoesTo(c,f)))or(h~=""and(r.GoesTo(h,c)or r.GoesTo(c,h)))if not f then
local b,d=r.Match(c),h~=""and r.Match(h)or nil
local e,g=b and aE[b.key]or nil,d and aE[d.key]or nil
local g=(e~=nil and e==g)local d=(d~=nil and b~=nil and d.key~=b.key and not g)if g then
f=true elseif not d then
if k~=""then
if r.GoesTo(k,c)or r.GoesTo(c,k)then
f=true elseif b and(b.kind=="dungeon"or b.kind=="raid")then
local a=B(k)if(b._zoneStrip~=""and a==b._zoneStrip)or(e=="brm"and(a=="blackrock mountain"or a=="searing gorge"))then
f=true end end end
if not f and a.destMapID and a.destMapID>0 then
local b=r.Coords()if b>0 and b==a.destMapID then
f=true end end end end
if not f then
return end
if o~="PLAYER_ENTERING_WORLD"and o~="INTRA_SUBZONE"and a.fromZone and a.fromZone~=""and k==a.fromZone and h==(a.fromSubZone or"")then
return end
local c=i(a.stage)<g.arrived
J()al()P()e=nil
aZ(a)a._arrivedLocal=true
if a.paid and i(a.stage)<g.paid then
a.stage="paid"elseif c then
a.stage="arrived"end
if(m(a.price)<=0 or a.stage=="paid")and not a._recorded and b.RecordRide then
a._recorded=true
b.RecordRide()end
if n(a)or j.SendLanded(a.adapterId,a.rawDriver or a.driver,a.id)then
a.arrivalSent,a._needLanded=true,nil else
a.arrivalSent,a._needLanded=false,true end
p()if c then
b.PlayAlert("arrived")if m(a.price)<=0 then
d("Arrived at "..a.dest.."! "..(T(a)and"Free ride — click Thank & Leave when ready."or"Click Thank & Leave when ready."))else
d("Arrived at "..a.dest.."! Remember to pay "..A(a.price).." manually via trade.")end end
l()end
for b,a in ipairs({"ZONE_CHANGED_NEW_AREA","ZONE_CHANGED","ZONE_CHANGED_INDOORS"})do
v(a,am)end
v("PLAYER_ENTERING_WORLD",function()local c=a.active
if c and ae(c)then
l()end
am("PLAYER_ENTERING_WORLD")local c=a.pendingSummon
if aH()and not c then
l()end
if a.active then
local c=a.active.id
b.After(2.5,function()local a=a.active
if a and a.id==c and not x()and not t()then
local b=i(a.stage)if(b>=g.ingroup or a.stage=="failed")and b<g.summon_accepted then
W(a)F(a,false)end end end)end end)local function B()h.open,h.partner,h.isPeer,h.wOver,h.wStr,h.offered,h.closedAt=false,nil,false,false,false,0,0 end
local function o(a)if not a or a==""then
return true end
local b=b.Plain(_G.UNKNOWNOBJECT)return(M(b)and b~=""and a==b)or a=="Unknown"end
local function n()local c=a.active
if not c or not h.open or h.partner~=nil then
return end
local b,a=b.UnitFullNameKey("NPC")if o(a)then
a=nil
local b=_G.TradeFrameRecipientNameText
if k(b)and f(b.GetText)then
local c,b=pcall(b.GetText,b)local b=(c and not E(b)and M(b))and b:gsub("%s*%(%*%)$","")or nil
if b and not o(b)then
a=b end end end
if not a then
return end
local b,e=R(a),u(a)if e==""then
return end
local a=as(c,a)h.partner,h.isPeer=b,a
if not a then
if not h.wStr then
h.wStr=true
d("Warning: Trading "..b..", who is NOT your driver ("..c.driver..") or listed crew!")end else
d("Trade opened with "..b..". Agreed price: "..A(c.price,T(c))..((T(c)and m(c.price)==0)and"."or" (pay manually)."))end end
local function o()if not f(GetPlayerTradeMoney)then
return nil end
local b,a=pcall(GetPlayerTradeMoney)return(b and not E(a))and m(a)or nil end
local function u()if not h.open or not a.active then
return end
n()if not h.isPeer then
return end
local b=o()if b~=nil then
h.offered=b end
if h.wOver or b==nil then
return end
local a=m(a.active.price,999999999)if a>0 and b>=a*3 then
h.wOver=true
d("Warning: You are offering "..A(b).." — 3x or more above the agreed "..A(a).."!")end end
v("TRADE_SHOW",function()B()if a.active then
h.open=true
n()end end)for b,a in ipairs({"TRADE_MONEY_CHANGED","PLAYER_TRADE_MONEY","TRADE_ACCEPT_UPDATE","TRADE_TARGET_ITEM_CHANGED"})do
v(a,u)end
v("TRADE_CLOSED",function()if h.open then
local a=o()if a and a>0 then
h.offered=a end end
h.open,h.closedAt=false,O()end)v("TRADE_REQUEST_CANCEL",B)v("UI_INFO_MESSAGE",function(c,e,f)local c=b.Plain(_G.ERR_TRADE_COMPLETE)if not M(c)or c==""then
c="Trade complete."end
local e=(M(f)and not E(f))and f or((M(e)and not E(e))and e or nil)if e~=c or not a.active then
return end
if h.open then
n()local a=o()if a~=nil then
h.offered=a end end
if not h.isPeer or not(h.open or(h.closedAt>0 and(O()-h.closedAt)<=5))then
return end
local a=a.active
local c,e,f=m(a.price,999999999),m(h.offered),h.partner or a.driver
h.isPeer,h.offered,h.closedAt=false,0,0
if c<=0 or e>=c then
a.paid=true
if i(a.stage)>=g.summon_accepted then
if i(a.stage)<g.paid then
a.stage="paid"if not a._recorded and b.RecordRide then
a._recorded=true
b.RecordRide()end
p()d("Payment trade completed with "..f..".")l()end else
p()l()end end end)function a.ThankAndLeave()local e=a.active
if not e then
return false end
y()if c().autoThank~=false and not e.thanked then
local d=j.Get("chat")if d and d.SendWhisperSafe then
local a=ak(c().thanksText,180)local a=b.FormatTemplate(a~=""and a or b.DEFAULTS.rider.thanksText,{driver=e.driver,dest=e.dest,price=T(e)and A(e.price,"Free")or e.price},180)if a==""then
a=b.DEFAULTS.rider.thanksText end
if a~=""and d.SendWhisperSafe(e.rawDriver or e.driver,a)then
e.thanked=true end end end
if s()then
ag()elseif x()or t()then
local b,a=ag()if not b and a=="restricted"then
d("Finish combat before leaving party.")p()l()return false,"restricted"end end
if i(e.stage)>=g.arrived and not e._recorded and b.RecordRide then
e._recorded=true
b.RecordRide()end
a.EndRide()return true end
local function h(a)return f(j.HasOpenDriverFor)and j.HasOpenDriverFor(a)and true or false end
function a.GetRideBounty()y()local a=b.db.rider and c().bounty
if not k(a)or z(a.place,"")==""then
return nil end
if(a.charKey and a.charKey~=aa())or(a.faction and a.faction~=b.PlayerFaction())then
return nil end
local e,d=w(),G(q(a.at,0))local e=H(0,e-d)if d<=0 or e>=ai then
c().bounty=nil
b.Emit("DEMAND_CHANGED")return nil end
a.minsLeft=H(1,math.ceil((ai-e)/60))return a end
function a.CancelRideBounty(h)y()local a=a.GetRideBounty()if not a then
local a=b.db.rider and c().bounty
if a~=nil and(not k(a)or z(a.place,"")=="")then
c().bounty=nil end
return false end
local e,g=ak(a.place,32),m(a.sends)if g>0 and not s()and not a._testMode then
local a=m(a.lastAt)if a>m(c().lastBountySentAt)then
c().lastBountySentAt=a end end
c().bounty=nil
if g>0 then
if s()then
d("[Test Mode] Cancelled ride request for "..e..".")elseif f(j.BroadcastBounty)then
j.BroadcastBounty(e,0,1)end end
if h=="driver_available"then
d("An open driver is now available for "..e.." — ride request cancelled.")end
b.Emit("DEMAND_CHANGED")return true end
function a.RequestRideBounty(e,g)if b.PlayerIsDead()then
d("Cannot request a ride while dead or ghost.")return false,"dead"end
y()local e=(f(r.Match)and r.Match(e))or(f(r.ByKey)and r.ByKey(e))or nil
if not e then
d("Choose a known destination to request a ride.")return false,"invalid_place"end
local e,k=ak(e.name,32),e.key
if e==""then
return false,"invalid_place"end
if not s()and h(k)then
d("An open driver is already available for "..e..".")return false,"driver_available"end
local h,g=b.OptNum(g),aV
if h~=nil and h>0 then
g=H(aT,aA(aU,G(h)))end
local h,a=w(),a.GetRideBounty()local i=(a and q(a.sends,0)>0)and m(a.lastAt)or 0
if not s()then
local a=m(c().lastBountySentAt)if a>i then
i=a end end
if i>0 then
local a=h-i
if a>=0 and a<aq then
local a=aq-a
d("Please wait "..a.."s before sending another ride request.")return false,"cooldown",a end end
if a and q(a.sends,0)>0 and a.placeKey~=k and not s()and f(j.BroadcastBounty)then
j.BroadcastBounty(a.place,0,1)end
local i=G(ai/60)local a={place=e,placeKey=k,copper=g,at=h,sends=0,lastAt=0,minsLeft=i,charKey=aa(),faction=b.PlayerFaction(),_testMode=s()or nil}c().bounty=a
if s()then
a.sends,a.lastAt=1,h
d("[Test Mode] Ride request saved locally: "..e.." for "..A(g)..".")elseif f(j.BroadcastBounty)then
local b=j.BroadcastBounty(e,g,i)if b and b>0 then
a.sends,a.lastAt,c().lastBountySentAt=1,h,h end
d("Requested a ride to "..e.." ("..A(g)..").")end
b.Emit("DEMAND_CHANGED")return true,a end
b.On("DRIVERS_CHANGED",function()if s()or not(b.db and b.db.rider and c().bounty)then
return end
local b=a.GetRideBounty()if b and h(b.placeKey or b.place)then
a.CancelRideBounty("driver_available")end end)function a.ResetTestState()D()J()N()e=nil
S(true)a.active=nil end
b.Every(30,function()local b=a.active
if b and w()>q(b.expiresAt,0)then
D()J()e=nil
S(true)a.active=nil
p()l()end end)b.Every(60,function()if s()or b.PlayerIsDead()then
return end
local d=a.GetRideBounty()if not d then
return end
if h(d.placeKey or d.place)then
a.CancelRideBounty("driver_available")return end
local e=m(d.sends)if e>=aX then
return end
local a=w()if(a-m(d.lastAt))>=((e==0)and aq or aW)and f(j.BroadcastBounty)then
local f=H(1,math.ceil((ai-H(0,a-G(q(d.at,a))))/60))local g=j.BroadcastBounty(d.place,d.copper,f)if g and g>0 then
d.sends,d.lastAt,d.minsLeft,c().lastBountySentAt=e+1,a,f,a
b.Emit("DEMAND_CHANGED")end end end)function a.NextButtonPlan()local c,b=not(V()or I()or b.PlayerIsDead()),a.active
if b then
local d,e=i(b.stage),G(q(b.price,0))if a.pendingSummon then
return{kind="summon",title="Accept Summon to "..Z(b.dest,22),sub="Click to teleport now",enabled=c}end
if a.pendingInviteFrom then
return{kind="invite",title="Accept Invite from "..Z(b.driver,22),sub="Click to join summoning group",enabled=c}end
if b.stage=="arrived"and e>0 then
local a=(b.payee and b.payee~="")and b.payee or b.driver
return{kind="trade",title="Open Trade with "..Z(a,18).." ("..A(b.price)..")",sub="Click to open trade & pay manually",enabled=c}end
if d>=g.paid or(b.stage=="arrived"and e<=0)then
return{kind="thanks",title=b.thanked and"Finish Ride"or("Thank "..Z(b.driver,18).." & Leave"),sub="Click to thank & leave group",enabled=c}end
if b.stage=="summon_accepted"then
return{kind="wait",title="Teleporting to "..Z(b.dest,22),sub="Arriving shortly",enabled=false}end
if b.stage=="failed"then
return{kind="wait",title="Summon failed - waiting retry",sub=z(b.driver,"Driver").." will retry or cancel",enabled=false}end
if b.stage=="ingroup"or d>=g.summoning then
return{kind="wait",title="In group - waiting for portal...",sub=z(b.driver,"Driver").." is preparing your summon",enabled=false}end
local a=q(b.queuePos,0)>0 and("Q#"..G(b.queuePos).." - ")or""return{kind="wait",title="Waiting for "..Z(b.driver,20).."'s invite...",sub=a.."waiting for invite",enabled=false}end
return{kind="quickride_menu",title="Quick Ride Summons",sub="Select bookings with fair drivers",enabled=c}end
