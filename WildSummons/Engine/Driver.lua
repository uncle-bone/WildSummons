local _,b=...local a={}b.Driver=a
local T,F,Z,bi=math.floor,math.max,math.min,math.ceil
local L,bj=table.remove,table.concat
local G,q,M,ai,aa,aQ,aR=type,pcall,pairs,ipairs,tostring,tonumber,next
local h,ap,N,z,w,x,A=b.AdapterHost,b.Places,b.Str,b.Num,b.Sanitize,b.FormatMoney,b.TruncUtf8
local i,C,az,f,p,g=b.Key,b.CleanName,b.FullName,b.IsSecret,b.EnsureDB,b.RegisterEvent
local function d(a)return G(a)=="function"end
local function y(a)return G(a)=="table"end
local function B(a)return G(a)=="string"end
local function j(a)b.Print(a)end
local function n()return b.IsRestricted()end
local function H()return b.InCombat()end
local function t()return b.IsTestMode()end
local function l()return b.Now()end
local aS,aT,aj=60,5,698
a.state,a.pauseReason,a.manualPause,a.manualPauseReason,a.autoPausedReason="closed",nil,false,nil,nil
a.queue,a.crewOnline,a.crewStatus,a.rosterKeys,a.pendingInvites={},{},{},{},{}a.pendingSummonReqId,a.pendingSummonAt,a.castingReqId,a.lastSummonCastAt,a.lastSummonCastStage,a.lastSummonFailAt,a.lastRiderAskAt=nil,0,nil,0,nil,0,0
local ab,aq,ar,aA,r,U=nil,nil,nil,false,nil,false
local V,I,o,s,aU
local function e()return(b.db and b.db.driver)or{}end
local function u(a,b)return F(0,T(z(a,b or 0)))end
local function aV(a)return a and a~="whisper"end
local function ac(a)return aV(a)and a~="sumunion"end
local function ak(a)return(a.isQuickRide or a.adapterId=="sumunion"or a.adapterId=="wyft")and"Free"or nil end
local aW={native="[|cff38bdf8OS|r]",wuber="[|cffa855f7W|r]",wyft="[|cff2dd4bfWY|r]",sumunion="[|cff34d399U|r]",whisper="[|cff94a3b8Whisp|r]"}local function D(a,c)if not a or not c or a==""or c==""then return false end
if a==c then return true end
local d=b.AltRealmlessKey(a)if d and d==c then return true end
local b=b.AltRealmlessKey(c)return b~=nil and b==a end
local function k(c,a)if not c or not a or a==""then return nil end
local d=c[a]if d~=nil then return d end
local b=b.AltRealmlessKey(a)return b and c[b]or nil end
local function as(c)if not c or c==""then return false end
local b,d=b.AltRealmlessKey(c),false
if a.pendingInvites[c]~=nil then a.pendingInvites[c],d=nil,true end
if b and a.pendingInvites[b]~=nil then a.pendingInvites[b],d=nil,true end
if r and D(r,c)then r=nil end
return d end
local function R(b)local a=h and h.Get("sumunion")return(a and d(a.CancelPendingOk)and a.CancelPendingOk(b))and true or false end
local function c()b.Emit("DRIVER_CHANGED")end
local function at()a.tradeState={open=false,reqId=nil,offered=0,closedAt=0,printed=false}end
at()local function O(a,...)if not d(a)then return false end
local c,b=q(a,...)return(c and not f(b)and b)and true or false end
local function W()return O(IsInRaid)end
local function ad()return O(IsInGroup)end
local function aB()if d(GetNumGroupMembers)then local b,a=q(GetNumGroupMembers)if b and not f(a)and G(a)=="number"and a>=0 then return T(a)end end
return 0 end
local function aC(a)return(not d(UnitIsConnected))or O(UnitIsConnected,a)end
local function bk(c)if not c or not O(UnitIsVisible,c)then return false end
if y(C_Map)and d(C_Map.GetBestMapForUnit)then local g,a=q(C_Map.GetBestMapForUnit,"player")local h,b=q(C_Map.GetBestMapForUnit,c)local d=(g and not f(a)and G(a)=="number"and a>0)and a or nil
local e=(h and not f(b)and G(b)=="number"and b>0)and b or nil
if d and e and d~=e then return false end end
return true end
local au,aD
local function J(a)if not(ad()or W())then return not a end
return O(UnitIsGroupLeader,"player")or O(UnitIsGroupAssistant,"player")end
local function aX(e)local a=b.CompactTarget(e)if a==""then return false end
if t()then j("[Test Mode] Simulated invite to "..C(a)..".")return true end
local b=(y(C_PartyInfo)and d(C_PartyInfo.InviteUnit))and C_PartyInfo.InviteUnit or(d(InviteUnit)and InviteUnit or nil)if not b then return false end
local d,c=q(b,a)return d and not f(c)and c~=false end
local function aY(c,d,e)for f=1,d do local a=c..f
local b=b.UnitFullNameKey(a)if b and D(b,e)then return a end end
return nil end
function a.FindUnitToken(d)local a=i(d)if a==""then return nil end
if W()then local b=aB()local c=aY("raid",(b<=0 or b>40)and 40 or b,a)if c then return c end end
return aY("party",4,a)end
local function aZ()local e,c,d=l(),0,false
for b,f in M(a.pendingInvites)do if k(a.rosterKeys,b)then a.pendingInvites[b]=nil
if r and D(r,b)then r=nil end elseif e>=f then a.pendingInvites[b]=nil
if r and D(r,b)then r=nil end
for g=1,#a.queue do local a=a.queue[g]if D(a.key,b)and a.stage=="invited"then a.stage="accepted"d=true end end else c=c+1 end end
return c,d end
local function al()if a.state~="closed"then return true end
local a=b.MainWindow
return(a and a.activeTab=="drive"and a.frame and d(a.frame.IsShown)and a.frame:IsShown())and true or false end
local function aE()return a.state=="closed"and#a.queue==0 and aR(a.pendingInvites)==nil and not al()end
function a.ScanRoster(A)U=false
local D,g,E,F=a.rosterKeys,{},W(),ad()if E then for o=1,Z(aB(),40)do local e,a,h="raid"..o,nil,true
if d(GetRaidRosterInfo)then local y,i,_,_,_,_,_,_,k=q(GetRaidRosterInfo,o)if y and not f(i)and B(i)and i~=""then a=i
if not f(k)and k~=nil then h=k and true or false else h=aC(e)end end end
if not a then local _,q=b.UnitFullNameKey(e)if q then a,h=q,aC(e)end end
if a then local r=i(a)if r~=""then g[r]={unit=e,name=C(a),online=h}end end end elseif F then local s=b.PlayerName()local t=i(s)if t~=""then g[t]={unit="player",name=s,online=true}end
for B=1,4 do local l="party"..B
local m,u=b.UnitFullNameKey(l)if m and m~=""and u then g[m]={unit=l,name=C(u),online=aC(l)}end end end
a.rosterKeys=g
local n,_,d=l(),aZ()local p,v=false,false
for w=#a.queue,1,-1 do local b=a.queue[w]local f,c,j=k(D,b.key),k(g,b.key),b.stage
if(f and f.unit)~=(c and c.unit)or(f and f.online)~=(c and c.online)then d=true end
if c and b.status=="accepted"and(j=="invited"or j=="accepted")then b.stage,b.qrExpiresAt="joined",nil elseif not b._testMode and not c and j=="joined"then b.stage="accepted"end
if b.stage~=j then d=true end
if not b._testMode and c and not c.online and b.stage~="arrived"and b.stage~="paid"then b.offlineSince=b.offlineSince or n
if n>=b.offlineSince and(n-b.offlineSince)>=60 then V(b)L(a.queue,w)p,d=true,true else v=true end else b.offlineSince=nil end end
if v and not aA then aA=true
b.After(60,function()aA=false
if#a.queue>0 then a.ScanRoster()end end)end
local x,z=a.ComputeSeats(),J(false)if x~=aq or z~=ar then aq,ar,d=x,z,true end
local C=y(e().crew)and(a.SyncCrewStatuses(false,true,al())and true or false)or false
if p then I()a.EvaluateAutoPause()o()end
if#a.queue>0 and not t()and au then au(true)end
if not A and(C or(d and(a.state~="closed"or#a.queue>0 or p)))then c()end
return g end
local bl,aF,aG,am=5,0,false,-1
local aH,av={},{}local function aw()am,aH,av=-1,{},{}end
function a.RequestCrewExternalRefresh()if t()then return false end
p()if U then a.ScanRoster(true)end
local b=e().crew
if not y(b)or#b==0 then return false end
local c=false
for f=1,#b do local d=i(b[f])if d~=""and not k(a.rosterKeys,d)then c=true
break end end
if not c then return false end
a.SyncCrewStatuses(false,true,true)local a=l()if aF>0 and(a-aF)<60 then return false end
aF=a
if y(C_FriendList)and d(C_FriendList.ShowFriends)then q(C_FriendList.ShowFriends)end
if O(IsInGuild)then local e=(y(C_GuildInfo)and d(C_GuildInfo.GuildRoster))and C_GuildInfo.GuildRoster or(d(GuildRoster)and GuildRoster or nil)if e then q(e)end end
return true end
local function bm(g)local b,a={},0
for _ in M(g)do a=a+1 end
if a==0 then return b end
if y(C_FriendList)and d(C_FriendList.GetFriendInfo)then for h,i in M(g)do if not b[h]then local k,c=q(C_FriendList.GetFriendInfo,i)if k and not f(c)and y(c)and not f(c.connected)and c.connected==true then b[h],a=true,a-1 end end end end
if a>0 and O(IsInGuild)and d(GetNumGuildMembers)and d(GetGuildRosterInfo)then local l,d=q(GetNumGuildMembers)if l and not f(d)and G(d)=="number"and d>0 then for m=1,Z(T(d),1000)do local n,e,_,_,_,_,_,_,_,j=q(GetGuildRosterInfo,m)if n and not f(j)and j==true and not f(e)and B(e)and e~=""then local f=i(e)if g[f]and not b[f]then b[f],a=true,a-1
if a<=0 then break end end end end end end
return b end
function a.SyncCrewStatuses(o,q,r)p()local d=e().crew
if not y(d)or#d==0 then return false end
local m,e,n=(r~=false),{},false
if m then for l=1,#d do local g=i(d[l])if g~=""and not k(a.rosterKeys,g)then e[g],n=C(d[l]),true end end end
local f={}if n then local a=l()local h=q and am>=0 and a>=am and(a-am)<bl
if h then for p in M(e)do if not av[p]then h=false
break end end end
if h then f=aH else f=bm(e)am,aH,av=a,f,{}for s in M(e)do av[s]=true end end end
local j=false
for t=1,#d do local b=i(d[t])if b~=""then local i=k(a.rosterKeys,b)local c=i and(i.online and"group"or"offline")or(not m and((a.crewStatus[b]=="online")and"online"or"offline")or(f[b]and"online"or"offline"))local k=(c=="group"or c=="online")if a.crewStatus[b]~=c or a.crewOnline[b]~=k then a.crewStatus[b],a.crewOnline[b],j=c,k,true end end end
if j and o then c()end
return j end
function a.ComputeSeats()local d=e()local e,f,g=N(d.seatsMode,"auto"):lower(),W(),ad()local j,k=aZ()if k then b.After(0,c)end
local h,b=(f or(e=="raid"and not g))and 40 or 5,1
if f or g then local i=aB()if i>0 then b=i else local c=0
for _ in M(a.rosterKeys)do c=c+1 end
b=F(1,c)end end
if e=="manual"then return F(0,Z(u(d.seats,3),h-b))end
return F(0,h-b-j)end
local S,aI,aJ,aK=-1,0,0,0
local function bn()local a=l()if S>=0 and(a-S)<0.5 and a>=S then return aI,aJ,aK end
local b,c,d=ap.Coords()aI,aJ,aK,S=b or 0,c or 0,d or 0,a
return aI,aJ,aK end
local function a0(c)c=c or e()local d=0
for b=1,#a.queue do local a=a.queue[b].status
if a=="pending"or a=="accepted"then d=d+1 end end
local e,f=a.ComputeSeats(),a.state=="closed"and"offline"or a.state
local g=(c.acceptQuickRides==true and c.autoInvite~=false and b.IsQuickRideEligible()and a.state=="open"and d==0 and e>0 and not H()and not n()and not b.PlayerIsAFK()and not b.PlayerIsDead()and not b.PlayerInInstance()and not b.PlayerOnTaxi()and J(false))and true or false
return f,g,d,e end
local function a1(a,c,d,f,g)a=a or e()local e,h,i=bn()return{name=b.PlayerName(),dest=w(a.dest or"Orgrimmar",40),mapID=e,x=h,y=i,price=u(a.price,0),seats=g,queue=f,state=c,faction=b.PlayerFaction(),note=w(a.note or"",48),realm=b.PlayerRealm(),quickRide=d,}end
function a.GetShift()local a=e()local b,c,d,e=a0(a)return a1(a,b,c,d,e)end
function a.IsBroadcasting()return a.state~="closed"end
local X=nil
local function a2(a,c,e,b)if h and d(h.IsEnabled)and not h.IsEnabled("native")and not h.IsEnabled("wuber")and not h.IsEnabled("wyft")then return aa(a).."|"..aa((b or 0)>0)end
return aa(a).."|"..aa(c).."|"..aa(e).."|"..aa(b)end
local function E(b)local a=b or a.GetShift()X=a2(a.state,a.quickRide,a.queue,a.seats)h.BroadcastShift(a)return a end
o=function()if not a.IsBroadcasting()then X=nil
return false end
local a=e()local b,c,d,e=a0(a)local f=a2(b,c,d,e)if f==X then return false end
X=f
h.BroadcastShift(a1(a,b,c,d,e))return true end
function a.SetAutoInvite(d)p()local b=d and true or false
e().autoInvite=b
if not b and e().acceptQuickRides==true then e().acceptQuickRides=false
j("Quick Ride turned off (Auto-Invite is off).")if a.IsBroadcasting()then E()end else o()end
c()return true end
function a.SetAcceptQuickRides(f)p()local d=f and true or false
if d and not b.IsQuickRideEligible()then e().acceptQuickRides=false
c()return false,"not_eligible"end
if d and e().autoInvite==false then e().acceptQuickRides=false
j("Auto-invite must be enabled to turn on Quick Ride.")c()return false,"auto_invite_off"end
e().acceptQuickRides=d
if a.IsBroadcasting()then E()end
c()return true end
local function a3()if not b.AdapterHost then return end
for _,b in ai({"wuber","wyft","native","sumunion"})do local a=h.Get(b)if a and d(a.ResetReachProofs)then a.ResetReachProofs()end end end
function a.NoteRiderAsk()if a.IsBroadcasting()then a.lastRiderAskAt=l()end end
local ae,a4=60,200
local Q={}local function af(b,e,c)c=c or l()local a=0
for f,d in M(b)do if G(d)~="number"or c<d or(c-d)>=e then b[f]=nil else a=a+1 end end
if a>a4 then for g in M(b)do b[g]=nil
a=a-1
if a<=a4 then break end end end end
local an,P,m={},{},{}function a.HasPendingDeclines()return#m>0 end
local function bo()if#m==0 or n()then return end
local c,d,b=l(),m,{}m={}for e=1,#d do local a=d[e]if c>=a[5]and(c-a[5])<30 and not h.SendDecline(a[1],a[2],a[3],a[4])then b[#b+1]=a end end
for f=1,#b do if#m<25 then m[#m+1]=b[f]end end end
local function ag(f,g,j,k,n)if not ac(f)then return false end
local a=l()if n then local b=i(g)if b~=""and an[b]and a>=an[b]and(a-an[b])<5 then return false,"throttled"end
local c=1
for h=1,#P do if a>=P[h]and(a-P[h])<10 then P[c]=P[h]c=c+1 end end
for m=c,#P do P[m]=nil end
if#P>=10 then return false,"throttled"end
if b~=""then an[b]=a
af(an,5,a)end
P[#P+1]=a end
local i,d=h.SendDecline(f,g,j,k)if not i and(d=="restricted"or d=="throttle")and k~="timeout"then local e=1
for o=1,#m do local l=m[o]if a>=l[5]and(a-l[5])<30 then m[e]=l
e=e+1 end end
for p=e,#m do m[p]=nil end
for q=1,#m do if m[q][3]==j then return i,d end end
if#m>=25 then L(m,1)end
m[#m+1]={f,g,j,k,a}end
return i,d end
local function a5()if a.IsBroadcasting()then E()end
c()end
function a.Open(f,g,i,j)p()local e=b.db.driver
if f and w(f,40)~=""then e.dest=ap.Normalize(f)end
if g~=nil then e.price=u(g,e.price)end
if i~=nil then e.seats=Z(39,u(i,e.seats))end
if j~=nil then e.note=w(j,48)end
a.manualPause,a.manualPauseReason,a.autoPausedReason,a.pauseReason=false,nil,nil,nil
a.lastRiderAskAt,a.lastSummonCastAt,a.lastSummonCastStage,a.lastSummonFailAt,S,ab,aq,ar=0,0,nil,0,-1,nil,nil,nil
a3()a.state="open"for _,c in ai({"wuber","wyft"})do local a=b.AdapterHost and h.Get(c)if a and d(a.ResetWalk)then a.ResetWalk()end end
a.ScanRoster(true)if not a.EvaluateAutoPause()then E()end
if t()and b.TestMode and d(b.TestMode.OnDriverOpen)then b.TestMode.OnDriverOpen()end
c()return a.state end
function a.Pause(b)if a.state=="closed"then return a.state end
a.state,a.manualPause,a.manualPauseReason="paused",true,b or"manual"a.pauseReason=a.manualPauseReason
E()c()return a.state end
function a.Resume()if a.state=="closed"then return a.state end
a.manualPause,a.manualPauseReason,a.pauseReason,ab,a.state=false,nil,nil,nil,"open"if not a.EvaluateAutoPause()then E()end
c()return a.state end
function a.Close()if a.state=="closed"then return a.state end
local b=a.GetShift()for c=1,#a.queue do local a=a.queue[c]if a then if a.adapterId=="sumunion"then R(a.rawRider or a.rider or a.key)end
ag(a.adapterId,a.rawRider or a.rider,a.id,"closed")end end
a.queue,a.pendingInvites={},{}a.pendingSummonReqId,a.pendingSummonAt,a.castingReqId,a.lastSummonCastAt,a.lastSummonCastStage,a.lastRiderAskAt,a.lastSummonFailAt=nil,0,nil,0,nil,0,0
a3()at()a.state,a.pauseReason,a.manualPause,a.manualPauseReason,a.autoPausedReason="closed",nil,false,nil,nil
X,S,ab,aq,ar,r=nil,-1,nil,nil,nil,nil
af(Q,ae)h.CloseShift(b)c()return a.state end
function a.SetPrice(d)p()local a,b=e(),u(d,0)if a.price~=b then a.price=b
a5()else c()end end
function a.SetSeats(a)p()e().seats=Z(39,u(a,3))o()c()end
function a.SetSeatsMode(b)p()local a=N(b,"auto"):lower()e().seatsMode=(a=="auto"or a=="raid"or a=="manual")and a or"auto"o()c()end
function a.UpdateShiftFields(d,e,f)p()local a,b=b.db.driver,false
if d~=nil then local g=w(d,40)if g~=""then local c=ap.Normalize(g)if c~=""and a.dest~=c then a.dest,b=c,true end end end
if e~=nil then local h=u(e,0)if a.price~=h then a.price,b=h,true end end
if f~=nil then local i=w(f,48)if(a.note or"")~=i then a.note,b=i,true end end
if b then a5()end
return b end
function a.EvaluateAutoPause()if a.state=="closed"then return false end
local i,g=n()local e=e()if not e.autoPause then a.autoPausedReason=nil
if a.manualPause then a.state,a.pauseReason="paused",a.manualPauseReason or"manual"return true end
if a.state=="paused"then a.state,a.pauseReason="open",nil
E()c()end
return false end
local j,f=u(e.minShards,1),0
for c=1,#a.queue do local a=a.queue[c].stage
if a=="invited"or a=="joined"or a=="summoning"then f=f+1 end end
local h=b.ShardCount()ab=h
local d=nil
if b.PlayerIsDead()then d="dead"elseif i and not(g=="combat"and e.holdInCombat)then d=g or"combat"elseif b.PlayerInInstance()then d="instance"elseif b.PlayerOnTaxi()then d="taxi"elseif b.PlayerIsAFK()then d="afk"elseif(h-f)<F(1,j)then d="shards"end
a.autoPausedReason=d
local b=a.manualPause and(a.manualPauseReason or"manual")or d
if b then if a.state~="paused"or a.pauseReason~=b then a.state,a.pauseReason="paused",b
E()c()end
return true elseif a.state=="paused"then a.state,a.pauseReason="open",nil
E()c()end
return false end
function a.CrewList()p()if U then a.ScanRoster(true)end
local b,c=e().crew,{}for d=1,#b do local e=b[d]local f=i(e)local a=a.crewStatus[f]or(a.crewOnline[f]and"online"or"offline")c[d]={name=e,status=a}end
return c end
function a.AddCrew(f)p()local g,e,d=C(f),i(f),e().crew
if e==""then return false,"empty"end
if e==i(b.PlayerName())or b.IsSelf(f)then return false,"self"end
for a=1,#d do if D(i(d[a]),e)then return false,"duplicate"end end
if#d>=3 then return false,"max"end
d[#d+1]=g
aw()a.SyncCrewStatuses(false,true,true)c()return true end
function a.RemoveCrew(f)p()local b,d=i(f),e().crew
for e=#d,1,-1 do if D(i(d[e]),b)then L(d,e)a.crewOnline[b],a.crewStatus[b]=nil,nil
aw()c()return true end end
return false end
function a.InviteCrew()if n()then return 0,"restricted"end
if not J(false)then j("Only the party/raid leader or assistant can invite crew.")return 0,"not_leader"end
p()if U then a.ScanRoster(true)end
local e,h,d=e().crew or{},i(b.PlayerName()),0
for f=1,#e do if a.ComputeSeats()<=0 then break end
local g,c=e[f],i(e[f])if c~=""and c~=h and not b.IsSelf(g)and not k(a.rosterKeys,c)and not k(a.pendingInvites,c)and aX(g)then a.pendingInvites[c],r=l()+aS,c
d=d+1 end end
if d>0 then o()c()end
return d end
s=function(c)for b=1,#a.queue do if a.queue[b].id==c then return a.queue[b],b end end
return nil,nil end
local function ah(b)if b~=nil then return s(b)end
return a.queue[1]end
I=function(c)local b,d=0,l()for e=1,#a.queue do local a=a.queue[e]if(a.status=="pending"or a.status=="accepted")and(a.stage=="queued"or a.stage=="accepted")then b=b+1
if ac(a.adapterId)and not(a.isQuickRide and a.stage=="queued")and(not c or a._lastPPos~=b or(d-(a._lastPAt or 0))>=60)then if h.SendQueuePos(a.adapterId,a.rawRider or a.rider,a.id,b,b*45,c and true or false)then a._lastPPos,a._lastPAt=b,d end end end end end
local function a6(c)local a,b=az(c),b.PlayerRealm()return(a~=""and not a:find("-",1,true)and b~=""and b~="Unknown")and(a.."-"..b)or a end
aU=function()local a,b={},e().crew or{}for c=1,#b do a[c]=a6(b[c])end
return a end
local function K(a,c)return(not ac(a.adapterId))or h.SendStage(a.adapterId,a.rawRider or a.rider,a.id,c,a6(b.PlayerName()),aU())end
aD=function(a)if not a or a.status~="accepted"or a.stage=="arrived"or a.stage=="paid"then return false end
a.stage=a.paid and"paid"or"arrived"K(a,a.stage)if not a.paid then b.PlayAlert("arrived")end
return true end
au=function(f)if t()or#a.queue==0 then return false end
local d=false
for g=1,#a.queue do local b=a.queue[g]local c=b and b.stage
if b and b.status=="accepted"and(c=="portal"or c=="summon_accepted"or(c=="summoning"and a.castingReqId~=b.id))then local e=k(a.rosterKeys,b.key)local a=(e and e.unit)or a.FindUnitToken(b.rawRider or b.rider)if a and bk(a)and aD(b)then d=true end end end
if d and not f then c()end
return d end
V=function(b)if not b then return end
b.qrExpiresAt=nil
if b.adapterId=="sumunion"then R(b.rawRider or b.rider or b.key)end
if b.key then as(b.key)end
if a.pendingSummonReqId==b.id then a.pendingSummonReqId,a.pendingSummonAt=nil,0 end
if a.castingReqId==b.id then a.castingReqId=nil end
if a.tradeState and a.tradeState.reqId==b.id then a.tradeState.reqId=nil end end
function a.EvictAdapterQueue(e)if not B(e)or e==""or#a.queue==0 then return 0 end
local f,d=e:lower(),0
for c=#a.queue,1,-1 do local b=a.queue[c]if b and b.adapterId==f and b.stage~="arrived"and b.stage~="paid"then ag(b.adapterId,b.rawRider or b.rider,b.id,"closed",false)V(b)L(a.queue,c)d=d+1 end end
if d>0 then I()a.EvaluateAutoPause()o()c()end
return d end
local function aL(b,d)V(b)L(a.queue,d)af(Q,ae)I()a.EvaluateAutoPause()o()c()end
function a.AcceptById(g,d)local b=s(g)if not b then return false,"no_entry"end
if not t()and(H()or n())then return false,"restricted"end
if not k(a.rosterKeys,b.key)then if not J(false)then return false,"not_leader"end
if(a.ComputeSeats()+(k(a.pendingInvites,b.key)and 1 or 0))<=0 then return false,"full"end end
local i=(b.status=="pending")local e=u(b.isQuickRide and b.price or(e().price or b.price),b.price)if ac(b.adapterId)then local c,h=h.SendAccept(b.adapterId,b.rawRider or b.rider,b.id,e,45)if not c then return false,h or"send_failed"end end
for a=#m,1,-1 do if m[a][3]==b.id then L(m,a)end end
b.price,b.qrExpiresAt,b.status,b.stage=e,nil,"accepted","accepted"I()local f=false
if i and not d and not H()and not n()and(k(a.rosterKeys,b.key)or(J(false)and a.ComputeSeats()>0))then f=a.OnInviteClicked(b.id)and true or false end
if not f and not d then o()c()end
return true end
function a.Decline(b,c)local a,d=s(b)if not a then return false end
ag(a.adapterId,a.rawRider or a.rider,a.id,c or"busy",false)aL(a,d)return true end
local function a7()local b=X
a.EvaluateAutoPause()if a.IsBroadcasting()and X==b then o()end
c()return true end
local function a8(a,b)if a.adapterId=="sumunion"and not a._suOkSent and h.SendAccept(a.adapterId,b,a.id,a.price,45)then a._suOkSent=true end end
function a.OnInviteClicked(m,p)local f=ah(m)if not f then return false,"no_entry"end
if n()then return false,"restricted"end
local i=k(a.rosterKeys,f.key)and true or false
if not i then if not J(false)then j("Only the party/raid leader or assistant can invite riders.")return false,"not_leader"end
if(a.ComputeSeats()+(k(a.pendingInvites,f.key)and 1 or 0))<=0 then j("No open group seats available.")return false,"full"end end
local k=false
if f.status=="pending"then local d,e=a.AcceptById(f.id,true)if not d then return false,e end
k=true end
f.qrExpiresAt=nil
local g=f.rawRider or f.rider
if i then as(f.key)f.stage="joined"a8(f,g)K(f,"ingroup")return a7()end
if not aX(g)then if k then o()c()end
return false,"invite_failed"end
local c=l()if f.isQuickRide then Q[f.key]=c
af(Q,ae,c)end
a.pendingInvites[f.key],f.stage,r=c+aS,"invited",f.key
a8(f,g)K(f,"invited")if not p and not H()and not n()and not f._invWhisSent then local l=w(e().inviteText,180)if l~=""then local a=b.FormatTemplate(l,{rider=f.rider,dest=w(e().dest or"",40),price=ak(f)and x(f.price,"Free")or x(f.price),driver=b.PlayerName()},200)if a~=""then if t()then j("[Test Mode] Invite whisper -> "..C(f.rider)..": "..a)f._invWhisSent=true else local b=h and h.Get("chat")if b and d(b.SendWhisperSafe)and b.SendWhisperSafe(g,a)then f._invWhisSent=true end end end end end
return a7()end
function a.KickRider(f)local c=ah(f)if not c then return false,"no_entry"end
if n()then return false,"restricted"end
if not t()and not J(true)then j("Only the party/raid leader or assistant can remove riders.")return false,"not_leader"end
local e=c.rawRider or c.rider
local g,b=b.CompactTarget(e),false
if t()then j("[Test Mode] Simulated kick for "..C(e)..".")b=true else local a=d(UninviteUnit)and UninviteUnit or(y(C_PartyInfo)and d(C_PartyInfo.UninviteUnit)and C_PartyInfo.UninviteUnit or nil)if a then b=q(a,g)and true or false end end
if not b then return false,"kick_failed"end
local d=l()Q[c.key]=d
af(Q,ae,d)a.Decline(c.id,"kicked")return true end
function a.OpenTradeWith(e)local c=ah(e)if not c then return false,"no_entry"end
if H()or n()then j("Cannot open trade during combat.")return false,"combat"end
if t()then if b.TestMode and d(b.TestMode.SimulateTrade)then return b.TestMode.SimulateTrade(c.id)end
j("[Test Mode] Simulated trade with "..C(c.rider)..".")return true end
local a=a.FindUnitToken(c.rawRider or c.rider)if not a then j(c.rider.." is not in your party or raid.")return false,"not_in_group"end
if d(CheckInteractDistance)and not O(CheckInteractDistance,a,2)then j(c.rider.." is too far away to trade.")return false,"out_of_range"end
if not d(InitiateTrade)then return false,"unavailable"end
if not q(InitiateTrade,a)then return false,"trade_failed"end
return true end
local function aM(b,e)if not b then return false,"no_entry"end
local d=e or"summoning"local f,g=K(b,d)if not f then return false,g or"send_failed"end
b.stage,a.castingReqId,a.pendingSummonReqId,a.pendingSummonAt=d,b.id,nil,0
if d=="portal"then a.EvaluateAutoPause()end
c()return true end
function a.OnSummonClicked(e)local b=ah(e)if not b then return false,"no_entry"end
if n()then return false,"restricted"end
if a.castingReqId==b.id then return true,"casting"end
local d=l()if a.lastSummonFailAt>0 and d>=a.lastSummonFailAt and(d-a.lastSummonFailAt)<=0.25 then a.lastSummonFailAt=0
return false,"cast_failed"end
if a.lastSummonCastAt>0 and(d-a.lastSummonCastAt)<=1 then local c=a.lastSummonCastStage or"summoning"a.lastSummonCastAt,a.lastSummonCastStage=0,nil
return aM(b,c)end
a.pendingSummonReqId,a.pendingSummonAt=b.id,d
c()return true,"pending_cast"end
function a.MarkPaid(b)local a=ah(b)if not a then return false,"no_entry"end
a.paid,a.stage=true,"paid"K(a,"paid")c()return true end
function a.MarkDone(c)local a,d=s(c)if not a then return false end
if ac(a.adapterId)then h.SendStage(a.adapterId,a.rawRider or a.rider,a.id,"done")end
if(a.stage=="arrived"or a.stage=="paid"or a.stage=="summon_accepted")and b.RecordSummon then b.RecordSummon()end
aL(a,d)return true end
function a.OnThanksClicked(c)local b=ah(c)if not b then return false,"no_entry"end
return a.MarkDone(b.id)end
function a.ReachabilityStatus()if t()then return{level="ok",summary="Test Mode"}end
local k,n=l(),e()local function i(b)local a=h.Get(b)return(a and d(a.ReachFacts))and a.ReachFacts()or{enabled=false}end
local c,d,h,e=i("wuber"),i("wyft"),i("native"),i("sumunion")local o,w=T(z(n.price,0)),a.ComputeSeats()local x=(not c.enabled)or(o==0 and n.acceptQuickRides==true)or(o>=10000)local l=b.PlayerFaction()=="A"local p=F(c.enabled and z(c.lastOwnEchoAt,0)or 0,d.enabled and z(d.lastOwnEchoAt,0)or 0,h.enabled and z(h.lastOwnEchoAt,0)or 0,e.enabled and z(e.lastOwnEchoAt,0)or 0)local q=F(c.enabled and z(c.lastOtherHeardAt,0)or 0,d.enabled and z(d.lastOtherHeardAt,0)or 0,h.enabled and z(h.lastOtherHeardAt,0)or 0,e.enabled and z(e.lastOtherHeardAt,0)or 0)local r,s,t=p>0 and(k-p)or nil,q>0 and(k-q)or nil,a.lastRiderAskAt>0 and(k-a.lastRiderAskAt)or nil
local u=(h.enabled and h.joined)or(c.enabled and c.joined and c.locked)or(d.enabled and d.joined and d.locked)or(e.enabled and e.joined)local j=u and"warn"or"bad"local function v(a,b,c)if a.needsManualJoin then return j,"Not on "..b,"Type /join "..N(a.channel,c)end
return"check","Joining "..b.."...","Joining "..N(a.channel,c)end
local b,f,g="check","Checking...",nil
if a.state~="open"then local m=a.state=="paused"b,f=m and"warn"or"bad",m and"Paused"or"Unavailable"g=m and("Paused"..(a.pauseReason and(" ("..a.pauseReason..")")or"")..". Click Resume when ready.")or"Click Start Summon Service in Drive."elseif not c.enabled and not d.enabled and not h.enabled and not e.enabled then b,f,g="bad","No networks","Enable Wuber, Wyft, OPENSUM, or Union."elseif(c.enabled and c.channelCapHit)or(d.enabled and d.channelCapHit)or(h.enabled and h.channelCapHit)or(e.enabled and e.channelCapHit)then b,f,g="bad","Channels full","Leave an unused channel (/leave <name>)."elseif w<=0 then b,f,g="bad","Group full","Free a seat or change Seats Mode in Settings."elseif(ad()or W())and not J(false)then b,f,g="warn","Not leader","Ask party leader for lead or assist."elseif c.enabled and not c.wuberConflict and not x then b,f,g="bad","Price < 1g","Raise price to 1g+ for Wuber visibility."elseif(c.enabled and c.loginDeferred)or(d.enabled and d.loginDeferred)or(h.enabled and h.loginDeferred)or(e.enabled and e.loginDeferred)then b,f,g="check","Joining...","Waiting for default chat channels."elseif c.enabled and c.wuberConflict then b,f,g=j,"Wuber conflict","Disable Wuber addon in AddOns and /reload."elseif c.enabled and(c.needsManualJoin or not c.joined)then b,f,g=v(c,"Wuber",l and"WuberRideA"or"WuberRideH")elseif d.enabled and d.wyftConflict then b,f,g=j,"Wyft conflict","Disable Wyft addon in AddOns and /reload."elseif d.enabled and(d.needsManualJoin or not d.joined)then b,f,g=v(d,"Wyft",l and"WyftRideA"or"WyftRideH")elseif h.enabled and not h.joined then b,f,g=j,"Not on channel","Type /join "..N(h.channel,l and"OpenSummonA"or"OpenSummonH")elseif e.enabled and e.tsuConflict then b,f,g="warn","TSU active","Disable TSU summons (/su summons off) or turn off Union."elseif e.enabled and not e.joined then b,f,g=(u or e.tsuLoaded)and"warn"or"bad","Not on Union","Type /join "..N(e.channel~=""and e.channel or nil,"SummonersUnion")elseif(r and r<=600)and((s and s<=300)or(t and t<=900))then b,f="ok","Visible"else b,f,g="check","Checking","Waiting for channel echo & peer proof. Click Check again."end
return{level=b,summary=f,fixText=g}end
function a.CheckReachabilityNow()if a.IsBroadcasting()then E()end
h.PingAll(true)c()return a.ReachabilityStatus()end
local function v(a,b,c,d,e,f)return{mode=a,title=b,sub=c,macro=d or"",reqId=e,isQuickRide=f}end
function a.NextButtonPlan(q,r)if a.state=="closed"then return v("idle","Unavailable","Start Summon Service in Drive")end
if H()or n()then return v("wait",H()and"Paused during combat"or"Paused (restricted)","Actions resume when combat ends")end
p()local g=e()local o=w(g.whisperKeyword or"summon",20)if o==""then o="summon"end
local u,B=w(g.dest or"Orgrimmar",40),u(g.price,0)local m=(not t()and d(q))and q or function()return""end
local t,h,e,p,j,c,d,n,i,f=a.queue
local function y(b)local a,g=N(b.stage,b.status),k(a.rosterKeys,b.key)if a=="paid"and not h then h=b elseif a=="joined"or(g and b.status=="accepted"and(a=="invited"or a=="accepted"))then if(not g)or(g.online~=false and not O(UnitIsDeadOrGhost,g.unit))then if not e then e=b end elseif not p then p=b end elseif a=="summoning"and not j then j=b elseif(a=="portal"or a=="summon_accepted")and not c then c=b elseif a=="arrived"and not d then d=b elseif b.isQuickRide and a=="queued"and b.qrExpiresAt~=nil and not n then n=b elseif a=="invited"and not i then i=b elseif(a=="queued"or a=="accepted"or b.status=="pending")and not f then f=b end end
if r then local a=s(r)if a then y(a)end end
for v=1,#t do y(t[v])end
e=e or p
local function k(c)local e,d,i=b.CompactTarget(c.rawRider or c.rider,true),"","/stopmacro [combat]\n"if g.autoKickAfterThanks~=false and(ad()or W())and J(true)and a.FindUnitToken(c.rawRider or c.rider)and e~=""then d="/uninvite "..e end
local f=(e~="")and("/w "..e.." ")or""local h=F(0,255-#i-((d~=""and(#d+1)or 0)+#f))local j=w(g.thanksText,180)local g=(f~=""and h>0)and b.FormatTemplate(j~=""and j or b.DEFAULTS.driver.thanksText,{rider=c.rider,driver=b.PlayerName(),dest=u,price=ak(c)and x(c.price,"Free")or(c.price or 0),},h)or""if g==""and f~=""and h>0 then g=A(b.DEFAULTS.driver.thanksText,h)end
local a={}if g~=""then a[#a+1]=f..g end
if d~=""then a[#a+1]=d end
local b=(#a>0)and(i..bj(a,"\n"))or""return#b>255 and A(b,255)or b end
if h then return v("thanks","Thank "..A(h.rider,20).." & Finish","Click: whispers thanks & finishes ride",k(h),h.id)end
if a.tradeState and a.tradeState.open and a.tradeState.reqId then local b=s(a.tradeState.reqId)if b then return v("wait",A(b.rider,18).." is trading","Offered "..x(a.tradeState.offered,"0c").." / "..x(b.price,"0c").." - click Trade in game window","",b.id)end end
if e then return v("summon","Summon: "..A(e.rider,22),"Click: dismounts, targets & casts Ritual of Summoning",m(e),e.id)end
if j then return v("wait","Summoning "..A(j.rider,22),"Your crew clicks the portal","",j.id)end
if c then if c.adapterId=="whisper"then return v("summon","Re-summon or wait: "..A(c.rider,16),"Whisper rider has no addon; click Done after trade",m(c),c.id)end
local l=(c.stage=="portal")return v(l and"summon"or"wait","Summon sent to "..A(c.rider,20),"Waiting for rider to accept summon",l and m(c)or"",c.id)end
if d then if T(z(d.price,0))<=0 then local w=ak(d)and"Finish free ride: "or"Finish ride: "return v("thanks",w..A(d.rider,16),"Click to finish ride",k(d),d.id)end
return v("trade","Open Trade: "..A(d.rider,16).." ("..x(d.price)..")","Click to open trade (or click Paid in row)","",d.id)end
local function s(a)local b=a.qrExpiresAt and(" ("..F(1,bi(a.qrExpiresAt-l())).."s)")or""return v("invite","Accept Quick Ride: "..A(a.rider,16)..b,"Quick Ride · "..x(a.price,"Free").." · Click to auto-invite","",a.id,true)end
if n then return s(n)end
if i then return v("summon","Invited "..A(i.rider,22),"Waiting to join group (click once joined to summon)",m(i),i.id)end
if a.state=="paused"then return v("wait","Paused"..(a.pauseReason and(" ("..a.pauseReason..")")or""),"No new invites - click Resume")end
if f then if f.isQuickRide then return s(f)end
return v("invite","Invite "..A(f.rider,20),"Click to invite rider into group","",f.id,false)end
return v("idle","Available - waiting for riders",x(B,g.acceptQuickRides and"Free"or nil).." to "..u.." - whisper word: "..o)end
function a.HasPendingQuickRide()for b=1,#a.queue do local a=a.queue[b]if a and a.isQuickRide and a.stage=="queued"and a.qrExpiresAt~=nil then return true end end
return false end
local function a9(f)local q=az(f.rawRider or f.rider)local m=i(q)if m==""or m==i(b.PlayerName())or b.IsSelf(q)then return false end
if b.Block and b.Block.IsBlocked(q,"rider")then return false end
local function i(a)ag(f.adapterId,q,f.id,a,true)return false end
if a.state=="closed"then return i("closed")end
a.EvaluateAutoPause()if a.state=="paused"then return i(a.pauseReason or"busy")end
if s(f.id)then return false end
p()local y=(f.adapterId=="sumunion")local l,z=e(),l()local A=w(l.dest or"",40)local r=y and""or w(f.dest or"",40)if not y and r~=""and not ap.GoesTo(l.dest or"",r)then return i("closed")end
local t=(not y)and(f.isQuickRide and true or false)or false
local v=Z(999999999,u(t and f.price or l.price,0))for e=1,#a.queue do local d=a.queue[e]if D(d.key,m)then if d.stage=="paid"and not k(a.rosterKeys,m)then if b.RecordSummon then b.RecordSummon()end
V(d)L(a.queue,e)break elseif aV(f.adapterId)and d.adapterId=="whisper"then if t or d.stage=="arrived"or d.stage=="paid"or n()then return i("busy")end
if y and((d.status=="pending"and l.autoInvite==false)or(not k(a.rosterKeys,m)and d.stage~="invited"and d.stage~="joined"and d.stage~="summoning"and d.stage~="portal"))then return i("busy")end
local j=u(l.price,v)if not h.SendAccept(f.adapterId,q,f.id,j,45)then return false end
local b=d.id
d.id,d.adapterId,d.rawRider,d.isQuickRide,d.price=f.id,f.adapterId,q,false,j
if y then d._suOkSent=true end
if r~=""then d.dest=r end
if a.pendingSummonReqId==b then a.pendingSummonReqId=d.id end
if a.castingReqId==b then a.castingReqId=d.id end
if a.tradeState and a.tradeState.reqId==b then a.tradeState.reqId=d.id end
if d.status=="pending"and l.autoInvite~=false then d.status,d.stage="accepted","accepted"end
local a=d.stage
if a=="invited"or a=="summoning"or a=="portal"or a=="paid"then K(d,a)elseif a=="joined"then K(d,"ingroup")elseif a=="queued"or a=="accepted"then I()end
c()return true end
return i("busy")end end
local h=k(Q,m)local w=h and(z-h)<ae
if t then if not(l.acceptQuickRides==true and l.autoInvite~=false and b.IsQuickRideEligible())then return i("no_quickride")end
local c=u(l.price,0)local k=(c==0)and(v==0)or(c>0 and v>=1000 and v<=20000 and(v%1000)==0)if not k then return i("price")end
if#a.queue>0 or H()or n()or b.PlayerIsAFK()or b.PlayerIsDead()or b.PlayerInInstance()or b.PlayerOnTaxi()or not J(false)or a.ComputeSeats()<=0 or w then return i("busy")end elseif#a.queue>=25 then return i("full")end
local g={id=f.id,rider=C(q),rawRider=q,key=m,adapterId=f.adapterId,dest=(r~=""and r or A),price=v,isQuickRide=t,qrExpiresAt=t and(z+aT)or nil,status="pending",stage="queued",}a.queue[#a.queue+1]=g
a.lastRiderAskAt=z
if t then if a.IsBroadcasting()then E()end
c()b.PlayAlert("request")j("New |cfffbbf24[QUICK]|r"..(aW[g.adapterId]or"").." from "..g.rider.." ("..x(g.price,"Free")..") — click Accept within 5s!")local o=g.id
b.After(aT,function()local b,d=s(o)if not b or b.stage~="queued"then return end
b.qrExpiresAt=nil
L(a.queue,d)ag(b.adapterId,b.rawRider or b.rider,b.id,"timeout",false)if not b._qrRestricted and not H()and not n()then p()e().acceptQuickRides=false
j("Quick Ride turned off (not accepted within 5s). Your normal shift is still open.")end
I()if a.IsBroadcasting()then E()end
c()end)return true end
b.PlayAlert("request")j("New |cff38bdf8[NORM]|r"..(aW[g.adapterId]or"").." from "..g.rider.." ("..x(g.price,ak(g))..")")local p=false
if not w and l.autoInvite~=false and not H()and not n()and not b.PlayerInInstance()and not b.PlayerOnTaxi()and not b.PlayerIsDead()and not a.HasPendingQuickRide()and(k(a.rosterKeys,m)or(J(false)and a.ComputeSeats()>0))then Q[m]=z
af(Q,ae,z)p=a.OnInviteClicked(g.id,true)and true or false end
if not p and g.status=="pending"then if ac(f.adapterId)then I()end
o()c()end
return true end
b.On("RIDE_REQUEST",function(a)if y(a)and a.id and a.rider then a9(a)end end)b.On("BLOCKLIST_CHANGED",function()if not b.Block then return end
local d=false
for e=#a.queue,1,-1 do local c=a.queue[e]if c and c.stage~="arrived"and c.stage~="paid"and b.Block.IsBlocked(c.rawRider or c.rider,"rider")then V(c)L(a.queue,e)d=true end end
if d then I()o()c()end end)local a_={" thanks "," thx "," thank "," cancel "," how much "," wts "," nvm "}g("CHAT_MSG_WHISPER",function(_,g,h)if t()or a.state~="open"or f(g)or f(h)then return end
p()local c=e()local d=N(c.whisperKeyword or"summon","summon"):lower():match("^%s*(.-)%s*$")or""if d==""then return end
local f=d:gsub("[%c%p]"," "):gsub("%s+"," "):match("^%s*(.-)%s*$")or""local a=az(h)if a==""or i(a)==i(b.PlayerName())or b.IsSelf(a)then return end
local e=N(g,""):lower()if e:find("?",1,true)then return end
if f==""then if(e:match("^%s*(.-)%s*$")or"")~=d then return end else local b=e:gsub("[%c%p]"," "):gsub("%s+"," "):match("^%s*(.-)%s*$")or""if b==""then return end
local i=" "..b.." "if not i:find(" "..f.." ",1,true)then return end
for j=1,#a_ do if i:find(a_[j],1,true)then return end end end
a9({id=b.NewId(),rider=C(a),rawRider=a,adapterId="whisper",dest=w(c.dest or"Orgrimmar",40),price=u(c.price,0),})end)b.On("RIDE_EVENT",function(d)if not y(d)or not d.id then return end
local a,f=s(d.id)if not a then return end
local e=i(d.from)if e==""or not D(e,a.key)then return end
if d.kind=="C"then local c=a.stage
if c=="arrived"or c=="paid"then return end
if c=="invited"or c=="joined"or c=="summoning"or c=="portal"or c=="summon_accepted"then j(a.rider.." cancelled while "..c.."!")b.PlayAlert("cancel")end
aL(a,f)elseif d.kind=="Y"then if a.status=="accepted"and a.stage~="summon_accepted"and a.stage~="arrived"and a.stage~="paid"then a.stage=a.paid and"paid"or"summon_accepted"if a.stage=="paid"then K(a,"paid")end
c()end elseif d.kind=="L"then if a.status=="accepted"and a.stage~="paid"then a.stage=a.paid and"paid"or"arrived"if a.stage=="paid"then K(a,"paid")end
c()end end end)local ax=nil
local function bp()if ax~=nil then return ax end
local b=(y(C_Spell)and d(C_Spell.GetSpellName))and C_Spell.GetSpellName or(d(GetSpellInfo)and GetSpellInfo or nil)if b then local c,a=q(b,aj)if c and not f(a)and B(a)and a~=""then ax=a:lower()return ax end end
return nil end
local function ba(a)if not B(a)or f(a)or a==""then return false end
local b,c=a:lower(),bp()return(c and b==c)or b:find("ritual of summoning",1,true)~=nil end
local function aN(a,b)if a==nil and b==nil then return true end
if not f(b)then if G(b)=="number"then return b==aj end
if b~=nil and aQ(b)==aj then return true end end
if not f(a)then if G(a)=="number"then return a==aj end
if a~=nil and aQ(a)==aj then return true end end
return ba(a)or ba(b)end
local function bb(b,c,g,h)if f(c)or c~="player"or not aN(g,h)then return end
a.lastSummonFailAt=0
local d,e=l(),(b=="UNIT_SPELLCAST_CHANNEL_START")and"portal"or"summoning"if a.pendingSummonReqId and(d-a.pendingSummonAt)<=10 then local f=s(a.pendingSummonReqId)if f then aM(f,e)return end end
if b=="UNIT_SPELLCAST_CHANNEL_START"and a.castingReqId then local a=s(a.castingReqId)if a and a.stage=="summoning"then aM(a,"portal")return end end
a.lastSummonCastAt,a.lastSummonCastStage=d,e end
local function bc(e,g,h,i)if f(g)or g~="player"or not aN(h,i)then return end
local f=(a.pendingSummonReqId~=nil or a.castingReqId~=nil)if e=="UNIT_SPELLCAST_FAILED"then a.lastSummonFailAt=f and 0 or l()if not a.castingReqId then a.lastSummonCastAt,a.lastSummonCastStage=0,nil end end
local d=false
if a.pendingSummonReqId then a.pendingSummonReqId,a.pendingSummonAt,d=nil,0,true end
if e=="UNIT_SPELLCAST_INTERRUPTED"and a.castingReqId then local b=s(a.castingReqId)a.castingReqId=nil
if b and(b.stage=="summoning"or b.stage=="portal")then b.stage=a.FindUnitToken(b.rawRider or b.rider)and"joined"or"accepted"K(b,"failed")j("Summon failed or interrupted for "..b.rider..".")d=true end end
if d then c()end end
g("UNIT_SPELLCAST_START",bb)g("UNIT_SPELLCAST_CHANNEL_START",bb)g("UNIT_SPELLCAST_FAILED",bc)g("UNIT_SPELLCAST_INTERRUPTED",bc)g("UNIT_SPELLCAST_CHANNEL_STOP",function(_,d,e,g)if not f(d)and d=="player"and a.castingReqId and aN(e,g)then local b=s(a.castingReqId)a.castingReqId=nil
if b and b.stage=="summoning"then b.stage=a.FindUnitToken(b.rawRider or b.rider)and"joined"or"accepted"c()end end end)local function ao()if H()or n()then for b=1,#a.queue do local a=a.queue[b]if a.isQuickRide and a.qrExpiresAt then a._qrRestricted=true end end end
a.EvaluateAutoPause()o()end
function a.OnCombatExit()bo()a.EvaluateAutoPause()o()end
local function aO(f)local e,d=i(f),false
if e==""then return false end
if as(e)then d=true end
for c=#a.queue,1,-1 do local b=a.queue[c]if D(b.key,e)and not k(a.rosterKeys,b.key)and b.stage~="arrived"and b.stage~="paid"then V(b)L(a.queue,c)d=true end end
if d then I()a.EvaluateAutoPause()o()c()end
return d end
b.On("DRIVER_UNREACHABLE",aO)g("ADDON_RESTRICTION_STATE_CHANGED",function()if n()then ao()else a.OnCombatExit()end end)g("PLAYER_LOGOUT",function()if t()then return end
for b=1,#a.queue do local a=a.queue[b]if a then if a.adapterId=="sumunion"then R(a.rawRider or a.rider or a.key)end
ag(a.adapterId,a.rawRider or a.rider,a.id,"closed")end end
if a.IsBroadcasting()then h.CloseShift(a.GetShift())end
if b.ChannelOutbox and d(b.ChannelOutbox.FlushCloseNow)then b.ChannelOutbox.FlushCloseNow()end end)b.Every(1,function()if#a.queue>0 and not t()then au()end end)b.Every(30,function()if#a.queue>0 and not n()then I(true)end end)local function bd(e)if a.state=="closed"then return end
local b,d=b.ShardCount(),ab
if d~=nil and b==d and(e~="BAG_UPDATE_DELAYED"or a.pauseReason~="shards")then return end
ab=b
local f,g=a.state,a.pauseReason
a.EvaluateAutoPause()if d~=b and a.state==f and a.pauseReason==g then c()end end
g("BAG_UPDATE",bd)g("BAG_UPDATE_DELAYED",bd)for _,bq in ai({"PLAYER_CONTROL_LOST","PLAYER_CONTROL_GAINED"})do g(bq,a.EvaluateAutoPause)end
for _,br in ai({"PLAYER_REGEN_DISABLED","PLAYER_DEAD","PLAYER_ALIVE","PLAYER_UNGHOST"})do g(br,ao)end
g("PLAYER_FLAGS_CHANGED",function(_,a)if a==nil or(not f(a)and a=="player")then ao()end end)g("ZONE_CHANGED_NEW_AREA",function()S=-1
ao()end)g("PLAYER_ENTERING_WORLD",function()S=-1
aw()if aE()then U=true else a.ScanRoster()end
if al()then a.RequestCrewExternalRefresh()end
ao()end)local function be()if aE()then U=true
return end
a.ScanRoster()o()end
g("GROUP_ROSTER_UPDATE",be)g("PARTY_LEADER_CHANGED",be)local Y
local function bf(c,d)local a=b.Plain(c)if not B(a)or a==""then a=d end
return"^"..a:gsub("%%[1-9]?%$?s","\1"):gsub("([%(%)%.%%%+%-%*%?%[%]%^%$])","%%%1"):gsub("\1","(.+)").."$"end
g("CHAT_MSG_SYSTEM",function(_,d)if f(d)or not B(d)or d==""or(#a.queue==0 and aR(a.pendingInvites)==nil)then return end
if not Y then local function a(c,d)local a=b.Plain(c)return(B(a)and a~="")and a or d end
Y={a(_G.ERR_GROUP_FULL,"Your party is full."),bf(_G.ERR_ALREADY_IN_GROUP_S,"%s is already in a group."),bf(_G.ERR_DECLINE_GROUP_S,"%s declines your group invitation."),a(_G.ERR_PLAYER_WRONG_FACTION,"Target is unfriendly."),a(_G.ERR_WRONG_FACTION,"You cannot invite players from the opposing faction."),}end
local e=false
if d==Y[1]then r=nil
for n=1,#a.queue do local b=a.queue[n]if b.stage=="invited"and not k(a.rosterKeys,b.key)then if b.adapterId=="sumunion"and R(b.rawRider or b.key)then b._suOkSent=nil end
b.stage="accepted"e=true end end
for l in M(a.pendingInvites)do R(l)a.pendingInvites[l]=nil
e=true end elseif d==Y[4]or d==Y[5]then local c,m=(r and k(a.pendingInvites,r)~=nil)and r or nil,-1
if not c then for o,g in M(a.pendingInvites)do if G(g)=="number"and g>m then c,m=o,g end end end
r=nil
if c then R(c)aO(c)end
return else local h=b.MatchPlayerNotFound(d)if h then R(h)aO(h)return end
local j=d:match(Y[2])local k=not j and d:match(Y[3])or nil
local i=i(j or k or"")if i~=""then local p=R(j or k)if as(i)then e=true end
for q=#a.queue,1,-1 do local f=a.queue[q]if D(f.key,i)and f.stage=="invited"then if k then a.Decline(f.id,"declined")return end
if p then f._suOkSent=nil end
f.stage="accepted"e=true end end end end
if e then o()c()end end)local function bg()aw()if not al()then return end
p()local c=e().crew
if not y(c)or#c==0 or aG then return end
aG=true
b.After(1,function()aG=false
if al()then a.SyncCrewStatuses(true,false,true)end end)end
g("FRIENDLIST_UPDATE",bg)g("GUILD_ROSTER_UPDATE",bg)local function bh(_,b)if f(b)or not B(b)then return end
if(b:match("^party%d+$")or b:match("^raid%d+$"))and(ad()or W())then if aE()then U=true
return end
a.ScanRoster()o()end end
g("UNIT_CONNECTION",bh)g("UNIT_NAME_UPDATE",bh)local function ay(a)if not d(a)then return 0 end
local c,b=q(a)return(c and not f(b))and u(b,0)or 0 end
local function aP()if a.tradeState.reqId then return s(a.tradeState.reqId)end
local g,_,f=b.Plain(_G.UNKNOWNOBJECT),b.UnitFullNameKey("NPC")local c,h=nil,false
if f and f~="Unknown"and f~=g then c=f elseif TradeFrameRecipientNameText and d(TradeFrameRecipientNameText.GetText)then local m,n=q(TradeFrameRecipientNameText.GetText,TradeFrameRecipientNameText)local a=m and b.Plain(n)or nil
if B(a)and a~=""and a~="Unknown"and a~=g then local o,p=a:gsub("%s*%(%*%)$","")c,h=o,(p>0)end end
if not c then return nil end
local q,i,b=i(c),C(c):lower(),nil
if h then for r=1,#a.queue do local d=a.queue[r]local j,s=d.rider:match("^([^%-]+)%-"),d.key:match("^(.-)%-[^%-]+$")if(j and j:lower()==i)or s==i then b=d
break end end else for t=1,#a.queue do local k=a.queue[t]if D(k.key,q)then b=k
break end end end
if b then a.tradeState.reqId=b.id
local e=b.stage
if e=="portal"or e=="summon_accepted"or(e=="summoning"and a.castingReqId~=b.id)then aD(b)end
if not a.tradeState.printed then a.tradeState.printed=true
j("Trade opened with "..b.rider..". Verify "..x(b.price,ak(b)).." manually before clicking Trade.")end
return b elseif not a.tradeState.printed and#a.queue>0 then a.tradeState.printed=true
local l=e()j("Trade opened with "..C(c)..". Verify "..x(l.price or 0,l.acceptQuickRides and"Free"or nil).." manually before clicking Trade.")end
return nil end
local function bs()if not a.tradeState.open then return end
if not a.tradeState.reqId then aP()end
a.tradeState.offered=F(0,ay(GetTargetTradeMoney)-ay(GetPlayerTradeMoney))if a.tradeState.reqId then c()end end
g("TRADE_SHOW",function()at()if#a.queue==0 then return end
if d(UnitName)then local a,b,c=q(UnitName,"NPC")if a and(f(b)or f(c))then return end end
a.tradeState.open=true
if aP()then c()end end)for _,bt in ai({"TRADE_MONEY_CHANGED","PLAYER_TRADE_MONEY","TRADE_ACCEPT_UPDATE","TRADE_TARGET_ITEM_CHANGED"})do g(bt,bs)end
g("TRADE_CLOSED",function()if a.tradeState.open then a.tradeState.open,a.tradeState.closedAt=false,l()c()end end)g("TRADE_REQUEST_CANCEL",function()at()c()end)g("UI_INFO_MESSAGE",function(_,h,i)local g=b.Plain(_G.ERR_TRADE_COMPLETE)if not B(g)or g==""then g="Trade complete."end
local k=(B(i)and not f(i))and i or((B(h)and not f(h))and h or nil)if k~=g then return end
local a=a.tradeState
if a.open and not a.reqId then aP()end
if not a.reqId then return end
if not a.open and a.closedAt and(l()-a.closedAt)>5 then a.reqId=nil
return end
if a.open and d(GetTargetTradeMoney)then a.offered=F(0,ay(GetTargetTradeMoney)-ay(GetPlayerTradeMoney))end
local b=s(a.reqId)a.open,a.reqId=false,nil
if not b then return end
local f,e,d=T(z(a.offered,0)),T(z(b.price,0)),N(b.stage,b.status)if e>0 and f<e then j("Warning: "..b.rider.." traded "..x(f,"0c").." (short of "..x(e).."). Click Paid manually if accepted.")elseif e>0 and(d=="joined"or d=="summoning"or d=="invited"or d=="accepted")then b.paid=true
j("Pre-payment received from "..b.rider.." — summon when ready.")elseif(e>0 and f>=e and(d=="portal"or d=="summon_accepted"or d=="arrived"or d=="paid"))or(e==0 and d=="arrived")then b.paid,b.stage=true,"paid"K(b,"paid")j("Payment received from "..b.rider.." — click Thank & Finish!")end
c()end)
