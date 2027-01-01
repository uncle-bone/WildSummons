local _,OS=...
local Host={}
OS.AdapterHost=Host
local k,j,x,aa,b,e,i,am,ao=math.floor,math.max,math.min,math.ceil,type,pcall,pairs,tostring,table.concat
local p,c,Z,C,G,B=OS.Str,OS.Num,OS.OptNum,OS.Key,OS.Sanitize,OS.IsSecret
local function a(f)return b(f)=="function"end
local function u(k)return OS.Block and OS.Block.IsBlocked(k,"driver")or false end
local function D(b,d)
if not a(b)then return false end
local c,v
if d~=nil then c,v=e(b,d)else c,v=e(b)end
return(c and not B(v)and v)and true or false
end
local function Q(c,a,d)return c and a and(d==nil or d=="test_mode"or(b(d)=="number"and d>0))end
local f,l,d,h={},{},{},{}
local ad,ak,ag,an,z,ai,W,U=180,660,720,120,20,60,10,2
local ah={native=4,wuber=3,wyft=2,sumunion=1}
local function v(a)return ah[a]or 0 end
local function F(a,b)
b=b or f[a]
if b and b.readOnly then return an end
return(a=="wuber"or a=="wyft")and ak or(a=="sumunion"and ag or ad)
end
local function X(d)
if not a(GetChannelName)then return true end
local f,c=e(GetChannelName,d)
return f and not B(c)and b(c)=="number"and c>0
end
local af,aj,T=250,500000,10000
local M,A,t,o,s,I=0,-z,false,nil,{},nil
local N,E,H,r,y=-U,false,false,0,false
local O,K,n=nil,nil,nil
function Host.GetDriversVersion()return r end
local function m()r=r+1;O,K,n=nil,nil,nil end
local function q()local p=y;y=true;OS.Emit("DRIVERS_CHANGED");y=p end
local function V(a,k)
local b=d[a]
if not b or k==""then return false end
local e,c=OS.AltRealmlessKey(k),false
if b[k]~=nil then b[k]=nil;h[a]=j(0,(h[a]or 1)-1);c=true end
if e and b[e]~=nil then b[e]=nil;h[a]=j(0,(h[a]or 1)-1);c=true end
if c then m();q()end
return c
end
local function ab()
if H then return end
H=true
OS.After(0,function()H=false;q()end)
end
local function S(a)M=(a or OS.Now())+ai+math.random(-W,W)end
local function ae(v)local n=Z(v);return n~=nil and x(39,j(0,k(n)))or nil end
local function ac(c,d)
if b(c)~="table"then return nil end
local a=nil
for _,v in i(c)do
local c=Z(v)
if c and c>0 then local b=c+86401;if b>d and(not a or b<a)then a=b end end
end
return a
end
function Host.Register(c)
if b(c)~="table"or b(c.id)~="string"or c.id==""then return false end
local g=c.id:lower()
if not f[g]then l[#l+1]=g end
f[g],d[g],h[g]=c,d[g]or{},h[g]or 0
if OS.db and OS.db.adapters and OS.db.adapters[g]==nil then OS.db.adapters[g]=c.enabledDefault and true or false end
if a(c.Init)then e(c.Init,c,Host)end
m()
return true
end
function Host.Get(a)return b(a)=="string"and(f[a]or f[a:lower()])or nil end
function Host.List()local a={};for i=1,#l do a[i]=f[l[i]]end;return a end
function Host.IsEnabled(d)
local a=b(d)=="string"and(f[d]or f[d:lower()])or nil
if not a then return false end
if I==a.id then return true end
local c=OS.db and OS.db.adapters
if c and c[a.id]~=nil then return c[a.id]and true or false end
return a.enabledDefault and true or false
end
function Host.SetEnabled(g,i)
local b=Host.Get(g);if not b then return false end
local c,f=i and true or false,Host.IsEnabled(b.id)
if c then s[b.id]=nil end
if not c and not f then if OS.db and OS.db.adapters then OS.db.adapters[b.id]=false end;return true end
if not c then
if OS.ChannelOutbox and a(OS.ChannelOutbox.PurgeAdapter)then OS.ChannelOutbox.PurgeAdapter(b.id)end
if f and not b.readOnly and OS.Driver and a(OS.Driver.EvictAdapterQueue)then e(OS.Driver.EvictAdapterQueue,b.id)end
if f and not b.readOnly and not OS.IsTestMode()and not(b.id=="sumunion"and a(b.SetEnabled))
and OS.Driver and a(OS.Driver.IsBroadcasting)and OS.Driver.IsBroadcasting()and a(b.CloseShift)then
local a=OS.Driver.GetShift()
if OS.IsRestricted()then s[b.id]=a else e(b.CloseShift,b,a)end
end
end
if OS.db and OS.db.adapters then OS.db.adapters[b.id]=c end
if not c then d[b.id],h[b.id]={},0 end
if a(b.SetEnabled)then e(b.SetEnabled,b,c)end
m();OS.Emit("NETWORKS_CHANGED");q();return true
end
function Host.ReportDriver(W,s)
local e=Host.Get(W);if not e or not Host.IsEnabled(e.id)or b(s)~="table"then return false end
local l=OS.FullName(s.rawName or s.name)
local L=l:find("-",1,true)~=nil
local R,f,M=L and OS.CleanName(l)or l,C(l),C(OS.PlayerName())
if f==""or(M~=""and f==M)or(L and OS.IsSelf(l))then return false end
if OS.IsOtherRuleset(l)then return false end
local t=s.faction
local A=(b(t)=="string"and not B(t)and(t=="H"or t=="A"))and t or p(t,""):upper():sub(1,1)
if(A~="H"and A~="A")or A~=OS.PlayerFaction()then return false end
local r,N=OS.Places.Normalize(s.dest or"");if r==""then return false end
local I=s.destWire~=nil and s.destWire or s.dest
local K=(not B(I)and I==r and#r<=32)and r or G(I or"",32)
local o=s.state
local n=(b(o)=="string"and not B(o)and(o=="open"or o=="busy"or o=="paused"or o=="offline"))and o or p(o,"open"):lower()
if n~="open"and n~="busy"and n~="paused"and n~="offline"then n="open"end
local g=d[e.id];if not g then g={};d[e.id],h[e.id]=g,0 end
if n=="offline"then V(e.id,f);return true end
local T=OS.Now();local w=x(c(s.ts,T),T)
local D,y,z=k(c(s.mapID,0)),c(s.x,0),c(s.y,0)
if not(D>0 and D<=100000 and y>=0 and y<=1 and z>=0 and z<=1 and not(y==0 and z==0))then D,y,z=0,0,0 end
local O,P,Q,F=x(999999999,j(0,k(c(s.price,0)))),ae(s.seats),x(99,j(0,k(c(s.queue,0)))),G(s.note,64)
if e.id=="sumunion"and s.driverLevel~=nil and k(c(s.driverLevel,0))<20 then return false end
local S=(e.id=="native"and p(s.driverClass,"")=="WARLOCK")
local H=S and x(80,j(0,k(c(s.driverLevel,0))))or 0
local U,J,E,a=(S and s.quickRide==true and H>=20)and true or false,(s.readOnly or e.readOnly)and true or false,OS.AltRealmlessKey(f),g[f]
if a and a.name==R and a.rawName==l and a.dest==r and a.destKey==N
and a.destWire==K and a.mapID==D and a.x==y and a.y==z and a.price==O
and a.state==n and a.seats==P and a.queue==Q and a.faction==A
and a.note==F and a.quickRide==U and a.driverLevel==H and a.readOnly==J then
local g,b=c(a.ts,0),true
if w<g then b=false else
for a,d in i(d)do
local o=(a~=e.id and Host.IsEnabled(a))and(d[f]or(E and d[E]))or nil
if o then
if J then if not o.readOnly then if o.note==""and F~=""then b=false;break end elseif g<=c(o.ts,0)then b=false;break end
elseif not o.readOnly then
local d=c(o.ts,0)
if w>g and g<=d and(w>d or(w==d and v(e.id)>v(a)))then b=false;break end
end
end
end
end
a.ts=w;if b then return true end
m();if not u(f)then q()end;return true
end
if a==nil then
if E and g[E]~=nil then g[E]=nil;h[e.id]=j(0,(h[e.id]or 1)-1)end
local a=h[e.id]or 0
if a>=af then
local b,c;for d,e in i(g)do local a=e.ts or 0;if not c or a<c then c,b=a,d end end
if b then g[b]=nil;a=a-1 end
end
h[e.id]=a+1
end
g[f]={
adapterId=e.id,key=f,name=R,rawName=l,dest=r,destKey=N,destWire=K,
mapID=D,x=y,y=z,price=O,state=n,seats=P,queue=Q,faction=A,
note=F,quickRide=U,driverLevel=H,readOnly=J,ts=w,
}
m();if not u(f)then q()end;return true
end
function Host.RemoveDriver(b,c)
local a=Host.Get(b)
if a then V(a.id,C(c))end
end
function Host.Prune(a)
if E then return end
E=true
local e,b=OS.Now(),false
N=e
for a,d in i(d)do
local g=F(a,f[a])
for k,s in i(d)do if e-c(s.ts,0)>g then d[k]=nil;h[a]=j(0,(h[a]or 1)-1);b=true end end
end
if b then m()end
E=false
if b then if a then ab()else q()end end
end
local function P(a)if not E and((a-N)>=U or a<N)then Host.Prune(true)end end
function Host.ClearAdapterSightings(a)
a=b(a)=="string"and a:lower()or nil
local e=a and d[a]or nil;if not e then return false end
local c=next(e)~=nil;d[a],h[a]={},0
if c then m();q()end;return c
end
function Host.ClearSightings()for a in i(d)do d[a],h[a]={},0 end;m();q()end
function Host.GetSightingCount(a)
local c=b(a)=="string"and(d[a]or d[a:lower()])or nil;if not c then return 0 end
local e,n=OS.PlayerFaction(),0
for k,s in i(c)do if s and s.faction==e and not u(k)then n=n+1 end end;return n
end
function Host.HasStructuredDriver(a)
local k=C(a);if k==""or u(k)then return false end
local e,g,h=OS.AltRealmlessKey(k),OS.Now(),OS.PlayerFaction()
for a,d in i(d)do
local b=f[a]
if b and not b.readOnly and Host.IsEnabled(a)then
local s=d[k]or(e and d[e])
if s and s.faction==h and(g-c(s.ts,0))<=F(a,b)then return true end
end
end
return false
end
function Host.HasOpenDriverFor(h)
local _,l=OS.Places.Normalize(h);if l==""then return false end
local j,o,m=OS.Now(),C(OS.PlayerName()),OS.PlayerFaction()
for b,e in i(d)do
local a=f[b]
if a and not a.readOnly and Host.IsEnabled(b)then
local n=F(b,a)
for k,s in i(e)do
local g=c(s.ts,0)
if j-g<=n and not s.readOnly and s.state=="open"and(s.seats==nil or c(s.seats,1)>0)
and k~=o and not(OS.IsSelf(s.rawName or k))and s.faction==m and not u(k)then
local e=s.destKey;if not e or e==""then _,e=OS.Places.Normalize(s.dest)end
if e==l or OS.Places.GoesTo(s.dest,h)then
local n,l=false,OS.AltRealmlessKey(k)
for a,d in i(d)do
local h=a~=b and f[a]or nil
local o=(h and not h.readOnly and Host.IsEnabled(a))and(d[k]or(l and d[l]))or nil
if o and o.faction==m then
local d=c(o.ts,0)
if j-d<=F(a,h)then
local f=false
if s.seats==nil and o.seats~=nil and c(o.seats,1)<=0 then local a=o.destKey;if not a or a==""then _,a=OS.Places.Normalize(o.dest)end;f=(a==e)end
if d>g or(d==g and v(a)>v(b))or f then n=true;break end
end
end
end
if not n then return true end
end
end
end
end
end
return false
end
local function Y(a)
if n and n.version==r and n.faction==a then return n.list end
local b={};for a,c in i(d)do if Host.IsEnabled(a)then b[a]=c end end
local m=OS.FairSort.Merge(b,a);n={version=r,faction=a,list=m};return m
end
local function al(e,a)
local b,i=e.readOnly and true or false,a.readOnly and true or false;if b~=i then return b end
local d,f=c(e.ts,0),c(a.ts,0);if f~=d then return f>d end
local g,h=v(e.adapterId),v(a.adapterId);if h~=g then return h>g end
return p(a.adapterId,"")<p(e.adapterId,"")
end
function Host.CountOpenDrivers()
P(OS.Now())
local c=OS.PlayerFaction()
if n and n.version==r and n.faction==c then
local m,a=n.list,0;for i=1,#m do local d=m[i];if d.state=="open"and not u(d.key)then a=a+1 end end;return a
end
local f,a=(b(c)=="string"and c~=""),{}
for e=1,#l do
local b=l[e]
if Host.IsEnabled(b)and d[b]then
for k,s in i(d[b])do
if s and(not f or s.faction==c)and s.state~="offline"then
local d,c=k,a[k]
if not c then local b=OS.AltRealmlessKey(k);if b and a[b]then d,c=b,a[b]end end
if not c then a[k]=s elseif al(c,s)then if d~=k then a[d]=nil end;a[k]=s end
end
end
end
end
local e=0;for k,d in i(a)do if d.state=="open"and not u(k)then e=e+1 end end;return e
end
function Host.GetDrivers(o,n)
P(OS.Now())
local b,c=p(o,""),n and true or false
local f,h,i=OS.PlayerFaction(),OS.CurrentHour(),OS.Epoch()
local g=(b==""and not c)
local a=g and O or K
if a and a.version==r and a.faction==f and a.hour==h
and(g or(a.wanted==b and a.incHidden==c))
and(a.nextLetDownExp==nil or i<a.nextLetDownExp)then return a.list end
local k,_,j=Y(f),"",""
if b~=""then _,j=OS.Places.Normalize(b)end
local e={}
for i=1,#k do
local d=k[i]
if(c or not u(d.key))and(b==""or(j~=""and d.destKey==j)or OS.Places.GoesTo(d.dest,b))then
e[#e+1]=d
end
end
local m={
favs=(OS.db and OS.db.rider and OS.db.rider.favs)or{},
letDown=(OS.db and OS.db.rider and OS.db.rider.letDown)or{},
hour=h,epoch=i,dest=b,
}
local l=OS.FairSort.Sort(e,m)
local d={version=r,faction=f,hour=h,nextLetDownExp=ac(m.letDown,i),list=l}
if g then O=d else d.wanted,d.incHidden=b,c;K=d end
return l
end
function Host.BroadcastShift(d)
if OS.IsTestMode()then return 0 end
S(OS.Now())
if OS.ChannelOutbox and a(OS.ChannelOutbox.DropShiftBeacons)then OS.ChannelOutbox.DropShiftBeacons()end
if OS.IsRestricted()then t,o=true,nil;return 0 end
t,o=false,nil
local c=0
for i=1,#l do
local b=f[l[i]]
if b and Host.IsEnabled(b.id)and not b.readOnly and a(b.BroadcastShift)and Q(e(b.BroadcastShift,b,d))then c=c+1 end
end
return c
end
function Host.CloseShift(c)
if OS.IsTestMode()then return end
if OS.ChannelOutbox and a(OS.ChannelOutbox.DropShiftBeacons)then OS.ChannelOutbox.DropShiftBeacons()end
t=false
if OS.IsRestricted()then o=c or{};return end
o=nil
for i=1,#l do
local b=f[l[i]]
if b and Host.IsEnabled(b.id)and not b.readOnly and a(b.CloseShift)then e(b.CloseShift,b,c)end
end
end
function Host.ClearCombatDeferred()t,o,s=false,nil,{}end
function Host.HasCombatDeferred()
return o~=nil or t==true or next(s)~=nil
or(OS.Driver and a(OS.Driver.HasPendingDeclines)and OS.Driver.HasPendingDeclines()or false)
end
function Host.BroadcastBounty(i,h,b)
local g=G(i,32)
if g==""then return 0,"invalid_place"end
local n,m,d=x(aj,j(0,k(c(h,0)))),j(1,x(60,k(c(b,30)))),0
for i=1,#l do
local b=f[l[i]]
if b and Host.IsEnabled(b.id)and not b.readOnly and a(b.BroadcastBounty)and Q(e(b.BroadcastBounty,b,g,n,m))then d=d+1 end
end
return d
end
local function g(l,k,t)return{label=l,kind=k,target=t}end
local function R(a)a=j(1,k(c(a,0)));return a<60 and(a.."s")or(a<3600 and(k(a/60).."m")or(k(a/3600).."h"))end
function Host.ConnectionHealth()
local r,i=OS.Now(),OS.IsTestMode()
P(r)
local ah,ai,ae,af=Host.Get("native"),Host.Get("wuber"),Host.Get("wyft"),Host.Get("sumunion")
local n,e,h,o=Host.IsEnabled("native"),Host.IsEnabled("wuber"),Host.IsEnabled("wyft"),Host.IsEnabled("sumunion")
local F=OS.PlayerFaction()
local W,X,Z,aa=F=="A"and"OpenSummonA"or"OpenSummonH",F=="A"and"WuberRideA"or"WuberRideH",F=="A"and"WyftRideA"or"WyftRideH","SummonersUnion"
local function G(b,c,d)return(b and a(b.ReachFacts))and b.ReachFacts()or{enabled=c,channel=d,joined=false,locked=false,needsManualJoin=false,lastOwnEchoAt=0,lastOtherHeardAt=0}end
local f,l,m,d=G(ah,n,W),G(ai,e,X),G(ae,h,Z),G(af,o,aa)
local s,H,I,q=p(f.channel,"")~=""and f.channel or W,p(l.channel,"")~=""and l.channel or X,p(m.channel,"")~=""and m.channel or Z,p(d.channel,"")~=""and d.channel or aa
local C=n or e or h or o
local w,V=0,Y(F)
for i=1,#V do local d=V[i];if not d.readOnly and not u(d.key)then w=w+1 end end
local ab=OS.Driver and a(OS.Driver.IsBroadcasting)and OS.Driver.IsBroadcasting()or false
local S=false
local v={}
local function b(l,d,b,c,a)v[#v+1]={label=l,value=d,level=b,fix=c,adapterId=a}end
if not C then b("Networks","All OFF","error",g("Enable","enable_nets","all"))
else
local a={}
if n then a[#a+1]="OPENSUM"end
if e then a[#a+1]="Wuber"end
if h then a[#a+1]="Wyft"end
if o then a[#a+1]="Union"end
b("Networks",#a==1 and(a[1].." only")or ao(a," + "),"ok")
end
local t=OS.GetChannelSlotStats()or nil
local ag=(n and f.channelCapHit)or(e and l.channelCapHit)or(h and m.channelCapHit)or(o and d.channelCapHit)
or(t and t.count and t.cap and t.count>=t.cap and((n and not f.joined)or(e and not l.joined)or(h and not m.joined)or(o and not d.joined)))
if not i and ag then
b("Channels full",(t and t.count and t.cap)and(t.count.."/"..t.cap.." (leave a channel)")or"Limit reached (leave a channel)","error")
end
local y,x,z="WildSummons ch","Union channel","Peers & drivers"
if not n then b(y,"Disabled",C and"ok"or"error",g("Enable","enable_nets","native"),"native")
elseif i then b(y,s.." (test)","ok",nil,"native")
elseif f.joined then b(y,s..(f.locked and" (live)"or""),"ok",nil,"native")
elseif f.loginDeferred then b(y,"Joining "..s.."...","loading",g("Join","join",s),"native")
elseif f.needsManualJoin then b(y,"Join "..s,"error",g("Join","join",s),"native")
else b(y,f.refusedReason and OS.RefusalText(f.refusedReason)or("Not on "..s),"error",g("Join","join",s),"native")end
local function Q(c,a,h,d,e,f)
if not h then b(c,"Disabled",C and"ok"or"error",g("Enable","enable_nets",a),a)
elseif i then b(c,d.." (test)","ok",nil,a)
elseif e.joined and e.locked then b(c,d.." (live)","ok",nil,a)
elseif e.addonConflict or e.wuberConflict or e.wyftConflict then b(c,f,"error",nil,a)
elseif e.needsManualJoin then b(c,"Join "..d,"error",g("Join","join",d),a)
elseif e.joined then b(c,d.." (checking)","loading",nil,a)
else b(c,"Joining "..d.."...","loading",g("Join","join",d),a)end
end
Q("Wuber channel","wuber",e,H,l,"Disable Wuber addon & /reload")
if ae then Q("Wyft channel","wyft",h,I,m,"Disable Wyft addon & /reload")end
if af then
if not o then b(x,"Disabled",C and"ok"or"error",g("Enable","enable_nets","sumunion"),"sumunion")
elseif i then b(x,q.." (test)","ok",nil,"sumunion")
elseif d.tsuConflict then b(x,"TSU active (/su summons off)","loading",nil,"sumunion")
elseif d.joined then b(x,q,"ok",nil,"sumunion")
elseif d.loginDeferred then b(x,"Joining "..q.."...","loading",g("Join","join",q),"sumunion")
elseif d.needsManualJoin then b(x,"Join "..q,d.tsuLoaded and"loading"or"error",g("Join","join",q),"sumunion")
else b(x,d.refusedReason and OS.RefusalText(d.refusedReason)or("Not on "..q),d.tsuLoaded and"loading"or"error",g("Join","join",q),"sumunion")end
end
local ac=j(n and c(f.lastOwnEchoAt,0)or 0,e and c(l.lastOwnEchoAt,0)or 0,h and c(m.lastOwnEchoAt,0)or 0,o and c(d.lastOwnEchoAt,0)or 0)
local M=j(n and c(f.lastOtherHeardAt,0)or 0,e and c(l.lastOtherHeardAt,0)or 0,h and c(m.lastOtherHeardAt,0)or 0,o and c(d.lastOtherHeardAt,0)or 0)
local N,O=ac>0 and(r-ac)<=600,M>0 and(r-M)<=300
local ad=ab and OS.Driver and c(OS.Driver.lastRiderAskAt,0)>0 and(r-c(OS.Driver.lastRiderAskAt,0))<=900
if i then b(z,w..(w==1 and" test driver"or" test drivers"),"ok")
elseif not C then b(z,"Networks off","error",g("Enable","enable_nets","all"))
elseif w>0 or O or ad then
b(z,w>0 and(w..(w==1 and" driver seen"or" drivers seen"))or(O and("Peers "..k(r-M).."s ago")or"Rider heard"),"ok")
elseif(e and l.needsManualJoin)or(h and m.needsManualJoin)or(o and d.needsManualJoin and not d.tsuLoaded)then
local c,a=(n and f.joined)or(e and l.joined)or(h and m.joined)or(o and d.joined)
if not c then
a=(e and l.needsManualJoin and H)or(h and m.needsManualJoin and I)or q
b(z,"Manual join needed","error",g("Join","join",a))
else b(z,N and"Echo ok, listening..."or"Waiting for peers...","loading")end
else b(z,N and"Echo ok, listening..."or"Waiting for peers...","loading")end
if ab then
local v=(OS.db and OS.db.driver)or{}
local p=j(0,k(c(v.price,0)))
local y=(OS.Driver and a(OS.Driver.ComputeSeats))and OS.Driver.ComputeSeats()or k(c(v.seats,0))
if OS.Driver.state=="paused"then
b("Listed for riders","Paused"..(OS.Driver.pauseReason and(" ("..OS.Driver.pauseReason..")")or""),"loading",g("Resume","resume_shift","resume"))
else b("Listed for riders","Open","ok")end
if y<=0 then b("Seats riders see","0 (Group full)","error",g("Settings","open_settings","settings"))
else b("Seats riders see",am(y).." open","ok")end
if e and not l.wuberConflict then
if p==0 and v.acceptQuickRides==true then b("Shift price","Free Quick Ride (OPENSUM)","ok")
elseif p<T then b("Wuber min price",OS.FormatMoney(p).." (< 1g)","error",g("Set 1g","price1g","10000"))
else b("Shift price",OS.FormatMoney(p).." (ok)","ok")end
end
local function x(a,w)
local b={{e,l[a],H},{h,m[a],I},{n,f[a],s},{o,d[a],q}}
for i=1,#b do local t=c(b[i][2],0);if b[i][1]and t>0 and(r-t)<=w then return b[i][3],t end end
end
local t=i and(e and H or(h and I or(n and s or q)))or x("lastOwnEchoAt",600)
b("Your messages",i and("on "..t.." (test)")or(t and("on "..t)or"no answer"),t and"ok"or"loading")
local u,z=nil,0
if not i then u,z=x("lastOtherHeardAt",300)end
local A=j(e and c(l.lastOtherHeardAt,0)or 0,h and c(m.lastOtherHeardAt,0)or 0,n and c(f.lastOtherHeardAt,0)or 0,o and c(d.lastOtherHeardAt,0)or 0)
b("Other peers on ch",i and"active (test)"or(u and(R(r-z).." ago, "..u)or(A>0 and(R(r-A).." ago")or"not yet this shift")),(i or u)and"ok"or"loading")
local w=OS.Driver and c(OS.Driver.lastRiderAskAt,0)or 0
if i then b("A rider asked you","active (test)","ok")
elseif w>0 then b("A rider asked you",R(r-w).." ago",(r-w)<=900 and"ok"or"loading")
else b("A rider asked you","not yet this shift","loading")end
S=i or(N and(O or ad))
if not i and(D(IsInGroup)or D(IsInRaid))
and not(D(UnitIsGroupLeader,"player")or D(UnitIsGroupAssistant,"player"))then
b("Not party leader","Cannot invite riders","loading")
end
end
local K,E,J,A,B,U,L="ok",nil,i and"Test Mode (sandbox)"or"Connected",nil,nil,false,0
for i=1,#v do
local r=v[i]
if r.level=="error"then
if not A then A=r end
if r.adapterId then L=L+1 else U=true end
if not E and r.fix then E=r.fix end
elseif r.level=="loading"and not B and not(S and(r.label=="Other peers on ch"or r.label=="A rider asked you"))then B=r end
end
if A then
local a=not U and L>0 and((n and f.joined)or(e and l.joined and l.locked)or(h and m.joined and m.locked)or(o and d.joined))
K,J=a and"loading"or"error",A.label..": "..A.value
elseif B then
K,J="loading",B.label..": "..B.value
for i=1,#v do if v[i].level=="loading"and v[i].fix then E=v[i].fix;break end end
end
return{level=K,summary=J,rows=v,primaryFix=E}
end
function Host.RunFix(f)
if b(f)~="table"or b(f.kind)~="string"then return false,"invalid_fix"end
local c,r,d=f.kind:lower(),p(f.target,""),OS.IsTestMode()
if c=="join"then
local b=G(r,48)
if b==""then return false,"invalid_target"end
local u,o=false,nil
if a(OS.PlayerInInstance)then u,o=OS.PlayerInInstance()end
if OS.InCombat()or OS.IsRestricted()then OS.Print("Cannot join channel during combat. Type /join "..b.." after combat.");return false,"combat"end
if d then OS.Print("[Test Mode] Simulated /join "..b..".");return true,"test_mode"end
if u and(o=="pvp"or o=="arena")then OS.Print("Cannot join channel in PvP or Arena. Type /join "..b.." after leaving.");OS.Emit("NETWORKS_CHANGED");return false,"restricted"end
local f,h,i,j=Host.Get("native"),Host.Get("wuber"),Host.Get("wyft"),Host.Get("sumunion")
local l=(f and a(f.ReachFacts))and f.ReachFacts()or nil
local m=(h and a(h.ReachFacts))and h.ReachFacts()or nil
local n=(i and a(i.ReachFacts))and i.ReachFacts()or nil
local k=(j and a(j.ReachFacts))and j.ReachFacts()or nil
local w=(l and l.loginSettled)or(m and m.loginSettled)or(n and n.loginSettled)or(k and k.loginSettled)
if(l and l.loginDeferred)or(m and m.loginDeferred)or(n and n.loginDeferred)or(k and k.loginDeferred)
or(not w and not(X(1)and X(2)))then
OS.Print("Waiting for default chat channels to load before joining "..b..".");return false,"login_deferred"
end
if OS.GetChannelIdByName(b)>0 then
OS.HideAddonChannel(b)
OS.Print("Already on channel "..b..".");OS.Emit("NETWORKS_CHANGED");Host.PingAll(true);return true
end
local c=b:lower()
local s=OS.IsChannelDisabled(b)
local function q()
if c:sub(1,10)=="opensummon"and f and a(f.ClearRefusal)then e(f.ClearRefusal)end
if c=="summonersunion"and j and a(j.ClearRefusal)then e(j.ClearRefusal)end
end
local function p()
if OS.GetChannelIdByName(b)>0 then
OS.HideAddonChannel(b)
OS.Print("Joined channel "..b..".");OS.Emit("NETWORKS_CHANGED");Host.PingAll(true);return
end
if not OS.InCombat()and not OS.IsRestricted()then
local k=(c=="summonersunion"and j)or(c:sub(1,10)=="opensummon"and f)or(c:sub(1,5)=="wuber"and h)or(c:sub(1,4)=="wyft"and i)or nil
local d=(k and a(k.ReachFacts))and k.ReachFacts()or nil
local g=OS.GetChannelSlotStats()or nil
local l=OS.IsChannelDisabled(b)
if(d and d.channelCapHit)or(g and g.full)then
OS.Print("Cannot join "..b..": chat channel limit reached ("..(g and g.count or"?").."/"..(g and g.cap or"?").."). Leave an unused channel (/leave <name>) and click Fix again.")
elseif d and(d.refusedReason=="WRONG_PASSWORD"or d.refusedReason=="CHANNEL_PASSWORD_REQUEST")then
OS.Print("Cannot join "..b..": channel is password-protected on this realm.")
elseif d and d.refusedReason=="NOT_ALLOWED_IN_CHANNEL"then
OS.Print("Cannot join "..b..": blocked by server (busy/full right now — try again later).")
elseif d and d.refusedReason then
OS.Print("Cannot join "..b..": "..OS.RefusalText(d.refusedReason)..".")
elseif l then
OS.Print("Channel "..b.." is disabled in your chat list ("..(g and g.count or"?").." channels active). Type /leave "..b..", wait a moment, then /join "..b..".")
else
OS.Print("Could not auto-join "..b.." ("..(g and g.count or"?").." channels active). Type /join "..b.." in chat (check /chatlist if at WoW's channel limit).")
if a(ChatFrame_OpenChat)then e(ChatFrame_OpenChat,"/join "..b)end
end
OS.Emit("NETWORKS_CHANGED")
end
end
if s and not(c=="summonersunion"and k and k.tsuLoaded)and a(OS.LeaveChan)then
q();OS.LeaveChan(b)
OS.Print("Clearing disabled slot for "..b.." and retrying...")
OS.After(0.6,function()if not OS.InCombat()and not OS.IsRestricted()then OS.JoinChan(b)end end)
OS.After(2.1,p);OS.Emit("NETWORKS_CHANGED");return false,"manual_join"
end
local v=OS.GetChannelSlotStats()or nil
if not s and v and v.count>=v.cap then
OS.Print("Chat channel slots are full. Leave an unused channel (/leave <name>) first.");OS.Emit("NETWORKS_CHANGED");return false,"channel_cap"
end
q()
local g,t=OS.JoinChan(b)
if t=="login_deferred"then OS.Print("Waiting for the 30s login delay before joining "..b..".");OS.Emit("NETWORKS_CHANGED");return false,"login_deferred"end
if t=="channel_pending"then OS.Print("Joining "..b.." in a high open channel slot...");OS.Emit("NETWORKS_CHANGED");return false,"joining"end
if t=="channel_cap"then OS.Print("Chat channel slots are full. Leave an unused channel (/leave <name>) first.");OS.Emit("NETWORKS_CHANGED");return false,"channel_cap"end
if t=="restricted"then OS.Print("Cannot join channel while restricted. Type /join "..b.." later.");OS.Emit("NETWORKS_CHANGED");return false,"restricted"end
if c:sub(1,10)=="opensummon"and f and a(f.ResetWalk)and(g and g>0 or c==(OS.PlayerFaction()=="A"and"opensummona"or"opensummonh"))then e(f.ResetWalk,false)end
if c:sub(1,5)=="wuber"and h and a(h.ResetWalk)and(g and g>0 or c==(OS.PlayerFaction()=="A"and"wuberridea"or"wuberrideh"))then e(h.ResetWalk,false)end
if c:sub(1,4)=="wyft"and i and a(i.ResetWalk)and(g and g>0 or c==(OS.PlayerFaction()=="A"and"wyftridea"or"wyftrideh"))then e(i.ResetWalk,false)end
if g and g>0 then
OS.HideAddonChannel(b)
OS.Print("Joined channel "..b..".");OS.Emit("NETWORKS_CHANGED");Host.PingAll(true);return true
end
OS.After(1.5,p)
OS.Emit("NETWORKS_CHANGED")
return false,"manual_join"
elseif c=="enable_nets"then
if not d and(OS.InCombat()or OS.IsRestricted())then OS.Print("Cannot enable networks during combat.");return false,"combat"end
local b=r:lower()
if b==""or b=="all"then
Host.SetEnabled("native",true);Host.SetEnabled("wuber",true);Host.SetEnabled("wyft",true);Host.SetEnabled("sumunion",true)
OS.Print(d and"[Test Mode] Enabled network adapters."or"Enabled OPENSUM, Wuber, Wyft, and Summoners Union networks.")
return true,d and"test_mode"or nil
end
local a=Host.Get(b)
if not a or a.isStub then return false,"invalid_target"end
Host.SetEnabled(a.id,true)
OS.Print((d and"[Test Mode] Enabled "or"Enabled ")..p(a.label,a.id)..".")
return true,d and"test_mode"or nil
elseif c=="price1g"then
if OS.Driver and a(OS.Driver.SetPrice)then
OS.Driver.SetPrice(T)
OS.Print(d and"[Test Mode] Set shift price to 1g (Wuber minimum)."or"Shift price set to 1g (minimum for Wuber visibility).")
return true,d and"test_mode"or nil
end
return false,"unavailable"
elseif c=="resume_shift"then
if OS.Driver and a(OS.Driver.Resume)then OS.Driver.Resume();return true,d and"test_mode"or nil end
return false,"unavailable"
elseif c=="open_settings"then
if OS.MainWindow and a(OS.MainWindow.ShowTab)then
OS.MainWindow.ShowTab("settings")
if d then OS.Print("[Test Mode] Opened settings tab.");return true,"test_mode"end
return true
end
if d then OS.Print("[Test Mode] Simulated opening settings tab.");return true,"test_mode"end
return false,"unavailable"
end
return false,"unknown_fix"
end
function Host.PingCooldownRemaining()local r=z-(OS.Now()-A);return r<=0 and 0 or aa(r)end
function Host.PingAll(d)
local b=OS.Now()
if not d and(b-A)<z then return 0,aa(z-(b-A))end
local c=0
for i=1,#l do
local b=f[l[i]]
if b and Host.IsEnabled(b.id)and not b.readOnly and a(b.Ping)and Q(e(b.Ping,b))then c=c+1 end
end
if c>0 then A=b end
return c,0
end
local function L(d,e)
if b(d)~="string"or d==""then return nil end
local a=d:lower()
if a=="whisper"or a=="chat"or(e and a~="native")then return nil end
local c=Host.Get(a)
return(c and Host.IsEnabled(c.id)and not c.readOnly)and c or nil
end
local function J(a,c,f)
if a=="whisper"or a=="chat"then return nil end
local d=f and true or false
local e=L(a,d)
if e then return e end
if b(c)=="table"and#c>0 then
local e,b=nil,-1
for i=1,#c do
local a=L(c[i],d)
if a then
local r=v(a.id)
if r>b then e,b=a,r end
end
end
return e
end
return a==nil and L("native",d)or nil
end
local function w(c,m,...)
local b=J(c)
if b and a(b[m])then
local d,a,c=e(b[m],b,...)
if not d then return false,a end
return a and true or false,c
end
return false,"no_adapter"
end
function Host.CanSendRequest(c,e)
if b(c)~="table"then return false end
local d=J(c.adapterId,c.sources,e and true or false)
return(d and not d.readOnly and a(d.SendRequest))and true or false
end
function Host.SendRequest(d,c)
if b(d)~="table"then return false,nil,"invalid_driver"end
local f=J(d.adapterId,d.sources,b(c)=="table"and c.isQuickRide==true)
if not f or f.readOnly or not a(f.SendRequest)then return false,nil,"no_adapter"end
local h=c
if b(c)=="table"and c.destWire==nil and b(d.destWire)=="string"and d.destWire~=""then
h={id=c.id,dest=c.dest,destWire=d.destWire,fromZone=c.fromZone,price=c.price,note=c.note,isQuickRide=c.isQuickRide}
end
local j,g,i=e(f.SendRequest,f,d.rawName or d.name,h)
if not j then return false,f.id,g end
return g and true or false,f.id,i
end
function Host.SendAccept(a,t,i,p,e)return w(a,"SendAccept",t,i,p,e)end
function Host.SendDecline(a,t,i,r)return w(a,"SendDecline",t,i,r)end
function Host.SendCancel(a,t,i)return w(a,"SendCancel",t,i)end
function Host.SendQueuePos(a,t,i,p,e,f)return w(a,"SendQueuePos",t,i,p,e,f)end
function Host.SendStage(c,t,i,s,a,b)return w(c,"SendStage",t,i,s,a,b)end
function Host.SendLanded(a,t,i)return w(a,"SendLanded",t,i)end
function Host.SendSummonAccepted(a,t,i)return w(a,"SendSummonAccepted",t,i)end
function Host.OnIncomingRequest(c,a)if b(a)=="table"then a.adapterId=c;OS.Emit("RIDE_REQUEST",a)end end
function Host.OnRideEvent(c,a)if b(a)=="table"then a.adapterId=c;OS.Emit("RIDE_EVENT",a)end end
function Host.FlushCombatDeferred()
if OS.IsRestricted()then return end
if next(s)~=nil then
local c=s;s={}
for d,g in i(c)do
local c=not Host.IsEnabled(d)and f[d]or nil
if c and not c.readOnly and a(c.CloseShift)then
local f=(a(c.ActiveChannelName)and c.ActiveChannelName())or(a(c.ReachFacts)and c.ReachFacts().channel)
if OS.IsTestMode()or(b(f)=="string"and f~=""and OS.GetChannelIdByName(f)>0)then
I=d;e(c.CloseShift,c,g);I=nil
end
end
end
end
if o then local a=o;o=nil;Host.CloseShift(a)
elseif t then
t=false
if OS.Driver and OS.Driver.IsBroadcasting and OS.Driver.IsBroadcasting()then Host.BroadcastShift(OS.Driver.GetShift())end
end
end
OS.On("BLOCKLIST_CHANGED",m)
OS.On("TESTMODE_CHANGED",m)
OS.On("DB_READY",m)
OS.On("DRIVERS_CHANGED",function()if not y then m()end end)
OS.Every(5,function()
Host.Prune()
if Host.HasCombatDeferred()and not OS.IsRestricted()then
if OS.Driver and a(OS.Driver.OnCombatExit)then OS.Driver.OnCombatExit()end
Host.FlushCombatDeferred()
end
if OS.Driver and OS.Driver.IsBroadcasting and OS.Driver.IsBroadcasting()then
local a=OS.Now()
if M<=0 then S(a)
elseif a>=M then Host.BroadcastShift(OS.Driver.GetShift())end
end
end)
