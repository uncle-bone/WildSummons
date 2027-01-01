local _,a=...
local l={rx=0,tx=0,dropped=0}
local b={id="sumunion",label="Summoners Union (SUMUNION)",prefix="SUMUNION",enabledDefault=true,readOnly=false,supportsQuickRide=false,stats=l}
local T,as,M,aN,a0,aC,aO,at,aP=math.floor,math.max,type,pcall,pairs,ipairs,tostring,table.remove,table.insert
local y,U,aQ,F,o,ag,au,q,f,z=a.Str,a.OptNum,a.Key,a.IsSecret,a.Now,a.PlayerFaction,a.After,a.RegisterEvent,a.IsTestMode,a.IsRestricted
local r,ah="SummonersUnion","summonersunion"
local a1={WRONG_PASSWORD=600,CHANNEL_PASSWORD_REQUEST=600,CHANNEL_FULL=600,BANNED=600,THROTTLED=30,NOT_ALLOWED_IN_CHANNEL=600,MUTED=300,NO_CHAT_PERMISSION=300,INVALID_NAME=600}
local i,aD,m,G,A,av,aE,aw,ai=nil,"",false,nil,-30,-10,nil,-999,0
local p,d,c,h,s,g={},{},nil,false,nil,nil
local aj,ak,w,B,N,O,P,loginT=0,0,false,false,false,nil,nil,nil
local GR=a.IsLoginGraceActive
local C,D,V,x,t=nil,0,false,false,false
local al,aF,W,X,Y,aR,aS,ax,am,E={},{},{},{},{},{},{},{},{},{}
local function H(a)return M(a)=="function"end
local function Z(a)return M(a)=="table"end
local function aa(a)return M(a)=="string"end
local function ab(b,d)
if not H(b)then return nil end
local c,a
if d~=nil then c,a=aN(b,d)else c,a=aN(b)end
return(c and not F(a))and a or nil
end
local function j()return i and i.IsEnabled(b.id)or false end
local function an()return a.Driver and H(a.Driver.IsBroadcasting)and a.Driver.IsBroadcasting()or false end
local function e()l.dropped=l.dropped+1 end
local function n()a.Emit("NETWORKS_CHANGED")end
local function k(a)if a and H(a.Cancel)then a.Cancel()end return nil end
local function aG(a)return a:match("^%s*(.-)%s*$")or""end
local function u()return a.GetChannelIdByName(r)end
local function ao(b,c)return a.Block and a.Block.IsBlocked(b,c or"any")or false end
local function aH(a)return aG(y(a,""):gsub("^%d+%.%s*","")):lower()end
local function ac(b)local a=aQ(b)return a~=""and(a:gsub("%s+","-"):gsub("%-$",""))or""end
local function Q(c,b)
local a=y(c,"")if a==""then return""end
a=aG(a:gsub("\226\128[\152\153]","'"):gsub("\226\128[\147\148]","-"):gsub("[~|^]"," "):gsub("[^\32-\126]"," "):gsub("%s+"," "))
return(b and#a>b)and aG(a:sub(1,b))or a
end
local function ad()return ab((Z(C_AddOns)and C_AddOns.IsAddOnLoaded)or IsAddOnLoaded,"TheSummonersUnion")==true end
local function ap()if not f()and not ad()and u()>0 then a.LeaveChan(r)end end
local function ay()a.HideAddonChannel(r)end
local aT=a.HidePwd
local function ae(c,e,d)
local a={}for f=1,#c do local b=c[f]if d>=b and(d-b)<e then a[#a+1]=b end end;return a
end
local aI={}
local function aJ(a)aI[a]=nil;return{}end
local function I(a,h,k,l,i)
if a[h]==nil then
local d=(aI[a]or 0)+1
if d>=250 then
local b,e,f=0,nil,nil
for j,g in a0(a)do
local c=Z(g)and g.ts or g
if M(c)~="number"or i<c or(i-c)>=l then a[j]=nil
else b=b+1;if not f or c<f then f,e=c,j end end
end
if b>=250 and e then a[e]=nil;b=b-1 end
d=b+1
end
aI[a]=d
end
a[h]=k
end
local function aU(c)
local b=a.CleanName(c)if b==""then return"",""end
if b:find("-",1,true)and H(a.CompactTarget)then local d=a.CompactTarget(b)if d~=""then b=d end end
return b,ac(c)
end
local function J()w,B,O,P=false,false,k(O),k(P)end
local function R()C,D,V,x=nil,0,false,false end
b.ClearRefusal,b.ActiveChannelName=R,function()return r end
function b.ResetReachProofs()aj,ak=0,0 end
function b.NeedsManualJoin()return x==true and u()<=0 end
local function aV()
if V then return true,C or"CHANNEL_FULL"end
if D>0 then if o()<D then return true,C or"refused"end;C,D=nil,0 end
return false,nil
end
local function aW()
if not H(GetChannelName)then return true end
local a,b=ab(GetChannelName,1),ab(GetChannelName,2)
return M(a)=="number"and a>0 and M(b)=="number"and b>0
end
local K,v,S,aq
local function aX()if B then B,N,O,P=false,true,k(O),k(P)if K()>0 then n()end end end
local function aK(b)V,C,D=true,"CHANNEL_FULL",o()+600;if b then a.NoteChannelCapHit()end;n()end
K=function()
if f()or not j()then J()return 0,"disabled"end
local c=ag()if c~="A"and c~="H"then w=true;return 0,"no_faction"end
aq()
local d=u()if d>0 then J()R()N=true;ay()return d end
if x then return 0,"manual_join"end
local g,h=aV()if g then return 0,h end
if B or(not N and not aW())then
w,B=true,true
if not O then O=au(8,function()O=nil;aX()end)end
return 0,"login_deferred"
end
local i,e=a.PlayerInInstance()
if z()or(i and(e=="pvp"or e=="arena"))then w=true;return 0,"restricted"end
local b,je=a.JoinChan(r)
if b and b>0 then J()R()N=true;loginT=k(loginT);ay()return b end
if je=="channel_cap"then aK(false)return 0,"channel_cap"end
if je=="login_deferred"or je=="channel_pending"then
w=true
if not loginT then loginT=au(4,function()loginT=nil;if not f()and j()and not z()then K()end end)end
return 0,je
end
w=true;return 0
end
local function aL(c,d,g,e)
if not aa(c)or#c==0 or#c>255 or not(d=="CHANNEL"and(c=="1~S~off"or c:sub(1,7)=="1~S~on~")or(d=="WHISPER"and(c=="1~S~ok"or c:sub(1,8)=="1~S~req~")))then return false,"wire_blocked"end
local f,h=a.SendAddonMsg(b.prefix,c,d,g)
if f then av,p[#p+1],l.tx=e,e,l.tx+1 end
return f,h
end
local function ar()if ad()then return 8,1.5 end;return 19,1.2 end
local function L(b)if not s then local _,c=ar()s=au(as(0.05,a.Num(b,c)),function()s=nil;S()end)end end
local function aY(b,c,e,f)
for a=1,#d do if d[a].k==b then d[a].m,d[a].t,d[a].tr,d[a].rid=c,e,0,f;return true end end
if#d>=12 then return false end
d[#d+1]={k=b,m=c,t=e,tr=0,rid=f}return true
end
function b.CancelPendingOk(g,h)
local a=ac(g==b and h or g)if a==""then return false end
local i,c="ok:"..a,false
for e=#d,1,-1 do
if d[e].k==i then
local f=d[e].rid;if f and f~=""then X[f]=nil end
at(d,e)c=true
end
end
if c then Y[a]=nil end
return c
end
function b.CancelPendingReq(e,g)
local a=ac(e==b and g or e)if a==""then return false end
local h,c="req:"..a,false
for f=#d,1,-1 do if d[f].k==h then at(d,f)c=true end end
W[a]=nil;if c then aF[a]=nil end;return c
end
S=function()
s=k(s)
if f()then d,c,h={},nil,false;return 0 end
if not j()then d={}end
if c and c.on and(not j()or not an())then c=nil end
if#d==0 and not c then if h then h=false;ap()end;return 0 end
if z()then L(1)return 0 end
local e,n,g=o(),ar()p=ae(p,60,e)
if#p>=n then L(as(0.5,(p[1]+60)-e))return 0 end
if(e-av)<g then L(g-(e-av))return 0 end
local b,a=#d>0,nil
if b then a=at(d,1)else a,c=c,nil end
local q,i=b and"WHISPER"or"CHANNEL",b and a.t or u()
if not b and i<=0 then h=false;return 0 end
local r,l=aL(a.m,q,i,e)
if r then
if not b and a.on then m,G,A,aE,aw,ai=true,a.m,e,a.m,e,1 end
if#d>0 or c then L(g)elseif h and(b or not a.on)then h=false;ap()end
return 1
elseif l=="throttle"then
av=e+2
if a.tr<2 then a.tr=a.tr+1;if b then aP(d,1,a)elseif not c then c=a end end
if#d>0 or c then L(2+g)elseif h then h=false;ap()end
elseif l=="restricted"then if b then aP(d,1,a)elseif not c then c=a end;L(1)
elseif b and(#d>0 or c)then L(0.05)
elseif not b and not a.on and h then h=false;ap()end
return 0
end
local function az(b,d)
g=k(g)local e=c~=nil and not c.on
if not m then
if not e then c=nil end
if d then if e and not b then if not ad()then h=true end;local _,j=ar()L(j)else h=false;ap()end end
return false,"not_listed"
end
local a=o()m,G,A,c=false,nil,a,nil
if f()then h=false;return true,"test_mode"end
local i=u()if i<=0 then h=false;return false,"no_channel"end
if b then
local l=ar()p=ae(p,60,a)
if z()or#p>=l then return false,z()and"restricted"or"tx_cap"end
local j,n=aL("1~S~off","CHANNEL",i,a)return j,j and 1 or n
end
c={m="1~S~off",on=false,tr=0}
if d and not ad()then h=true end
return true,S()
end
aq=function()
local a=ag()
if aD~=a then
local e=aD~=""aD=a
if e then
m,G,aE,aw,ai,c,d,h,t,g,s=false,nil,nil,-999,0,nil,{},false,false,k(g),k(s)
W,E=aJ(W),aJ(E)
b.ResetReachProofs()
if i and H(i.ClearAdapterSightings)then i.ClearAdapterSightings(b.id)end
end
end
end
function b.ClearPending()d,c,h,s,g={},nil,false,k(s),k(g)J()end
function b:Init(c)i=c;a.RegisterPrefix(b.prefix)end
function b:SetEnabled(e)
if e then
a.RegisterPrefix(b.prefix)a.CancelPendingLeave(r)
h,t=false,false;if c and not c.on then c=nil end;R()K()
if an()and u()>0 then v()end
else J()d,t,E={},false,aJ(E)b.ResetReachProofs()az(false,true)end
end
local function aA(a)if not g then g=au(as(0.1,a),function()g=nil;v()end)end end
function b:BroadcastShift(d)
if not j()then return false,"disabled"end
if f()then return true,"test_mode"end
aq()if t then return false,"tsu_conflict"end
if not Z(d)then return false,"invalid"end
local r,u,n=ag(),a.PlayerClassAndLevel()
local h=d.price
local e=(not F(h)and(M(h)=="number"or(aa(h)and h:find("^%d+$")~=nil)))and U(h)or nil
local p,s=y(d.state,""):lower(),U(d.seats)
local b=(r~="A"and r~="H")and"no_faction"
or(u~="WARLOCK"or n<20 or n>100)and"ineligible"
or(e==nil or e~=T(e)or e<0 or e>99990000)and"price_out_of_range"
or(p~="open")and"not_open"or(s~=nil and T(s)<=0)and"full"
or(a.InCombat()or z()or a.PlayerIsAFK()or a.PlayerInInstance()or ab(IsInRaid))and"paused"or nil
local l=b==nil and Q(d.dest,48)or""
if b==nil and l==""then l=Q(ab(GetRealZoneText),48)end
if b==nil and l==""then b="no_zone"end
local i=o()
if b~=nil then
g=k(g)if c and c.on then c=nil end
if not m then return false,b end
if p~="offline"and z()then return false,b end
if p=="offline"or(i-A)>=30 then az(false,false)else aA(30-(i-A))end
return false,b
end
local v,w=K()if v<=0 then return false,w or"no_channel"end
local q="1~S~on~"..aO(T(e+0)).."~"..aO(n).."~"..l.."~"..Q(d.note,40)
if m and q==G and(i-A)<300 then g=k(g)return true,0 end
if not m and c and c.on and c.m==q then return true,0 end
if(i-A)<30 then aA(30-(i-A))return true,0 end
g,c=k(g),{m=q,on=true,tr=0}return true,S()
end
v=function()if not f()and j()and an()and a.Driver and H(a.Driver.GetShift)then b:BroadcastShift(a.Driver.GetShift())end end
function b:CloseShift()
for b=#d,1,-1 do local a=d[b]if a and a.k:sub(1,3)=="ok:"then if a.rid and a.rid~=""then X[a.rid]=nil end;Y[a.k:sub(4)]=nil;at(d,b)end end
return az(false,false)
end
function b:BroadcastBounty()return false,"unsupported"end
function b:Ping()
if f()then return false,"test_mode"end
if not j()then return false,"disabled"end
if not x and not z()then K()end
return false,"passive"
end
function b:SendRequest(g,b)
if not j()then return false,"disabled"end
if f()then return true,"test_mode"end
if not Z(b)then return false,"invalid"end
if b.isQuickRide then return false,"no_quickride"end
local h=ag()if h~="A"and h~="H"then return false,"no_faction"end
local i,d=aU(g)if i==""or d==""then return false,"target"end
if a.IsSelf(g)then return false,"self"end
local c,e=o(),aF[d]
if e and c>=e.ts and(c-e.ts)<120 then local k=b.id~=nil and e.id==b.id;return k,k and"dedup_resend"or"cooldown"end
al=ae(al,600,c)if#al>=5 then return false,"rate_limit"end
local l=(aa(b.fromZone)and b.fromZone~="")and b.fromZone or ab(GetRealZoneText)
if not aY("req:"..d,"1~S~req~"..Q(l,48),i)then return false,"queue_full"end
I(aF,d,{id=b.id,ts=c},120,c)
I(W,d,{id=b.id,price=U(b.price),ts=c},600,c)
al[#al+1]=c;return true,S()
end
function b:SendAccept(e,g)
if not j()then return false,"disabled"end
if f()then return true,"test_mode"end
if t then return false,"tsu_conflict"end
local d,c=aU(e)if d==""or c==""then return false,"target"end
local a,b=o(),y(g,"")
if(b~=""and X[b]and a>=X[b]and(a-X[b])<300)or(Y[c]and a>=Y[c]and(a-Y[c])<5)then return true,"dedup_ok"end
if not aY("ok:"..c,"1~S~ok",d,b)then return false,"queue_full"end
if b~=""then I(X,b,a,300,a)end
I(Y,c,a,60,a)return true,S()
end
local function af()return true,"noop"end
b.SendDecline,b.SendCancel,b.SendQueuePos,b.SendStage,b.SendLanded,b.SendSummonAccepted=af,af,af,af,af,af
function b:Stats()return{rx=l.rx,tx=l.tx,dropped=l.dropped,seen=i and i.GetSightingCount(b.id)or 0,channel=r}end
function b.ReachFacts()
local a,b,d=j(),aV()
local c=a and u()>0
return{enabled=a,channel=r,joined=c,needsManualJoin=a and x and not c,refusedReason=(a and b)and d or nil,refusedUntil=(a and b)and D or 0,channelCapHit=a and V,loginDeferred=a and(B or(GR and GR())),loginSettled=N and not(GR and GR()),tsuLoaded=ad(),tsuConflict=a and t,lastOwnEchoAt=aj,lastOtherHeardAt=ak}
end
local function aM(b,a)
local c=b and aj or ak
local d=c<=0 or(a-c)>(b and 600 or 300)
if d or(a-c)>=10 then if b then aj=a else ak=a end end
if d then n()end
end
local function a2(c,b)
local a=aR[c]
if a then
if a.mu>0 then if b<a.mu then return true end;a.mu,a.st,a.n,a.ts=0,b,1,b;return false end
if b<a.st or(b-a.st)>=60 then a.st,a.n,a.ts=b,1,b
else a.n,a.ts=a.n+1,b;if a.n>60 then a.mu=b+300;return true end end
return false
end
I(aR,c,{st=b,n=1,mu=0,ts=b},300,b)return false
end
local function aZ(e,c,a)
local b=aS[e]
if not b then I(aS,e,{w={a},on=c and a or-999,off=c and-999 or a,ts=a},60,a)return true end
local d=c and b.on or b.off
if d>-900 and a>=d and(a-d)<5 then return false end
b.w=ae(b.w,60,a)if#b.w>=4 then return false end
b.w[#b.w+1],b.ts=a,a;if c then b.on=a else b.off=a end;return true
end
function b.HandleMessage(d,N,O,K)
if f()or not j()then return end
if F(d)or F(N)or F(O)or not aa(d)then return e()end
if#d==0 or#d>255 then if#d>0 then e()end;return end
local L=ag()if L~="A"and L~="H"then return e()end
aq()
local s=a.FullName(O)local q,p=a.CleanName(s),ac(s)
if q==""or p==""then return e()end
local B,w=y(N,""):upper(),false
if B=="CHANNEL"then if K==nil or F(K)or aH(K)~=ah then return e()end;w=true end
local h=o()
if a.IsSelf(s)then
if w then aM(true,h)end
if ad()then
if d:sub(1,7)=="1~S~on~"then
if w and aE==d and ai>0 and h>=aw and(h-aw)<=10 then ai=ai-1
else
m,G,g=false,nil,k(g)if c and c.on then c=nil end;if not t then t=true;n()end
end
elseif d=="1~S~off"then
if t and not m then t=false;if w then v()else aA(4)end;n()
elseif w and m then m,G=false,nil;aA(as(1,30-(h-A)))end
end
end
return
end
if d:sub(1,4)~="1~S~"then return end
if not w and B~="WHISPER"then return end
local P=ao(s,"any")
if P then
if w and d=="1~S~off"then E[q]=nil;i.RemoveDriver(b.id,q)return end
if ao(s,"driver")and ao(s,"rider")then return e()end
if ao(s,"rider")and B=="WHISPER"and(d=="1~S~req"or d:sub(1,8)=="1~S~req~")then return e()end
if ao(s,"driver")and(d=="1~S~ok"or d:sub(1,7)=="1~S~on~")then return e()end
end
if a2(p,h)then return e()end
local x=a.Split(d,"~")local J=x[3]
if J=="on"then
if not w then return e()end
local C,D=x[4],x[5]
if not aa(C)or#C<1 or#C>8 or not C:find("^%d+$")or not aa(D)or#D<2 or#D>3 or not D:find("^%d+$")then return e()end
local u,z=U(C),U(D)
if u==nil or u<0 or u>99990000 or u~=T(u)or z==nil or z<20 or z>100 or z~=T(z)then return e()end
local M=Q(x[6],48)if M==""then return e()end
if not P then aM(false,h)end
if not aZ(p,true,h)then return e()end
l.rx=l.rx+1;I(E,q,h,720,h)
if a.NoteChanAct then a.NoteChanAct(b.id,r,"d",p)end
i.ReportDriver(b.id,{name=q,rawName=s,dest=M,destWire=M,mapID=0,x=0,y=0,price=u,state="open",seats=nil,queue=0,faction=L,note=Q(x[7],40),quickRide=false,driverClass="WARLOCK",driverLevel=z,readOnly=false})
elseif J=="off"then
if not w or d~="1~S~off"then return e()end
aM(false,h)
if not aZ(p,false,h)then return e()end
l.rx=l.rx+1;E[q]=nil;i.RemoveDriver(b.id,q)
elseif J=="req"then
if B~="WHISPER"or t or not an()or a.Driver.state~="open"then return e()end
local R,D=a.PlayerClassAndLevel()
local u=U(H(a.Driver.GetShift)and a.Driver.GetShift().price or nil)
if R~="WARLOCK"or D<20 or D>100 or u==nil or u~=T(u)or u<0 or u>99990000 then return e()end
local M,C=false,a.Driver.queue
if Z(C)then for S=1,#C do local z=C[S]if z and ac(z.rawRider or z.rider or z.key)==p then M=true;break end end end
if ax[p]and h>=ax[p]and(h-ax[p])<(M and 120 or 30)then return e()end
am=ae(am,300,h)if#am>=6 then return e()end
I(ax,p,h,300,h)am[#am+1]=h;l.rx=l.rx+1
if a.NoteChanAct then a.NoteChanAct(b.id,r,"r",p)end
i.OnIncomingRequest(b.id,{id=a.NewId(),rider=q,rawRider=s,dest="",price=u,note=Q(x[4],48),isQuickRide=false})
elseif J=="ok"then
if B~="WHISPER"or d~="1~S~ok"then return e()end
local u=a.Rider and a.Rider.active
if not Z(u)or u.adapterId~=b.id or u.status~="requested"or u.isQuickRide or ac(u.rawDriver or u.driver or u.driverKey)~=p then return e()end
local z=W[p]W[p]=nil
local C=(aQ(q)==u.driverKey)and q or(u.driver or q)
l.rx=l.rx+1
if z and z.id==u.id then i.OnRideEvent(b.id,{kind="A",id=z.id,from=C,price=z.price,eta=0})
else i.OnRideEvent(b.id,{kind="A",id=nil,from=C,price=nil,eta=0})end
else return e()end
end
q("CHAT_MSG_ADDON",function(_,c,d,e,g,_,_,h,i)if not f()and y(c,"")==b.prefix then b.HandleMessage(d,e,g,a.ResolveAddonChan(h,i))end end)
local function aB()
if f()or not j()or x then return false end
if B then if aW()and not P then P=au(2,function()P=nil;aX()end)end;return false end
if w and K()>0 then n()return true end
return false
end
q("CHANNEL_PASSWORD_REQUEST",function(_,a)if not f()and j()and aH(a)==ah then aT()C,D="CHANNEL_PASSWORD_REQUEST",o()+600;n()end end)
q("CHAT_MSG_CHANNEL_NOTICE",function(_,p,_,_,q,_,_,_,_,i)
if f()or not j()then return end
local d=y(p,""):upper()local e=a1[d]
if not e and d~="YOU_JOINED"and d~="YOU_CHANGED"and d~="YOU_LEFT"then return end
local h=aH(y(i,"")~=""and i or q)
if d=="YOU_LEFT"and h~=ah and V and not x then R()w=true;if not aB()then n()end end
if(d=="YOU_JOINED"or d=="YOU_CHANGED")and(B or w)and h~=ah then aB()end
if h~=ah then return end
if e then
if d=="WRONG_PASSWORD"or d=="CHANNEL_PASSWORD_REQUEST"then aT()end
if d=="CHANNEL_FULL"then
local l=a.GetChannelSlotStats()or nil
if l and l.full then aK(true)else C,D=d,o()+e;n()end
else C,D=d,o()+e;if d=="THROTTLED"then w=true end;n()end
return
end
if d=="YOU_JOINED"or d=="YOU_CHANGED"then J()R()N=true;ay()if d=="YOU_JOINED"then v()end;n()
elseif d=="YOU_LEFT"then
if a.WasRecentOwnLeave(r,2)then
if u()<=0 then m,G,g=false,nil,k(g)if c and c.on then c=nil end;b.ResetReachProofs()K()end
n()return
end
J()m,G,g=false,nil,k(g)if c and c.on then c=nil end;b.ResetReachProofs()x=true;n()
end
end)
q("CHANNEL_UI_UPDATE",function()
if f()or not j()then return end
if u()>0 then
if B or w or x or C or V then J()R()N=true;ay()v()n()end
elseif m or aj>0 or ak>0 then n()end
end)
q("CHAT_MSG_SYSTEM",function(_,e)
if f()or not j()or F(e)then return end
local d=y(e,"")if d==""then return end
if a.IsChannelCapMessage(d)and not x and u()<=0 then aK(true)return end
local c=a.MatchPlayerNotFound(d)or nil
if c and c~=""and i then E[a.CleanName(c)]=nil;i.RemoveDriver(b.id,c)end
end)
a.On("DRIVER_UNREACHABLE",function(c)if j()and i then E[a.CleanName(c)]=nil;i.RemoveDriver(b.id,c)end end)
local function a3()if not f()and not z()then aB()v()S()end end
local function a4()aq()aB()v()end
for _,a5 in aC({"PLAYER_REGEN_ENABLED","ADDON_RESTRICTION_STATE_CHANGED"})do q(a5,a3)end
for _,a5 in aC({"ZONE_CHANGED_NEW_AREA","PLAYER_ENTERING_WORLD"})do q(a5,a4)end
for _,a5 in aC({"GROUP_ROSTER_UPDATE","PLAYER_REGEN_DISABLED","PLAYER_LEVEL_UP"})do q(a5,v)end
q("PLAYER_FLAGS_CHANGED",function(_,a)if a==nil or(not F(a)and a=="player")then v()end end)
q("PLAYER_LOGIN",function()if not f()and j()then K()end end)
q("PLAYER_LOGOUT",function()
if f()then return end
if m then az(true,false)
elseif c and not c.on then
c,h,s=nil,false,k(s)local a,b,d=u(),o(),ar()
if a>0 and not z()then p=ae(p,60,b)if#p<d then aL("1~S~off","CHANNEL",a,b)end end
end
end)
a.On("TESTMODE_CHANGED",function()if f()then b.ClearPending()end end)
a.Every(30,function()if not f()and j()and m and an()and(o()-A)>=300 then v()end end)
a.AdapterHost.Register(b)
