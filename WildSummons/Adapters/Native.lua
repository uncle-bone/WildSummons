local _,OS=...
local st={rx=0,tx=0,dropped=0}
local N={id="native",label="WildSummons (OPENSUM)",prefix="OPENSUM",enabledDefault=true,readOnly=false,stats=st}
local fl,mx,mn,tp,pc,pr,ts,tn=math.floor,math.max,math.min,type,pcall,pairs,tostring,tonumber
local S,Nm,ON,Sn,K,Cl,IS,Nw,Ep,Fa,Af,RE,Tm,Sc=OS.Str,OS.Num,OS.OptNum,OS.Sanitize,OS.Key,OS.CleanName,OS.IsSecret,OS.Now,OS.Epoch,OS.PlayerFaction,OS.After,OS.RegisterEvent,OS.IsTestMode,OS.ScanChanList
local H,CW,CI,VS=nil,{"","Amber","Azure","Coral","Gold","Jade","Onyx","Opal","Pearl","Ruby","Sage","Teal"},{},{open=1,busy=1,paused=1,offline=1}
for i=1,#CW do CI[CW[i]:lower()]=i end
local RF={WRONG_PASSWORD=600,CHANNEL_PASSWORD_REQUEST=600,CHANNEL_FULL=600,BANNED=600,THROTTLED=30,NOT_ALLOWED_IN_CHANNEL=600,MUTED=300,NO_CHAT_PERMISSION=300,INVALID_NAME=600}
local lBc,pQR,lQP,wQA,eAt,oAt,gWQ,lFa,pJ,lDf,lSt,tLJ,tLS,rR,rT,cp=-15,nil,{},{},0,0,-999,"",false,false,false,nil,nil,nil,0,false
local W={i=1,ja=0,lw=0,nj=0,sk={},qp={}}
local function On()return H and H.IsEnabled(N.id)or false end
local function Bc()return OS.Driver and OS.Driver.IsBroadcasting and OS.Driver.IsBroadcasting()or false end
local function CT(t)if t then t.Cancel()end end
local function Ci(c)return(c and c~="")and OS.GetChannelIdByName(c)or 0 end
local function HC(c)if c and c~=""then OS.HideAddonChannel(c)end end
local function Bl(w,r)return OS.Block and OS.Block.IsBlocked(w,r or"any")or false end
local function CC(s)return(s~=nil and not IS(s))and(S(s,""):gsub("^%d+%.%s*",""):match("^%s*(.-)%s*$")or""):lower()or""end
local function Drp()st.dropped=st.dropped+1 end
local function SN(x,f)f=f or Fa();if tp(x)~="number"or x<1 or x>400 or x~=fl(x)or(f~="A"and f~="H")then return nil end;local r=fl((x-1)/12)+1;return r<=34 and("OpenSummon"..CW[((x-1)%12)+1]..f..(r==1 and""or ts(r)))or nil end
local function FS(n,f)f=f or Fa();if f~="A"and f~="H"then return nil end;local w,fc,sf=CC(n):match("^opensummon([a-z]*)([ha])(%d*)$");local wi=w and fc==f:lower()and CI[w];local r=wi and(sf==""and 1 or(sf:sub(1,1)~="0"and tn(sf)));return(r and r>=1 and r<=34 and(sf==""or r>=2)and(r-1)*12+wi<=400)and(r-1)*12+wi or nil end
N.SlotName,N.FindSlot=SN,FS
local function Px()
if Tm()or not On()then return end
local k=W.ch and W.ch:lower()or""
Sc(function(cid,nm,d)if tp(cid)=="number"and cid>0 and not d and nm then local l=CC(nm);if l~=k and(FS(nm,"A")or FS(nm,"H"))then OS.LeaveChan(nm)end end end)
end
local function CN()return(W.ch and W.ch~="")and W.ch or(SN(1)or"")end
local function Skp(lw)local e=W.sk[lw];if e and Nw()<=e then return true end;W.sk[lw]=nil;return false end
local function FJ(cs)local bi,bn;Sc(function(c,nm,d)if not d and tp(c)=="number"and c>0 then local x=FS(nm);if x and(not cs or not Skp(nm:lower()))and(not bi or x>bi)then bi,bn=x,SN(x)end end end);return bi,bn end
local function SW()W.tw,W.te,W.tp=CT(W.tw),CT(W.te),CT(W.tp)end
local function RW()SW();W={i=1,ja=0,lw=0,nj=0,sk={},qp={}}end
local function CR()rR,rT,cp=nil,0,false end
N.ClearRefusal=CR
function N.ResetReachProofs()eAt,oAt=0,0 end
local function CL()pJ,lDf,tLJ,tLS=false,false,CT(tLJ),CT(tLS)end
local function IRf()if cp then return true,rR or"CHANNEL_FULL"end;if rT>0 and Nw()<rT then return true,rR or"refused"end;rR,rT=nil,0;return false end
local function LR()if tp(GetChannelName)~="function"then return true end;local o1,i1=pc(GetChannelName,1);local o2,i2=pc(GetChannelName,2);return(o1 and not IS(i1)and tp(i1)=="number"and i1>0 and o2 and not IS(i2)and tp(i2)=="number"and i2>0)or FJ(false)~=nil end
local function WK()local rs=OS.DetectRuleset();return(rs~=""and rs or"auto").."|"..(Fa()=="A"and"A"or"H")end
local TJ,AE,Adv,JS
local function MC()cp,rR,rT=true,"CHANNEL_FULL",Nw()+600;OS.NoteChannelCapHit();SW();W.mn=W.ch==nil;OS.Emit("NETWORKS_CHANGED")end
local function NX()for _=1,400 do local nm=SN(W.i);if nm and not Skp(nm:lower())then return W.i end;W.i=W.i%400+1 end;W.mn=W.ch==nil;OS.Emit("NETWORKS_CHANGED")end
local function ScW()if cp or lDf or Fa()==""or Tm()or not NX()then return false end;W.tw=CT(W.tw);local d=mx(0,W.nj-Nw());if d==0 then d=4;W.nj=Nw()+4 end;W.tw=Af(d,function()W.tw=nil;if not Tm()and On()and not W.lk and not cp then TJ()end end);return true end
Adv=function(cn,x,lv,hd)
W.te,W.tp,W.ps,W.rs,W.rx=CT(W.te),CT(W.tp),nil,false,false;if Tm()then W.tw=CT(W.tw);return end
local nw,lw,clr=Nw(),CC(cn),false
if lw~=""then W.sk[lw],W.qp[lw]=nw+(hd and 1800 or 180),nil;if W.ch and W.ch:lower()==lw then W.ch,W.sl,W.lk,clr=nil,nil,false,true;N.ResetReachProofs()end;if lv then OS.LeaveChan(cn)end end
W.i=((x or W.i)%400)+1;W.nj=mx(W.nj,nw+4);if ScW()and clr then OS.Emit("NETWORKS_CHANGED")end
end
AE=function(cn,x)if W.lk or Tm()then return end;W.te=CT(W.te);W.te=Af(10,function()W.te=nil;if not Tm()and not W.lk and On()and not OS.IsChanBlocked()and W.ch and W.ch:lower()==cn:lower()and not(eAt>0 and eAt>=W.ja)then Adv(cn,x,true,false)end end)end
local function LL(h)
local e,x=Ep(),h and h~=""and FS(h);if h and h~=""and not x then return end
local nm=x and SN(x)or(W.ch and Ci(W.ch)>0 and W.ch)
if not nm then x,nm=FJ(false)end;if not nm or Ci(nm)<=0 or(W.lk and W.ch and W.ch:lower()~=nm:lower())then return end
x=x or FS(nm);local chg=not W.lk or not W.ch or W.ch:lower()~=nm:lower()or W.sl~=x or W.mn;if not chg and e>=W.lw and e-W.lw<60 then return end
OS.EnsureDB();local sd=OS.db.stats;sd.nativeLiveChannel=tp(sd.nativeLiveChannel)=="table"and sd.nativeLiveChannel or{};sd.nativeLiveChannel[WK()],W.lw={name=nm,slot=x or 1,ts=e},e;if not chg then return end
W.ch,W.sl,W.lk,W.mn,W.rs,W.rx,W.qp,W.i,W.sk[nm:lower()]=nm,x,true,false,false,false,{},x or W.i,nil;Px();SW();CR();OS.Emit("NETWORKS_CHANGED")
end
JS=function(x)
if lDf or Fa()==""then return 0,"login_deferred"end;local nm,oc=SN(x),W.ch;if not nm then return 0,"no_faction"end
OS.CancelPendingLeave("opensummon*");W.lc=nm;local cid,fr,je=Ci(nm),false
if cid<=0 then
local nw=Nw();if W.nj-nw>0.05 then if not W.tw then ScW()end;return 0,"throttled"end
local clm,sc=Nm(OS.channelCap,20),OS.GetChannelSlotStats()
if sc.count>=clm then
local lv=false;Sc(function(_,c,d)local l=c:lower();local t=W.slL and W.slL[l];if not d and l~=nm:lower()and FS(c)and not(t and nw>=t and nw-t<120)and OS.LeaveChan(c)then W.slL=W.slL or{};W.slL[l]=nw;lv=true end end)
if(lv and OS.GetChannelSlotStats()or sc).count>=clm then if lv then W.ch,W.sl=nil,nil;ScW()else MC()end;return 0,"channel_cap"end
end
W.tw,W.nj,fr=CT(W.tw),nw+4,true;cid,je=OS.JoinChan(nm);if je=="channel_cap"then MC();return 0,"channel_cap"end
end
if cid>0 then
CL();CR();lSt=true;W.tp,W.wi=CT(W.tp),true;if W.sl~=x then W.ja=Nw();if not fr and not W.sl then W.rx=true end end
W.ch,W.sl,W.i,W.mn,W.sk[nm:lower()]=nm,x,x,false,nil;HC(nm);if oc and oc:lower()~=nm:lower()and Ci(oc)>0 then OS.LeaveChan(oc)end;Px()
AE(nm,x);if fr and W.ps~=x then W.ps=x;N:Ping()end;OS.Emit("NETWORKS_CHANGED");return cid
end
W.mn,W.tp=false,CT(W.tp);W.tp=Af(4,function()W.tp=nil;if not Tm()and not W.lk and On()and not OS.IsChanBlocked()and Ci(nm)<=0 then if cp then W.mn=W.ch==nil;OS.Emit("NETWORKS_CHANGED")elseif W.ch==nil then Adv(nm,x,false,false)end end end);pJ=true;return 0
end
local function CF(noR)
local f=Fa();if lFa==f then return end;local pv=lFa;lFa=f;if pv~="A"and pv~="H"then return end
RW();if not Tm()then Sc(function(_,nm)if FS(nm,pv)and Ci(nm)>0 then OS.LeaveChan(nm)end end)end
N.ResetReachProofs();CR();pQR=CT(pQR);if H then H.ClearAdapterSightings(N.id)end;if not noR and not Tm()and On()and(f=="A"or f=="H")then TJ()end;OS.Emit("NETWORKS_CHANGED")
end
local function FL()if lDf then CL();lSt=true;if TJ()>0 then OS.Emit("NETWORKS_CHANGED")end end end
TJ=function()
if Tm()or not On()then CL();return 0,"disabled"end;CF(true);local f=Fa();if f~="A"and f~="H"then pJ=true;return 0,"no_faction"end
if W.ch and not Skp(W.ch:lower())and Ci(W.ch)>0 then CL();CR();lSt=true;return Ci(W.ch)end
if cp then return 0,rR or"CHANNEL_FULL"end
if lDf or(not lSt and not LR())then pJ=true;if not lDf then lDf=true;tLJ=tLJ or Af(8,function()tLJ=nil;FL()end)end;return 0,"login_deferred"end
if OS.IsChanBlocked()then pJ=true;return 0,"restricted"end
if not W.wi then
local ne,sm=Ep(),OS.db and OS.db.stats and OS.db.stats.nativeLiveChannel;local e=tp(sm)=="table"and sm[WK()]
local sx=FS(tp(e)=="table"and e.name or(tp(e)=="string"and e or nil));if sx and Skp(SN(sx):lower())then sx=nil end
local sf=sx and tp(e)=="table"and Nm(e.ts,0)>0 and ne-Nm(e.ts,0)<=86400
W.i,W.rs,W.wi=sf and sx or(FJ(true)or sx or 1),sf and true or false,true
end
if NX()then return JS(W.i)end;return 0,rR or"refused"
end
local function Enc(k,f)local p={k,ts(OS.PROTO)};for i=1,#f do p[i+2]=Sn(f[i],64)end;local m=table.concat(p,"~");if#m>250 and k=="D"and p[13]and p[13]~=""then local ex,nl=#m-250,#p[13];p[13]=ex>=nl and""or OS.TruncUtf8(p[13],nl-ex);m=table.concat(p,"~")end;return#m>250 and OS.TruncUtf8(m,250)or m end
local function SCh(k,f)if not On()then return false end;if Tm()then return true,"test_mode"end;CF(true);local c,nm=W.ch and not Skp(W.ch:lower())and Ci(W.ch)or 0,W.ch;if c<=0 then local x,j=FJ(true);if x and j and Ci(j)>0 then W.ch,W.sl,W.i,W.mn,W.ja,W.rs,W.rx=j,x,x,false,Nw(),false,true;Px();AE(j,x);c,nm=Ci(j),j else c,nm=TJ();nm=c>0 and CN()or nm end end;if c<=0 then return false,nm end;local ok,e=OS.ChannelOutbox.Enqueue(N.prefix,k,Enc(k,f),"CHANNEL",c,nm or CN(),{adapterId=N.id,onInvalidChan=function(cn)if not Tm()and On()and W.ch and not(W.lk and Ci(W.ch)>0)and(tp(cn)~="string"or cn==""or CC(cn)==W.ch:lower())then W.lk=false;Adv(W.ch,W.sl,false,false)end end});if ok then st.tx=st.tx+1 end;return ok,e end
local function SWh(t,k,f)
if not On()then return false,"disabled"end;if Tm()then return true,"test_mode"end
local c=Cl(t);if c==""then return false,"target"end;if c:find("-",1,true)then local ct=OS.CompactTarget(c);if ct~=""then c=ct end end
local ok,e=OS.SendAddonMsg(N.prefix,Enc(k,f),"WHISPER",c);if ok then st.tx=st.tx+1 end;return ok,e
end
function N:Init(h)H=h;OS.RegisterPrefix(N.prefix)end
function N:SetEnabled(on)if on then OS.RegisterPrefix(N.prefix);CR();RW();CF(true);OS.CancelPendingLeave("opensummon*");if not Tm()and TJ()>0 then self:Ping()end else CL();pQR=CT(pQR);N.ResetReachProofs();RW();if not Tm()then Sc(function(_,nm)if FS(nm)and Ci(nm)>0 then OS.LeaveChan(nm)end end)end end end
local function ShF(sh)
sh=tp(sh)=="table"and sh or{};local m,sx,sy=fl(Nm(sh.mapID,0)),Nm(sh.x,0),Nm(sh.y,0);if m<=0 and sh.mapID==nil and OS.Places then m,sx,sy=OS.Places.Coords()end
local rs,sn,cls,lvl=S(sh.state,"open"):lower(),ON(sh.seats),OS.PlayerClassAndLevel()
local wl,rm=cls=="WARLOCK"and lvl>=20,Sn(sh.realm or OS.PlayerRealm(),32);if rm==""then rm=Sn(OS.DetectRuleset(),16)end
local rc,sid=OS.RulesetCode(),OS.ServerId()
return{sh.dest or"",m>0 and ts(m)or"",m>0 and ts(fl(sx*1000+0.5))or"",m>0 and ts(fl(sy*1000+0.5))or"",mx(0,fl(Nm(sh.price,0))),VS[rs]and rs or"paused",sn~=nil and ts(mx(0,fl(sn)))or"",mx(0,fl(Nm(sh.queue,0))),sh.faction or Fa(),OS.VERSION,sh.note or"","",rm,(sh.quickRide==true and wl)and"1"or"",wl and("WL:"..lvl)or"",(sid and rc~="")and(rc..sid)or(sid and("@"..sid)or""),(W.sl and rs~="paused"and(W.lk or(eAt>0 and Nw()-eAt<=600)))and ts(W.sl)or""}
end
function N:BroadcastShift(sh)local ok,s=SCh("D",ShF(sh));if ok and(s=="test_mode"or(tp(s)=="number"and s>0))then lBc=Nw()end;return ok,s end
function N:CloseShift(sh)pQR,lQP=CT(pQR),{};return SCh("X",{sh and sh.dest or""})end
function N:BroadcastBounty(pl,cpv,ml)if not On()then return false,"disabled"end;if Tm()then return true,"test_mode"end;local f,cv=Fa(),Sn(pl,32);if(f~="A"and f~="H")or cv==""then return false,cv==""and"invalid_place"or"no_faction"end;return SCh("W",{cv,ts(mn(500000,mx(0,fl(Nm(cpv,0))))),f,ts(mx(1,mn(60,fl(Nm(ml,30)))))})end
function N:Ping()local f=Fa();if f==""then return false,"no_faction"end;return SCh("Q",{f,OS.VERSION})end
function N:SendRequest(t,r)return SWh(t,"R",{r.id,r.dest or"",r.price or 0,r.note or"",OS.VERSION,r.isQuickRide and"qr"or""})end
function N:SendAccept(t,id,p,eta)return SWh(t,"A",{id,p or 0,eta or 0})end
function N:SendDecline(t,id,r)if id then lQP[S(id,"")]=nil end;return SWh(t,"N",{id,r or"busy"})end
function N:SendCancel(t,id)if id then lQP[S(id,"")]=nil end;return SWh(t,"C",{id})end
function N:SendQueuePos(t,id,pos,eta,fc)local k,p=S(id,""),fl(Nm(pos,0));if not fc and k~=""and lQP[k]==p then return true end;local ok,e=SWh(t,"P",{id,p,fl(Nm(eta,0))});if ok and k~=""then if lQP[k]==nil then local n=0;for _ in pr(lQP)do n=n+1 end;if n>=50 then lQP={}end end;lQP[k]=p end;return ok,e end
function N:SendStage(t,id,sg,py,cr)local s,f=S(sg,"invited"):lower(),{id,nil};f[2]=s;if s=="done"and id then lQP[S(id,"")]=nil end;if py or(tp(cr)=="table"and#cr>0)then f[3]=Sn(py or"",64);if tp(cr)=="table"then for i=1,mn(6,#cr)do f[3+i]=Sn(cr[i],64)end end end;return SWh(t,"S",f)end
function N:SendLanded(t,id)return SWh(t,"L",{id})end
function N:SendSummonAccepted(t,id)return SWh(t,"Y",{id})end
function N.ActiveChannelName()CF(true);if W.ch and W.ch~=""then return W.ch end;if not W.wi then local _,nm=FJ(true);if nm then return nm end end;return W.lc or SN(1)or""end
function N.NeedsManualJoin()return W.mn==true and Ci(N.ActiveChannelName())<=0 end
function N.ResetWalk(sw)if not Tm()and not W.lk then CR();W.mn,W.sk=false,{};if sw~=false and(not W.ch or Ci(W.ch)<=0)and On()and not lDf then W.i,W.nj=1,0;TJ()end end end
function N:Stats()return{rx=st.rx,tx=st.tx,dropped=st.dropped,seen=H and H.GetSightingCount(N.id)or 0,channel=N.ActiveChannelName()}end
function N.ReachFacts()local en,cn,rf,rs=On()and true or false,N.ActiveChannelName(),IRf();local jn=en and cn~=""and Ci(cn)>0;return{enabled=en,channel=cn,joined=jn,locked=en and W.lk and true or false,needsManualJoin=en and W.mn==true and not jn,lastOwnEchoAt=eAt,lastOtherHeardAt=oAt,refusedReason=rf and rs or nil,refusedUntil=rf and rT or 0,channelCapHit=cp,loginDeferred=lDf or(OS.IsLoginGraceActive and OS.IsLoginGraceActive()),loginSettled=lSt and not(OS.IsLoginGraceActive and OS.IsLoginGraceActive())}end
local function TR(isS)local nw=Nw();local stl=isS and(eAt<=0 or nw-eAt>600)or(not isS and(oAt<=0 or nw-oAt>300));if isS then eAt=nw else oAt=nw end;if stl then OS.Emit("NETWORKS_CHANGED")end end
local function ER(ev)st.rx=st.rx+1;H.OnRideEvent(N.id,ev)end
local function Prc(s)local r=tp(s)=="string"and(s:match("^%s*(.-)%s*$")or"")or"";return(r~=""and r:find("^%d+$")~=nil)and ON(r)or nil end
function N.HandleMessage(msg,dist,snd,chN)
if not On()then return end;CF();if IS(msg)then Drp();return end
local s=S(msg,"");if s==""or#s>255 then if s~=""then Drp()end;return end
local p=OS.Split(s,"~");if not p[1]or Nm(p[2],0)~=OS.PROTO then Drp();return end
local k,rs,ch=p[1],OS.FullName(snd),S(dist,""):upper();local who=Cl(rs);if who==""then Drp();return end
local isB=k=="D"or k=="X"or k=="Q"or k=="W";if(isB and ch~="CHANNEL"and ch~="WHISPER")or(not isB and ch~="WHISPER")then Drp();return end
local mf,cs,isS=Fa(),"",OS.IsSelf(rs)
if ch=="CHANNEL"then if chN==nil or IS(chN)then Drp();return end;cs=CC(chN);if cs==""or not FS(cs)then Drp();return end end
if ch=="WHISPER"and not isS then OS.ClearOtherRuleset(who)end
if k=="D"then
local f,dst,prc=S(p[11],""):upper():sub(1,1),Sn(p[3]or"",64),Prc(p[7]);if(f~="H"and f~="A")or mf==""or f~=mf or dst==""or not prc or prc<0 or prc>999999999 then Drp();return end
local tg,sk=S(p[18],""),K(rs)
if not isS then
if tg~=""then OS.NoteServerClaim(sk,tg)end;local mc,rr=OS.RulesetCode(),OS.ParseRuleset(p[15])
local rc,ss=rr~=""and OS.RulesetCode(rr)or(tg:match("^[A-Ja-j]%d+$")and tg:sub(1,1):upper()or""),tg~=""and OS.SameServerClaim(tg)
if mc~=""and rc~=""and rc~=mc and not ss then OS.NoteOtherRuleset(who);Drp();return end
if(mc~=""and rc==mc)or ss then OS.ClearOtherRuleset(who)end
if not Bl(rs,"driver")and OS.NotePeerVersion then OS.NotePeerVersion(p[12],sk)end
end
st.rx=st.rx+1
local m,rS,sn,ls=p[4]and p[4]~=""and fl(Nm(p[4],0))or 0,S(p[8],""):lower(),p[9]and p[9]~=""and ON(p[9])or nil,tp(p[17])=="string"and p[17]:match("^WL:(%d+)$")
local wl,sN=ls and fl(Nm(ls,0))or nil,VS[rS]and rS or"paused";if wl and wl<=0 then wl=nil end
if ch=="CHANNEL"and(isS or not Bl(rs,"driver"))then TR(isS);if not isS and sN~="offline"and OS.NoteChanAct then OS.NoteChanAct(N.id,cs,"d",sk)end end
local acc=H.ReportDriver(N.id,{name=who,rawName=rs,dest=dst,destWire=dst,mapID=m,x=(m>0 and p[5]and p[5]~="")and Nm(p[5],0)/1000 or 0,y=(m>0 and p[6]and p[6]~="")and Nm(p[6],0)/1000 or 0,price=prc,state=sN,seats=sn~=nil and mx(0,fl(sn))or nil,queue=Nm(p[10],0),faction=f,note=p[13]or"",quickRide=(rS=="open"and p[16]=="1"and wl~=nil and wl>=20),driverClass=wl and"WARLOCK"or"",driverLevel=wl or 0,readOnly=false})
if acc and not isS and not Bl(rs,"driver")then
local vn=sN=="open"and ch=="CHANNEL"and ON(p[19])and fl(ON(p[19]))
if vn and vn>=1 and vn<=400 and not W.lk and vn~=W.sl and not Skp(SN(vn):lower())and not OS.IsChanBlocked()and not lDf and not cp then W.i,W.wi,W.rs,W.rx=vn,true,false,false;SW();if JS(vn)<=0 and W.ch then AE(W.ch,W.sl)end elseif ch=="CHANNEL"then LL(cs)end
end
elseif k=="X"then st.rx=st.rx+1;H.RemoveDriver(N.id,who)
elseif k=="W"then
local f,pl,rc=S(p[5],""):upper():sub(1,1),Sn(p[3]or"",32),ON(p[4]);if(f~="H"and f~="A")or mf==""or f~=mf or pl==""or not rc or rc<0 or rc>500000 or(not isS and Bl(rs,"rider"))then Drp();return end
if ch=="CHANNEL"then TR(isS);if not isS and OS.NoteChanAct then OS.NoteChanAct(N.id,cs,"r",K(rs))end end;if not isS then st.rx=st.rx+1 end
elseif k=="Q"then
local qf=S(p[3],""):upper():sub(1,1);if(qf~=""and(mf==""or qf~=mf))or(not isS and Bl(rs,"rider"))then Drp();return end
if not isS and OS.NotePeerVersion then OS.NotePeerVersion(p[4],K(rs))end
if ch=="CHANNEL"then TR(isS);if not isS then if OS.NoteChanAct then OS.NoteChanAct(N.id,cs,"r",K(rs))end;if not W.lk and cs~=""then local t=W.qp[cs]or{};W.qp[cs]=t;t[K(rs)]=1;local n=0;for _ in pr(t)do n=n+1 end;if n>=2 then LL(cs)end end end end;st.rx=st.rx+1
if Tm()or not Bc()or isS then return end
if ch=="WHISPER"then
if OS.Driver.NoteRiderAsk then OS.Driver.NoteRiderAsk()end;local wk,nt=K(who),Nw();for qk,qt in pr(wQA)do if nt-qt>=60 then wQA[qk]=nil end end
if wk~=""and nt-(wQA[wk]or-999)>=10 and nt-gWQ>=2 and SWh(rs,"D",ShF(OS.Driver.GetShift()))then wQA[wk],gWQ=nt,nt end
elseif Nw()-lBc>=15 and not pQR then pQR=Af(0.5+math.random()*2.5,function()pQR=nil;if On()and Bc()and Nw()-lBc>=15 then N:BroadcastShift(OS.Driver.GetShift())end end)end
elseif ch=="WHISPER"then
local id=p[3];if tp(id)~="string"or#id~=6 or not id:find("^[A-Za-z]+$")then Drp();return end
if k=="R"then st.rx=st.rx+1;if not isS and not Bl(rs,"rider")and OS.NotePeerVersion then OS.NotePeerVersion(p[7],K(rs))end;H.OnIncomingRequest(N.id,{id=id,rider=who,rawRider=rs,dest=p[4]or"",price=Nm(p[5],0),note=p[6]or"",version=p[7]or"",isQuickRide=p[8]=="qr"})
elseif k=="A"then ER({kind="A",id=id,from=who,price=Prc(p[4]),eta=Nm(p[5],0)})
elseif k=="N"then local r=Sn(p[4]or"",32);ER({kind="N",id=id,from=who,reason=r~=""and r or"busy"})
elseif k=="C"then lQP[id]=nil;ER({kind="C",id=id,from=who})
elseif k=="P"then ER({kind="P",id=id,from=who,pos=Nm(p[4],0),eta=Nm(p[5],0)})
elseif k=="S"then local p5,cr=p[5]and Cl(p[5])or"",{};for i=6,11 do if p[i]and p[i]~=""then local cn=Cl(p[i]);if cn~=""then cr[#cr+1]=cn end end end;ER({kind="S",id=id,from=who,stage=p[4]or"",payee=p5~=""and p5 or nil,crew=#cr>0 and cr or nil})
elseif k=="L"or k=="Y"then ER({kind=k,id=id,from=who})elseif k~="T"then Drp()end
end
end
RE("CHAT_MSG_ADDON",function(_,pfx,m,d,s,_,_,lid,cn)if not Tm()and S(pfx,"")==N.prefix then N.HandleMessage(m,d,s,OS.ResolveAddonChan(lid,cn))end end)
local function RJ()if not Tm()and On()then CF();if not OS.IsChanBlocked()then if lDf then if LR()and not tLS then tLS=Af(2,function()tLS=nil;FL()end)end elseif pJ and TJ()>0 then OS.Emit("NETWORKS_CHANGED")end end end end
RE("CHANNEL_PASSWORD_REQUEST",function(_,cn)local x=not Tm()and On()and FS(cn);if x then OS.HidePwd();rR,rT="CHANNEL_PASSWORD_REQUEST",Nw()+600;Adv(SN(x),x,true,true);OS.Emit("NETWORKS_CHANGED")end end)
RE("CHAT_MSG_CHANNEL_NOTICE",function(_,nr,_,_,cS,_,_,_,_,cB)
if Tm()or not On()then return end;local nt=S(nr,""):upper();local rw=RF[nt];if not rw and nt~="YOU_JOINED"and nt~="YOU_CHANGED"and nt~="YOU_LEFT"then return end
if nt=="YOU_LEFT"and cp then CR();pJ=true;RJ()end
local x=FS(CC((not IS(cB)and S(cB,"")~="")and cB or cS));if not x then if(nt=="YOU_JOINED"or nt=="YOU_CHANGED")and(lDf or pJ)then RJ()end;return end
local nm,lw=SN(x),SN(x):lower()
if rw then
if nt=="WRONG_PASSWORD"or nt=="CHANNEL_PASSWORD_REQUEST"then OS.HidePwd()end
if nt=="CHANNEL_FULL"and OS.GetChannelSlotStats().full then MC();return end
rR,rT=nt,Nw()+rw;if nt=="THROTTLED"or nt=="MUTED"or nt=="NO_CHAT_PERMISSION"then pJ=true else Adv(nm,x,true,true)end;OS.Emit("NETWORKS_CHANGED");return
end
if nt=="YOU_JOINED"or nt=="YOU_CHANGED"then
CL();CR();lSt=true;if W.lk and W.ch and W.sl~=x then return end;local pv=W.ch;W.tp,W.tw=CT(W.tp),CT(W.tw)
if W.sl~=x then W.ja,W.rx=Nw(),false end;W.ch,W.sl,W.i,W.wi,W.mn,W.sk[lw]=nm,x,x,true,false,nil
if nt=="YOU_JOINED"then HC(nm);if pv and pv:lower()~=lw and Ci(pv)>0 then OS.LeaveChan(pv)end end;Px()
if not W.lk then AE(nm,x);if W.ps~=x then W.ps=x;N:Ping()end end;if nt=="YOU_JOINED"and Bc()then N:BroadcastShift(OS.Driver.GetShift())end
elseif nt=="YOU_LEFT"then
if(W.sl~=nil and x~=W.sl)or(W.sl==nil and Skp(lw))then return end
if OS.WasRecentOwnLeave(nm,2)then if W.sl==x and Ci(nm)<=0 then W.ch,W.sl,W.lk,W.ps=nil,nil,false,nil;N.ResetReachProofs();W.i,W.nj=x,0;TJ()end else W.ch,W.sl,W.lk,W.mn=nil,nil,false,true;SW();N.ResetReachProofs()end
end
OS.Emit("NETWORKS_CHANGED")
end)
RE("CHAT_MSG_SYSTEM",function(_,m)
if not H or Tm()or not On()or IS(m)then return end;local s=S(m,"");if s==""then return end
if OS.IsChannelCapMessage(s)then local cn=CN();if cn==""or Ci(cn)<=0 then MC()else OS.NoteChannelCapHit();OS.Emit("NETWORKS_CHANGED")end;return end
local ms=OS.MatchPlayerNotFound(s);if ms then H.RemoveDriver(N.id,ms);OS.Emit("DRIVER_UNREACHABLE",ms)end
end)
for _,ev in ipairs({"PLAYER_REGEN_ENABLED","ZONE_CHANGED_NEW_AREA","PLAYER_ENTERING_WORLD","ADDON_RESTRICTION_STATE_CHANGED"})do RE(ev,RJ)end
RE("PLAYER_LOGIN",function()
if Tm()or not On()then return end;CF(true);if Fa()~="A"and Fa()~="H"then pJ=true;return end
local jx,jn=FJ(true);if jx and jn and Ci(jn)>0 then lSt=true;W.ch,W.sl,W.i,W.wi,W.ja,W.rx=jn,jx,jx,true,Nw(),true;HC(jn);Px();if not OS.IsChanBlocked()then AE(jn,jx);N:Ping()end
elseif LR()then lSt=true;TJ()else pJ=true;lDf=true;tLJ=tLJ or Af(8,function()tLJ=nil;FL()end)end
Px()
end)
OS.AdapterHost.Register(N)
