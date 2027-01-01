local _,OS=...local TM,y,p,P,v={},type,pcall,pairs,table.remove OS.TestMode=TM
local K,S,N,A,E,L=OS.Key,OS.Str,OS.Sanitize,OS.AltRealmlessKey,OS.Emit,OS.Print
local function f(a)return y(a)=="function"end
local function g(a)return y(a)=="table"end
local c={{adapterId="native",name="Testlock Alpha",dest="Orgrimmar",mapID=1454,x=0.452,y=0.638,price=15000,seats=3,queue=0,quickRide=true,driverClass="WARLOCK",driverLevel=60,note="[Test Mode] Valley of Strength"},{adapterId="native",name="Testlock Beta",dest="Orgrimmar",mapID=1454,x=0.458,y=0.642,price=15000,seats=2,queue=0,quickRide=true,driverClass="WARLOCK",driverLevel=60,note="[Test Mode] The Drag"},{adapterId="native",name="Testlock Gamma",dest="Orgrimmar",mapID=1454,x=0.446,y=0.632,price=15000,seats=4,queue=0,quickRide=true,driverClass="WARLOCK",driverLevel=60,note="[Test Mode] Orgrimmar Gates"},{adapterId="wuber",name="Testwub Frost",dest="Everlook",mapID=1452,x=0.610,y=0.380,price=20000,seats=3,queue=0,quickRide=false,note="[Test Mode] Wuber Everlook"},{adapterId="native",name="Testlock Spire",dest="Blackrock Spire",mapID=1428,x=0.290,y=0.380,price=10000,seats=2,queue=0,quickRide=false,note="[Test Mode] BRM Balcony"},{adapterId="native",name="Testlock Sands",dest="Gadgetzan",mapID=1446,x=0.515,y=0.280,price=15000,seats=3,queue=0,quickRide=false,note="[Test Mode] Tanaris Inn"},{adapterId="native",name="Testlock River",dest="Riverglades",mapID=947,x=0.565,y=0.335,price=20000,seats=3,queue=0,quickRide=false,note="[Test Mode] Riverglades Hub"},{adapterId="sumunion",name="Testunion Ember",dest="Gadgetzan",mapID=0,x=0,y=0,price=15000,queue=0,quickRide=false,note="[Test Mode] Summoners Union"}}local k={}for i=1,#c do k[c[i].name:lower()]=true end
local m,z,u,w,o,j={},nil,{},{},false,false
local function C()for i=1,#m do local a=m[i]if a and f(a.Cancel)then p(a.Cancel)end
end
m,u,w={},{},{}end
local function T(a,b)if#m>=32 then local d={}for i=1,#m do local e=m[i]if e and not e.fired and not e.cancelled then d[#d+1]=e end
end
m=d end
local d=OS.After(a,b)if d then m[#m+1]=d end
return d end
local function R(a)return(OS.Rider and g(OS.Rider.STAGE_RANK))and(OS.Rider.STAGE_RANK[S(a,""):lower()]or 0)or 0 end
local function O()if OS.ChannelOutbox and f(OS.ChannelOutbox.Clear)then OS.ChannelOutbox.Clear()end
local a=OS.AdapterHost and f(OS.AdapterHost.Get)and OS.AdapterHost.Get("sumunion")if a and f(a.ClearPending)then p(a.ClearPending,a)end
end
local function D(a,b)a[b]=nil
local d=A(b)if d then a[d]=nil end
end
local function U(a)if not g(a)then return end
for b in P(k)do D(a,b)end
local b=K("Test Rider")if b~=""then D(a,b)end
end
local function B()return{open=false,reqId=nil,offered=0,closedAt=0,printed=false}end
local function W()C()O()z=nil
local a,b,d,e=OS.AdapterHost,OS.Rider,OS.Driver,OS.db
if a then if f(a.ClearCombatDeferred)then a.ClearCombatDeferred()end
if f(a.RemoveDriver)then for i=1,#c do a.RemoveDriver(c[i].adapterId,c[i].name)end
end
end
if e then if g(e.rider)then U(e.rider.favs)U(e.rider.letDown)U(e.rider.freeCooldown)end
U(e.blocklist)end
if b then local h=b.active
if h and(h._testMode or k[K(h.driverKey or h.driver)])then if f(b.ResetTestState)then b.ResetTestState()else b.active,b.pendingInviteFrom,b.pendingSummon,b.pendingSummonFrom=nil,nil,false,nil end
end
if e and e.rider and g(e.rider.activeByChar)then for h,l in P(e.rider.activeByChar)do if g(l)and(l._testMode or k[K(l.driverKey or l.driver)])then e.rider.activeByChar[h]=nil end
end
end
end
if e and e.rider and g(e.rider.bounty)and e.rider.bounty._testMode then e.rider.bounty=nil
E("DEMAND_CHANGED")end
if d and g(d.queue)then local h=K("Test Rider")for i=#d.queue,1,-1 do local l=d.queue[i]if l and(l._testMode or l.key==h)then if d.pendingSummonReqId==l.id then d.pendingSummonReqId,d.pendingSummonAt=nil,0 end
if d.castingReqId==l.id then d.castingReqId=nil end
if g(d.tradeState)and d.tradeState.reqId==l.id then d.tradeState=B()end
d.pendingInvites[l.key]=nil
v(d.queue,i)end
end
end
if o and d then o=false d.state,d.pauseReason,d.manualPause,d.manualPauseReason,d.autoPausedReason="closed",nil,false,nil,nil d.tradeState,d.pendingSummonReqId,d.pendingSummonAt,d.castingReqId=B(),nil,0,nil end
E("DRIVERS_CHANGED")E("RIDER_CHANGED")E("DRIVER_CHANGED")E("NETWORKS_CHANGED")end
local function Q()if not OS.IsTestMode()or not OS.AdapterHost or not f(OS.AdapterHost.ReportDriver)then return 0 end
local a,b=OS.PlayerFaction(),0
for i=1,#c do local d=c[i]if OS.AdapterHost.ReportDriver(d.adapterId,{name=d.name,rawName=d.name,dest=d.dest,mapID=d.mapID,x=d.x,y=d.y,price=d.price,state="open",seats=d.seats,queue=d.queue,faction=a,note=d.note,quickRide=d.quickRide,driverClass=d.driverClass,driverLevel=d.driverLevel,readOnly=false,ts=OS.Now()})then b=b+1 end
end
return b end
local function J()if OS.IsTestMode()or OS.InCombat()or OS.IsRestricted()then return false end
j=false
local a=OS.AdapterHost
if not(a and f(a.List))then return false end
local b,d=a.List(),false
for i=1,#b do local e=b[i]if e and not e.readOnly and a.IsEnabled(e.id)and f(e.SetEnabled)and f(e.ReachFacts)then local h=e.ReachFacts()if g(h)and h.joined==false and not h.needsManualJoin then p(e.SetEnabled,e,true)d=true end
end
end
if d then E("NETWORKS_CHANGED")end
return d end
function TM.HasPendingRejoin()return j end
function TM.FlushPendingRejoin()return j and J()or false end
function TM.SetEnabled(a)OS.EnsureDB()if not g(OS.db.ui)then OS.db.ui={}end
local b=a and true or false
if b then j,OS.db.ui.testMode=false,true
C()O()L("[Test Mode] Sandbox enabled ("..Q().." synthetic drivers seeded; zero live traffic).")E("NETWORKS_CHANGED")E("DRIVERS_CHANGED")E("RIDER_CHANGED")E("DRIVER_CHANGED")else W()OS.db.ui.testMode=false
if OS.InCombat()or OS.IsRestricted()then j=true else J()end
L("[Test Mode] Sandbox disabled (synthetic drivers and state cleared).")end
E("TESTMODE_CHANGED")return b end
function TM.OnRiderBook(a,b,d)if not OS.IsTestMode()or not OS.Rider or not OS.Rider.active then return false end
local e,h=OS.Rider.active,g(a)local l=h and OS.FullName(a.rawName or a.name)or OS.FullName(a)if l==""then l="Testlock Alpha"end
local n,q=OS.CleanName(l),(h and a.adapterId)or e.adapterId or"native"local r=N(b or(h and a.dest)or e.dest or"Orgrimmar",40)local s=math.max(0,math.floor(OS.Num(d~=nil and d or(h and a.price or 15000),15000)))e._testMode=true
local t=e.id
if z==t then return true end
C()z=t
local function x()return OS.IsTestMode()and OS.Rider and OS.Rider.active and OS.Rider.active.id==t end
T(0.5,function()if x()then OS.AdapterHost.OnRideEvent(q,{kind="A",id=t,from=l,price=s,eta=30})end
end)T(1.5,function()if not x()then return end
OS.AdapterHost.OnRideEvent(q,{kind="S",id=t,from=l,stage="invited",payee=n})if x()and R(OS.Rider.active.stage)<R("ingroup")then OS.Rider.pendingInviteFrom=n
L("[Test Mode] Party invite received from "..n.." (simulated).")E("RIDER_CHANGED")end
end)T(4.0,function()if x()and R(OS.Rider.active.stage)<R("ingroup")then OS.Rider.pendingInviteFrom=nil
OS.AdapterHost.OnRideEvent(q,{kind="S",id=t,from=l,stage="ingroup"})end
end)T(5.5,function()if x()and R(OS.Rider.active.stage)<R("summoning")then OS.AdapterHost.OnRideEvent(q,{kind="S",id=t,from=l,stage="summoning"})end
end)T(7.0,function()if x()and R(OS.Rider.active.stage)<R("portal")then OS.AdapterHost.OnRideEvent(q,{kind="S",id=t,from=l,stage="portal"})if x()then OS.Rider.pendingSummon,OS.Rider.pendingSummonFrom=true,n
L("[Test Mode] Summon portal ready from "..n.." (simulated).")E("RIDER_CHANGED")end
end
end)T(10.0,function()if not x()then return end
local F=OS.Rider.active
if R(F.stage)<R("arrived")then OS.Rider.pendingSummon,OS.Rider.pendingSummonFrom,F.stage,F.arrivalSent=false,nil,"arrived",true L("[Test Mode] Arrived at "..r.." (simulated).")E("RIDER_CHANGED")end
end)return true end
function TM.OnDriverOpen()local a=OS.Driver
if not OS.IsTestMode()or not a or not g(a.queue)then return false end
o=true
local b=K("Test Rider")for i=1,#a.queue do if a.queue[i].key==b then return false end
end
local d=a.GetShift and a.GetShift()or{}local e=N(d.dest or(OS.db and OS.db.driver and OS.db.driver.dest)or"Orgrimmar",40)a.queue[#a.queue+1]={id=OS.NewId(),rider="Test Rider",rawRider="Test Rider",key=b,adapterId="native",dest=e,price=15000,isQuickRide=true,status="pending",stage="queued",ts=OS.Now(),_testMode=true}a.lastRiderAskAt=OS.Now()L("[Test Mode] Added synthetic rider: Test Rider (Quick Ride · 1g 50s).")E("DRIVER_CHANGED")return true end
function TM.SimulateAccept()L("[Test Mode] Accepted group invite (simulated).")if OS.Rider and OS.Rider.active then OS.Rider.pendingInviteFrom=nil
if R(OS.Rider.active.stage)<R("ingroup")then OS.Rider.active.stage="ingroup"end
E("RIDER_CHANGED")end
return true end
function TM.SimulateSummon()L("[Test Mode] Accepted summon portal (simulated).")if OS.Rider then OS.Rider.pendingSummon,OS.Rider.pendingSummonFrom=false,nil
if OS.Rider.active then local a=OS.Rider.active
if R(a.stage)<R("summon_accepted")then a.stage="summon_accepted"end
local b=a.id
E("RIDER_CHANGED")T(1.0,function()if OS.IsTestMode()and OS.Rider and OS.Rider.active and OS.Rider.active.id==b then local d=OS.Rider.active
if R(d.stage)<R("arrived")then d.stage,d.arrivalSent="arrived",true
L("[Test Mode] Arrived at "..S(d.dest,"destination").." (simulated).")E("RIDER_CHANGED")end
end
end)else E("RIDER_CHANGED")end
end
return true end
function TM.SimulateTrade(a)L("[Test Mode] Simulated trade completed.")if OS.Rider and OS.Rider.active then local b=OS.Rider.active
if(a==nil or K(a)==b.driverKey)and R(b.stage)<R("paid")then b.stage="paid"E("RIDER_CHANGED")end
end
if OS.Driver and g(OS.Driver.queue)and a~=nil then for i=1,#OS.Driver.queue do local b=OS.Driver.queue[i]if b.id==a or b.key==K(a)then b.stage="paid"E("DRIVER_CHANGED")break end
end
end
return true end
function TM.SimulateLeave()L("[Test Mode] Left group (simulated).")if OS.Rider then OS.Rider.pendingInviteFrom,OS.Rider.pendingSummon,OS.Rider.pendingSummonFrom=nil,false,nil
E("RIDER_CHANGED")end
return true end
OS.On("DRIVER_CHANGED",function()local a=OS.Driver
if not OS.IsTestMode()or not a or not g(a.queue)then return end
for i=1,#a.queue do local b=a.queue[i]if b and b._testMode then local d=b.id
if b.stage=="invited"and not u[d]then u[d]=true T(1.2,function()u[d]=nil
if not OS.IsTestMode()or not OS.Driver then return end
for e=1,#OS.Driver.queue do local h=OS.Driver.queue[e]if h.id==d and h.stage=="invited"then h.stage="joined"L("[Test Mode] "..h.rider.." joined group (simulated).")E("DRIVER_CHANGED")break end
end
end)end
if a.pendingSummonReqId==d and not w[d]then w[d]=true T(0.3,function()if not OS.IsTestMode()or not OS.Driver then return end
for e=1,#OS.Driver.queue do local h=OS.Driver.queue[e]if h.id==d and(h.stage=="joined"or h.stage=="invited")then h.stage="summoning"E("DRIVER_CHANGED")break end
end
end)T(0.7,function()if not OS.IsTestMode()or not OS.Driver then return end
for e=1,#OS.Driver.queue do local h=OS.Driver.queue[e]if h.id==d and h.stage=="summoning"then h.stage="portal"E("DRIVER_CHANGED")break end
end
end)T(1.2,function()w[d]=nil
if not OS.IsTestMode()or not OS.Driver then return end
for e=1,#OS.Driver.queue do local h=OS.Driver.queue[e]if h.id==d and(h.stage=="joined"or h.stage=="invited"or h.stage=="summoning"or h.stage=="portal")then h.stage="arrived"if OS.Driver.pendingSummonReqId==d then OS.Driver.pendingSummonReqId=nil end
L("[Test Mode] "..h.rider.." arrived via simulated summon.")E("DRIVER_CHANGED")break end
end
end)end
end
end
end)OS.On("DB_READY",function()if OS.IsTestMode()then Q()end
end)OS.RegisterEvent("PLAYER_LOGIN",function()OS.EnsureDB()if OS.IsTestMode()then Q()end
end)OS.Every(60,function()if OS.IsTestMode()then Q()end
end)