local _,OS=...
local type,pairs,ipairs,pcall,tostring,tonumber=type,pairs,ipairs,pcall,tostring,tonumber
local floor,max,min,tcat=math.floor,math.max,math.min,table.concat
local Str,Num,IsSec=OS.Str,OS.Num,OS.IsSecret
local Key,Clean,FullName,Now,Fac,After=OS.Key,OS.CleanName,OS.FullName,OS.Now,OS.PlayerFaction,OS.After
local CW={"Ride","Lift","Road","Trip","Fare","Route","Wheel","Lane","Mile","Path","Hop","Way"}
local REFS={
WRONG_PASSWORD=1,CHANNEL_PASSWORD_REQUEST=1,NOT_ALLOWED_IN_CHANNEL=1,
BANNED=1,CHANNEL_FULL=1,THROTTLED=1,INVALID_NAME=1,MUTED=1,NO_CHAT_PERMISSION=1,
}
local WSCAN={a=false,p={},x={},l={},s={},b={},t={}}
OS._wuberScan=WSCAN
local function ScT(lw,l)return(WSCAN.a and WSCAN.x[lw]~=nil)or(l and WSCAN.l[lw]~=nil and Now()<WSCAN.l[lw])end
local function IF(v)return type(v)=="function"end
local function IT(v)return type(v)=="table"end
local function IS(v)return type(v)=="string"end
local function TM()return OS.IsTestMode()end
local function CT(t)if t then t.Cancel()end return nil end
local function Ci(n)return OS.GetChannelIdByName(n)end
local function HC(n)if n and n~=""then OS.HideAddonChannel(n)end end
local HdP,IsCB,ScCL=OS.HidePwd,OS.IsChanBlocked,OS.ScanChanList
local function SC(n)return(n~=nil and not IsSec(n))and(Str(n,""):gsub("^%d+%.%s*",""):match("^%s*(.-)%s*$")or"")or""end
local function NtCh(cS,cB)
if IsSec(cB)and IsSec(cS)then return""end
local c=Str(cB,"");if c==""then c=SC(cS)end
return c:match("^%s*(.-)%s*$")or""
end
function OS.CreateWuberCompatBridge(cfg)
local ceil,sort,trem,tins=math.ceil,table.sort,table.remove,table.insert
local OptN,San,Ep=OS.OptNum,OS.Sanitize,OS.Epoch
local CWI={};for i=1,#CW do CWI[CW[i]:lower()]=i end
local JG,QQ,BM,OD0,STTL=4,15,500000,1793491200,180
local VST={open=true,busy=true,paused=true,offline=true}
local MP,UH=cfg.minPrice or 0,cfg.useHelper==true
local M={}
function M.sh()if not(OS.Driver and OS.Driver.IsBroadcasting and OS.Driver.IsBroadcasting())then return nil end;local s=OS.Driver.GetShift and OS.Driver.GetShift();return IT(s)and floor(Num(s.price,0))>=MP and s or nil end
local function BL(w,r)return OS.Block and OS.Block.IsBlocked(w,r)end
local function BC()return M.sh()~=nil end
local function EM()OS.Emit("NETWORKS_CHANGED")end
local function DS(a,b)return a.ts>b.ts end
local function SD()OS.EnsureDB();return OS.db.stats end
local function IncS(k)local d=SD();d[k]=(d[k]or 0)+1 end
local function IncV(v,k)if v and v~=""and v~="0"then IncS(k)end end
local function VT()
local t=Ep()
if IF(GetServerTime)then
local ok,st=pcall(GetServerTime)
if ok and not IsSec(st)and type(st)=="number"and st>0 and st==st then t=st end
end
return floor(t)
end
local function SrvS()return max(1,VT()-OD0)end
local function OkId(id)return IS(id)and#id==6 and id:match("^[A-Za-z][A-Za-z][A-Za-z][A-Za-z][A-Za-z][A-Za-z]$")~=nil end
local function LkCI(t,k)
if not IT(t)or not IS(k)or k==""then return nil end
if t[k]~=nil then return t[k]end
local up=k:upper();if t[up]~=nil then return t[up]end
local lw=k:lower()
for ek,v in pairs(t)do if IS(ek)and ek:lower()==lw then return v end end
return nil
end
local function Enc(kd,f)
local p,mx={kd,tostring(OS.PROTO)},(kd=="S")and 64 or 48
for i=1,#f do p[i+2]=San(f[i],mx)end
local m=tcat(p,"~")
if#m>250 and kd=="D"then
for _,ix in ipairs({25,17,3})do
if#m<=250 then break end
local c=p[ix]
if c and c~=""then local ex=#m-250;p[ix]=(ex>=#c)and""or OS.TruncUtf8(c,#c-ex);m=tcat(p,"~")end
end
end
return(#m>250)and OS.TruncUtf8(m,250)or m
end
local function Prc(v)local rp=IS(v)and(v:match("^%s*(.-)%s*$")or"")or"";return(rp~=""and rp:find("^%d+$")~=nil)and OptN(rp)or nil end
local CP,CL,LEG,ADN=cfg.chanPrefix,cfg.chanPrefix:lower(),cfg.legacyChan,cfg.addonName
local LK,KK,OK=cfg.liveDbKey,cfg.knownDbKey,cfg.orderDbKey
local RFK=cfg.refusedDbKey or(cfg.id.."RefusedChannels")
local PID,PRI=cfg.peerBridgeId,cfg.isPrimaryWhisperOwner==true
local B={id=cfg.id,label=cfg.label,prefix=cfg.prefix or"WUBER",enabledDefault=true,readOnly=false,stats={rx=0,tx=0,dropped=0}}
local H,ST=nil,B.stats
local S={
wI=1,wL=48,oN=0,nJn=0,sO=0,sJ=0,oE=0,oA=0,
lZ=-1,lWR=-15,lQ=-45,lBc=-QQ,lSX=-999,gWQ=-999,lW=0,vPr=0,mPr=0,
lO=false,dwN=0,dvN=0,hdN=0,ofN=0,vcN=0,tqC="",
nU=0,nD=-15,nB=false,nV=false,nY=false,nQ=false,nW=0,nChk=0,silR=0,lA=0,lU=0,lN=0,l1=0,sL=0,lV=false,eA=0,eM=0,nC=0,lE=-999,rU=0,
skip={},hSkip={},sN={},pR={},rc={},qP={},vc={},qR={},ord={},dWire={},dVer={},
heard={},gsp={},off={},wdDrv={},tqD={},wdSent={},wdQ={},whQ={},wH={},cT={},
lAt={},cS={},cR={},stkL={},jAsk={},
}
local function EN()return H and H.IsEnabled(B.id)end
local function IL()return S.lock and S.ch and Ci(S.ch)>0 end
local function DP()ST.dropped=ST.dropped+1 end
local function WL()
local g=B.id=="wuber"and _G.Wuber or(B.id=="wyft"and _G.Wyft or nil)
if IT(g)and not IsSec(g)then return true end
local fn=(IT(C_AddOns)and not IsSec(C_AddOns)and IF(C_AddOns.IsAddOnLoaded)and C_AddOns.IsAddOnLoaded)or(IF(IsAddOnLoaded)and IsAddOnLoaded)
if not fn then return false end
local ok,v=pcall(fn,ADN)
return(ok and not IsSec(v)and v)and true or false
end
B.IsConflictLoaded=WL
local function LO(o,nl)if o and o:lower()~=nl then M.lc(o)end end
function B.ResetReachProofs()S.oE,S.oA=0,0 end
function M.lc(n)if n and not WL()then return OS.LeaveChan(n)end end
function M.bf(s)return B.BuildBeaconFields(s)end
function M.rr()B.ResetReachProofs()end
function M.ds(n)return OS.IsChannelDisabled(n)end
function M.gs()return IF(OS.GetChannelSlotStats)and OS.GetChannelSlotStats()or nil end
function M.of(k,nw)local o=S.off[k];return o and nw<o and o<=nw+360 end
local function NxOr()
local sd,sq=SD(),SrvS()
local cp=sq+120
S.sO=min(cp,max(min(cp,S.sO),min(cp,floor(Num(sd[OK],0))),sq-1)+1)
sd[OK]=S.sO
return S.sO
end
local function AccO(sk,ro,isX)
local ord=OptN(ro);if ord==nil or ord<=0 then return true end
ord=floor(ord);local sq,nw=SrvS(),Now()
if ord>sq+86400 then return false end
local pv=S.ord[sk]
if pv and pv.ahead and(nw-pv.ts)>120 then S.ord[sk],pv,S.oN=nil,nil,max(0,S.oN-1)end
if pv then
if ord<pv.ord or(ord==pv.ord and pv.isX and not isX)then return false end
else
if S.oN>=200 then
local kp,oK,oT=0,nil,nil
for k,v in pairs(S.ord)do
if(nw-v.ts)>(v.ahead and 120 or 900)then S.ord[k]=nil
else kp=kp+1;if not oT or v.ts<oT then oT,oK=v.ts,k end end
end
if kp>=200 and oK then S.ord[oK],kp=nil,kp-1 end
S.oN=kp
end
S.oN=S.oN+1
end
S.ord[sk]={ord=ord,ts=nw,isX=isX and true or false,ahead=ord>(sq+120)};return true
end
local function SK(lw)local e=S.skip[lw];if not e then return false end;if Now()>e then S.skip[lw],S.hSkip[lw]=nil,nil;return false end;return true end
local function CRs()return OS.DetectRuleset()or""end
local function RsC(rs)return OS.RulesetCode(rs)or""end
B.RulesetCode=RsC
local function SN(idx,fac)
if type(idx)~="number"or idx<1 or idx>400 then return nil end
local f=fac or Fac();if f~="A"and f~="H"then return nil end
local r=floor((idx-1)/12)+1;if r>34 then return nil end
return CP..CW[((idx-1)%12)+1]..f..(r==1 and""or tostring(r))
end
local function FS(nm)
local f=Fac();if f~="A"and f~="H"then return nil end
local w,fc,suf=Str(nm,""):lower():match("^"..CL.."([a-z]+)([ha])(%d*)$")
local wi=(w and fc==f:lower())and CWI[w]or nil
local r=wi and((suf=="")and 1 or tonumber(suf))or nil
if not r or r<1 or r>34 or(suf~=""and r<2)then return nil end
local idx=(r-1)*12+wi
return(idx>=1 and idx<=400)and idx or nil
end
local function EL(s)if type(s)=="number"and s>S.wL and s<=400 then S.wL=min(400,ceil(s/12)*12)end end
local function PruneX()
if TM()or WL()or(B.id=="wuber"and WSCAN.a)then return end
if not S.ch or Ci(S.ch)<=0 then return end
local k={}
local function add(n)if IS(n)and n~=""then k[n:lower()]=true end end
add(S.ch);add(S.lC);add(S.pJn);add(S.nP);add(S.nx)
ScCL(function(cid,nm,dis)if type(cid)=="number"and cid>0 and not dis and IS(nm)and FS(nm)then local l=nm:lower();if not k[l]then OS.LeaveChan(nm)end end end)
end
local function FJ(cS)
local bI,bN=nil,nil
ScCL(function(cid,nm,dis)
if not dis and type(cid)=="number"and cid>0 then
local ix=FS(nm);local lw=nm and nm:lower()or""
if ix and(not cS or(not SK(lw)and not M.ir(lw)))and(not bI or ix<bI)then bI,bN=ix,SN(ix)end
end
end)
if bI then EL(bI);return bI,bN end
for i=1,S.wL do
local nm=SN(i);local lw=nm and nm:lower()or""
if nm and(not cS or(not SK(lw)and not M.ir(lw)))and Ci(nm)>0 then return i,nm end
end
return nil,nil
end
local function CN()
S.tNx,S.tC,S.tN=CT(S.tNx),CT(S.tC),CT(S.tN)
S.nx,S.nS,S.nP,S.nPS,S.nU,S.nB,S.nC,S.nV,S.nY,S.nQ,S.nChk=nil,nil,nil,nil,0,false,0,false,false,false,0
end
function M.cP(k)if S.nP and S.nPS~=k then M.lc(S.nP)end;S.tNx,S.nP,S.nPS,S.nY,S.nC=CT(S.tNx),nil,nil,false,0 end
function M.nj(nw)if S.nJn>nw+JG then S.nJn=nw end;return S.nJn-nw end
function M.ru(nw)return nw<(S.rU or 0)and S.rU<=nw+120 end
function M.lv(a,b,c)if not TM()then M.lc(a);if b~=a then M.lc(b)end;if c~=a and c~=b then M.lc(c)end end end
function M.ok(n)local l=n and n:lower();return l and not SK(l)and not M.ir(l)and not M.ds(n)or false end
local function LvOt(kL)
if WL()or not IF(OS.LeaveChan)then return false end
local lf,nw=false,Now()
local function lv(n)local l=n:lower();local t=S.stkL[l];if l~=kL and not M.ds(n)and not(t and nw>=t and nw-t<120)and OS.LeaveChan(n)then S.stkL[l],lf=nw,true end end
if S.ch and Ci(S.ch)>0 then lv(S.ch)end
if S.nx and S.nx:lower()~=kL then if Ci(S.nx)>0 then lv(S.nx)end;CN()end
ScCL(function(_,n,d)if not d and FS(n)and not(B.id=="wuber"and WSCAN.a and WSCAN.x[n:lower()])then lv(n)end end)
return lf
end
local function TP(all)
S.tK,S.tA,S.tPJ,S.tF,S.tP=CT(S.tK),CT(S.tA),CT(S.tPJ),CT(S.tF),CT(S.tP)
S.tNx,S.tC,S.tL,S.tE,S.tV,S.tN=CT(S.tNx),CT(S.tC),CT(S.tL),CT(S.tE),CT(S.tV),CT(S.tN)
if all then S.tQ,S.tWd,S.tG=CT(S.tQ),CT(S.tWd),CT(S.tG)end
end
local function MkCp()
S.cap=true
OS.NoteChannelCapHit()
TP(false);M.cP()
S.pJn,S.pL,S.aC,S.mn=nil,nil,nil,(S.ch==nil)
EM()
end
local TrJC,ArmE,AdvS,JnPg
local function MkCf()
TP(false)
S.ch,S.slot,S.lock,S.pJn,S.pL,S.aC,S.mn,S.wC=nil,nil,false,nil,nil,nil,true,true
S.lC,S.lS,S.lF,S.lA,S.eM=nil,nil,nil,0,0
CN();M.rr();EM()
end
local function WB()if not WL()then return false end;if not S.wC then MkCf()else TP(false)end;return true end
function M.no()return TM()or not EN()or WB()end
function M.c1(s,c)if s==1 and c>=3 then local n=SN(1);local l=n and n:lower();if l and S.hSkip[l]~="lock"then S.skip[l],S.hSkip[l]=nil,nil end end end
local function PC(t,nk,k,v,ttl,isE,now)
if t[k]==nil then
local n=(S[nk]or 0)+1
if n>=250 then
local c,oK,oT=0,nil,nil
for ek,ev in pairs(t)do
local ts=nk=="dwN"and S.heard[ek]or(isE and ev or(IT(ev)and ev.ts or ev))
if type(ts)~="number"or(isE and(now>=ts or ts>now+ttl))or(not isE and(now<ts or(now-ts)>ttl))then
t[ek]=nil;if nk=="dwN"then S.wH[ek]=nil end
else c=c+1;if not oT or ts<oT then oT,oK=ts,ek end end
end
if c>=250 and oK then t[oK],c=nil,c-1;if nk=="dwN"then S.wH[oK]=nil end end
n=c+1
end
S[nk]=n
end
t[k]=v
end
local function PM(now)
if(now-S.mPr)<60 and now>=S.mPr then return end
S.mPr=now;local oc,hc,vc,dc,dv=0,0,0,0,0
for k,e in pairs(S.off)do if now>=e or e>now+360 then S.off[k]=nil else oc=oc+1 end end
for k,t in pairs(S.wdDrv)do if now<t or now-t>=60 then S.wdDrv[k]=nil end end
for k,t in pairs(S.tqD)do if now<t or now-t>=60 then S.tqD[k]=nil end end
for k,t in pairs(S.cT)do if now<t or now-t>=30 then S.cT[k]=nil end end
for k,v in pairs(S.gsp)do if now<v.ts or now-v.ts>900 then S.gsp[k]=nil end end
for k,t in pairs(S.heard)do if now<t or now-t>3600 then S.heard[k]=nil else hc=hc+1 end end
for k,v in pairs(S.ord)do if now<v.ts or(now-v.ts)>(v.ahead and 120 or 900)then S.ord[k],S.oN=nil,max(0,S.oN-1)end end
for k,v in pairs(S.vc)do if now<v.ts or now-v.ts>600 then S.vc[k]=nil else vc=vc+1 end end
for k in pairs(S.dWire)do local ht=S.heard[k];if not ht or now<ht or now-ht>900 then S.dWire[k],S.wH[k]=nil,nil else dc=dc+1 end end
for k in pairs(S.wH)do local ht=S.heard[k];if not ht or now<ht or now-ht>660 or not S.dWire[k]then S.wH[k]=nil end end
for k,v in pairs(S.dVer)do if now<v.ts or now-v.ts>600 then S.dVer[k]=nil else dv=dv+1 end end
S.ofN,S.hdN,S.vcN,S.dwN,S.dvN=oc,hc,vc,dc,dv
end
local function RstW()
S.wI,S.wL,S.wInit,S.wW,S.sJ,S.oN,S.vcN=1,48,false,false,0,0,0
S.ch,S.slot,S.lH,S.pS,S.vSlot,S.pJn,S.pL,S.aC=nil,nil,nil,nil,nil,nil,nil,nil
S.lock,S.mn,S.wC,S.rS,S.rX,S.si,S.defW,S.pE,S.pW=false,false,WL(),false,false,false,false,false,false
S.nD,S.nW,S.silR,S.lC,S.lS,S.lF,S.lA,S.lU,S.lN,S.l1,S.sL,S.lV,S.eA,S.eM,S.rU=-15,0,0,nil,nil,nil,0,0,0,0,0,false,0,0,0
S.skip,S.hSkip,S.sN,S.pR,S.rc,S.vc,S.qR,S.ord,S.lAt,S.cS,S.cR,S.stkL,S.jAsk={},{},{},{},{},{},{},{},{},{},{},{},{}
CN();TP(false)
end
local function CF(noR)
local f=Fac()
if S.wF~=f then
local had=(S.wF~=nil and S.wF~="");S.wF=f
if had then
local oC,oN,oL=S.ch,S.nx,S.lC;RstW();M.rr()
S.bcast,S.cap,S.dWire,S.dVer,S.wH,S.cT,S.tqD,S.heard,S.gsp,S.off,S.wdDrv,S.wdQ,S.wh=false,false,{},{},{},{},{},{},{},{},{},{},false
S.dwN,S.dvN,S.hdN,S.ofN,S.vcN,S.lW,S.vPr,S.mPr,S.tqC,S.tWd=0,0,0,0,0,0,0,0,"",CT(S.tWd)
M.lv(oC,oN,oL)
if H and IF(H.ClearAdapterSightings)then H.ClearAdapterSightings(B.id)end
EM()
if not noR and not M.no()and f~=""and not S.inLoad then JnPg()end
end
end
end
local function WKey()local f=Fac();if f~="A"and f~="H"then return nil end;local rs=CRs();return(rs~=""and rs or"auto").."|"..f end
local function RdHF()
if not UH then return nil,nil end
local rt=_G.WuberHelperData
if IsSec(rt)or not IT(rt)then return nil,nil end
local f,rs=Fac(),CRs();if f==""or rs==""then return rt,nil end
local ch=not IsSec(rt.channels)and IT(rt.channels)and rt.channels or nil
local byR=ch and LkCI(ch,rs)or nil
local byF=IT(byR)and(byR[f]or byR[f=="A"and"Alliance"or"Horde"])or nil
return rt,IT(byF)and byF or nil
end
local function RdHH()
local rt,byF=RdHF()
if not byF or IsSec(byF.live)then return nil,0 end
local lv=byF.live
local hn=IT(lv)and(lv.channel or lv.name)or(IS(lv)and lv)or(type(lv)=="number"and SN(floor(Num(lv,0))))or nil
local tsR=(IT(lv)and(lv.made or lv.ts or lv.updatedAt))or byF.made or byF.ts or byF.updatedAt or(rt and(rt.made or rt.ts or rt.updatedAt))
local nowE,tsN=Ep(),tsR~=nil and Num(tsR,0)or 0
if tsR~=nil and not(tsN>0 and tsN<=(nowE+300)and(nowE-tsN)<=21600)then return nil,0 end
local idx=FS(hn);local nm=idx and SN(idx)or nil
if idx and M.ok(nm)then EL(idx);return idx,tsN end
return nil,0
end
function M.rf()
local wk=WKey();if not wk then return nil end
local sd,nw=SD(),VT()
if not IT(sd[RFK])then sd[RFK]={}end
if not IT(sd[RFK][wk])then sd[RFK][wk]={}end
local t=sd[RFK][wk]
for k,ts in pairs(t)do if type(ts)~="number"or ts<=0 or ts>(nw+300)or(nw-ts)>21600 then t[k]=nil end end
return t
end
function M.rc(drv)
local t=M.rf();if not t then return false end
local nw,st,any=Now(),VT(),false
for lw,ts in pairs(t)do
local lf=21600-(st-ts)
if lf>0 and(drv or FS(lw)~=1)then
any=true
if not S.rc[lw]then S.rc[lw]=true;local ex=nw+min(lf,1800);if not S.skip[lw]or S.skip[lw]<ex then S.skip[lw],S.hSkip[lw]=ex,"refused"end end
end
end
return any
end
function M.ir(lw)if lw==""then return false end;M.rc(BC());return SK(lw)and S.hSkip[lw]=="refused"end
function M.hk(lw)if lw==""then return false end;local t=M.rf();return t~=nil and t[lw]~=nil end
function M.sr(lw)local t=lw~=""and M.rf()or nil;if t then t[lw]=VT()end end
function M.cl(lw)if lw~=""then local t=M.rf();if t then t[lw]=nil end;S.pR[lw],S.rc[lw]=nil,nil end end
function M.cp()
if not next(S.pR)then return end
local cL=S.ch and S.ch:lower()or""
for lw in pairs(S.pR)do if lw~=cL then M.sr(lw)end end
S.pR={}
end
function M.lq()return S.inLoad or(S.lE>0 and(Now()-S.lE)<30)end
function M.sd(lw,ix)
local n=(S.sN[lw]or 0)+1;S.sN[lw]=n
if ix==1 or n==1 then return 1800 end
return n==2 and 7200 or 28800
end
function M.ls()
M.rc(BC())
for i=1,400 do local n=SN(i);if M.ok(n)then return i,n end end
return 1,SN(1)
end
local function StSl()
M.rc(BC())
if BC()then return M.ls(),false end
if IL()and not SK(S.ch:lower())and not M.ir(S.ch:lower())then local ix=FS(S.ch);if ix then EL(ix);return ix,false end end
local nowE,sIx,sTs,sFr,sMp=Ep(),nil,0,false,OS.db and OS.db.stats and OS.db.stats[LK]
local wk=WKey()
if IT(sMp)and wk then
local e=sMp[wk]
local ix=FS(IT(e)and e.name or(IS(e)and e or nil))
local nm=ix and SN(ix)or nil
if ix and M.ok(nm)then
local rt=IT(e)and Num(e.ts,0)or 0
local ts=(rt>0 and rt<=(nowE+300))and rt or 0
if ts>0 and(nowE-ts)<=1800 then sIx,sTs,sFr=ix,ts,true end
end
end
local wIx,wTs=RdHH()
if wIx and wTs>sTs then EL(wIx);return wIx,false end
if sIx and sFr then EL(sIx);return sIx,true end
local jIx=FJ(true);if jIx then return jIx,false end
if wIx then EL(wIx);return wIx,false end
return M.ls(),false
end
JnPg=function(wD)
if WB()then return end
if IsCB()or S.lD or S.inLoad or Fac()==""then S.defW=true;return end
local cid,_,fr=TrJC()
if cid>0 and BC()and(not S.bcast or S.oE==0)then B:BroadcastShift(OS.Driver.GetShift())end
if cid>0 and not fr and not S.lock and S.pS~=S.slot then S.pS=S.slot;B:Ping()
elseif wD then B:WhisperDiscoveryRound(false)end
end
local function ArmP(cn,sIx,oldC)
if S.inLoad then S.pW=true;return end
if oldC and oldC:lower()~=cn:lower()then S.pL=oldC end
S.pJn,S.mn,S.tPJ=cn,false,CT(S.tPJ)
S.tPJ=After(JG,function()
S.tPJ=nil
if S.pJn~=cn then return end
S.pJn,S.pL=nil,nil
if TM()or S.lock or not EN()then return end
if IsCB()or S.inLoad then S.defW=true;return end
if Ci(cn)>0 then return end
S.vSlot=nil
if M.ds(cn)then M.lc(cn)end
if S.cap then S.mn=(S.ch==nil);EM()
elseif S.ch==nil then AdvS(cn,sIx,false,false)
elseif not S.tA and S.slot then ArmE(S.ch,S.slot)end
end)
end
local function FnWS()
if Fac()==""or S.cap then return false end
for ps=1,2 do
while S.wI<=S.wL do if M.ok(SN(S.wI))then return true end;S.wI=S.wI+1 end
if ps==1 and not S.wW then S.wW,S.wI=true,1 else break end
end
local anyH=false
for i=1,S.wL do local nm=SN(i);local lw=nm and nm:lower()or"";if nm and((SK(lw)and S.hSkip[lw])or M.ir(lw))then anyH=true;break end end
S.tP=CT(S.tP)
if not anyH then
S.skip,S.hSkip,S.wW,S.wI,S.si,S.mn={},{},false,1,true,false
S.tP=After(STTL,function()S.tP=nil;S.si,S.wW=false,false end)
return true
end
S.mn=(S.ch==nil);EM();B:WhisperDiscoveryRound(false)
S.tP=After(STTL,function()
S.tP=nil;if not TM()and not S.lock and not S.cap and EN()then S.wW,S.wI=false,1;JnPg(true)end
end)
return false
end
local function SW(kp)
if S.inLoad then S.pW=true;return false end
if S.cap or S.lD or Fac()==""or WL()then return false end
if kp and S.tK then return true end
S.tK=CT(S.tK)
if TM()or not FnWS()then return false end
local nw=Now();local r=M.nj(nw);local d=(r>0)and r or JG
if(S.rU or 0)>nw then d=max(d,min(120,S.rU-nw))end
if S.nJn<=nw and d<=JG then S.nJn=nw+d end
S.tK=After(d,function()S.tK=nil;if not M.no()and not S.lock and not S.cap and not S.inLoad then JnPg()end end)
return true
end
AdvS=function(cn,sIx,doL,skd)
S.tA,S.tPJ,S.tF,S.tV,S.tN=CT(S.tA),CT(S.tPJ),CT(S.tF),CT(S.tV),CT(S.tN)
S.pS,S.pJn,S.aC,S.rS,S.rX,S.si,S.eM,S.nC=nil,nil,nil,false,false,false,0,0
if TM()then S.tK=CT(S.tK);return end
local nw,lw,clr=Now(),Str(cn,""):lower(),false
local hk=(skd==true)and"refused"or((skd=="lock"or skd=="refused")and skd or nil)
if hk then S.silR=0 end
if lw~=""then
local du
if hk=="lock"then du=M.sd(lw,sIx)
elseif hk=="refused"then S.pR[lw]=true;du=M.sd(lw,sIx)
else du=BC()and M.sd(lw,sIx)or STTL end
S.skip[lw],S.hSkip[lw],S.qR[lw]=nw+du,hk,nil
if S.ch and S.ch:lower()==lw then S.ch,S.slot,S.lock,clr=nil,nil,false,true;M.rr()end
if S.vSlot and sIx==S.vSlot then S.vSlot=nil end
if doL then M.lc(cn)end
end
if sIx and sIx>=S.wI then S.wI=sIx+1 elseif not sIx then S.wI=S.wI+1 end
S.nJn=max(S.nJn,nw+JG)
local ok=SW(false)
if clr and ok then EM()end
end
ArmE=function(cn,sIx)
if S.lock or TM()or S.si then return end
if S.inLoad then S.pE=true;return end
S.tA=CT(S.tA)
S.tA=After(10,function()
S.tA=nil
if TM()or S.lock or not EN()then return end
if IsCB()or S.inLoad then S.defW=true;return end
if M.lq()then S.tA=After(max(1,(S.lE+30)-Now()+0.5),function()S.tA=nil;ArmE(cn,sIx)end);return end
if S.ch and S.ch:lower()==cn:lower()then
if S.oE>0 and S.oE>=S.sJ then return end
if S.oE==0 then
S.silR=(S.silR or 0)+1
if S.silR>=3 then S.silR,S.rU,S.pS=0,Now()+120,nil;SW(false);return end
end
AdvS(cn,sIx,not WL(),false)
end
end)
end
local function PL(nm,ix)
local wk=WKey();if not wk then return end
local e,sd=Ep(),SD();if not IT(sd[LK])then sd[LK]={}end
sd[LK][wk],S.lW={name=nm,slot=ix or 1,ts=e},e
end
function M.pe()local e=Ep();if S.ch and(e<S.lW or e-S.lW>=60)then PL(S.ch,S.slot)end end
local function LkLv(hint)
if WL()then return end
if S.lock and S.ch and not S.mn and S.wF==Fac()then local e=Ep();if e>=S.lW and(e-S.lW)<60 then return end end
CF(true)
local ch=SC(hint)
local ix=(ch~="")and FS(ch)or nil;if ch~=""and not ix then return end
local nm=ix and SN(ix)or nil
if not nm and S.ch and Ci(S.ch)>0 then ix=S.slot or FS(S.ch);if ix then nm=S.ch end end
if not nm then ix,nm=FJ(false)end
if not nm or Ci(nm)<=0 or(IL()and S.ch:lower()~=nm:lower())then return end
EL(ix)
local nwE,chg=Ep(),(not S.lock)or(not S.ch)or(S.ch:lower()~=nm:lower())or(S.slot~=ix)or S.mn
if not chg and(nwE-S.lW)<60 and nwE>=S.lW then return end
PL(nm,ix)
if not chg then return end
if S.nx and S.nx:lower()==nm:lower()then CN()end
S.ch,S.slot,S.lock,S.mn,S.vSlot,S.rS,S.rX,S.si,S.aC,S.pJn,S.pL,S.silR,S.qR=nm,ix,true,false,nil,false,false,false,nil,nil,nil,0,{}
if ix then S.wI=ix end
S.skip[nm:lower()],S.hSkip[nm:lower()],S.sN[nm:lower()]=nil,nil,nil;M.cl(nm:lower());M.cp();PruneX()
S.tK,S.tA,S.tPJ,S.tF,S.tP=CT(S.tK),CT(S.tA),CT(S.tPJ),CT(S.tF),CT(S.tP)
if not S.nx then M.qN()end
EM()
end
local function JnSl(sIx,isV)
if WB()or S.lD or Fac()==""then return 0,nil,false end
local nm,oldC=SN(sIx),S.ch;if not nm then return 0,nil,false end
OS.CancelPendingLeave(nm)
EL(sIx);S.lH=nm
local cid,fr,je=Ci(nm),false,nil
if cid<=0 then
local nw=Now()
if M.nj(nw)>0.05 then
if isV and oldC and oldC:lower()~=nm:lower()then S.pL=oldC end
if isV or not S.tK then SW(true)end
return 0,nil,false
end
local cp,st=Num(OS.channelCap,20),M.gs()
if st then
if Num(st.count,0)>=cp then
local lo=LvOt(nm:lower());local s2=lo and M.gs()or st
if not s2 or Num(s2.count,0)>=cp then
if lo then S.ch,S.slot=nil,nil;SW(false);EM()else MkCp()end
return 0,nil,false
end
end
elseif not IF(OS.GetChannelSlotStats)and S.cap then return 0,nil,false end
S.tK,S.nJn,S.jAsk[nm:lower()],fr=CT(S.tK),nw+JG,nw,true
cid,je=OS.JoinChan(nm);if je=="channel_cap"then MkCp();return 0,nil,false end
end
if cid>0 then
S.pJn,S.pL,S.tPJ,S.lO=nil,nil,CT(S.tPJ),true
if S.nx and S.nx:lower()==nm:lower()then CN()end
local wSl=S.slot
if S.slot~=sIx then S.sJ=Now();if not fr and not S.slot then S.rX=true end end
S.ch,S.slot,S.mn=nm,sIx,false;if isV then S.vSlot,S.rS,S.rX=nil,false,false end
if sIx==1 and S.l1==0 then S.l1=Now()elseif sIx>1 then S.l1=0;if BC()and(wSl==1 or S.lU<=0)then S.lU=M.dl(S.lN);M.sl()end end
HC(nm);LO(oldC,nm:lower());PruneX();ArmE(nm,sIx)
S.aC,S.tF=fr and nm or nil,CT(S.tF)
if fr then
S.tF=After(3,function()
S.tF=nil;if TM()or S.lock or not EN()or S.aC~=nm then return end
S.aC=nil;if S.slot==sIx and Ci(nm)>0 and S.pS~=sIx then S.pS=sIx;B:Ping()end
end)
elseif isV and S.pS~=sIx then S.pS=sIx;B:Ping()end
EM();return cid,nm,fr
end
ArmP(nm,sIx,isV and oldC or nil);return 0,nil,false
end
local function SwSl(sIx)
if M.no()or type(sIx)~="number"or sIx<1 or sIx>400 then return false end
if IsCB()or S.lD or S.cap or Fac()==""then S.defW=true;return false end
CF(true)
local nm=SN(sIx);if not M.ok(nm)or IL()then return false end
EL(sIx);S.lock,S.rS,S.rX,S.si=false,false,false,false
S.wI,S.wInit,S.pS,S.vSlot=sIx,true,nil,sIx
M.rr();TP(false);M.cP(sIx);JnSl(sIx,true);return true
end
function M.bv(ex,drv,lkd)
local nw,cnt,chOk,lat=Now(),{},{},{}
S.vPr=nw;M.rc(BC())
for k,v in pairs(S.vc)do
local nm=SN(v.slot)
if nw<v.ts or(nw-v.ts)>600 or BL(k,"driver")then S.vc[k]=nil
elseif M.ok(nm)or(not drv and v.slot==1 and nm and not(SK(nm:lower())and S.hSkip[nm:lower()]=="lock")and not M.ds(nm))then
cnt[v.slot]=(cnt[v.slot]or 0)+1;if v.viaCh then chOk[v.slot]=true end
if not lat[v.slot]or v.ts>lat[v.slot]then lat[v.slot]=v.ts end
end
end
local bS,bC,bT=nil,0,-1
for s,c in pairs(cnt)do
local ok=(s~=1 or M.ok(SN(1))or c>=3)and(drv and(s~=ex and((chOk[s]and c>=2)or c>=3))or(not drv and((lkd and c>=3)or(not lkd and(chOk[s]or c>=3)))))
if ok then EL(s);local t=lat[s]or 0;if c>bC or(c==bC and t>bT)then bS,bC,bT=s,c,t end end
end
return bS,bC,cnt
end
function M.rv(dk,rSl,ch,px)
if not dk or dk==""or BL(dk,"driver")then return false end
if ch~="CHANNEL"and px~=nil and px<MP then return false end
local sn=OptN(rSl);if sn==nil then return false end
sn=floor(sn);if sn<1 or sn>400 then return false end
local nw,isC,cur=Now(),(ch=="CHANNEL"),S.vc[dk]
if isC then EL(sn)end
if cur then cur.viaCh=(cur.slot==sn)and(cur.viaCh or isC)or isC;cur.slot,cur.ts=sn,nw
else PC(S.vc,"vcN",dk,{slot=sn,ts=nw,viaCh=isC},600,false,nw)end
S.nChk=0
if BC()then
if S.ch and S.slot and Ci(S.ch)>0 and not S.lC and not S.pJn and S.nC==0 then M.sn()end
return false
end
local lkd=IL()
local bS,bC,cnt=M.bv(nil,false,lkd)
if lkd then
if bS and bS~=S.slot and bC>=3 and bC>(cnt[S.slot]or 0)*2 and not IsCB()and not S.cap then M.c1(bS,bC);S.lock=false;return SwSl(bS)end
if sn~=S.slot and S.nC==0 and(not S.nx or not S.nV or nw<S.nW or(nw-S.nW)>=60)then M.qN()end
return false
end
if not bS or(bS==S.slot and S.ch and Ci(S.ch)>0)then return false end
if S.ch and Ci(S.ch)>0 and bC<=(cnt[S.slot]or 0)+1 then return false end
local bn=SN(bS)
if bS==S.vSlot and(S.tK or(S.pJn and bn and S.pJn:lower()==bn:lower()))then return false end
M.c1(bS,bC);return SwSl(bS)
end
TrJC=function()
CF(true)
if TM()or Fac()==""or WB()then return 0,S.ch,false end
if IsCB()or S.lD then S.defW=true;return 0,S.ch,false end
if not S.wInit then S.wI,S.rS=StSl();S.wInit=true end
if not FnWS()then return 0,nil,false end
return JnSl(S.wI,S.vSlot==S.wI)
end
local function ActI()
CF(true)
if TM()or Fac()==""or WB()then return 0,S.ch end
if S.ch and not SK(S.ch:lower())and not M.ir(S.ch:lower())then local c=Ci(S.ch);if c>0 then return c,S.ch end end
if not S.wInit then local c,n=TrJC();return c,n end
local ix,nm=FJ(true)
if ix and nm and Ci(nm)>0 then
if S.nx and S.nx:lower()==nm:lower()then CN()end
S.ch,S.slot,S.wI,S.mn,S.lock,S.sJ,S.rS,S.rX=nm,ix,ix,false,false,Now(),false,true
ArmE(nm,ix);return Ci(nm),nm
end
local c,n=TrJC();return c,n
end
function B.ResetWalk(stW)
if WL()then S.wC=true;return end
if TM()then return end
local dr=BC()
if not dr and S.lock then return end
S.cap,S.wC=false,false
for k in pairs(S.skip)do if not S.hSkip[k]then S.skip[k]=nil end end
S.wW,S.si,S.tP=false,false,CT(S.tP)
if dr then
M.rc(true)
S.lN,S.lU,S.sL,S.rU,S.nW,S.silR,S.lV=0,0,0,0,0,0,false
S.l1=(S.slot==1)and Now()or 0
local ls=M.ls()
local p1=(S.slot==1 and S.oE>0 and(Now()-S.oE)<=600 and S.ch and Ci(S.ch)>0)
if not p1 and(S.slot~=ls or not S.ch or Ci(S.ch)<=0)then
S.lock,S.wI,S.wInit,S.vSlot,S.pS,S.rS,S.rX=false,ls,true,nil,nil,false,false
M.rr();TP(false);M.cP(ls)
if stW~=false and EN()and not S.lD and not IsCB()and not S.inLoad and Fac()~=""then
local oC,ln=S.ch,SN(ls);S.ch,S.slot=nil,nil
if oC and ln and oC:lower()~=ln:lower()then M.lc(oC)end
JnSl(ls,false)
end
end
return
end
if stW~=false and(not S.ch or Ci(S.ch)<=0)and EN()and not S.lD then S.wI=1;JnPg()end
end
function B.ActiveChannelName()
CF(true)
if S.ch and S.ch~=""then return S.ch end
local wl=WL()
if wl then local r=OS.ReadExternalAddonChannel and OS.ReadExternalAddonChannel(B.id);if IT(r)and r.loaded and r.channel and Ci(r.channel)>0 then return r.channel end end
if wl or not S.wInit then local _,nm=FJ(true);if nm then return nm end end
return S.lH or SN(1)or""
end
function B.NeedsManualJoin()
if not S.mn or S.wC or WL()then return false end
local ch=B.ActiveChannelName()
return not(ch~=""and Ci(ch)>0)
end
function B.ReachFacts()
local en=EN()and true or false
local ch=en and B.ActiveChannelName()or(S.ch or"")
local jnd=(en and ch~=""and Ci(ch)>0)and true or false
local conf=en and(S.wC or WL())and true or false
local rf={
enabled=en,channel=ch,nextChannel=(en and S.nx)or"",nextVoice=(en and S.nx~=nil and S.nV)and true or false,joined=jnd,
locked=en and S.lock and true or false,needsManualJoin=en and S.mn and not jnd and not conf and true or false,
addonConflict=conf,channelCapHit=en and S.cap and true or false,loginDeferred=(en and S.lD and true or false)or(OS.IsLoginGraceActive and OS.IsLoginGraceActive()),loginSettled=(S.lO and true or false)and not(OS.IsLoginGraceActive and OS.IsLoginGraceActive()),lastOwnEchoAt=S.oE,lastOtherHeardAt=S.oA,
}
if B.id=="wuber"then rf.wuberConflict=conf elseif B.id=="wyft"then rf.wyftConflict=conf end
return rf
end
local function KDB()local d=SD();if not IT(d[KK])then d[KK]={}end;return d[KK]end
local function PrnK()
local kn,nwE,nw=KDB(),Ep(),Now();PM(nw)
local arr={}
for k,v in pairs(kn)do
if not IT(v)or Str(v.rawName or v.name,"")==""or(nwE-Num(v.ts,0))>1209600 then kn[k]=nil
else arr[#arr+1]={key=k,ts=Num(v.ts,0)}end
end
if#arr>120 then sort(arr,DS);for i=121,#arr do kn[arr[i].key]=nil end end
return kn
end
local function RecK(who,rS,isW)
local raw=FullName(rS or who);local cl,k=Clean(raw),Key(raw)
if cl==""or k==""or OS.IsSelf(raw)then return end
local nw=Now();PC(S.heard,"hdN",k,nw,3600,false,nw);S.gsp[k],S.off[k],S.wH[k]=nil,nil,isW and raw or nil
local kn,nwE,rs,f,rm=KDB(),Ep(),CRs(),Fac(),OS.PlayerRealm()
local ex=kn[k]
if IT(ex)then ex.name,ex.rawName,ex.realm,ex.ts,ex.ruleset,ex.faction=cl,raw,rm,nwE,rs,f
else kn[k]={name=cl,rawName=raw,realm=rm,ts=nwE,ruleset=rs,faction=f};PrnK()end
end
local function EG(rN,tsO)
if not IS(rN)or IsSec(rN)or#rN<2 or#rN>60 or rN:find("[^%a%d %-'\128-\254]")or rN:find("^'")or rN:find("'$")or rN:find("%-%-")or rN:find(" .* ")or not rN:find("[%a\128-\255]")then return false end
local cl,k=Clean(rN),Key(rN)
if cl==""or k==""or OS.IsSelf(rN)or BL(cl,"driver")then return false end
local nw,h=Now(),S.heard[k]
if(h and nw>=h and nw-h<90)or M.of(k,nw)then return false end
local ts=tsO or nw
if S.gsp[k]then S.gsp[k].name,S.gsp[k].ts=cl,ts;return true end
local cn,oK,oT=0,nil,nil
for gk,v in pairs(S.gsp)do cn=cn+1;if not oT or v.ts<oT then oT,oK=v.ts,gk end end
if cn>=200 and oK then S.gsp[oK]=nil end
S.gsp[k]={name=cl,ts=ts};return true
end
local function ColP(tb)
if IsSec(tb)or not IT(tb)then return 0 end
local rs,nw={},Now()
for _,v in pairs(tb)do
if IS(v)and not IsSec(v)and v:find("|",1,true)then
local p=OS.Split(v,"|");if p[1]and p[1]~=""and Str(p[2],""):lower()=="d"then rs[#rs+1]={name=p[1],heard=Num(p[3],0)}end
end
end
if#rs==0 then return 0 end
sort(rs,function(a,b)return a.heard>b.heard end)
local n=0;for i=1,min(120,#rs)do if EG(rs[i].name,nw-i*0.001)then n=n+1 end end
return n
end
local function ColD(tb)
if IsSec(tb)or not IT(tb)then return end
local f,rs=Fac(),CRs();local fF=(f=="A")and"Alliance"or"Horde"
local byR=(rs~="")and LkCI(tb,rs)or nil
if IT(byR)then tb=IT(byR[f]or byR[fF])and(byR[f]or byR[fF])or byR
elseif IT(tb[f]or tb[fF])then tb=tb[f]or tb[fF]end
if ColP(tb)>0 then return end
for k,v in pairs(tb)do
if not IsSec(v)then
local nm=(IS(v)and not v:find("|",1,true)and v)
or(IT(v)and(v.name or v.driver or(IS(k)and k or nil)))
or((type(v)=="number"or type(v)=="boolean")and IS(k)and k)or nil
if nm and not IsSec(nm)then EG(nm)end
end
end
end
local function SdHl()
if not UH or S.wh then return end
local rt,byF=RdHF();if not rt then return end
local rs,f=CRs(),Fac()
if rs~=""and f~=""then
S.wh=true
local byR=LkCI(rt,rs)
local ft=IT(byR)and(byR[f]or byR[f=="A"and"Alliance"or"Horde"])or nil
if IT(ft)then ColP(ft)end
end
if byF and IT(byF.drivers)then ColD(byF.drivers)end
if IT(rt.drivers)then ColD(rt.drivers)end
end
function M.fn(nm,ix,wh,lv)
if lv then M.lc(nm)end
local lw=nm:lower();S.skip[lw],S.hSkip[lw],S.nW=Now()+M.sd(lw,ix),wh or nil,0
CN();M.qN(JG);EM()
end
local function OnIC(cN)
if TM()or not EN()or WL()or M.lq()then return end
local lw,nw=Str(cN,""):lower(),Now()
if lw~=""and S.jAsk[lw]and nw>=S.jAsk[lw]and nw-S.jAsk[lw]<JG then
if S.nx and lw==S.nx:lower()then S.nQ,S.nB=false,false
elseif S.ch and lw==S.ch:lower()then S.pS=nil end
return
end
if S.lC and lw==S.lC:lower()then M.el(false,"silent");return end
if S.nx and lw==S.nx:lower()then M.fn(S.nx,S.nS,"refused",true);return end
if not S.ch or(S.lock and Ci(S.ch)>0)then return end
if lw~=""and lw~=S.ch:lower()then return end
S.lock=false;AdvS(S.ch,S.slot,not WL(),false)
end
function M.ns(fi)
if type(fi)~="number"then return nil,nil end
for i=fi+1,400 do local n=SN(i);if M.ok(n)then return i,n end end
for i=1,fi-1 do local n=SN(i);if M.ok(n)then return i,n end end
return nil,nil
end
function M.so(cn,kd,f)
if TM()then return true,"test_mode"end
if not EN()then return false end
if WB()then return false,B.id.."_conflict"end
local c=Ci(cn);if c<=0 then return false end
local ok,sn=OS.ChannelOutbox.Enqueue(B.prefix,kd,Enc(kd,f),"CHANNEL",c,cn,{adapterId=B.id,onInvalidChan=OnIC})
if ok then ST.tx=ST.tx+1 end
return ok,sn
end
local function ClF(d)
local f={};for i=1,25 do f[i]=""end
f[1],f[26]=San(d or"",32),tostring(NxOr())
return f
end
function M.lx(cn,sX,d)
if not cn or cn==""then return false end
local ok,sn=false,nil
if sX and not WL()then ok,sn=M.so(cn,"X",ClF(d))end
if not WL()and(not S.ch or cn:lower()~=S.ch:lower())then
if not sX or not ok or sn=="test_mode"or(type(sn)=="number"and sn>0)then OS.LeaveChan(cn)
else After(3,function()if not WL()and(not S.ch or cn:lower()~=S.ch:lower())and(not S.nx or cn:lower()~=S.nx:lower())then OS.LeaveChan(cn)end end)end
end
return ok
end
function M.fr()
local s=M.gs()
if not IT(s)then return 20 end
local f=OptN(s.free);return max(0,f~=nil and f or Num(s.cap,Num(OS.channelCap,20))-Num(s.count,0))
end
function M.qN(d)
if S.tNx or S.lC or S.pJn or S.nP or not S.ch or not S.slot then return end
if not BC()and(not S.lock or not S.nx and M.fr()<5)then return end
S.tNx=After(max(d or 0.1,M.nj(Now())),function()S.tNx=nil;M.sn()end)
end
function M.pn()
if TM()or not EN()then return end
if S.nx and not S.nQ and Ci(S.nx)>0 then M.cq(S.nx)end
if BC()or S.tNx or not S.nx and not S.lock then return end
local f,nw=M.fr(),Now()
if S.nx then
if f<3 or(not M.lq()and Ci(S.nx)<=0)or(S.lock and f>=5 and(nw>=S.nChk or S.nChk>nw+60)and(nw<S.nW or nw-S.nW>=60)and next(S.vc)~=nil)then M.sn()end
elseif f>=5 then M.sn()end
end
function M.sn()
if M.no()or IsCB()or S.inLoad or S.lD or S.pJn or S.lC or S.nC>0 or S.nP or B.id=="wuber"and WSCAN.a then return false end
local dr,fr=BC(),M.fr()
if not dr and S.nx and fr<3 then M.lx(S.nx,false);CN();EM();return false end
if S.cap or not dr and not S.lock or not S.ch or not S.slot or Ci(S.ch)<=0 then return false end
local nw,nx=Now(),S.nx
local okN=nx and Ci(nx)>0 and S.nS and S.nS~=S.slot and M.ok(nx)
if not dr and not okN and fr<5 then if nx then M.lx(nx,false);CN();EM()end;return false end
local bS,bC,cnt=M.bv(S.slot,true)
local ni,nn,isV=bS,bS and SN(bS)or nil,bS~=nil
if okN then
local cd,ti=(nw>=S.nW and nw-S.nW<60),bS and bS~=S.nS and(cnt[S.nS]or 0)>0 and bC<=(cnt[S.nS]or 0)
if dr and S.nV and(cd or ti)or not dr and(not bS or bS~=S.nS and(fr<5 or cd or S.nV and ti))then
ni,nn,isV=S.nS,nx,S.nV and(bS~=nil or dr)and true or false
end
end
if not ni or not nn then ni,nn=M.ns(S.slot);isV=false end
if not ni or not nn then return false end
local nl=nn:lower()
if nx and nx:lower()==nl and Ci(nn)>0 then
local wV=S.nV;S.nS,S.nV,S.nChk=ni,isV,nw+60
if isV and(not wV or S.nW==0)then S.nW=nw end
if dr and isV and not wV and not S.nB then M.sc()end
if wV~=isV then EM()end
return true
end
local cid=Ci(nn)
if cid<=0 and M.nj(nw)>0.05 then S.tNx=CT(S.tNx);M.qN();return false end
if nx and nx:lower()~=nl then
if dr then
local sh=M.sh()
local xS=M.lx(nx,S.nB,sh and sh.dest or"");CN()
if xS and sh then M.so(S.ch,"D",M.bf(sh))end
else M.lx(nx,false);CN()end
elseif nx then CN()end
if cid<=0 then
if M.fr()<(dr and 3 or 5)then return false end
S.nJn,S.jAsk[nl]=nw+JG,nw;local c,je=OS.JoinChan(nn);if je=="channel_cap"then return false end;cid=c or Ci(nn)
end
local function ad(v)
S.nx,S.nS,S.nP,S.nPS,S.nU,S.nB,S.nV,S.nY,S.nQ,S.nChk,S.tNx=nn,ni,nil,nil,0,false,v,false,false,0,CT(S.tNx)
HC(nn);if v or not BC()then S.nW=Now()end;if BC()and v then M.sc()end;M.cq(nn);EM()
end
if cid>0 then ad(isV);return true end
S.nP,S.nPS,S.nY,S.tNx=nn,ni,isV,CT(S.tNx)
S.tNx=After(JG,function()
S.tNx=nil
if S.nP==nn then
if Ci(nn)>0 then ad(S.nY)
elseif IsCB()or S.inLoad then S.nP,S.nPS,S.nY=nil,nil,false;M.qN(JG)
else S.skip[nl],S.hSkip[nl]=Now()+M.sd(nl,ni),"refused";M.lc(nn);S.nP,S.nPS,S.nY,S.nW=nil,nil,false,0;M.qN(JG)end
end
end)
return false
end
function M.sc(f)
if M.no()or not BC()or not S.nx or S.ch and S.nx:lower()==S.ch:lower()or Ci(S.nx)<=0 then return false end
if not f then
local sh=M.sh();if not sh then return false end
f=M.bf(sh)
end
local pv,w=f[27],S.nB;f[27]=tostring(S.slot or"");S.nB=true
local ok,sn=M.so(S.nx,"D",f);f[27]=pv
if ok then S.nD=Now()else S.nB=w end
return ok,sn
end
function M.ld(lc)
local sh=M.sh();if not sh then M.el(false,"silent");return false end
local f=M.bf(sh);f[27]=""
return M.so(lc,"D",f)
end
function M.dl(n)return Now()+(n==0 and 90 or(n==1 and 180 or 300))*(0.9+math.random()*0.2)end
function M.sl(mn)
if M.no()or not BC()or not S.slot or S.slot<=1 or S.lC or S.tL then return end
local nw=Now()
if(S.lU or 0)<=0 then S.lU=M.dl(S.lN)end
local d=max(mn or 1,S.lU-nw)
if S.lE>0 and(nw+d)<(S.lE+30)then d=(S.lE+30)-nw+0.5 end
S.tL=After(d,function()S.tL=nil;if not M.tl(false)then M.sl(15)end end)
end
function M.stL()
S.tL=CT(S.tL)
if M.no()or not BC()or not S.slot or S.slot<=1 or S.lC then return end
local hk=false
for i=1,S.slot-1 do local n=SN(i);if n and M.hk(n:lower())then hk=true;break end end
if not hk then M.sl();return end
S.tL=After(3,function()
S.tL=nil
if M.no()or not BC()or not S.slot or S.slot<=1 or S.lC then return end
if S.oE>0 and S.oE>=S.sJ then
if not M.tl(true)then M.sl()end
elseif(S.sL or 0)<4 then S.sL=(S.sL or 0)+1;M.stL()
else M.sl()end
end)
end
function M.el(ok,wh)
local lc,li,lf=S.lC,S.lS,S.lF;if not lc then return false end
S.tL,S.tE=CT(S.tL),CT(S.tE);S.lC,S.lS,S.lF,S.lA,S.lV,S.nW=nil,nil,nil,0,false,0
local nw,lw=Now(),lc:lower()
if ok and li and Ci(lc)>0 then
if li==1 then S.l1=nw else S.l1=0 end
S.skip[lw],S.hSkip[lw],S.sN[lw],S.qR[lw]=nil,nil,nil,nil;M.cl(lw);M.cp()
S.ch,S.slot,S.lock,S.mn,S.wI,S.oE,S.eM,S.rU,S.silR=lc,li,true,false,li,nw,0,0,0
PL(lc,li)
if lf and lf:lower()~=lw then M.lc(lf)end;PruneX()
if BC()then local sh=M.sh();if sh then local f=M.bf(sh);f[27]=tostring(li);M.so(lc,"D",f)end end
S.tNx=CT(S.tNx);S.tNx=After(JG,function()S.tNx=nil;M.sn()end)
if li>1 then M.sl()end
EM();return true
end
if wh~="cap"then
if wh=="refused"then S.pR[lw]=true;if S.oE>0 and S.oE>=S.sJ then M.cp()end end
S.skip[lw],S.hSkip[lw]=nw+M.sd(lw,li),(wh=="lock"or wh=="refused")and wh or nil
end
if not S.ch or lw~=S.ch:lower()then M.lc(lc)end
S.tNx=CT(S.tNx);S.tNx=After(JG,function()S.tNx=nil;M.sn()end)
if S.slot and S.slot>1 then M.sl()end
EM();return false
end
function M.sp()
if not S.lC or not S.lS then return false end
if M.no()or not BC()or IsCB()or S.inLoad then M.el(false,"cap");return false end
local lc=S.lC;local c=Ci(lc)
if c<=0 and M.ds(lc)and not S.lV then
S.lV=true;M.lc(lc)
S.tL=CT(S.tL);S.tL=After(1,function()S.tL=nil;M.sp()end)
return false
end
S.lV=false
if c<=0 then
local nw=Now();local r=M.nj(nw)
if r>0.05 then S.tL=CT(S.tL);S.tL=After(r,function()S.tL=nil;M.sp()end);return false end
S.nJn,S.jAsk[lc:lower()]=nw+JG,nw;local jc,je=OS.JoinChan(lc);if je=="channel_cap"then M.el(false,"cap");return false end;c=jc or Ci(lc)
end
S.tE=CT(S.tE)
if c>0 then HC(lc);M.ld(lc);S.tE=After(10,function()S.tE=nil;if S.lC==lc then M.el(false,"silent")end end);return true end
S.tE=After(JG,function()S.tE=nil;if S.lC==lc and Ci(lc)<=0 then M.el(false,"silent")end end)
return false
end
function M.tl(isSt)
if M.no()or not BC()or IsCB()or S.inLoad or S.lD or S.cap or S.pJn or S.lC or(B.id=="wuber"and WSCAN.a)then return false end
if not isSt and M.lq()then return false end
if not S.slot or S.slot<=1 or not S.ch or Ci(S.ch)<=0 then return false end
local cd,ci,ot=nil,nil,nil
for i=1,S.slot-1 do
local nm=SN(i)
if nm then
local lw=nm:lower()
if not(SK(lw)and S.hSkip[lw]=="lock")and(not isSt or M.hk(lw))then
local at=S.lAt[lw]or-1e9
if not ot or at<ot then cd,ci,ot=nm,i,at end
end
end
end
if not cd then return false end
local hNx=(S.nx and(not S.ch or S.nx:lower()~=S.ch:lower())and Ci(S.nx)>0)and true or false
local st=M.gs()
if st and(Num(OS.channelCap,20)-2-Num(st.count,0)+(hNx and 1 or 0))<1 then return false end
local nw=Now()
if not isSt then S.lN=S.lN+1;S.lU=M.dl(S.lN)end
S.lAt[cd:lower()],S.lC,S.lS,S.lF,S.lA,S.lV,S.nW=nw,cd,ci,S.ch,nw,false,0
if hNx or S.nP then
if S.nx and(not S.ch or S.nx:lower()~=S.ch:lower())then M.lc(S.nx)end
CN();S.tL=CT(S.tL);S.tL=After(1,function()S.tL=nil;M.sp()end)
else M.sp()end
return true
end
function M.ae()
if M.no()or not BC()or not S.ch or M.lq()or M.ru(Now())then return end
S.eA=Now();S.tV=CT(S.tV);S.tV=After(10,function()S.tV=nil;M.ef()end)
end
function M.ef()
if M.no()or not BC()or not S.ch or IsCB()or M.lq()or M.ru(Now())then return end
if S.oE>=S.eA and S.eA>0 then S.eM=0;return end
S.eM=(S.eM or 0)+1
if S.eM<2 then return end
if not(S.nx and(not S.ch or S.nx:lower()~=S.ch:lower())and Ci(S.nx)>0)then M.sn()end
if S.nx and(not S.ch or S.nx:lower()~=S.ch:lower())and Ci(S.nx)>0 then
local nw,nx=Now(),S.nx;S.nC=nw
local sh=M.sh();if sh then local f=M.bf(sh);f[27]=tostring(S.slot or"");M.so(nx,"D",f)end
S.tN=CT(S.tN);S.tN=After(10,function()S.tN=nil;if S.nC==nw then S.nC,S.eM,S.rU=0,0,Now()+120 end end)
else S.eM,S.rU=0,Now()+120 end
end
function M.ne()
if not BC()then return end
local oC,oL,oS,nn,ni=S.ch,S.ch and S.ch:lower()or"",S.slot,S.nx,S.nS
S.tV=CT(S.tV);CN();S.eM,S.rU,S.nW,S.silR=0,0,0,0
S.ch,S.slot,S.lock,S.mn,S.wI,S.oE=nn,ni,true,false,ni or S.wI,Now()
local nl=nn:lower();M.cl(nl);M.cp();S.sN[nl]=nil
PL(nn,ni)
if oL~=""and oL~=nl then S.skip[oL],S.hSkip[oL],S.qR[oL]=Now()+M.sd(oL,oS),nil,nil;M.lc(oC)end
if BC()then local sh=M.sh();if sh then local f=M.bf(sh);f[27]=tostring(ni or"");M.so(nn,"D",f)end end
if ni and ni==1 then S.l1=Now()elseif ni and ni>1 then S.l1=0;if oS==1 or(S.lU or 0)<=0 then S.lU=M.dl(S.lN)end;M.sl()end
S.tNx=After(JG,function()S.tNx=nil;M.sn()end);EM()
end
function M.cr(rS,sk,now)
local sh=M.sh();if not sh then return false end
local cs={};for i=1,#S.cS do if(now-S.cS[i])<60 then cs[#cs+1]=S.cS[i]end end;S.cS=cs
for k,ts in pairs(S.cR)do if(now-ts)>=30 then S.cR[k]=nil end end
if#S.cS>=6 or sk==""or(now-(S.cR[sk]or-999))<30 then return false end
local ok=B._sw(rS,"D",M.bf(sh))
if ok then S.cR[sk],S.cS[#S.cS+1]=now,now;if OS.Driver.NoteRiderAsk then OS.Driver.NoteRiderAsk()end;return true end
return false
end
local function SCh(kd,f)
if TM()then return true,"test_mode"end
if not EN()then return false end
if WB()then return false,B.id.."_conflict"end
local c,cn=ActI();if c<=0 then return false end
local ok,sn=OS.ChannelOutbox.Enqueue(B.prefix,kd,Enc(kd,f),"CHANNEL",c,cn,{adapterId=B.id,onInvalidChan=OnIC})
if ok then ST.tx=ST.tx+1 end
return ok,sn
end
local function WH(tg,kd,f)
if TM()then return true,"test_mode"end
if not EN()then return false,"disabled"end
if WB()then return false,B.id.."_conflict"end
local cl=Clean(tg);if cl==""then return false,"target"end
if cl:find("-",1,true)and IF(OS.CompactTarget)then local ct=OS.CompactTarget(cl);if ct~=""then cl=ct end end
local ok,er=OS.SendAddonMsg(B.prefix,Enc(kd,f),"WHISPER",cl)
if ok then ST.tx=ST.tx+1 end
return ok,er
end
B._sw=WH
local function PW(nw)
local s,mx=S.wdSent,nw
for i=1,#s do if s[i]>mx then mx=s[i]end end
local df,k,u=mx-nw,{}
for i=1,#s do local t=s[i]-df;if t<=nw and(nw-t)<60 then if#k>0 and t<k[#k]then u=1 end;k[#k+1]=t end end
if u then sort(k)end;S.wdSent=k;return#k
end
local function DE(k,nm,nw)
local h,w=S.heard[k],S.wdDrv[k]
return k~=""and not OS.IsSelf(nm)and not BL(nm,"driver")and not M.of(k,nw)and not(h and nw>=h and nw-h<90)and not(w and nw>=w and nw-w<60)
end
local function PumpWD()
S.tWd=nil
local Q=S.wdQ
if M.no()then S.wdQ={};return end
if#Q==0 then return end
if IsCB()or S.inLoad then S.tWd=After(2,PumpWD);return end
local nw=Now();PM(nw)
local function nd()S.tWd=After(PW(nw)<16 and 1 or max(1,(S.wdSent[1]or nw)+60.5-nw),PumpWD)end
if PW(nw)>=16 then nd();return end
if nw>=S.lZ and nw-S.lZ<1 then S.tWd=After(1-(nw-S.lZ),PumpWD);return end
if M.uo()and(nw<S.lQ or nw-S.lQ>=45)and next(S.dVer)~=nil and M.tq()then nd();return end
while#Q>0 do
local it=trem(Q,1);local k=it and it.key or""
if it and it.ka and(not S.wH[k]or not S.heard[k]or nw<S.heard[k]or nw-S.heard[k]>660)then
elseif it and DE(k,it.name,nw)then
OS._suppressNotFoundUntil=max(Num(OS._suppressNotFoundUntil,0),nw+6)
local ok,er=WH(it.name,"Q",{S.pr and"1"or"","","","","","","2.6.5"})
if ok then
if it.isG then S.gsp[k]=nil end
S.lZ,S.wdDrv[k],S.wdSent[#S.wdSent+1]=nw,nw,nw
if#Q>0 then nd()end
return
elseif er=="restricted"or er=="throttle"then tins(Q,1,it);S.tWd=After(2,PumpWD);return
elseif it.isG then S.gsp[k]=nil end
elseif it and it.isG and BL(it.name,"driver")then S.gsp[k]=nil end
end
end
local function ResK(e,cRs,cF,mRm)
local tn=Str(e.rawName,"")~=""and e.rawName or Str(e.name,"");if tn==""then return nil,nil end
local eRs,eRm=Str(e.ruleset,""):upper(),Str(e.realm,"")
if(cRs~=""and eRs~=""and eRs~=cRs)or Str(e.faction,"")~=cF then return nil,nil end
if not tn:find("-",1,true)and eRm~=""and mRm~=""and eRm:lower()~=mRm:lower()then return nil,nil end
local rk=Key(tn);return(rk~=""and not OS.IsSelf(tn))and tn or nil,rk
end
function M.dr(np)
if M.no()then return 0 end
local Q=S.wdQ
if not np and not next(S.gsp)then if#Q>0 and not S.tWd then PumpWD()end;return 0 end
local nw,qk,g=Now(),{},{}
for i=1,#Q do local q=Q[i];if q and q.key then qk[q.key]=true end end
for k,e in pairs(S.gsp)do if not qk[k]and DE(k,e.name,nw)then g[#g+1]={name=e.name,key=k,ts=Num(e.ts,0),isG=true}end end
local ad=0
if#g>0 then
sort(g,DS)
for i=1,min(#g,120)do
if#Q>=120 then
local j
for x=#Q,1,-1 do if not(Q[x].ka or Q[x].isG)then j=x;break end end
if not j then for x=1,#Q do local q=Q[x];if not q.ka and(not j or q.ts<Q[j].ts)then j=x end end end
if not j or Q[j].isG and g[i].ts<=Q[j].ts then break end
local h=trem(Q,j);if h.key then qk[h.key]=nil end
end
local p=#Q+1;for x=1,#Q do if not(Q[x].ka or Q[x].isG)then p=x;break end end
tins(Q,p,g[i]);qk[g[i].key],ad=true,ad+1
end
end
if not np and#Q>0 and not S.tWd then PumpWD()end
return ad,qk
end
function M.uo()
for i=1,2 do local p=i==1 and OS.MainWindow or OS.QuickBookMenu;local f=p and p.frame
if f and IF(f.IsShown)then local o,v=pcall(f.IsShown,f);if o and not IsSec(v)and v then return true end end end
return false
end
function M.ka()
if not next(S.wH)then return 0 end
local nw,Q,qk,fl=Now(),S.wdQ
for k,nm in pairs(S.wH)do
local ht=S.heard[k];local ag=(ht and nw>=ht)and(nw-ht)or 999
if not ht or nw<ht or ag>660 or not S.dWire[k]then S.wH[k]=nil
elseif ag>=540 and ag<=660 and DE(k,nm,nw)then
if not qk then qk={};for i=1,#Q do local q=Q[i];if q and q.key then qk[q.key]=i end end end
if not qk[k]or not Q[qk[k]].ka then fl=fl or{};fl[#fl+1]={name=nm,key=k,ts=ht,ka=true}end
end
end
if not fl then return 0 end
if#fl>1 then sort(fl,DS)end
local c=#fl
for i=max(1,c-1),c do
local it=fl[i]
if qk[it.key]then for x=#Q,1,-1 do if Q[x]and Q[x].key==it.key then trem(Q,x);break end end end
tins(Q,1,it);if#Q>120 then trem(Q)end
end
return min(2,c)
end
function B:WhisperDiscoveryRound(fr)
if TM()then S.tWd,S.wdQ=CT(S.tWd),{};return 0,"test_mode"end
if not EN()then return 0,"disabled"end
if WB()then return 0,B.id.."_conflict"end
local nw,Q=Now(),S.wdQ
if not fr and nw>=S.lWR and nw-S.lWR<15 then return 0,"cooldown"end
if PW(nw)>=16 then return 0,"rate_limit"end
SdHl()
local ad,qk=M.dr(true)
if#Q<120 then
local cRs,cF,mRm,kL=CRs():upper(),Fac(),OS.PlayerRealm(),{}
for _,e in pairs(PrnK())do
local tn,rk=ResK(e,cRs,cF,mRm)
local h=rk and S.heard[rk]
if tn and not qk[rk]and not(h and nw>=h and nw-h<(fr and 90 or 480))and DE(rk,tn,nw)then kL[#kL+1]={name=tn,key=rk,ts=Num(e.ts,0),isG=false}end
end
sort(kL,DS)
for i=1,#kL do if#Q>=120 then break end;local r=kL[i].key;if not qk[r]then qk[r],Q[#Q+1],ad=true,kL[i],ad+1 end end
end
if#Q==0 then return 0 end
S.lWR=nw;if not S.tWd then PumpWD()end;return ad
end
local LgRd,StLg
function B:Init(h)H=h;OS.RegisterPrefix(B.prefix)end
function B:SetEnabled(on)
if on then
OS.RegisterPrefix(B.prefix);S.tG=CT(S.tG)
OS.CancelPendingLeave(CL.."*")
local pv=S.ch;RstW();CF(true);S.nJn,S.bcast,S.cap=0,false,false
if not TM()then
if WB()then S.lD,S.lT=false,false
else
if pv and Ci(pv)>0 then S.ch=pv end
if Fac()~=""and LgRd()then S.lD,S.lT,S.lO=false,false,true;JnPg(true)
else S.lD,S.lT,S.lO,S.tG=true,false,false,After(8,StLg)end
end
end
else
local oC,oN,oL=S.ch,S.nx,S.lC;TP(true)
S.wdQ,S.wH,S.dVer,S.cT,S.tqD,S.wdDrv,S.heard,S.gsp,S.dWire,S.off={},{},{},{},{},{},{},{},{},{}
S.dvN,S.hdN,S.dwN,S.ofN,S.tqC,S.wh,S.bcast,S.lD,S.lT,S.lO=0,0,0,0,"",false,false,false,false,false
M.rr();RstW();M.lv(oC,oN,oL)
end
end
local function CrwC(sh)
if type(sh.onlineCrew)=="number"then return floor(sh.onlineCrew)end
if IT(sh.onlineCrew)then return#sh.onlineCrew end
local dr,cr=OS.Driver,OS.db and OS.db.driver and OS.db.driver.crew
if not dr or not IT(cr)then return 0 end
local n=0
for i=1,#cr do
local k=Key(cr[i])
if k~=""and((dr.crewOnline and dr.crewOnline[k])or(dr.rosterKeys and dr.rosterKeys[k]and dr.rosterKeys[k].online))then n=n+1 end
end
return n
end
function B.BuildBeaconFields(sh)
sh=IT(sh)and sh or{}
local f={};for i=1,35 do f[i]=""end
local md,rs=floor(Num(sh.mapID,0)),RsC(sh.ruleset)
local sid,st=OS.ServerId()or nil,Str(sh.state,"open"):lower()
f[1]=San(sh.dest or"",32)
if md>0 then f[2],f[3],f[4]=tostring(md),tostring(floor(Num(sh.x,0)*1000+0.5)),tostring(floor(Num(sh.y,0)*1000+0.5))end
f[5],f[6],f[7],f[8]=tostring(max(0,floor(Num(sh.price,0)))),"",VST[st]and st or"paused",(CrwC(sh)>=2)and"0"or"1"
local sn=OptN(sh.seats);if sn~=nil then f[9]=tostring(max(0,floor(sn)))end
f[10],f[11],f[13]=Str(sh.faction,Fac()),OS.VERSION,tostring(max(0,floor(Num(sh.queue,0))))
f[14]=(S.oA>0 and(Now()-S.oA)<=180)and"1"or""
f[15],f[16],f[23]=San(sh.realm or OS.PlayerRealm(),32),"1",San(sh.note or"",48)
f[25],f[26],f[27]="",tostring(NxOr()),(S.slot and st~="paused"and not M.ru(Now())and(S.lock or(S.oE>0 and(Now()-S.oE)<=600)))and tostring(S.slot)or""
f[29],f[32],f[34]=rs,(rs~=""and type(sid)=="number")and(rs..tostring(sid))or"",""
return f
end
function M.td(d,clQ)
S.tQ,S.tL,S.tE,S.tV=CT(S.tQ),CT(S.tL),CT(S.tE),CT(S.tV)
if clQ then S.qP={}end
local oN,oNB,oL=S.nx,S.nB,S.lC
S.bcast,S.eM,S.nW,S.lN,S.lU,S.sL,S.l1,S.lV,S.rU=false,0,0,0,0,0,0,false,0
S.lC,S.lS,S.lF,S.lA=nil,nil,nil,0;M.cP();CN()
if TM()then return true,"test_mode"end
if WB()then return false,B.id.."_conflict"end
M.lc(oL)
M.lx(oN,oNB,d)
return SCh("X",ClF(d))
end
function B:BroadcastShift(sh)
if not IT(sh)then return false,"invalid"end
if TM()then return true,"test_mode"end
if WB()then return false,B.id.."_conflict"end
if floor(Num(sh.price,0))<MP then
if S.bcast then M.td(sh.dest,false)end
return false,"price_below_"..B.id.."_min"
end
if M.ru(Now())then return false,"outage_rest"end
local wB,f=S.bcast,M.bf(sh)
local ok,sn=SCh("D",f)
if ok then
S.bcast=true
if sn=="test_mode"or(type(sn)=="number"and sn>0)then S.lBc=Now()end
if type(sn)=="number"and not WL()then M.ae()end
local oNx,oB=S.nx,S.nB
if not S.nx and not S.nP and not S.tNx and not S.lC then M.qN(JG)
elseif S.nx and not S.nP and not S.tNx and not S.lC and S.nC==0 then M.sn()end
if S.nx and(not S.ch or S.nx:lower()~=S.ch:lower())and Ci(S.nx)>0 and(not S.nB or(S.nx==oNx and oB))and(S.nV or(S.nU>0 and(Now()-S.nU)<=660))then M.sc(f)end
if S.slot and S.slot>1 then
S.l1=0
if not wB then S.sL=0;S.lU=M.dl(0);M.stL()
elseif not S.lC then if(S.lU or 0)<=0 then S.lU=M.dl(0);M.sl()elseif Now()>=S.lU then if not M.tl(false)then M.sl()end elseif not S.tL then M.sl()end end
elseif S.slot==1 then
local nw=Now()
if S.l1==0 then S.l1=nw elseif(nw-S.l1)>=1800 then S.lN=0 end
end
end
return ok,sn
end
function B:CloseShift(sh)
if not S.bcast and IT(sh)and sh.price~=nil and floor(Num(sh.price,0))<MP then S.qP={};return false,"price_below_"..B.id.."_min"end
return M.td(sh and sh.dest or"",true)
end
function B:Ping()
if TM()then return true,"test_mode"end
local ok,er=SCh("Q",M.qf())
local q=self:WhisperDiscoveryRound(false)
return(ok or(type(q)=="number"and q>0))and true or false,er
end
function B:BroadcastBounty(pl,cp,mL)
if TM()then return true,"test_mode"end
if not EN()then return false,"disabled"end
local amt,fac,cP=min(BM,max(0,floor(Num(cp,0)))),Fac(),San(pl,32)
if cP==""then return false,"place"end
if fac==""then return false,"faction"end
local f={cP,tostring(amt),fac,tostring(max(1,min(60,floor(Num(mL,amt==0 and 1 or 30)))))}
local okC,erC=SCh("W",f)
local nw,cRs,mRm,cd=Now(),CRs():upper(),OS.PlayerRealm(),{}
for _,e in pairs(PrnK())do
local tn,rk=ResK(e,cRs,fac,mRm)
local hA=rk and S.heard[rk]or nil
if tn and hA and nw>=hA and(nw-hA)<=330 and not BL(tn,"driver")and not M.of(rk,nw)then
cd[#cd+1]={name=tn,rec=hA,ts=Num(e.ts,0)}
end
end
sort(cd,function(a,b)return a.rec~=b.rec and a.rec>b.rec or a.ts>b.ts end)
local ws=0;for i=1,min(6,#cd)do if WH(cd[i].name,"W",f)then ws=ws+1 end end
local tot=((okC and type(erC)=="number")and erC or 0)+ws
return(okC or ws>0)and true or false,(okC or ws>0)and tot or(erC or"no_channel")
end
function B:SendRequest(tg,req)
local ds=(req.destWire and req.destWire~="")and req.destWire or nil
if not ds then
local c=S.dWire[Key(tg)]
if c and c~=""and req.dest and OS.Places and OS.Places.Normalize then
local _,ck=OS.Places.Normalize(c);local _,rk=OS.Places.Normalize(req.dest)
if ck~=""and ck==rk then ds=c end
end
end
return WH(tg,"R",{req.id,San(ds or req.dest or"",32),req.price or 0,"0","0",OS.VERSION})
end
function B:SendAccept(tg,id,pr,eta)return WH(tg,"A",{id,pr or 0,eta or 0})end
function B:SendDecline(tg,id,rs)if id then S.qP[Str(id,"")]=nil end;return WH(tg,"N",{id,rs or"busy"})end
function B:SendCancel(tg,id)if id then S.qP[Str(id,"")]=nil end;return WH(tg,"C",{id})end
function B:SendQueuePos(tg,id,pos,eta,fr)
local k,p=Str(id,""),floor(Num(pos,0))
if not fr and k~=""and S.qP[k]==p then return true end
local ok,er=WH(tg,"P",{id,p,floor(Num(eta,0))})
if ok and k~=""then
if S.qP[k]==nil then local n=0;for _ in pairs(S.qP)do n=n+1 end;if n>=50 then S.qP={}end end
S.qP[k]=p
end
return ok,er
end
function B:SendStage(tg,id,st,pay,cr)
st=Str(st,"invited"):lower()
if st=="ingroup"then return true,"skipped"end
if st=="done"and id then S.qP[Str(id,"")]=nil end
if st=="portal"then st="waiting"end
local f={id,st}
if pay or(IT(cr)and#cr>0)then
f[3]=San(pay or"",64)
if IT(cr)then for i=1,min(6,#cr)do f[3+i]=San(cr[i],64)end end
end
return WH(tg,"S",f)
end
function B:SendLanded(tg,id)return WH(tg,"L",{id})end
function B:SendSummonAccepted(tg,id)return WH(tg,"Y",{id})end
function B:Stats()return{rx=ST.rx,tx=ST.tx,dropped=ST.dropped,seen=H and H.GetSightingCount(B.id)or 0,channel=B.ActiveChannelName()}end
function M.qf()
local id,nw=OS.NewId():sub(1,4),Now()
for k,t in pairs(S.cT)do if nw<t or nw-t>=30 then S.cT[k]=nil end end
S.cT[id]=nw;return{S.pr and"1"or"","","","","","","2.6.5",id}
end
function M.cq(cn)
cn=cn or S.nx
if S.nQ or TM()or not EN()or WL()or IsCB()or S.inLoad or B.id=="wuber"and WSCAN.a or not cn or not S.nx then return false end
local l=cn:lower()
if l~=S.nx:lower()or S.ch and l==S.ch:lower()or Ci(cn)<=0 then return false end
S.nQ=true
local ok=M.so(cn,"Q",M.qf())
if not ok or not S.nx or S.nx:lower()~=l then S.nQ=false end
return ok
end
function M.pk(r)
if IsSec(r)or not IS(r)or#r<5 or#r>60 then return""end
local b=r:byte(1)
local hd=b>=48 and b<=57 and b-48 or b>=65 and b<=90 and b-55 or b>=97 and b<=122 and b-61
if not hd or hd>55 then return""end
local n,s=floor(hd/8),floor(hd%8/2)
return s~=3 and#r>=5+n and r:byte(2)~=48 and not r:sub(2,4+n):find("[^0-9A-Za-z]")and(r:sub(5+n):match("^%s*(.-)%s*$")or"")or""
end
function M.ig(raw)
local eq,sn=0,0
for tk in Str(raw,""):gmatch("[^,;]+")do
if sn>=8 then break end
local nm=tk:find("@",1,true)and M.pk(tk:match("^([^@]+)@"))or(tk:match("^([^|:]+)")or""):match("^%s*(.-)%s*$")or""
if#nm>=2 and nm:find("[%a\128-\255]")then sn=sn+1;if EG(nm)then eq=eq+1 end end
end
return eq
end
function M.nv(sk,r,v,st,nw)
local a,b,c=Str(v,""):gsub("%-.*$",""):match("^(%d+)%.(%d+)%.?(%d*)$")
a,b,c=tonumber(a),tonumber(b),tonumber(c)or 0
PC(S.dVer,"dvN",sk,{n=r,v=a and(a>2 or a==2 and(b>6 or b==6 and c>=5))or false,o=st=="open",ts=nw},600,false,nw)
end
function M.iz(kd,f,sk)
if kd=="I"then return true end
if(kd~="Z"and kd~="M")or IsSec(f)or not IT(f)or IsSec(f[1])or IsSec(f[3])then DP();return false end
local w,m=Str(f[2],""),kd=="Z"and 12 or 6
if(w~="f"and w~="c"and w~="s")or#f-4>m or#Str(f[3],"")>60 then DP();return false end
if kd=="Z"then local h=Str(f[1],"");local s=h:match("^[1-9]%d*$")and tonumber(h);if s and s<=400 then M.rv(sk,s,"WHISPER")end end
S.pr,ST.rx=true,ST.rx+1
local eq=0
for i=5,#f do
local r,nm=f[i],""
if kd=="Z"then nm=M.pk(r)
elseif not IsSec(r)and IS(r)and#r<=100 then
local n,s,t=r:match("^([^:]+):([obpg]):%d+:%d+:[01](.*)$")
if n and s~="g"and(t==""or t:match("^:%d%d?$"))then nm=n:match("^%s*(.-)%s*$")or""end
end
if#nm>=2 and nm:find("[%a\128-\255]")and not OS.IsSelf(nm)and EG(nm)then eq=eq+1 end
end
if eq>0 then M.dr()end
return true
end
function M.tq()
if TM()or not EN()or WL()or IsCB()or S.inLoad or not M.uo()then return false end
local nw=Now()
if nw>=S.lQ and nw-S.lQ<45 or nw>=S.lZ and nw-S.lZ<1 or PW(nw)>=16 then return false end
local p0,p1,p2={},{},{}
for k,v in pairs(S.dVer)do
local h,w=S.heard[k],S.wdDrv[k]
if v.o and h and nw>=h and nw-h<=600 and not OS.IsSelf(v.n)and not BL(v.n,"driver")and not M.of(k,nw)and not(w and nw>=w and nw-w<60)then
local p=v.v and(S.wH[k]and p0 or p1)or p2;p[#p+1]=k
end
end
local pl=#p0>0 and p0 or(#p1>0 and p1 or p2);if#pl==0 then return false end
sort(pl);local pk=pl[1]
for i=1,#pl do if pl[i]>S.tqC then pk=pl[i];break end end
local qf={S.pr and"1"or"","","","","l","","2.6.5"}
if S.dWire[pk]then qf[8],qf[9],qf[10]="","","1"end
OS._suppressNotFoundUntil=max(Num(OS._suppressNotFoundUntil,0),nw+6)
local ok=WH(S.dVer[pk].n,"Q",qf)
if ok then S.lQ,S.tqC,S.lZ,S.wdDrv[pk],S.tqD[pk],S.wdSent[#S.wdSent+1]=nw,pk,nw,nw,nw,nw end
return ok and true or false
end
local function NtQP(ch,sk)
if S.lock then return false end
local lw=ch:lower();if lw==""or sk==""then return false end
local t=S.qR[lw];if not t then t={};S.qR[lw]=t end
t[sk]=true;local n=0;for _ in pairs(t)do n=n+1;if n>=2 then return true end end
return false
end
local function RpWQ(rS,who)
if OS.Driver.NoteRiderAsk then OS.Driver.NoteRiderAsk()end
local sh=OS.Driver.GetShift()
if floor(Num(sh.price,0))>=MP then
local wk,nT=Key(who),Now()
for k,ts in pairs(S.whQ)do if(nT-ts)>=60 then S.whQ[k]=nil end end
if wk~=""and(nT-(S.whQ[wk]or-999))>=10 and(nT-S.gWQ)>=2 then
if WH(rS,"D",M.bf(sh))then S.whQ[wk],S.gWQ=nT,nT end
end
end
end
local function HO(ch,wN,act,nw,rl,cn,sk)S.pr=true;if ch=="CHANNEL"then S.silR=0;local c=cn~=""and cn or S.ch;if c and c~=""then S.jAsk[c:lower()]=nil;if rl and OS.NoteChanAct then OS.NoteChanAct(B.id,c,rl,sk)end end;if not wN and act then local st=(S.oA<=0 or(nw-S.oA)>300);S.oA=nw;if st then EM()end end end end
function B._wd(sk,tg)
if IsSec(tg)or IsSec(sk)then return false end
local nw,k=Now(),IS(sk)and sk or""
if tg==1 then local h=k~=""and S.heard[k];return h and nw>=h and nw-h<=600 and h or false end
if IS(tg)then
if tg:byte(1)==64 then local c=S.cT[tg:sub(2)];return c and nw>=c and nw-c<30 and c or false end
local q=k~=""and S.tqD[k];return q and nw>=q and nw-q<60 and q or false
end
local t=k~=""and S.wdDrv[k];return t and nw>=t and nw-t<60 and t or false
end
local function OwnN(kd,id,sk,tg,rPr)
local ot=H and PID and H.Get(PID)or nil
if kd=="R"or kd=="Q"then
if WL()then return false end
if ot and IF(ot.IsConflictLoaded)and ot.IsConflictLoaded()then
local s=M.sh();if not s then return false end
local p=Num(rPr,0)
return PRI and(kd=="Q"or p>=MP)or not PRI and floor(Num(s.price,0))<10000 and(kd=="Q"or p<10000)
end
end
if not ot or not H.IsEnabled(ot.id)then return true end
if kd=="A"or kd=="N"or kd=="P"or kd=="S"then
local act=OS.Rider and OS.Rider.active
return(act and act.adapterId==B.id)and true or((act and act.adapterId==ot.id)and false or PRI)
elseif kd=="C"or kd=="L"or kd=="Y"then
local q=OS.Driver and OS.Driver.queue
if IT(q)then for i=1,#q do if q[i]and q[i].id==id then return q[i].adapterId==B.id end end end
return PRI
elseif kd=="R"or kd=="Q"then
if OS.Driver and OS.Driver.IsBroadcasting and OS.Driver.IsBroadcasting()then
local pr=floor(Num(OS.Driver.GetShift().price,0))
if MP>0 and pr<MP then return false end
if not PRI and pr<10000 then return true end
end
if kd=="R"then
local mL,oR=S.ch~=nil and Ci(S.ch)>0,IF(ot.ReachFacts)and ot.ReachFacts()or nil
local oL=oR and oR.joined
if mL~=oL then return mL and true or false end
end
return PRI
end
local m,o=B._wd(sk,tg),ot and IF(ot._wd)and ot._wd(sk,tg)or false
if m or o then return m and(not o or m>o or(m==o and PRI))or false end
if tg==""then return not(ot and IF(ot._wd)and ot._wd(sk,1)and not B._wd(sk,1))and PRI end
return not IS(tg)and PRI
end
function B.HandleMessage(msg,dst,snd,cNm)
if not EN()then return end
CF()
if IsSec(msg)then DP();return end
msg=Str(msg,"");if msg==""or#msg>255 then if msg~=""then DP()end;return end
local pt=OS.Split(msg,"~");local kd,pr=pt[1],Num(pt[2],0)
if not kd or pr~=OS.PROTO then DP();return end
local rS=FullName(snd);local who,ch=Clean(rS),Str(dst,""):upper()
if who==""then DP();return end
local iG=(ch=="GUILD"or ch=="PARTY"or ch=="RAID")
local okC=(kd=="D"or kd=="X"or kd=="W"or kd=="VG")and(ch=="CHANNEL"or ch=="WHISPER")
or(kd=="Q"and(ch=="CHANNEL"or ch=="WHISPER"or iG))or(kd=="K"and(ch=="WHISPER"or iG))or(ch=="WHISPER")
if not okC then DP();return end
local iSf,sk=OS.IsSelf(rS),Key(rS)
if ch=="CHANNEL"and IsSec(cNm)then DP();return end
local cCh=SC(cNm);local cLw=cCh:lower();local iWN=(cLw==LEG or cLw:match("^"..CL.."stop[ha]%d+$")~=nil)
if B.id=="wuber"and ch=="CHANNEL"and cLw~=""and WSCAN.a and WSCAN.x[cLw]and(not S.ch or cLw~=S.ch:lower())then return end
if ch=="CHANNEL"and cCh==""and not PRI and PID and H.IsEnabled(PID)then return end
if ch=="CHANNEL"and cCh~=""and not iWN and not FS(cCh)then
if(CL=="wuber"and cLw:sub(1,4)=="wyft")or(CL=="wyft"and cLw:sub(1,5)=="wuber")then return end
DP();return
end
if ch~="CHANNEL"and not OwnN(kd,pt[3],sk,(kd=="Z"or kd=="M")and(pt[6]or"")or nil,pt[5])then return end
if kd=="VG"then DP();if iSf or not BL(rS,"any")then IncS("ignoredVigProofs")end;return end
local nw,f=Now(),{};PM(nw)
for i=3,#pt do f[i-2]=pt[i]end
local iNx=ch=="CHANNEL"and S.nx~=nil and cLw~=""and cLw==S.nx:lower()
local iLk=ch=="CHANNEL"and S.lC~=nil and cLw~=""and cLw==S.lC:lower()
local iAc=S.ch~=nil and((cCh==""and cNm==nil)or cLw==S.ch:lower())
if iSf and ch=="CHANNEL"and not iWN then
if cLw~=""then S.jAsk[cLw]=nil end
if kd=="D"and iLk then M.el(true);return end
if kd=="D"and iNx and S.nC>0 and(nw-S.nC)<=12 then M.ne();return end
if(kd=="D"or kd=="Q")and iAc then local st=(S.oE<=0 or(nw-S.oE)>600);S.oE,S.eM,S.rU,S.silR=nw,0,0,0;S.tV=CT(S.tV);M.cp();if kd=="D"and BC()then M.pe()end;if st then EM()end end
end
if iNx and not iSf and((kd=="D"and f[27]==tostring(S.nS))or kd=="Q")then
S.nU=nw
if BC()and not TM()and not WL()and(nw-S.nD)>=15 and not S.tC then S.tC=After(2,function()S.tC=nil;M.sc()end)end
end
if ch=="WHISPER"and not iSf and sk~=""then S.off[sk]=nil;OS.ClearOtherRuleset(who)end
if kd=="D"then
if not iSf and BL(rS,"driver")then DP();return end
local tg=Str(f[32],"")
if not iSf and tg~=""then OS.NoteServerClaim(sk,tg)end
local mC,rC=RsC(),Str(f[29],""):upper()
if rC==""and IF(OS.ParseRuleset)then local rr=OS.ParseRuleset(f[15]);if rr~=""then rC=RsC(rr)end end
local sS=tg~=""and OS.SameServerClaim(tg)
if not iSf and mC~=""and rC~=""and rC:match("^[A-J]$")and rC~=mC and not sS then OS.NoteOtherRuleset(who);DP();return end
if not iSf and((mC~=""and rC==mC)or sS)then OS.ClearOtherRuleset(who)end
local mf,fc=Fac(),Str(f[10],""):upper():sub(1,1)
if(fc~="H"and fc~="A")or mf==""or fc~=mf then DP();return end
local ds,px=San(f[1]or"",32),Prc(f[5])
if ds==""or px==nil or px<0 or px>999999999 or not AccO(sk,f[26],false)then DP();return end
local rSt=Str(f[7],""):lower()
local st,sn=VST[rSt]and rSt or"paused",(f[9]and f[9]~="")and OptN(f[9])or nil
if not iSf then HO(ch,iWN,iAc,nw,st~="offline"and not OS.IsOtherRuleset(rS)and"d",cCh,sk)end
IncV(f[25],"ignoredVigFlags");IncV(f[34],"ignoredVigProofs");ST.rx=ST.rx+1
local md=(f[2]and f[2]~="")and floor(Num(f[2],0))or 0
local ah=(f[28]and f[28]~="")and max(0,floor(Num(f[28],0)))or 0
if st=="offline"then S.vc[sk],S.dWire[sk],S.wH[sk],S.dVer[sk]=nil,nil,nil,nil end
local ac=H.ReportDriver(B.id,{
name=who,rawName=rS,dest=ds,destWire=ds,mapID=md,
x=(md>0 and f[3]and f[3]~="")and(Num(f[3],0)/1000)or 0,
y=(md>0 and f[4]and f[4]~="")and(Num(f[4],0)/1000)or 0,
price=px,state=st,seats=sn and max(0,floor(sn))or nil,faction=fc,
queue=max(Num(f[13],0),ah),note=f[23]or"",readOnly=false,
})
if ac and st~="offline"and not iSf then
RecK(who,rS,ch=="WHISPER");PC(S.dWire,"dwN",sk,ds,900,false,nw);M.nv(sk,rS,f[11],st,nw)
if f[35]and f[35]~=""and M.ig(f[35])>0 then M.dr()end
local sw=(st=="open"and f[27]and f[27]~="")and M.rv(sk,f[27],ch,px)or false
if ch=="CHANNEL"and not iWN and not iNx and not iLk and not sw then LkLv(cCh)end
end
elseif kd=="X"then
if(not iSf and BL(rS,"driver"))or not AccO(sk,(f[26]and f[26]~="")and f[26]or f[2],true)then DP();return end
if not iSf then HO(ch,iWN,iAc,nw)end
ST.rx,S.vc[sk],S.dWire[sk],S.wH[sk],S.dVer[sk]=ST.rx+1,nil,nil,nil,nil
if iSf then
if not TM()and not WL()and BC()and(nw-S.lSX)>=30 then S.lSX=nw;B:BroadcastShift(OS.Driver.GetShift())end
return
end
H.RemoveDriver(B.id,who)
elseif kd=="Q"then
if not iSf and BL(rS,"rider")then DP();return end
if not iSf then HO(ch,iWN,iAc,nw,"r",cCh,sk)end
ST.rx=ST.rx+1
if ch=="CHANNEL"and not iSf and not iWN and not iNx and not iLk and NtQP(cCh~=""and cCh or(S.ch or""),sk)then LkLv(cCh)end
IncV(f[3],"ignoredVigFlags")
if not TM()and not WL()and BC()and not iSf then
local c8=IS(f[8])and f[8]:match("^(%w%w%w%w)2?$")or nil
local iRy=c8~=nil and#f[8]==5
if ch=="WHISPER"or iG then RpWQ(rS,who)
elseif c8 and not iRy and not iWN and M.cr(rS,sk,nw)then return
elseif not iNx and not iLk and(nw-S.lBc)>=QQ and not S.tQ then
S.tQ=After(0.5+math.random()*2.5,function()
S.tQ=nil;if not TM()and not WL()and EN()and BC()and(Now()-S.lBc)>=QQ then B:BroadcastShift(OS.Driver.GetShift())end
end)
end
end
elseif kd=="K"then
if iSf or BL(rS,"driver")then DP();return end
S.pr,ST.rx=true,ST.rx+1;local eq=0
for i=1,min(8,#f)do
local rw=Str(f[i],""):match("^%s*(.-)%s*$")or""
if rw~=""then
local nm,aS=rw:match("^(.-):(%-?%d+%.?%d*)$");local ok=true
if nm then local am=Num(aS,10);if am<0 or am>=10 then ok=false else rw=nm end
elseif rw:find(":",1,true)then ok=false end
if ok and EG(rw)then eq=eq+1 end
end
end
if eq>0 then M.dr()end
elseif kd=="W"then
if not iSf and BL(rS,"rider")then DP();return end
local pl,cp,fc=San(f[1]or"",32),OptN(f[2]),Str(f[3],""):upper():sub(1,1)
if pl==""or cp==nil or cp<0 or cp>BM or(fc~="H"and fc~="A")or fc~=Fac()then DP();return end
if not iSf then HO(ch,iWN,iAc,nw,"r",cCh,sk)end
ST.rx=ST.rx+1
elseif ch=="WHISPER"then
if kd=="Z"or kd=="M"or kd=="I"then if kd~="I"and(iSf or BL(rS,"driver"))then DP();return end;M.iz(kd,f,sk);return end
local id=f[1];if not OkId(id)then DP();return end
local okK,ev=true,nil
if kd=="R"then
if WL()or(not iSf and BL(rS,"rider"))then DP();return end
H.OnIncomingRequest(B.id,{id=id,rider=who,rawRider=rS,dest=f[2]or"",price=Num(f[3],0),version=f[6]or""})
elseif kd=="A"then
if not iSf and BL(rS,"driver")then DP();return end
ev={price=Prc(f[2]),eta=Num(f[3],0)}
elseif kd=="N"then
if not iSf and BL(rS,"driver")then DP();return end
local r=San(f[2]or"busy",32);ev={reason=r~=""and r or"busy"}
elseif kd=="C"then S.qP[id],ev=nil,{}
elseif kd=="P"then ev={pos=Num(f[2],0),eta=Num(f[3],0)}
elseif kd=="S"then
if not iSf and BL(rS,"driver")then DP();return end
local st=Str(f[2],""):lower();if st=="waiting"then st="portal"end
local fr=(st=="gift"and Str(f[3],""):lower()=="g")or nil
local rp,cr=(not fr and f[3])and Clean(f[3])or"",{}
for i=4,9 do if f[i]and f[i]~=""then local c=Clean(f[i]);if c~=""then cr[#cr+1]=c end end end
ev={stage=st,free=fr,payee=rp~=""and rp or nil,crew=#cr>0 and cr or nil}
elseif kd=="L"or kd=="Y"then ev={}
elseif kd=="T"then return
else okK=false;DP()end
if ev then ev.kind,ev.id,ev.from=kd,id,who;H.OnRideEvent(B.id,ev)end
if okK then if not iSf then S.pr=true end;ST.rx=ST.rx+1 end
end
end
LgRd=function()
if Fac()==""then return false end
if not IF(GetChannelName)then return true end
local o1,i1=pcall(GetChannelName,1);local o2,i2=pcall(GetChannelName,2)
return(o1 and not IsSec(i1)and type(i1)=="number"and i1>0 and o2 and not IsSec(i2)and type(i2)=="number"and i2>0)or(FJ(false)~=nil)
end
StLg=function()
S.tG=CT(S.tG)
if Fac()==""then S.lD,S.lT=true,false;return end
S.lD,S.lT,S.lO=false,false,true
if not TM()and EN()and not WB()then JnPg(true)end
end
local function ResD()
if TM()or not EN()then return end
CF()
if IsCB()or S.inLoad then return end
if#S.wdQ>0 and not S.tWd then PumpWD()end
if S.nx and not S.nQ and Ci(S.nx)>0 then M.cq(S.nx)end
if S.lD then if LgRd()and not S.lT then S.lT,S.tG=true,CT(S.tG);S.tG=After(2,StLg)end;return end
if not S.defW then return end
S.defW=false;if S.lock or S.cap or WB()then return end
if S.ch and Ci(S.ch)>0 then if not S.tA then ArmE(S.ch,S.slot)end else JnPg()end
end
local function FlSl(ix,doL,skd)
local nm=SN(ix);if not nm then return end
if S.pJn and S.pJn:lower()==nm:lower()then S.pJn,S.tPJ=nil,CT(S.tPJ)end
AdvS(nm,ix,doL,skd)
end
local function OnCN(_,nT,_,_,cS,_,_,_,cIx,cB)
if TM()or not EN()then return end
if WL()then if not S.wC then MkCf()end return end
local nt=Str(nT,""):upper()
if not REFS[nt]and nt~="YOU_LEFT"and nt~="YOU_JOINED"and nt~="YOU_CHANGED"then return end
if(nt=="YOU_JOINED"or nt=="YOU_CHANGED")and OptN(cIx)==0 then return end
if S.cap and nt=="YOU_LEFT"then S.cap=false;if not S.wC then S.mn=false end;EM();if not S.ch and not S.lock and not S.lD then SW(false)end end
local cn=NtCh(cS,cB);CF()
local ix=(cn~="")and FS(cn)or nil
if not ix then
if S.lD and nt=="YOU_JOINED"and LgRd()and not S.lT then S.lT,S.tG=true,CT(S.tG);S.tG=After(2,StLg)end
return
end
if S.lD and nt=="YOU_JOINED"then S.tG,S.lD,S.lT,S.lO=CT(S.tG),false,false,true end
local nm=SN(ix);if not nm then return end
local lw=nm:lower();EL(ix)
if B.id=="wuber"and ScT(lw,nt=="YOU_LEFT")and(not S.ch or lw~=S.ch:lower())then return end
if nt=="YOU_JOINED"or nt=="YOU_CHANGED"then S.jAsk[lw]=nil end
local iLk=(S.lS~=nil and S.lS==ix)
local iNx=((S.nS~=nil and S.nS==ix)or(S.nPS~=nil and S.nPS==ix))
local wh=(nt=="WRONG_PASSWORD"or nt=="CHANNEL_PASSWORD_REQUEST"or nt=="BANNED")and"lock"or(nt=="NOT_ALLOWED_IN_CHANNEL"and"refused"or false)
if iLk then
if nt=="YOU_JOINED"or nt=="YOU_CHANGED"then
HC(nm);M.ld(nm);S.tE=CT(S.tE);S.tE=After(10,function()S.tE=nil;if S.lC==nm then M.el(false,"silent")end end);return
end
if nt=="YOU_LEFT"and(M.lq()or OS.WasRecentOwnLeave(nm,2))then return end
if wh=="lock"then HdP()end
M.el(false,wh or"silent");return
end
if iNx then
if nt=="YOU_JOINED"or nt=="YOU_CHANGED"then
local wJ,isV=(S.nx~=nil and S.nx:lower()==lw),(S.nY or S.nV)and true or false
HC(nm);M.cl(lw);S.nx,S.nS,S.nP,S.nPS,S.nV,S.nY,S.tNx=nm,ix,nil,nil,isV,false,CT(S.tNx)
if not wJ then S.nQ,S.nChk=false,0;if isV or not BC()then S.nW=Now()end end
if isV and BC()and not S.nB then M.sc()end
if not S.nQ then M.cq(nm)end
EM();return
end
if nt=="YOU_LEFT"and(M.lq()or OS.WasRecentOwnLeave(nm,2))then return end
if wh=="lock"then HdP()end
if nt=="NOT_ALLOWED_IN_CHANNEL"then S.pR[lw]=true;if S.oE>0 and S.oE>=S.sJ then M.cp()end end
M.fn(nm,ix,wh,nt~="YOU_LEFT");return
end
if nt=="YOU_JOINED"or nt=="YOU_CHANGED"then
S.cap=false;if WB()then return end
if IL()and S.slot~=ix then return end
if S.ch and S.slot~=ix and Ci(S.ch)>0 and OS.WasRecentOwnLeave(nm,2)and(not S.pJn or S.pJn:lower()~=lw)then M.lc(nm);return end
local pvC,wSl,kS=S.pL or S.ch,S.slot,(S.rS and S.pJn and S.pJn:lower()==lw and S.wI==ix)
S.pJn,S.pL,S.aC,S.tPJ,S.tF=nil,nil,nil,CT(S.tPJ),CT(S.tF)
if S.slot~=ix then S.sJ,S.rS,S.rX=Now(),kS and true or false,false end
S.ch,S.slot,S.wI,S.wInit,S.mn,S.wC,S.skip[lw],S.hSkip[lw],S.tK=nm,ix,ix,true,false,false,nil,nil,CT(S.tK)
M.cl(lw);PruneX()
if S.vSlot==ix then S.vSlot=nil end
if ix==1 and S.l1==0 then S.l1=Now()elseif ix>1 then S.l1=0;if BC()and(wSl==1 or(S.lU or 0)<=0)then S.lU=M.dl(S.lN);M.sl()end end
if nt=="YOU_JOINED"then HC(nm);LO(pvC,lw)end
if not S.lock then ArmE(S.ch,ix);if S.pS~=ix then S.pS=ix;B:Ping()end end
if nt=="YOU_JOINED"then if BC()then B:BroadcastShift(OS.Driver.GetShift())elseif not S.nx then M.qN()end end
EM();return
end
if nt=="YOU_LEFT"and((S.slot~=nil and ix~=S.slot)or(S.slot==nil and SK(lw))or M.lq())then return end
if nt=="YOU_LEFT"and OS.WasRecentOwnLeave(nm,2)then
if S.slot==ix and Ci(nm)<=0 then S.ch,S.slot,S.lock,S.pS=nil,nil,false,nil;M.rr();S.wI,S.nJn=ix,0;JnPg();EM()end
return
end
if wh=="lock"then HdP()end
FlSl(ix,nt~="YOU_LEFT",wh)
end
local function OnPw(_,ch)
if TM()or not EN()or WL()then return end
local i=FS(SC(ch));if not i then return end
local nm=SN(i)
if B.id=="wuber"and nm and ScT(nm:lower(),true)and(not S.ch or nm:lower()~=S.ch:lower())then return end
HdP()
if S.lS==i then M.el(false,"lock");return end
if S.nS==i or S.nPS==i then M.fn(nm,i,"lock",true);return end
FlSl(i,true,"lock")
end
local function OnCU(_,nT,tg,_,cS,_,_,_,_,cB)
if TM()or not EN()or WL()then return end
local nt=Str(nT,""):upper()
if nt~="PASSWORD_CHANGED"and nt~="PLAYER_KICKED"and nt~="PLAYER_BANNED"and nt~="BANNED"then return end
local ix=FS(NtCh(cS,cB));if not ix then return end
local nm=SN(ix)
if B.id=="wuber"and nm and ScT(nm:lower(),true)and(not S.ch or nm:lower()~=S.ch:lower())then return end
local hit=false
if nt~="PASSWORD_CHANGED"then
if IsSec(tg)then return end
local t=Str(tg,"");hit=(t~=""and OS.IsSelf(t))
else
HdP()
hit=(S.slot==ix or S.lS==ix or S.nS==ix or S.nPS==ix or(S.pJn and nm and S.pJn:lower()==nm:lower()))
end
if not hit then return end
if S.lS==ix then M.el(false,"lock");return end
if S.nS==ix or S.nPS==ix then M.fn(nm,ix,"lock",true);return end
FlSl(ix,nt=="PASSWORD_CHANGED","lock")
end
local function OnSy(_,msg)
if not H or IsSec(msg)or TM()or not EN()then return end
local s=Str(msg,"");if s==""then return end
if OS.IsChannelCapMessage(s)then
if not(S.ch and Ci(S.ch)>0)then MkCp()else M.cP();OS.NoteChannelCapHit();EM()end
return
end
local ms=OS.MatchPlayerNotFound(s)or nil;if not ms then return end
local k=Key(ms);if k==""then return end
local nw=Now();PM(nw);PC(S.off,"ofN",k,nw+360,360,true,nw);S.gsp[k],S.dWire[k],S.wH[k],S.dVer[k]=nil,nil,nil,nil
for i=#S.wdQ,1,-1 do if S.wdQ[i]and S.wdQ[i].key==k then trem(S.wdQ,i)end end
H.RemoveDriver(B.id,ms)
if not H.IsEnabled("native")and(PRI or not(PID and H.IsEnabled(PID)))then OS.Emit("DRIVER_UNREACHABLE",ms)end
end
OS.RegisterEvent("CHAT_MSG_ADDON",function(_,px,m,d,s,_,_,li,ch)if not TM()and Str(px,"")==B.prefix then B.HandleMessage(m,d,s,OS.ResolveAddonChan(li,ch))end end)
OS.RegisterEvent("CHAT_MSG_CHANNEL_NOTICE",OnCN)
OS.RegisterEvent("CHAT_MSG_CHANNEL_NOTICE_USER",OnCU)
OS.RegisterEvent("CHANNEL_PASSWORD_REQUEST",OnPw)
OS.RegisterEvent("CHAT_MSG_SYSTEM",OnSy)
for _,ev in ipairs({"PLAYER_REGEN_ENABLED","ADDON_RESTRICTION_STATE_CHANGED","ZONE_CHANGED_NEW_AREA"})do OS.RegisterEvent(ev,ResD)end
OS.RegisterEvent("PLAYER_ENTERING_WORLD",function()S.lE=Now();ResD()end)
OS.RegisterEvent("LOADING_SCREEN_ENABLED",function()
S.inLoad,S.pE,S.pW=true,S.tA~=nil,(S.tK~=nil or S.tPJ~=nil)
S.pJn,S.pL=nil,nil;M.cP()
S.tA,S.tK,S.tPJ,S.tF,S.tV,S.tN,S.tL,S.tE,S.tNx,S.tC=CT(S.tA),CT(S.tK),CT(S.tPJ),CT(S.tF),CT(S.tV),CT(S.tN),CT(S.tL),CT(S.tE),CT(S.tNx),CT(S.tC)
end)
OS.RegisterEvent("LOADING_SCREEN_DISABLED",function()
S.inLoad,S.lE=false,Now();if TM()or not EN()then S.pE,S.pW=false,false;return end
if S.lC then M.el(false,"cap")end
local pe,pw=S.pE,S.pW;S.pE,S.pW=false,false
if not S.lock and not S.cap then if pe and S.ch and Ci(S.ch)>0 then ArmE(S.ch,S.slot)elseif pw then SW(false)end end
if BC()and not S.lC and S.slot and S.slot>1 and not S.tL then M.sl()end
if not S.nx then M.qN(JG)end
ResD()
end)
OS.RegisterEvent("PLAYER_LOGIN",function()
if TM()or not(OS.AdapterHost and OS.AdapterHost.IsEnabled(B.id))then return end
CF(true);if WB()then return end
if LgRd()then StLg()
else S.lD,S.lT,S.lO,S.tG=true,false,false,CT(S.tG);S.tG=After(8,StLg)end
end)
OS.Every(15,function()
if not TM()and not WL()and not IsCB()and not S.inLoad and not S.lD then PruneX()end
M.pn()
if M.no()or not M.uo()or IsCB()or S.inLoad or S.lD then return end
M.tq()
if next(S.gsp)then M.dr(true)end
M.ka()
local nw=Now()
if nw<S.lWR or(nw-S.lWR)>=60 then B:WhisperDiscoveryRound(false)end
if#S.wdQ>0 and not S.tWd then PumpWD()end
end)
OS.AdapterHost.Register(B)
return B
end
local WS,PR=WSCAN,OS.Print
local function AT(s,f)local k=#WS.t+1;WS.t[k]=After(s,function()WS.t[k]=nil;if WS.a then f()end end)end
function OS.StopWuberScan(rn)
if not WS.a then PR("No Wuber scan.");return false end
for k,t in pairs(WS.t)do CT(t);WS.t[k]=nil end
local sc,rl,jn,an,tm,ln=OS.GetChannelSlotStats(),WS.r~=""and WS.r or"Auto",0,0,0,0
PR("Wuber 12-slot scan "..(rn or"complete (60s)").." ["..rl.." "..WS.f.."]:")
for i=1,12 do
local e=WS.s[i];if Ci(e.n)>0 then e.j=true elseif OS.IsChannelDisabled(e.n)then e.d=true end
if e.j then jn=jn+1 end;if e.mn>0 then an,tm=an+1,tm+e.mn end
local st=e.c and("CAP ("..sc.count.."/"..sc.cap..")")or(e.r and OS.RefusalText(e.r))or(e.d and not e.j and"Disabled slot")or(e.j and"OK"or"Not joined")
local ct=(e.j or e.mn>0 or e.on>0 or e.pn>0)and(" - "..e.mn.." "..rl.." drv"..(#e.sm>0 and(" ("..tcat(e.sm,", ")..")")or"")..(e.on>0 and(", "..e.on.." other-rs")or"")..(e.pn>0 and(", "..e.pn.." peers")or""))or""
PR("#"..i.." "..e.n..(e.p and" (active)"or"")..": "..st..ct)
end
for lw,nm in pairs(WS.x)do WS.l[lw]=Now()+5;if OS.LeaveChan(nm)then ln=ln+1 end end
WS.a,WS.x,WS.p,WS.b=false,{},{},{}
PR("Summary: "..jn.."/12 joined, "..an.." active ("..tm.." drv). Left "..ln.." temp.");return true
end
function OS.StartWuberScan()
local f,tm,cb=Fac(),TM(),OS.InCombat()or IsCB()
if tm or cb or(f~="A"and f~="H")or WS.a then PR(tm and"Off Test Mode."or(WS.a and"Scan active."or"Blocked in combat/PvP."));return false,tm and"test_mode"or(WS.a and"running"or(cb and"restricted"or"no_faction"))end
OS.RegisterPrefix("WUBER");WS.a,WS.p,WS.x,WS.l,WS.s,WS.b,WS.t,WS.f,WS.r,WS.c=true,{},{},{},{},{},{},f,OS.DetectRuleset(),OS.RulesetCode()
local js=0;for i=1,12 do
local nm="Wuber"..CW[i]..f;local lw,e=nm:lower(),{n=nm,md={},mn=0,od={},on=0,pr={},pn=0,sm={}};WS.s[i],WS.b[lw]=e,e
if Ci(nm)>0 then WS.p[lw],e.p,e.j=true,true,true elseif OS.IsChannelDisabled(nm)then WS.p[lw],e.p,e.d=true,true,true
else js=js+1;local function DJ()if IsCB()then return end;if OS.GetChannelSlotStats().full then e.c=true;return end;WS.x[lw]=nm;local c,je=OS.JoinChan(nm);if je=="channel_cap"then e.c,WS.x[lw]=true,nil;OS.StopWuberScan("channel cap reached")elseif je=="restricted"then WS.x[lw]=nil elseif c and c>0 then e.j=true;HC(nm)end end;if js==1 then DJ()else AT((js-1)*0.25,DJ)end end
AT(3.5+(i-1)*0.25,function()local c=Ci(nm);if c>0 then e.j=true;OS.SendAddonMsg("WUBER","Q~1~1~~~~~~"..OS.VERSION.."~"..OS.NewId():sub(1,4),"CHANNEL",c)end end)
end
AT(60,function()OS.StopWuberScan("complete (60s)")end);PR("Scanning 12 Wuber slots (60s)...");return true
end
OS.RegisterEvent("CHAT_MSG_ADDON",function(_,px,m,d,sn,_,_,li,cn)
local e=WS.a and Str(px,"")=="WUBER"and Str(d,""):upper()=="CHANNEL"and not IsSec(m)and WS.b[SC(OS.ResolveAddonChan(li,cn)):lower()]
local s=e and Str(m,"")or"";if s==""or#s>255 then return end;local p=OS.Split(s,"~");if not p[1]or Num(p[2],0)~=OS.PROTO then return end
local rs=FullName(sn);local w,sk=Clean(rs),Key(rs);if w==""or sk==""then return end;if OS.IsSelf(rs)then e.j=true;return end
if p[1]=="D"then
if Str(p[12],""):upper():sub(1,1)~=WS.f then return end
local tg,rc=Str(p[34],""),Str(p[31],""):upper();if rc==""then local rr=OS.ParseRuleset(p[17]);rc=rr~=""and OS.RulesetCode(rr)or(tg:match("^[A-Ja-j]%d+$")and tg:sub(1,1):upper()or"")end
if WS.c~=""and rc~=""and rc:match("^[A-J]$")and rc~=WS.c and not(tg~=""and OS.SameServerClaim(tg))then if not e.od[sk]then e.od[sk],e.on=true,e.on+1 end
elseif not e.md[sk]then e.md[sk],e.mn=true,e.mn+1;if#e.sm<3 then e.sm[#e.sm+1]=w end end
elseif(p[1]=="Q"or p[1]=="X"or p[1]=="W")and not e.pr[sk]then e.pr[sk],e.pn=true,e.pn+1 end
end)
OS.RegisterEvent("CHAT_MSG_CHANNEL_NOTICE",function(_,nr,_,_,cS,_,_,_,_,cB)local e=WS.a and WS.b[NtCh(cS,cB):lower()];local nt=e and Str(nr,""):upper();if nt=="YOU_JOINED"or nt=="YOU_CHANGED"then e.j=true;HC(e.n)elseif nt and REFS[nt]then e.r=nt;if nt=="WRONG_PASSWORD"or nt=="CHANNEL_PASSWORD_REQUEST"then HdP()end end end)
OS.RegisterEvent("CHANNEL_PASSWORD_REQUEST",function(_,ch)local e=WS.a and WS.b[SC(ch):lower()];if e then e.r="CHANNEL_PASSWORD_REQUEST";HdP()end end)
OS.CreateWuberCompatBridge({
id="wuber",label="Wuber Bridge (WUBER)",prefix="WUBER",
chanPrefix="Wuber",legacyChan="wubernet",addonName="Wuber",
minPrice=10000,useHelper=true,
liveDbKey="wuberLiveChannel",knownDbKey="wuberKnownDrivers",orderDbKey="wuberOrderLast",
peerBridgeId="wyft",isPrimaryWhisperOwner=true,
})
