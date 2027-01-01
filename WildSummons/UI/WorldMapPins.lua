local _,OS=...
local WMP={pins={}}
OS.WorldMapPins=WMP
local floor,min,max,log,pcall,type=math.floor,math.min,math.max,math.log,pcall,type
local Num,_f,Str,_b,_e=OS.Num,OS.OptNum,OS.Str,OS.IsSecret,OS.FormatMoney
local _D,_u="Interface\\AddOns\\WildSummons\\Media\\theme\\glow.tga",{0.961,0.784,0.42,0.30}
local _m,_E,_v=0.025,0.2,64
local CT,TP,BT,TL,TR,BG,AW,OV="CENTER","TOP","BOTTOM","TOPLEFT","TOPRIGHT","BACKGROUND","ARTWORK","OVERLAY"
local _S={large={40,54,54,26,44,18,15},small={30,40,40,20,32,13,14},logo={30,30,0,24,40,0,14}}
local _g,_p,_a={},0,nil
local _d,_k,_w,_x={},0,nil,nil
local _q=false
local function _c(v)return type(v)=="function"end
local function _M()local m=Str(OS.db and OS.db.ui and OS.db.ui.mapIconSize,""):lower();return(m=="small"or m=="logo")and m or"large"end
local function _on()return not(OS.db and OS.db.ui and OS.db.ui.showMapPins==false)end
local function _tx(p,l,s,tx,z,pt,oy)local t=p:CreateTexture(nil,l,nil,s);t:SetTexture(tx);t:SetSize(z,z);t:SetPoint(CT,p,pt or CT,0,oy or 0);return t end
local function _sp(o,a,r,b,x,y)o:ClearAllPoints();o:SetPoint(a,r,b,x or 0,y or 0)end
local function _cb()if OS.InCombat()then WMP._pendCombat=true;return true end end
local function _rp(f,m,l)
if m and _c(f.GetParent)and _c(f.SetParent)and f:GetParent()~=m then
if _cb()or not pcall(f.SetParent,f,m)then return false end
f._st=nil;if l and _c(f.SetFrameLevel)then f:SetFrameLevel(l)end;return true
end
end
local function _ms(m,p)
local ok,s=pcall(m and m.GetFrameStrata,m)
local a,b,d="FULLSCREEN","FULLSCREEN_DIALOG","DIALOG"
s=ok and not _b(s)and s
local f=s==a or s==b
return p and(f and b or d)or((f or s==d)and s or"HIGH")
end
local function _ss(f,s)
if f and f._st~=s and _c(f.SetFrameStrata)and not _cb()and pcall(f.SetFrameStrata,f,s)then f._st=s end
end
local function _vs(w,h,s,l,m,t)return floor(w+0.5).."x"..floor(h+0.5)..":"..floor(s*10000+0.5)..":"..l..":"..m..":"..t end
local function _pw(p,md,n)local lg=md=="large";local w=max(lg and 36 or 32,min(lg and 68 or 64,n*6+(lg and 14 or 12)));if p._lastPw~=w then p._lastPw=w;p.priceBg:SetWidth(w)end end
local function Fin(v)return type(v)=="number"and _f(v)or nil end
local function _n(f)if not f or not _c(f.GetFrameLevel)then return 1 end;local ok,lv=pcall(f.GetFrameLevel,f);return ok and Num(lv,1)or 1 end
local function _r(d)return d.seats==nil or Num(d.seats,1)>0 end
local function _y(d)return d.quickRide==true and not d.readOnly and d.state=="open"and _r(d)and Num(d.queue,0)==0 end
local function _j()
local api=_G.OpenMapAPI
if type(api)~="table"or not _c(api.IsStitched)then return nil end
local ok,on=pcall(api.IsStitched)
return(ok and not _b(on)and on==true)and api or nil
end
local function _B(s)return s.x,s.y end
local function _A(x,y)
if _a then
if _c(_a.SetXY)then _a:SetXY(x,y);return _a end
if type(_a)=="table"then _a.x,_a.y=x,y;return _a end
end
_a=_c(CreateVector2D)and CreateVector2D(x,y)or{x=x,y=y,GetXY=_B}
return _a
end
local function _h(sm,mid,pk,v)
if _p>=512 then _g,_p={},0 end
local a=_g[sm];if not a then a={};_g[sm]=a end
local b=a[mid];if not b then b={};a[mid]=b end
b[pk],_p=v,_p+1
end
local function _l(om,mid,x,y)
if not _c(om.WorldFromMap)then return nil,nil end
if _w~=om or _x~=om.WorldFromMap then _d,_k,_w,_x={},0,om,om.WorldFromMap end
local wk=(mid*1001+floor(x*1000+0.5))*1001+floor(y*1000+0.5)
local c=_d[wk]
if c~=nil then return c and c[1]or nil,c and c[2]or nil end
local ok,u,v=pcall(om.WorldFromMap,mid,x,y)
if not ok or _b(u)or _b(v)then return nil,nil end
u,v=Fin(u),Fin(v)
if _k>=512 then _d,_k={},0 end
_k=_k+1
if u and v then _d[wk]={u,v};return u,v end
_d[wk]=false
return nil,nil
end
local function _t(om,src,x,y,shown)
local u,v=_l(om,src,x,y)
if u==nil then u,v=x,y end
local ok,cx,cy=pcall(om.MapFromWorld,shown or src,u,v)
if ok then
cx,cy=Fin(cx),Fin(cy)
if cx and cy then return floor(cx*10000+0.5),floor(cy*10000+0.5)end
end
return nil,nil
end
local function _o(om,mid)
if not _c(om.MapFromWorld)then return nil end
local x1,y1=_t(om,mid,0.25,0.25,mid)
if x1==nil then return nil end
local x2,y2=_t(om,mid,0.75,0.75,mid)
if x2==nil then return nil end
return"1:"..x1..","..y1..","..x2..","..y2
end
local function _i(om,mid,cl)
local fd=cl[1]and cl[1].drivers and cl[1].drivers[1]
if not fd then return nil end
local px,py=_t(om,floor(Num(fd.mapID,0)),Num(fd.x,0),Num(fd.y,0),mid)
return px and("1:p"..px..","..py)or nil
end
local function _s(mid,x,y,shown,om)
if mid<=0 then return nil,nil end
x,y=Fin(x),Fin(y)
if not x or not y or x<0 or x>1 or y<0 or y>1 or(x==0 and y==0)then return nil,nil end
if om and _c(om.WorldFromMap)and _c(om.MapFromWorld)then
local u,v=_l(om,mid,x,y)
if u~=nil then
local ok,cx,cy=pcall(om.MapFromWorld,shown,u,v)
cx,cy=ok and Fin(cx)or nil,ok and Fin(cy)or nil
if cx and cy and cx>=-0.05 and cx<=1.05 and cy>=-0.05 and cy<=1.05 and not(cx==0 and cy==0)then return cx,cy end
end
return nil,nil
end
if mid==shown then return x,y end
local pk=floor(x*1000+0.5)*1001+floor(y*1000+0.5)
local a=_g[shown];local b=a and a[mid];local c=b and b[pk]
if c~=nil then return c and c[1]or nil,c and c[2]or nil end
if type(C_Map)~="table"or not _c(C_Map.GetWorldPosFromMapPos)or not _c(C_Map.GetMapPosFromWorldPos)then return nil,nil end
local ok1,cid,wp=pcall(C_Map.GetWorldPosFromMapPos,mid,_A(x,y))
if not ok1 or _b(cid)or _b(wp)then return nil,nil end
if not cid or not wp then _h(shown,mid,pk,false);return nil,nil end
local ok2,_,op=pcall(C_Map.GetMapPosFromWorldPos,cid,wp,shown)
if not ok2 or _b(op)then return nil,nil end
if type(op)~="table"or not _c(op.GetXY)then _h(shown,mid,pk,false);return nil,nil end
local ok3,ox,oy=pcall(op.GetXY,op)
if not ok3 or _b(ox)or _b(oy)then return nil,nil end
ox,oy=Fin(ox),Fin(oy)
if not ox or not oy or ox<0 or ox>1 or oy<0 or oy>1 or(ox==0 and oy==0)then _h(shown,mid,pk,false);return nil,nil end
_h(shown,mid,pk,{ox,oy})
return ox,oy
end
function WMP.ComputePins(shownMapID,omArg)
local mid=floor(Num(shownMapID,0))
if mid<=0 or not OS.AdapterHost or not OS.AdapterHost.GetDrivers then return{}end
OS.EnsureDB()
if not _on()then return{}end
local om=(omArg==nil)and _j()or(omArg or nil)
local drivers=OS.AdapterHost.GetDrivers("",false)
local clusters,dSq={},_m*_m
for i=1,#drivers do
local d=drivers[i]
local px,py=_s(floor(Num(d.mapID,0)),Num(d.x,0),Num(d.y,0),mid,om)
if px and py then
local m=nil
for j=1,#clusters do
local c=clusters[j];local dx,dy=c.x-px,c.y-py
if(dx*dx+dy*dy)<=dSq then m=c;break end
end
if not m then
if#clusters<_v then
local dStr=Str(d.dest,"")
local dKey=(d.destKey and d.destKey~="")and d.destKey or select(2,OS.Places.Normalize(dStr))
m={x=px,y=py,dest=dStr,destKey=dKey,minPrice=0,_hasS=false,_sOpen=false,_cOpen=false,_sMin=0,_cMin=0,_anyMin=0,count=0,hasQuickRide=false,hasOpen=false,drivers={}}
clusters[#clusters+1]=m
end
end
if m then
m.count=m.count+1
m.drivers[#m.drivers+1]=d
local dOpen,dp=(d.state=="open"and _r(d)),floor(Num(d.price,0))
if dp>0 and(m._anyMin==0 or dp<m._anyMin)then m._anyMin=dp end
if not d.readOnly then
m._hasS=true
if dOpen then
m._sOpen=true
if dp>0 and(m._sMin==0 or dp<m._sMin)then m._sMin=dp end
if d.quickRide==true and Num(d.queue,0)==0 then m.hasQuickRide=true end
end
elseif dOpen then
m._cOpen=true
if dp>0 and(m._cMin==0 or dp<m._cMin)then m._cMin=dp end
end
if m.dest==""and d.dest then
m.dest=Str(d.dest,"")
m.destKey=(d.destKey and d.destKey~="")and d.destKey or select(2,OS.Places.Normalize(m.dest))
end
end
end
end
for i=1,#clusters do
local c=clusters[i]
if c._hasS then c.hasOpen=c._sOpen else c.hasOpen=c._cOpen end
local omMin=c._hasS and c._sMin or c._cMin
c.minPrice=(omMin>0)and omMin or c._anyMin
c._hasS,c._sOpen,c._cOpen,c._sMin,c._cMin,c._anyMin=nil
end
return clusters
end
local function _gc()
local sc=_G.WorldMapFrame and _G.WorldMapFrame.ScrollContainer
local ch=sc and sc.Child
return(type(ch)=="table"and _c(ch.GetWidth)and _c(ch.CreateTexture))and ch or nil
end
local function _pb(pin,r,g,b,a)
local bg=pin and pin.priceBg
if not bg or not bg.SetBackdropBorderColor then return end
if bg._osBdR==r and bg._osBdG==g and bg._osBdB==b and bg._osBdA==a then return end
bg:SetBackdropBorderColor(r,g,b,a)
bg._osBdR,bg._osBdG,bg._osBdB,bg._osBdA=r,g,b,a
end
local _ro
local function _tp(pin,t)
local c,o=pin.cluster,pin._offer
local qr;if o~=nil then qr=o.isQuick else qr=c and c.hasQuickRide end
local dr,dg,db
if qr then dr,dg,db=0.984+t*0.016,0.749+t*0.151,0.141+t*0.279
elseif c and c.hasOpen then dr,dg,db=0.58+t*0.20,0.30+t*0.24,0.94+t*0.06
else dr,dg,db=0.46+t*0.22,0.46+t*0.22,0.54+t*0.24 end
if pin.drop and pin.drop.SetVertexColor then pin.drop:SetVertexColor(dr,dg,db,1)end
if pin.ring and pin.ring.SetVertexColor then pin.ring:SetVertexColor(dr,dg,db,1)end
if pin.glow and pin.glow.SetVertexColor then
if qr then pin.glow:SetVertexColor(0.984,0.749,0.141,0.22+t*0.56)
elseif c and c.hasOpen then pin.glow:SetVertexColor(0.76,0.44,1.0,0.14+t*0.56)
else pin.glow:SetVertexColor(0.58,0.56,0.72,0.08+t*0.36)end
end
if pin.icon and pin.icon.SetVertexColor then
if c and c.hasOpen then pin.icon:SetVertexColor(1,1,1,1)else local b=0.62+t*0.25;pin.icon:SetVertexColor(b,b,b+0.06,1)end
end
if qr then _pb(pin,0.984,0.749,0.141,1.0)
elseif t>0.05 then _pb(pin,1.0,0.86,0.35,1.0)
else _pb(pin,0.95,0.78,0.25,0.95)end
pin._hoverLevel=t
end
local function _sh(self,el)
local step=((type(el)=="number"and el>0 and el<0.25)and el or 0.016)/0.12
if self._hoverGoal>self._hoverT then self._hoverT=min(1,self._hoverT+step)
elseif self._hoverGoal<self._hoverT then self._hoverT=max(0,self._hoverT-step)end
_tp(self,self._hoverT)
if self._hoverT==self._hoverGoal then self:SetScript("OnUpdate",nil)end
end
local function _pc(self)if self.cluster then WMP.ShowPopover(self)end end
local function _pe(self)
self._hoverGoal=1
if self.SetScript then self:SetScript("OnUpdate",_sh)end
local c,gt=self.cluster,_G.GameTooltip
if not c or not gt then return end
local o=self._offer or _ro(c)
local dest=(o and o.dest~=""and o.dest)or(c.dest~=""and c.dest)or"Summon Spot"
gt:SetOwner(self,"ANCHOR_TOP")
gt:AddLine(dest.." ("..c.count..")",0.753,0.518,0.988)
if o and o.isQuick then gt:AddLine("Quick Ride · ".._e(o.price,"Free"),0.984,0.749,0.141)end
local nowE=OS.Epoch()
local freeCd=OS.db and OS.db.rider and OS.db.rider.freeCooldown
local sk=OS.Key(OS.PlayerName())
for i=1,min(6,#c.drivers)do
local d=c.drivers[i]
local st=(d.seats~=nil and not _b(d.seats))and(" · "..tostring(d.seats).." seats")or""
local dst=Str(d.dest,"")~=""and(" · "..Str(d.dest,""))or""
local freeLbl=(_y(d)and(sk==""or d.key~=sk)and(not freeCd or(freeCd[d.key]or 0)<=nowE))and"Free"or nil
gt:AddLine(Str(d.name,"?")..dst.." · ".._e(d.price,freeLbl).." · "..Str(d.state,"?")..st..(d.readOnly and" [Chat]"or""),0.90,0.92,0.98)
end
if#c.drivers>6 then gt:AddLine("+"..(#c.drivers-6).." more",0.65,0.70,0.80)end
gt:AddLine("Click to request summon or browse",0.659,0.333,0.969)
gt:Show()
end
local function _po(self)
self._hoverGoal=0
if self.SetScript then self:SetScript("OnUpdate",_sh)end
if _G.GameTooltip then _G.GameTooltip:Hide()end
end
local function _to(f)local gt=_G.GameTooltip;if not gt or not _c(gt.IsOwned)then return nil end;local ok,ow=pcall(gt.IsOwned,gt,f);return(ok and not _b(ow)and ow)and gt or nil end
local function _ph(self)
self._lastGlowMode=nil
local gt=_to(self);if gt and gt.Hide then gt:Hide()end
if self._hoverGoal~=0 or self._hoverT~=0 or self._hoverLevel~=0 then
self._hoverGoal,self._hoverT=0,0
if self.SetScript then self:SetScript("OnUpdate",nil)end
_tp(self,0)
end
end
local function _op(p,fl,md)
local s=_S[md]or _S.large
if p._md~=md then
p._md,p._lastFlip,p._lastGlowMode=md,nil,nil
p:SetSize(s[1],s[2]);p.icon:SetSize(s[4],s[4]);p.glow:SetSize(s[5],s[5]);p.priceBg:SetHeight(s[7])
if s[3]>0 then p.drop:SetSize(s[3],s[3]);p.drop:Show();p.ring:Hide()
else p.drop:Hide();p.ring:SetSize(s[1],s[1]);p.ring:Show()end
if p._ll then _pw(p,md,p._ll)end
_tp(p,p._hoverT or 0)
end
if p._lastFlip==fl then return end
p._lastFlip=fl
if s[3]>0 and p.drop.SetTexCoord then p.drop:SetTexCoord(0,1,fl and 1 or 0,fl and 0 or 1)end
local pt,oy=s[3]==0 and CT or(fl and BT or TP),s[3]==0 and 0 or(fl and s[6]or-s[6])
_sp(p.icon,CT,p,pt,0,oy);_sp(p.glow,CT,p,pt,0,oy);_sp(p.priceBg,fl and TP or BT,p,fl and BT or TP,0,fl and-1 or 1)
end
local function _en(idx,canvas)
if idx>_v then return nil end
local pin=WMP.pins[idx]
if pin or not _c(CreateFrame)then return pin end
if _cb()then return nil end
local T=OS.UITheme
pin=CreateFrame("Button","WildSummonsMapPin"..idx,canvas)
pin:SetSize(40,54);_ss(pin,_ms(_G.WorldMapFrame))
if canvas.GetFrameLevel and pin.SetFrameLevel then pin:SetFrameLevel(max(2600,_n(canvas)+300))end
pin:RegisterForClicks("LeftButtonUp")
local glow=_tx(pin,BG,-1,_D,44,TP,-18)
if glow.SetBlendMode then glow:SetBlendMode("ADD")end
if glow.SetVertexColor then glow:SetVertexColor(0.486,0.420,1.000,0.16)end
local drop,icon,ring=_tx(pin,AW,0,T.ASSETS.pin_drop,54),_tx(pin,AW,2,T.ASSETS.logo64,26,TP,-18),_tx(pin,AW,3,T.WOW.goldRing,30)
ring:Hide()
local pShadow=pin:CreateTexture(nil,BG,nil,-2)
T.SetSolid(pShadow,{0.02,0.02,0.05,0.80})
local priceBg=CreateFrame("Frame",nil,pin,"BackdropTemplate")
priceBg:SetSize(46,15);priceBg:SetPoint(BT,pin,TP,0,1)
T.PaintBackdrop(priceBg,{0.055,0.086,0.125,0.96},{0.961,0.784,0.42,0.95},"pill")
pShadow:SetPoint(TL,priceBg,TL,1,-1);pShadow:SetPoint("BOTTOMRIGHT",priceBg,"BOTTOMRIGHT",1,-2)
local pText=priceBg:CreateFontString(nil,OV,"GameFontHighlightSmall");pText:SetPoint(CT,0,0)
pin.glow,pin.drop,pin.icon,pin.ring,pin.priceBg,pin.priceText,pin.priceShadow=glow,drop,icon,ring,priceBg,pText,pShadow
pin._hoverGoal,pin._hoverT,pin._hoverLevel,pin._lastFlip,pin._md=0,0,0,false,"large"
pin:SetScript("OnClick",_pc);pin:SetScript("OnEnter",_pe)
pin:SetScript("OnLeave",_po);pin:SetScript("OnHide",_ph)
WMP.pins[idx]=pin
return pin
end
local function _bq(locs)
if type(locs)~="table"then return nil end
local m={}
for i=1,#locs do local l=locs[i];if l.qrAvailable and l.key and l.key~=""then m[l.key]=l end end
return m
end
local function _fq(c,byKey)
if not c or not c.hasQuickRide or type(byKey)~="table"then return nil end
local pk=(c.destKey and c.destKey~="")and c.destKey or select(2,OS.Places.Normalize(Str(c.dest,"")))
if pk~=""and byKey[pk]then return byKey[pk]end
for j=1,#(c.drivers or{})do
local d=c.drivers[j]
if _y(d)then
local dk=(d.destKey and d.destKey~="")and d.destKey or select(2,OS.Places.Normalize(Str(d.dest,"")))
if dk~=""and byKey[dk]then return byKey[dk]end
end
end
return nil
end
_ro=function(c,qrByKey)
local raw=Str(c.dest,"")
local dk=(c.destKey and c.destKey~="")and c.destKey or nil
local norm=""
if not dk or raw==""then norm,dk=OS.Places.Normalize(raw)end
if c.hasQuickRide and OS.Rider and _c(OS.Rider.GetQuickBookLocations)then
local loc=_fq(c,qrByKey or _bq(OS.Rider.GetQuickBookLocations()))
if loc then
return{isQuick=true,dest=loc.name,destKey=loc.key,price=loc.qrPrice,qrCount=loc.qrCount,count=c.count,driver=(loc.qrDrivers and loc.qrDrivers[1])or c.drivers[1],canBook=true,isChat=false}
end
end
local top,busy=nil,nil
for i=1,#(c.drivers or{})do
local d=c.drivers[i];local sOk=_r(d)
if d.state=="open"and not d.readOnly and sOk then top=d;break end
if not busy and(d.state=="busy"or(d.state=="open"and not sOk))and not d.readOnly then busy=d end
end
top=top or busy or(c.drivers and c.drivers[1])or nil
return{
isQuick=false,dest=(raw~=""and raw)or(norm~=""and norm)or(top and Str(top.dest,""))or"Summon",
destKey=dk,price=(top and Num(top.price,0))or c.minPrice or 0,driver=top,count=c.count or 1,
canBook=(top~=nil and not top.readOnly and(top.state=="open"or top.state=="busy")),
isChat=(top~=nil and top.readOnly==true),
}
end
local function _ep()
local pop=WMP.popover
if pop or not _c(CreateFrame)then return pop end
local T=OS.UITheme
pop=CreateFrame("Frame","WildSummonsMapPopover",_G.WorldMapFrame or UIParent,"BackdropTemplate")
pop:SetSize(308,192);_ss(pop,_ms(_G.WorldMapFrame,true));pop:SetFrameLevel(9100);pop:EnableMouse(true)
if pop.SetClampedToScreen then pop:SetClampedToScreen(true)end
T.ApplyWindowChrome(pop,{compact=true})
local cb=CreateFrame("Button",nil,pop,"BackdropTemplate")
cb:SetSize(20,20);cb:SetPoint(TR,pop,TR,-30,-16)
T.ApplyButtonStyle(cb,"danger")
cb.text=cb:CreateFontString(nil,OV,"GameFontHighlightSmall")
cb.text:SetPoint(CT,0,0);cb.text:SetText("X")
cb:SetScript("OnClick",function()WMP.HidePopover()end)
pop.closeBtn=cb
pop.priceTxt=pop:CreateFontString(nil,OV,"GameFontNormalLarge")
pop.priceTxt:SetPoint(TR,pop,TR,-56,-18)
local function MkHdr(font,y)
local fs=pop:CreateFontString(nil,OV,font)
fs:SetPoint(TL,pop,TL,28,y);fs:SetPoint("RIGHT",pop.priceTxt,"LEFT",-6,0)
if fs.SetJustifyH then fs:SetJustifyH("LEFT")end
if fs.SetWordWrap then fs:SetWordWrap(false)end
return fs
end
pop.titleTxt,pop.badgeTxt=MkHdr("GameFontNormal",-16),MkHdr("GameFontHighlightSmall",-36)
local div=pop:CreateTexture(nil,"BORDER",nil,1)
T.SetSolid(div,T.PALETTE.divider)
div:SetPoint(TL,pop,TL,22,-56);div:SetPoint(TR,pop,TR,-22,-56);div:SetHeight(1)
pop.divider=div
local rb=CreateFrame("Button","WildSummonsMapReqBtn",pop)
rb:SetSize(264,52);rb:SetPoint(TP,pop,TP,0,-68)
rb.text=rb:CreateFontString(nil,OV,"GameFontNormalLarge")
T.ApplySummonButton(rb)
rb:SetScript("OnClick",function(self)
if self._osDimmed then return end
local o=pop.offer
if not o then WMP.HidePopover();return end
if o.isQuick then OS.Rider.QuickRideLocation(o.destKey,o.price);WMP.HidePopover()
elseif o.canBook and o.driver then
local ok,err=OS.Rider.BookDriver(o.driver)
if not ok and(err=="send_failed"or err=="paused"or err=="invalid")then OS.Print("Book failed: "..Str(err,"error"))end
WMP.HidePopover()
elseif o.isChat and o.driver then
local ch=OS.AdapterHost and OS.AdapterHost.Get("chat")
if ch and ch.OpenWhisper then ch.OpenWhisper(o.driver.name,o.driver.dest)end
WMP.HidePopover()
end
end)
pop.reqBtn=rb
local bb=CreateFrame("Button",nil,pop,"BackdropTemplate")
bb:SetSize(248,24);bb:SetPoint(BT,pop,BT,0,22)
T.ApplyButtonStyle(bb,"default")
bb.text=bb:CreateFontString(nil,OV,"GameFontHighlightSmall")
bb.text:SetPoint(CT,0,0)
bb:SetScript("OnClick",function()
local o=pop.offer;WMP.HidePopover()
if o and OS.MainWindow and OS.MainWindow.OpenDriversFiltered then OS.MainWindow.OpenDriversFiltered(o.dest,o.driver and o.driver.key or nil)end
end)
pop.browseBtn=bb
pop:Hide()
WMP.popover=pop
return pop
end
function WMP.HidePopover()
if WMP.popover then
OS.UITheme.SetButtonAttention(WMP.popover.reqBtn,false)
WMP.popover:Hide()
end
WMP._activePin,WMP._popMeta=nil
end
local function _iv(pin)
local sc=_G.WorldMapFrame and _G.WorldMapFrame.ScrollContainer
if not pin or not sc or not pin.GetCenter or not sc.GetLeft then return true end
local oC,cx,cy=pcall(pin.GetCenter,pin)
local oL,l=pcall(sc.GetLeft,sc);local oR,r=pcall(sc.GetRight,sc)
local oT,t=pcall(sc.GetTop,sc);local oB,b=pcall(sc.GetBottom,sc)
if not(oC and oL and oR and oT and oB)then return true end
cx,cy,l,r,t,b=_f(cx),_f(cy),_f(l),_f(r),_f(t),_f(b)
if not(cx and cy and l and r and t and b)or r<=l or t<=b then return true end
local oP,pe=pcall(pin.GetEffectiveScale,pin);local oS,se=pcall(sc.GetEffectiveScale,sc)
pe,se=oP and _f(pe),oS and _f(se)
if pe and se and pe>0 and se>0 then local k=pe/se;cx,cy=cx*k,cy*k end
return cx>=l and cx<=r and cy>=b and cy<=t
end
local function _pp(pin,canvas,c,w,h,sc,lvl,md,st)
md=md or _M()
local r=_rp(pin,canvas)
if r==false then return elseif r then pin._lastLevel,pin._lastCanvas=nil end
_ss(pin,st)
if pin.SetFrameLevel and pin._lastLevel~=lvl then pin._lastLevel=lvl;pin:SetFrameLevel(lvl)end
if pin.SetScale and pin._lastScale~=sc then pin._lastScale=sc;pin:SetScale(sc)end
local flip=(c.y or 0.5)<0.14
_op(pin,flip,md)
local a,px,py=(md=="logo")and CT or(flip and TP or BT),(c.x*w)/sc,-(c.y*h)/sc
if pin._lastCanvas~=canvas or pin._lastPx~=px or pin._lastPy~=py or pin._lastAnchor~=a then
pin._lastCanvas,pin._lastPx,pin._lastPy,pin._lastAnchor=canvas,px,py,a
_sp(pin,a,canvas,TL,px,py)
end
end
local function _pv(pop,pin,offer,mapID)
local T,o=OS.UITheme,offer or _ro(pin.cluster)
pop.offer,WMP._activePin=o,pin
WMP._popMeta={mapID=mapID or WMP._lastMapID,x=pin.cluster and pin.cluster.x or nil,y=pin.cluster and pin.cluster.y or nil,isQr=o.isQuick and true or false,dKey=(o.driver and o.driver.key)or""}
local pStr,acc=_e(o.price,o.isQuick and"Free"or nil),o.isQuick and"gold"or"purple"
T.SetWindowChromeAccent(pop,acc);T.SetSummonButtonAccent(pop.reqBtn,acc)
if pop.divider then local qc=o.isQuick and T.PALETTE.gold or T.PALETTE.divider;T.SetSolid(pop.divider,qc)end
pop.titleTxt:SetText("|cffe8eef7"..OS.TruncUtf8(o.dest,20).."|r")
pop.priceTxt:SetText((o.isQuick and"|cfff5c86b"or"|cffe8eef7")..pStr.."|r")
if o.isQuick then pop.badgeTxt:SetText("|cfff5c86bQUICK RIDE · "..tostring(o.qrCount).." open|r")
elseif o.driver then
local st=(o.driver.seats~=nil and not _b(o.driver.seats))and(" · "..tostring(o.driver.seats).." seats")or""
pop.badgeTxt:SetText("|cff8294a9"..OS.TruncUtf8(Str(o.driver.name,"Driver"),18)..st.."|r")
end
pop.reqBtn.text:SetText("Request Summon")
if pop.reqBtn.sub then
if o.isQuick then pop.reqBtn.sub:SetText("Quick Ride · "..pStr)
elseif o.canBook and o.driver then pop.reqBtn.sub:SetText(pStr.." · "..OS.TruncUtf8(Str(o.driver.name,""),18))
elseif o.isChat then pop.reqBtn.sub:SetText("Whisper [Chat] driver")
else pop.reqBtn.sub:SetText("Driver paused · browse below")end
end
T.SetSummonButtonDim(pop.reqBtn,not(o.isQuick or o.canBook or o.isChat))
T.SetButtonAttention(pop.reqBtn,false)
pop.browseBtn.text:SetText(o.count>1 and("Browse drivers ("..o.count..")")or"Browse list")
if(pin.cluster.x or 0)>0.65 then _sp(pop,TR,pin,TL,-22,16)else _sp(pop,TL,pin,TR,22,16)end
if not pop:IsShown()then pop:Show()end
end
function WMP.ShowPopover(pin)
if not pin or not pin.cluster then return end
if WMP._activePin==pin and WMP.popover and WMP.popover:IsShown()then WMP.HidePopover();return end
if _cb()then return end
local pop=_ep()
if not pop then return end
if _G.GameTooltip then _G.GameTooltip:Hide()end
local map=_G.WorldMapFrame
_rp(pop,map);pop._st=nil;_ss(pop,_ms(map,true));pop:SetFrameLevel(9100)
local curMid=WMP._lastMapID
if not curMid and map and _c(map.GetMapID)then local ok,m=pcall(map.GetMapID,map);curMid=ok and _f(m)or nil end
_pv(pop,pin,pin._offer,curMid)
end
local function _nc()
local cd=OS.db and OS.db.rider and OS.db.rider.freeCooldown
if type(cd)~="table"then return nil end
local nowE,best=OS.Epoch(),nil
for _,exp in pairs(cd)do if type(exp)=="number"and exp>nowE and(not best or exp<best)then best=exp end end
return best
end
function WMP.HideAll()
WMP._lastDataSig,WMP._lastViewSig,WMP._lastMapID,WMP._cachedClusters,WMP._nextCdExp,WMP._lastCanvas=nil
WMP.HidePopover()
for i=1,#WMP.pins do
local p=WMP.pins[i];p.cluster,p._offer,p._lastCx,p._lastCy=nil
_ph(p);p:Hide()
end
end
local function _im()
local map=_G.WorldMapFrame
if not map or not _c(map.IsShown)then return false end
local ok,on=pcall(map.IsShown,map)
return ok and not _b(on)and on and true or false
end
local function _cs(map,canvas,om)
local s,sc=nil,map and map.ScrollContainer
if sc and _c(sc.GetCanvasScale)then local ok,cs=pcall(sc.GetCanvasScale,sc);s=ok and Fin(cs)or nil end
if(not s or s<=0)and canvas and _c(canvas.GetScale)then local ok,cs=pcall(canvas.GetScale,canvas);s=ok and Fin(cs)or nil end
if not s or s<=0 then return 1 end
local vis=1
if om and _c(om.GetView)then
local ok,_,_,z=pcall(om.GetView);z=ok and Fin(z)or nil
if z and z>0 then vis=max(0.85,min(1.25,0.85+0.12*log(max(1,z))))end
end
return max(0.01,min(25,vis/s))
end
local function _tg(f)
local gt,on=_G.GameTooltip,_on();if not gt then return end
gt:SetOwner(f,"ANCHOR_LEFT")
gt:AddLine("WildSummons Map Pins: "..(on and"ON"or"OFF"),1,0.82,0)
gt:AddLine("Click to toggle world map summon pins (/ws mappins).",0.85,0.85,0.9);gt:Show()
end
local function _th(s)s.hl:Hide();local gt=_to(s);if gt and gt.Hide then gt:Hide()end end
function WMP.SyncToggleBtn()
local m=_G.WorldMapFrame;if not m then return nil end
local b=WMP.toggleBtn
if b then
if _rp(b,m,9050)==false then return b end
elseif _c(CreateFrame)then
if _cb()then return nil end
local T=OS.UITheme;local W=T.WOW;b=CreateFrame("Button","WildSummonsWorldMapToggle",m)
b:SetSize(28,28);b:RegisterForClicks("LeftButtonUp");b:SetFrameLevel(9050)
b.bg,b.icon,b.ring,b.hl=_tx(b,BG,-1,W.mmBg,24),_tx(b,AW,1,T.ASSETS.logo64,20),_tx(b,OV,1,W.goldRing,30),_tx(b,OV,2,W.mmHl,30)
b.hl:SetBlendMode("ADD");b.hl:Hide()
b:SetScript("OnClick",function()
OS.EnsureDB();OS.db.ui.showMapPins=not _on();WMP.Refresh();WMP.SyncToggleBtn()
local mw=OS.MainWindow;if mw and mw.frame and mw.frame:IsShown()and mw.RefreshSettings then mw.RefreshSettings()end
end)
b:SetScript("OnEnter",function(s)s.hl:Show();_tg(s)end)
b:SetScript("OnLeave",_th);b:SetScript("OnHide",_th);WMP.toggleBtn=b
else return nil end
local sc=m.ScrollContainer;local us=type(sc)=="table"and _c(sc.GetRight)
local rel,y=us and sc or m,us and-38 or-62
_ss(b,_ms(m))
if b._r~=rel then b._r=rel;_sp(b,TR,rel,TR,-8,y)end
local on=_on()
if b._on~=on then
b._on=on;local ic,rg,v=b.icon,b.ring,on and 1 or 0.45
if ic.SetDesaturated then ic:SetDesaturated(not on)end
ic:SetVertexColor(v,v,on and 1 or 0.5,on and 1 or 0.85)
rg:SetVertexColor(v,on and 0.86 or 0.45,on and 0.25 or 0.5,on and 1 or 0.8)
if _to(b)then _tg(b)end
end
if not b:IsShown()then b:Show()end
return b
end
local function _dim(map,c)local okM,m=pcall(map.GetMapID,map);local okW,w=pcall(c.GetWidth,c);local okH,h=pcall(c.GetHeight,c);return okM and Fin(m)or 0,okW and Num(w,0)or 0,okH and Num(h,0)or 0 end
local _hm
function WMP.RescalePins()
local map=_G.WorldMapFrame
if not map or not _im()then WMP.HideAll();return end
local canvas=_gc()
if not canvas then WMP.HideAll();return end
if not WMP._cachedClusters or not WMP._lastMapID or WMP._lastCanvas~=canvas then WMP.Refresh();return end
local mapID,w,h=_dim(map,canvas)
if mapID<=0 or w<=0 or h<=0 then WMP.HideAll();return end
if mapID~=WMP._lastMapID then WMP.Refresh();return end
local pinScale,md,st=_cs(map,canvas,_j()),_M(),_ms(map)
local lvl=WMP._lastLevel or max(2600,_n(canvas)+300)
local viewSig=_vs(w,h,pinScale,lvl,md,st)
if WMP._lastViewSig==viewSig then return end
WMP._lastViewSig=viewSig
for i=1,#WMP._cachedClusters do local pin=WMP.pins[i];if pin and pin:IsShown()then _pp(pin,canvas,WMP._cachedClusters[i],w,h,pinScale,lvl,md,st)end end
if WMP.popover and WMP.popover:IsShown()and not _iv(WMP._activePin)then WMP.HidePopover()end
end
function WMP.Refresh()
local map=_G.WorldMapFrame
if not map or not _c(map.IsShown)then return end
if not WMP._hooked or WMP._hookedMap~=map then _hm()end
if not _im()then WMP.HideAll();return end
WMP.SyncToggleBtn()
if not _on()then
if WMP._lastDataSig~="hidden"then WMP.HideAll();WMP._lastDataSig="hidden"end
return
end
local canvas=_gc()
if not canvas then WMP.HideAll();return end
local mapID,w,h=_dim(map,canvas)
if mapID<=0 or w<=0 or h<=0 then WMP.HideAll();return end
WMP._lastMapID=mapID
local pop=WMP.popover
if pop and pop:IsShown()then
local ap,pm=WMP._activePin,WMP._popMeta
if(pm and pm.mapID and pm.mapID~=mapID)or not ap or not ap:IsShown()or not _iv(ap)then WMP.HidePopover()
else _rp(pop,map,9100);_ss(pop,_ms(map,true))end
end
local om=_j()
local pinScale=_cs(map,canvas,om)
local level=max(2600,_n(canvas)+300)
if om and _c(om.ArtTopLevel)then local ok,top=pcall(om.ArtTopLevel);top=ok and Fin(top)or nil;if top and(top+10)>level then level=min(9000,floor(top+10))end end
WMP._lastLevel=level
local getVer=OS.AdapterHost and _c(OS.AdapterHost.GetDriversVersion)and OS.AdapterHost.GetDriversVersion or nil
local dVer=getVer and getVer()or nil
local fac=OS.PlayerFaction()
local canSig,omSig,probed=(dVer~=nil),"0",false
if om and canSig then
local vs=_o(om,mapID)or(WMP._cachedClusters and _i(om,mapID,WMP._cachedClusters)or nil)
if vs then omSig,probed=vs,true else canSig=false end
end
local dataSig=canSig and(dVer..":"..mapID..":"..fac..":"..omSig)or nil
local md,st=_M(),_ms(map)
local viewSig=_vs(w,h,pinScale,level,md,st)
local cdExp=(WMP._nextCdExp~=nil and OS.Epoch()>=WMP._nextCdExp)
local dataChg=(cdExp or dataSig==nil or WMP._lastDataSig~=dataSig or WMP._cachedClusters==nil)
if not dataChg and WMP._lastCanvas==canvas and WMP._lastViewSig==viewSig then return end
if not dataChg then
WMP._lastViewSig,WMP._lastCanvas=viewSig,canvas
for i=1,#WMP._cachedClusters do local pin=WMP.pins[i];if pin then _pp(pin,canvas,WMP._cachedClusters[i],w,h,pinScale,level,md,st)end end
if WMP.popover and WMP.popover:IsShown()and not _iv(WMP._activePin)then WMP.HidePopover()end
return
end
local clusters,qrByKey=WMP.ComputePins(mapID,om or false),nil
if OS.Rider and _c(OS.Rider.GetQuickBookLocations)then
for i=1,#clusters do if clusters[i].hasQuickRide then qrByKey=_bq(OS.Rider.GetQuickBookLocations());break end end
end
local postVer=getVer and getVer()or dVer
if om and not probed and postVer~=nil then local cs=_i(om,mapID,clusters);if cs then omSig,probed=cs,true end end
WMP._lastDataSig=(postVer~=nil and(not om or probed))and(postVer..":"..mapID..":"..fac..":"..omSig)or nil
WMP._lastViewSig,WMP._cachedClusters,WMP._nextCdExp,WMP._lastCanvas=viewSig,clusters,_nc(),canvas
for i=1,#clusters do
local c,pin=clusters[i],_en(i,canvas)
if pin then
if pin._lastCx~=nil and(pin._lastCx~=c.x or pin._lastCy~=c.y)and(pin._hoverGoal~=0 or pin._hoverT~=0)then _ph(pin)end
local offer=_ro(c,qrByKey)
pin.cluster,pin._offer,pin._lastCx,pin._lastCy=c,offer,c.x,c.y
_pp(pin,canvas,c,w,h,pinScale,level,md,st)
local isQr=offer.isQuick
local pFmt=_e(offer.price,isQr and"Free"or nil)
local pLbl=(not isQr and c.count>1)and("~"..pFmt)or pFmt
local pTxt=(isQr and"|cfff5c86b"or(c.hasOpen and"|cfff5c86b"or"|cff8294a9"))..pLbl.."|r"
if pin._lastPriceTxt~=pTxt then pin._lastPriceTxt=pTxt;pin.priceText:SetText(pTxt)end
pin._ll=#pLbl;_pw(pin,md,#pLbl)
local ht=pin._hoverT or 0
if ht>0 then pin._lastGlowMode=nil;_tp(pin,ht)
else
local gm=isQr and 2 or(c.hasOpen and 1 or 0)
if pin._lastGlowMode~=gm then pin._lastGlowMode=gm;_tp(pin,0)end
end
if not pin:IsShown()then pin:Show()end
end
end
for i=#clusters+1,#WMP.pins do
local p=WMP.pins[i];p.cluster,p._offer,p._lastCx,p._lastCy=nil
_ph(p);if p:IsShown()then p:Hide()end
end
if WMP.popover and WMP.popover:IsShown()then
local prevO,pm,mPin,mOff=WMP.popover.offer,WMP._popMeta,nil,nil
if prevO and pm and pm.x and pm.y and(not pm.mapID or pm.mapID==mapID)then
for i=1,#clusters do
local p=WMP.pins[i];local c=p and p.cluster
if p and c and p:IsShown()then
local dx,dy=(c.x or 0)-pm.x,(c.y or 0)-pm.y
if(dx*dx+dy*dy)<=0.0001 then
local no=p._offer or _ro(c,qrByKey)
local same
if prevO.destKey~=""and no.destKey~=""then same=(prevO.destKey==no.destKey)
else same=(Str(prevO.dest,""):lower()==Str(no.dest,""):lower())end
if same then mPin,mOff=p,no;break end
end
end
end
end
local nKey=mOff and mOff.driver and mOff.driver.key or""
if not mPin or not _iv(mPin)or(pm.isQr and not mOff.isQuick)or(not pm.isQr and pm.dKey~=""and nKey~=pm.dKey)then WMP.HidePopover()
else _pv(WMP.popover,mPin,mOff,mapID)end
end
end
local function _rr()_q=false;if _im()then WMP.Refresh()end end
local function _sr()
if _q or not _im()then return end
_q=true;OS.After(_E,_rr)
end
_hm=function()
local map=_G.WorldMapFrame
if not map or(WMP._hooked and WMP._hookedMap==map)or not _c(map.HookScript)then return end
WMP._hooked,WMP._hookedMap=true,map
map:HookScript("OnShow",WMP.Refresh);map:HookScript("OnHide",WMP.HideAll);map:HookScript("OnSizeChanged",WMP.Refresh)
local h=hooksecurefunc
if _c(h)then
local function mc()WMP.HidePopover();WMP.Refresh()end
for _,f in ipairs({"OnMapChanged","SetMapID"})do if _c(map[f])then h(map,f,mc)end end
if _c(map.OnCanvasScaleChanged)then h(map,"OnCanvasScaleChanged",WMP.RescalePins)end
for _,f in ipairs({"Maximize","Minimize"})do if _c(map[f])then h(map,f,WMP.Refresh)end end
local sc=map.ScrollContainer
if sc then for _,f in ipairs({"OnCanvasScaleChanged","SetCanvasScale","ZoomIn","ZoomOut"})do if _c(sc[f])then h(sc,f,WMP.RescalePins)end end end
end
WMP.SyncToggleBtn()
end
local function _ir()
if WMP._lastDataSig~="hidden"then WMP._lastDataSig=nil end
if _q then return end
_sr()
end
OS.On("DRIVERS_CHANGED",_ir)
OS.On("RIDER_CHANGED",function()if OS.Rider and OS.Rider.active then WMP.HidePopover()end;_ir()end)
OS.On("DB_READY",function()_hm();WMP.Refresh()end)
OS.RegisterEvent("PLAYER_LOGIN",_hm)
OS.RegisterEvent("PLAYER_REGEN_ENABLED",function()
if WMP._pendCombat then WMP._pendCombat,WMP._lastDataSig,WMP._lastViewSig,WMP._lastCanvas=nil;WMP.SyncToggleBtn();if _im()then WMP.Refresh()end end
end)
OS.Every(1,function()if _im()then WMP.Refresh()end end)