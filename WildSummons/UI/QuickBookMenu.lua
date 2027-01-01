local _,OS=...local QBM={built=false,hovering=false,dirty=false,mapTiles={},officialMapLoaded=false,officialMapAttempted=false,lastPrefillFilter="",mapZoom=1,panX=0,panY=0,clusterPopOpen=false,_lastTileZoom=1,_lastClusters=nil,}OS.QuickBookMenu=QBM
local p,o,k,I,as=math.floor,math.min,math.max,math.ceil,math.sqrt
local l,e,S,m,H=OS.IsSecret,OS.Num,OS.Str,OS.FormatMoney,OS.TruncUtf8
local g,j,s=462,231,947
local M,aq,R,ar=0.06,0.94,0.10,0.88
local ac,ad=aq-M,ar-R
local ae,af,at,N,J=22,34,6,32,7
local K,r,x,O=6,1,3.5,0.5
local au,av={0.984,0.749,0.141,1.0},{0.220,0.741,0.973,1.0}local aw,ax={0.961,0.620,0.043,1.0},{0.580,0.639,0.722,1.0}local ag,T={0.05,0.06,0.09,0.95},{0.067,0.078,0.125,0.96}local ay,az={0.310,0.145,0.620,0.96},{0.88,0.66,1.0,1.0}local b,z,A,n,B,F="TOPLEFT","TOPRIGHT","BOTTOMRIGHT","RIGHT","CENTER","BackdropTemplate"local u,v="GameFontDisableSmall","GameFontHighlightSmall"local aA,U,C,a=512,{},0,nil
local function aB()QBM._cache=nil end
if type(OS.On)=="function"then
for _,a in ipairs({"DRIVERS_CHANGED","RIDER_CHANGED","BLOCKLIST_CHANGED","TESTMODE_CHANGED","DB_READY"})do OS.On(a,aB)end
end
local c,Q
local function d(a,b)if a._t~=b then a._t=b;a:SetText(b)end end
local function ab(a,f,b,c,g)d(a.text,f)local e=(c~=nil and a._e~=c)if e then a._e=c;if a.SetEnabled then a:SetEnabled(c)end end
if b and(a._v~=b or e)then a._v=b;g.ApplyButtonStyle(a,b,e)end
end
local function t(a)if OS.MainWindow and OS.MainWindow.RefreshRide then OS.MainWindow.RefreshRide(a)end end
local function f(a)if OS.MainWindow and OS.MainWindow.OpenDriversFiltered then OS.MainWindow.OpenDriversFiltered(a)end end
local function D(a)if a then OS.MainWindow.selectedLocationKey=a.key;t(true)end end
local function V()return(OS.Rider and OS.Rider.GetRideBounty)and OS.Rider.GetRideBounty()or nil end
local function W()QBM.hovering=true end
local function aC()QBM.hovering=false
if QBM.dirty then QBM.dirty=false;t()end
end
local function P()if not(QBM.listWrap and QBM.listWrap.IsMouseOver and QBM.listWrap:IsMouseOver())then aC()end
end
local function X(c)local a=_G.GameTooltip
if a and type(a.IsOwned)=="function"then
local d,b=pcall(a.IsOwned,a,c)if d and not l(b)and b then a:Hide()end
end
end
local function Y(a)if a and a.qrAvailable then return au,"|cfff5c86b"end
if a and a.canBookNormal then return av,"|cff38bdf8"end
if a and a.normalWinTier==3 then return aw,"|cfff5c86b"end
return ax,"|cff8294a9"end
local function w(a)return(a.qrAvailable or a.qrIsFree)and"Free"or nil end
local function aD(f,d)local a=p(e(f,0))if a<=0 then return d or"Ask"end
local b,c=p(a/10000),p((a%10000)/100)if b>0 and c>0 then return b.."g"..c.."s"end
if b>0 then return b.."g"end
return c>0 and(c.."s")or(a.."c")end
local function h(a,b,c)if a<b then return b elseif a>c then return c end return a end
local function q(a)return not l(a)and type(a)=="number"and a>0 end
local function ah(a,b)return type(a)=="number"and type(b)=="number"and a==a and b==b and a>=0 and a<=1 and b>=0 and b<=1 and not(a==0 and b==0)end
local function i(a,b)if C>=aA then U={};C=0 end
U[a]=b;C=C+1
end
local function aE(b,c)if type(CreateVector2D)=="function"then
if not a or type(a.SetXY)~="function"then a=CreateVector2D(b,c)else a:SetXY(b,c)end
return a
end
if not a then a={x=b,y=c,GetXY=function(a)return a.x,a.y end}else a.x,a.y=b,c end
return a
end
function QBM.ProjectToCroppedAzeroth(j,d,f)if l(j)or l(d)or l(f)then return nil,nil end
local g=p(e(j,0))if g<=0 or not ah(d,f)then return nil,nil end
local n,o,a=nil,nil,nil
if g==s then n,o=d,f
else
a=(g*1001+p(d*1000))*1001+p(f*1000)local e=U[a]if e~=nil then if e==false then return nil,nil end return e[1],e[2]end
local c=C_Map
if type(c)~="table"or type(c.GetWorldPosFromMapPos)~="function"or type(c.GetMapPosFromWorldPos)~="function"then return nil,nil end
local r,h,j=pcall(c.GetWorldPosFromMapPos,g,aE(d,f))if not r or l(h)or l(j)then return nil,nil end
if not h or not j then i(a,false);return nil,nil end
local t,_,b=pcall(c.GetMapPosFromWorldPos,h,j,s)if not t or l(b)then return nil,nil end
if type(b)~="table"or type(b.GetXY)~="function"then i(a,false);return nil,nil end
local q,k,m=pcall(b.GetXY,b)if not q or l(k)or l(m)then return nil,nil end
if not ah(k,m)then i(a,false);return nil,nil end
n,o=k,m
end
local b,c=(n-M)/ac,(o-R)/ad
if b<-0.05 or b>1.05 or c<-0.05 or c>1.05 then
if a then i(a,false)end
return nil,nil
end
b,c=h(b,0.02,0.98),h(c,0.02,0.98)if a then i(a,{b,c})end
return b,c
end
function QBM.ComputeClusters(f,b,q,d,e)local m,n,a,c,p=b or g,q or j,{},{},ae*ae
for i=1,#(f or{})do
local b=f[i]local g=(d and d[b]~=nil)and d[b]or b.ax
local h=(e and e[b]~=nil)and e[b]or b.ay
if g==nil or h==nil then c[#c+1]=b
else
local e,f,d=g*m,h*n,nil
for h=1,#a do
local b=a[h];local c,g=e-b.seedX,f-b.seedY
if(c*c+g*g)<=p then d=b;break end
end
if d then d.locations[#d.locations+1]=b
elseif#a<N then a[#a+1]={seedX=e,seedY=f,x=e,y=f,primary=b,locations={b}}else c[#c+1]=b end
end
end
for g=1,#a do
for h=g+1,#a do
local b,c=a[g],a[h]local e,f=c.x-b.x,c.y-b.y
local d=as(e*e+f*f)if d>0.01 and d<af then
local a,g,h=o(at,(af-d)*0.5),e/d,f/d
b.x,b.y,c.x,c.y=b.x-g*a,b.y-h*a,c.x+g*a,c.y+h*a
end
end
end
local i,r,l,s=28,28,18,27
for c=1,#a do
local b=a[c]b.x=h(b.x,i,k(i,m-r))b.y=h(b.y,l,k(l,n-s))end
return a,c
end
local function L(a,b)if not a or type(a[b])~="function"then return nil end;local c,d=pcall(a[b],a);return c and OS.OptNum(d)or nil end
local function ai(a,b,c)if a and a._e~=b then a._e=b;if a.SetEnabled then a:SetEnabled(b)end;if c and c.ApplyButtonStyle then c.ApplyButtonStyle(a,"default",true)end end end
local function E(f)if not QBM.canvas or not QBM.tileHost then return end
local a=h(QBM.mapZoom or 1,r,x)QBM.mapZoom,QBM.panX,QBM.panY=a,h(QBM.panX or 0,0,k(0,g*(a-1))),h(QBM.panY or 0,0,k(0,j*(a-1)))if not f and QBM._lastVpZ==a and QBM._lastVpX==QBM.panX and QBM._lastVpY==QBM.panY and QBM._lastVpOff==QBM.officialMapLoaded then return end
QBM._lastVpZ,QBM._lastVpX,QBM._lastVpY,QBM._lastVpOff=a,QBM.panX,QBM.panY,QBM.officialMapLoaded
QBM.tileHost:SetSize(g*a,j*a);QBM.tileHost:ClearAllPoints();QBM.tileHost:SetPoint(b,QBM.canvas,b,-QBM.panX,QBM.panY)if QBM._lastTileZoom~=a then
QBM._lastTileZoom=a
for d=1,#QBM.mapTiles do local c=QBM.mapTiles[d];if c and c._x0~=nil and c:IsShown()then c:ClearAllPoints();c:SetPoint(b,QBM.tileHost,b,c._x0*a,-c._y0*a);c:SetSize(c._w0*a,c._h0*a)end end
end
if QBM.fallbackLabels then local b=(not QBM.officialMapLoaded)and(a<=r+0.01);for a=1,#QBM.fallbackLabels do c(QBM.fallbackLabels[a],b)end end
local e=OS.UITheme
ai(QBM.zoomInBtn,a<x-0.01,e);ai(QBM.zoomOutBtn,a>r+0.01,e)if QBM.zoomResetBtn then local b=a>r+0.01;d(QBM.zoomResetBtn.text,b and string.format("%.1fx",a)or"1x");c(QBM.zoomResetBtn,b)end
end
local function Z()if type(GetCursorPosition)~="function"or not QBM.canvas then return nil,nil end
local d,a,b=pcall(GetCursorPosition);if not d then return nil,nil end
a,b=OS.OptNum(a),OS.OptNum(b);local c=L(QBM.canvas,"GetEffectiveScale")or 1
return(a and b and c>0)and(a/c)or nil,(a and b and c>0)and(b/c)or nil
end
local function aF()local c,d=Z();if not c then return g*0.5,j*0.5 end
local a,b=L(QBM.canvas,"GetLeft"),L(QBM.canvas,"GetTop")return(a and b)and h(c-a,0,g)or g*0.5,(a and b)and h(b-d,0,j)or j*0.5
end
local function aG()local a=OS.MainWindow
local b=a and a.selectedLocationKey
if b and QBM._lastClusters then
for c=1,#QBM._lastClusters do
local a=QBM._lastClusters[c]for c=1,#a.locations do
if a.locations[c].key==b then
local b,c=a.x-(QBM.panX or 0),a.y-(QBM.panY or 0)if b>=0 and b<=g and c>=0 and c<=j then return b,c end
end
end
end
end
return g*0.5,j*0.5
end
function QBM.CloseClusterPicker()QBM.clusterPopOpen=false
if QBM.clusterPop then QBM.clusterPop:Hide()end
end
local y
local function aH()if not QBM.pins or not QBM.canvas then return end
local h,i=QBM.panX or 0,QBM.panY or 0
for d=1,N do
local a=QBM.pins[d]local f=a and a.cluster
if f then
local d,e=f.x-h,f.y-i
if d>=-28 and d<=g+28 and e>=-28 and e<=j+28 then
if a._lastX~=d or a._lastY~=e then
a._lastX,a._lastY=d,e
a:ClearAllPoints()a:SetPoint(B,QBM.canvas,b,d,-e)end
c(a,true)else
if y then y(a)end
c(a,false)end
end
end
end
function QBM.SetMapZoom(f,i,l)local d=h(QBM.mapZoom or 1,r,x)local a=h(e(f,1),r,x)if a<=r+0.01 then a=r end
local b,c=OS.OptNum(i),OS.OptNum(l)if b and c then b,c=h(b,0,g),h(c,0,j)else b,c=aG()end
local m=((QBM.panX or 0)+b)/d
local n=((QBM.panY or 0)+c)/d
QBM.mapZoom=a
if a<=r then
QBM.panX,QBM.panY=0,0
else
QBM.panX=h(m*a-b,0,k(0,g*(a-1)))QBM.panY=h(n*a-c,0,k(0,j*(a-1)))end
if a~=d then QBM.CloseClusterPicker()end
E()if QBM.mapWrap and QBM.mapWrap:IsShown()then t(true)end
end
function QBM.ZoomBy(c,a,b)QBM.SetMapZoom((QBM.mapZoom or 1)+e(c,0),a,b)end
function QBM.ResetMapZoom()QBM.SetMapZoom(1)end
function QBM.LoadOfficialMap()if not QBM.canvas then return false end
local f,d,e=false,0,C_Map
if type(e)=="table"and type(e.GetMapArtLayers)=="function"and type(e.GetMapArtLayerTextures)=="function"then
local c,a=pcall(e.GetMapArtLayers,s)if c and not l(a)and type(a)=="table"and not l(a[1])and type(a[1])=="table"then
local h=a[1]local c,i,m,n=h.layerWidth,h.layerHeight,h.tileWidth,h.tileHeight
if q(c)and q(i)and q(m)and q(n)then
local a,h=pcall(e.GetMapArtLayerTextures,s,1)if a and not l(h)and type(h)=="table"and#h>0 then
local a,e=I(c/m),I(i/n)if a>0 and e>0 and(a*e)<=64 then
local x,y,r,s,q=M*c,R*i,g/(ac*c),j/(ad*i),QBM.tileHost or QBM.canvas
for v=1,e do
for w=1,a do
local c=h[(v-1)*a+w]if not l(c)and(type(c)=="number"or(type(c)=="string"and c~=""))then
local h,i=((w-1)*m-x)*r,((v-1)*n-y)*s
local t,u=h+m*r,i+n*s
local e,f,l,p=k(0,h),k(0,i),o(g,t),o(j,u)if l>e+0.01 and p>f+0.01 then
d=d+1
local a=QBM.mapTiles[d]or q:CreateTexture(nil,"BACKGROUND",nil,0)QBM.mapTiles[d]=a
a:SetTexture(c);a:ClearAllPoints()a._x0,a._y0,a._w0,a._h0=e,f,l-e,p-f
a:SetPoint(b,q,b,e,-f);a:SetSize(a._w0,a._h0)if a.SetTexCoord then
local b,c=t-h,u-i
a:SetTexCoord((e-h)/b,(l-h)/b,(f-i)/c,(p-i)/c)end
a:Show()end
end
end
end
f=(d>0)end
end
end
end
end
for a=d+1,#QBM.mapTiles do QBM.mapTiles[a]:Hide()end
QBM.officialMapLoaded=f
c(QBM.fallbackMapTex,not f)QBM._lastTileZoom=nil
E(true)return f
end
local function aI(a)if not a then return end
if a.qrAvailable then
if OS.InCombat()then OS.Print("Finish combat before booking.");return end
OS.Rider.QuickRideLocation(a.key,a.qrPrice)elseif a.canBookNormal then
if OS.InCombat()then OS.Print("Finish combat before booking.");return end
OS.Rider.QuickBookLocation(a.key,a.normalBookPrice)elseif a.normalWinTier==3 then f(a.name)elseif a.normalWinTier==4 and a.normalTopDriver then
local b=OS.AdapterHost and OS.AdapterHost.Get("chat")if b and b.OpenWhisper then b.OpenWhisper(a.normalTopDriver.rawName or a.normalTopDriver.name,a.name)end
end
end
local function aJ(a)if a.qrAvailable then return"Book","gold",true end
if a.canBookNormal then return"Book","blue",true end
if a.normalWinTier==3 then return"View Busy","default",true end
if a.normalWinTier==4 then return"Whisper","default",true end
return"Paused","subtle",false
end
local function aj(b,a,c,g)local d,e,f=aJ(a)b.loc=a
ab(b,d,(c and(a.qrAvailable or a.canBookNormal))and"subtle"or e,f,g)end
local function aK(a)if a.qrAvailable then return"|cfff5c86bQR x"..a.qrCount.."|r"end
if a.canBookNormal then return"|cff38bdf8"..(a.freeCount>0 and(a.freeCount.." open")or(a.queuedCount.." q'd")).."|r"end
if a.normalWinTier==3 then return"|cfff5c86b"..a.busyCount.." busy|r"end
if a.normalWinTier==4 then return"|cff8294a9"..a.chatCount.." chat|r"end
return"|cff8294a9"..a.pausedCount.." paused|r"end
local function G(a)if type(a)~="table"then return""end
local b=a.minsLeft
if type(b)~="number"or l(b)then
local c,d=OS.Epoch(),e(a.expiresAt,0)b=k(1,I(((d>0)and(d-c)or(1800-k(0,c-e(a.at,c))))/60))end
return"Requested "..H(S(a.place,"Destination"),22).." for "..m(e(a.copper,10000)).." ("..k(1,p(e(b,1))).."m left)"end
local function aa(d,a,c)local b=_G.GameTooltip
if not b or not a then return end
b:SetOwner(d,"ANCHOR_TOP")if c and#c.locations>1 then
b:AddLine("Hub Cluster ("..#c.locations.." places)",0.753,0.518,0.988)for e=1,o(6,#c.locations)do
local a=c.locations[e]local d=a.qrAvailable and("QR "..m(a.qrPrice,"Free").." x"..a.qrCount)or(a.canBookNormal and("Normal "..m(a.normalBookPrice))or"Unavailable")b:AddLine(a.name.." · "..d,0.92,0.94,0.98)end
b:AddLine("Click to pick hub · Right-click for drivers",0.659,0.333,0.969)else
b:AddLine(a.name,1,1,1)if a.qrAvailable then b:AddLine("Quick Ride: "..m(a.qrPrice,"Free").." ("..a.qrCount.." open)",0.984,0.749,0.141)else b:AddLine("No Quick Ride available",0.580,0.639,0.722)end
if a.normalTopDriver then b:AddLine("Normal list: "..m(a.normalBookPrice).." ("..a.openBookableCount.." open)",0.220,0.741,0.973)end
local d=w(a)for f=1,o(4,#(a.drivers or{}))do
local c=a.drivers[f]b:AddLine("  "..S(c.name,"?").." · "..m(a.qrAvailable and a.qrPrice or c.price,d).." · Q:"..e(c.queue,0),0.85,0.88,0.94)end
b:AddLine("Click to select · Right-click for drivers",0.659,0.333,0.969)end
b:Show()end
local function ak(i)local b,e,g=QBM.reqCard,QBM.reqDestBox,QBM.reqPriceBox
if not b then return end
local a=OS.Sanitize(i,40)d(b.title,a~=""and("|cffe8eef7No drivers for \""..H(a,22).."\"|r")or"|cffe8eef7No active summon locations yet|r")if not Q(e)then
if a~=""and a~=QBM.lastPrefillFilter then e:SetText(a);QBM.lastPrefillFilter=a
elseif(e:GetText()or"")==""then e:SetText(a~=""and a or"Orgrimmar");QBM.lastPrefillFilter=a
elseif a==""and QBM.lastPrefillFilter~=""then
if e:GetText()==QBM.lastPrefillFilter then e:SetText("Orgrimmar")end
QBM.lastPrefillFilter=""end
end
if not Q(g)and(g:GetText()or"")==""then g:SetText("1g")end
local f=V()local h=f and 152 or 112
if f then d(b.bountyTxt,"|cff7c6bff"..G(f).."|r");c(b.bountyBar,true)else c(b.bountyBar,false)end
if b._lastH~=h then b._lastH=h;b:SetHeight(h)end
c(b,true)end
local function al(a,c)local b,e=OS.UITheme,a._baseSz or 22
local f,g=(e-4)*(1+c*0.18),(e+14)+c*14
a.icon:SetSize(f,f);a.glow:SetSize(g,g)if a.glow.SetVertexColor then a.glow:SetVertexColor(0.72,0.42,1.0,0.14+c*0.62)end
local d=(c>0.05)if a._hoverBdHi~=d then
a._hoverBdHi=d
local c=d and az or(a._pbgBorder or(b and b.PALETTE.voidPurpleLight))a._lastPbgBd=c;if b and b.PaintBackdrop then b.PaintBackdrop(a.pbg,T,c)end
end
end
local function am(a,b)local c=((type(b)=="number"and b>0 and b<0.25)and b or 0.016)/0.12
if a._hoverGoal>a._hoverT then a._hoverT=o(1,a._hoverT+c)elseif a._hoverGoal<a._hoverT then a._hoverT=k(0,a._hoverT-c)end
al(a,a._hoverT)if a._hoverT==a._hoverGoal then a:SetScript("OnUpdate",nil)end
end
local function aL(a,b)if not a.cluster then return end
if b=="RightButton"then f(a.cluster.primary.name);return end
if#a.cluster.locations>1 then
QBM.clusterPopOpen=true
local c,b=OS.MainWindow.selectedLocationKey,false
for d=1,#a.cluster.locations do
if a.cluster.locations[d].key==c then b=true;break end
end
if b then t(true)else D(a.cluster.primary)end
else
QBM.CloseClusterPicker()D(a.cluster.primary)end
end
local function aM(a)a._hoverGoal=1;if a.SetScript then a:SetScript("OnUpdate",am)end
if a.cluster then aa(a,a.cluster.primary,a.cluster)end
end
local function aN(a)a._hoverGoal=0;if a.SetScript then a:SetScript("OnUpdate",am)end
if _G.GameTooltip then _G.GameTooltip:Hide()end
end
y=function(a)if a._hoverGoal~=0 or a._hoverT~=0 or a._hoverBdHi then
a._hoverGoal,a._hoverT=0,0
if a.SetScript then a:SetScript("OnUpdate",nil)end
al(a,0)end
X(a)end
local function an(a)aI(a.loc)end
local function aO(a)if a.loc then f(a.loc.name)end end
local function ao()QBM.CloseClusterPicker();OS.MainWindow.SetRideMode("qb_list")end
local function aP(a,b)if not a.loc then return end
if b=="RightButton"then f(a.loc.name)else D(a.loc)end
end
local function aQ(a)if a.hl then a.hl:Show()end
if a.loc then aa(a,a.loc,nil)end
end
local function aR(a)if a.hl then a.hl:Hide()end
if _G.GameTooltip then _G.GameTooltip:Hide()end
end
local function aS(a)if a.hl then a.hl:Hide()end
X(a)end
local function aT(a,b)if not a.loc then return end
if b=="RightButton"then f(a.loc.name)else D(a.loc)end
end
local function aU(a)QBM.hovering=true;aa(a,a.loc,nil)end
local function aV()if _G.GameTooltip then _G.GameTooltip:Hide()end P()end
local function ap(a,c)a:SetPoint(b,c,b,0,0);a:SetPoint(A,c,A,0,0)end
function QBM.Build(C)if QBM.built or type(CreateFrame)~="function"then return end
local a,m,s=OS.MainWindow and OS.MainWindow.Helpers,OS.UITheme,CreateFrame
if not a or not m then return end
local p=m.PALETTE
c,Q,QBM.built=a.SetShown,a.HasFocusSafe,true
local i=s("Frame",nil,C)i:SetSize(464,262);i:SetPoint(b,C,b,8,-72);i:EnableMouse(true)if i.EnableMouseWheel then i:EnableMouseWheel(true)end
i:SetScript("OnEnter",W)i:SetScript("OnLeave",P)i:SetScript("OnHide",function()QBM.hovering,QBM.dirty=false,false end)i:SetScript("OnMouseWheel",function(_,a)OS.MainWindow.qbScrollOffset=k(0,(OS.MainWindow.qbScrollOffset or 0)-(a or 0));t(true)end)QBM.colHdrs={a.MakeLabel(i,"|cff8294a9Destination|r",u,24,-1),a.MakeLabel(i,"|cff8294a9Availability|r",u,184,-1),a.MakeLabel(i,"|cff8294a9Fair Price|r",u,296,-1),a.MakeLabel(i,"|cff8294a9Action|r",u,392,-1),}QBM.rows={}for e=1,J do
local c=s("Button",nil,i,F)c:SetSize(464,30);c:SetPoint(b,i,b,0,-16-(e-1)*33)c:RegisterForClicks("LeftButtonUp","RightButtonUp");m.ApplyCard(c,false)local d=c:CreateTexture(nil,"OVERLAY");d:SetSize(8,8);d:SetPoint("LEFT",c,"LEFT",9,0);c.dot=d
c.actBtn=a.MakeBtn(c,"Book",80,22,an,"default","Book","Quick Ride or normal booking.")c.actBtn:SetPoint(n,c,n,-5,0)if c.actBtn.HookScript then c.actBtn:HookScript("OnEnter",W);c.actBtn:HookScript("OnLeave",P)end
c.priceTxt=c:CreateFontString(nil,"OVERLAY","GameFontNormalSmall")c.priceTxt:SetPoint(n,c.actBtn,"LEFT",-10,0)c.availTxt=a.MakeClip(c,"",v,184,nil,nil,nil,-162)c.nameTxt=a.MakeClip(c,"","GameFontHighlight",24,nil,nil,nil,-284)c:SetScript("OnClick",aT);c:SetScript("OnEnter",aU)c:SetScript("OnLeave",aV);c:SetScript("OnHide",X)c:Hide();QBM.rows[e]=c
end
QBM.listScroll=m.CreateScrollbar(i,8,228,function(a)OS.MainWindow.qbScrollOffset=a;t(true)end)QBM.listScroll:SetPoint(z,i,z,0,-16)if QBM.listScroll.HookScript then QBM.listScroll:HookScript("OnEnter",W);QBM.listScroll:HookScript("OnLeave",P)end
QBM.footerTxt=a.MakeClip(i,"",u,4,-248,nil,nil,-4)i:Hide();QBM.listWrap=i
local G=s("Frame",nil,C)G:SetSize(464,262);G:SetPoint(b,C,b,8,-72)local U=a.MakeCard(G,464,233,0,0,{0.043,0.051,0.078,0.98},p.stoneBorder)local d=s("Frame",nil,U)d:SetSize(g,j);d:SetPoint(b,U,b,1,-1)d:EnableMouse(true)if d.EnableMouseWheel then d:EnableMouseWheel(true)end
if d.SetClipsChildren then d:SetClipsChildren(true)end
local q=nil
local function M()if q then q=nil;d:SetScript("OnUpdate",nil)end
end
local function aa()if not q then M();return end
if type(IsMouseButtonDown)=="function"then
local b,a=pcall(IsMouseButtonDown,"LeftButton")if b and not l(a)and not a then M();return end
end
local a,b=Z()if not a or not b then return end
if a==q.lastX and b==q.lastY then return end
q.lastX,q.lastY=a,b
local c=QBM.mapZoom or 1
QBM.panX=h(q.panX-(a-q.x),0,k(0,g*(c-1)))QBM.panY=h(q.panY+(b-q.y),0,k(0,j*(c-1)))E()aH()end
d:SetScript("OnMouseWheel",function(_,a)local b,c=aF()QBM.ZoomBy(((a or 0)>0)and O or-O,b,c)end)d:SetScript("OnMouseDown",function(_,c)if c~="LeftButton"then return end
if QBM.clusterPopOpen then QBM.CloseClusterPicker()end
if(QBM.mapZoom or 1)<=r+0.01 then return end
local a,b=Z()if not a or not b then return end
q={x=a,y=b,lastX=a,lastY=b,panX=QBM.panX or 0,panY=QBM.panY or 0}d:SetScript("OnUpdate",aa)end)d:SetScript("OnMouseUp",M)d:SetScript("OnHide",M)QBM._stopMapDrag=M
local D=s("Frame",nil,d)D:SetSize(g,j);D:SetPoint(b,d,b,0,0)if D.SetClipsChildren then D:SetClipsChildren(true)end
QBM.tileHost=D
local Rf=D:CreateTexture(nil,"BACKGROUND",nil,-1)
Rf:SetTexture("Interface\\AddOns\\WildSummons\\Media\\mini_azeroth.tga")
if Rf.SetTexCoord then Rf:SetTexCoord(0.06,0.94,0.10,0.88)end
ap(Rf,D)QBM.fallbackMapTex=Rf
QBM.fallbackLabels={a.MakeLabel(d,"|cff5c6b80Kalimdor|r",u,8,-6),a.MakeLabel(d,"|cff5c6b80Eastern Kingdoms|r",u,362,-6),}local _={0.02,0.02,0.05,0.78}QBM.pins={}for l=1,N do
local a=s("Button",nil,d)a:SetSize(24,24);a:RegisterForClicks("LeftButtonUp","RightButtonUp")local e=s("Frame",nil,a,F)ap(e,a);m.PaintBackdrop(e,ag,p.slateBorder,"pill")local c=e:CreateTexture(nil,"BACKGROUND",nil,-1)c:SetTexture("Interface\\Cooldown\\star4")if c.SetBlendMode then c:SetBlendMode("ADD")end
if c.SetVertexColor then c:SetVertexColor(0.486,0.42,1.0,0.16)end
c:SetSize(38,38);c:SetPoint(B,e,B,0,0)local h=e:CreateTexture(nil,"ARTWORK")h:SetTexture(m.ASSETS.logo64);h:SetSize(18,18);h:SetPoint(B,e,B,0,0)local i=a:CreateTexture(nil,"BACKGROUND",nil,-2)if m.SetSolid then m.SetSolid(i,_)end
local f=s("Frame",nil,a,F)f:SetSize(38,14);f:SetPoint("TOP",a,"BOTTOM",0,-1)m.PaintBackdrop(f,T,p.voidPurpleLight,"pill")i:SetPoint(b,f,b,1,-1);i:SetPoint(A,f,A,1,-2)local j=f:CreateFontString(nil,"OVERLAY",v);j:SetPoint(B,0,0)local g=s("Frame",nil,a,F)g:SetSize(15,12);g:SetPoint(z,a,z,5,4)m.PaintBackdrop(g,ay,p.runeLavender,"pill")local k=g:CreateFontString(nil,"OVERLAY",v);k:SetPoint(B,0,0)a.ring,a.icon,a.glow,a.pbg,a.ptxt,a.bbg,a.btxt=e,h,c,f,j,g,k
a._hoverGoal,a._hoverT,a._hoverBdHi=0,0,false
a:SetScript("OnClick",aL);a:SetScript("OnEnter",aM)a:SetScript("OnLeave",aN);a:SetScript("OnHide",y)a:Hide();QBM.pins[l]=a
end
local H=(L(d,"GetFrameLevel")or 1)+20
QBM.unmappedBtn=a.MakeBtn(d,"+0 other",66,18,ao,"subtle","Other Locations","Open list view for hubs outside the map.")QBM.unmappedBtn:SetPoint(A,d,A,-6,6)if QBM.unmappedBtn.SetFrameLevel then QBM.unmappedBtn:SetFrameLevel(H)end
QBM.unmappedBtn:Hide()QBM.zoomInBtn=a.MakeBtn(d,"+",22,20,function()QBM.ZoomBy(O)end,"default","Zoom In","Zoom in on the map (or scroll wheel).")QBM.zoomInBtn:SetPoint(z,d,z,-6,-6)if QBM.zoomInBtn.SetFrameLevel then QBM.zoomInBtn:SetFrameLevel(H)end
QBM.zoomOutBtn=a.MakeBtn(d,"-",22,20,function()QBM.ZoomBy(-O)end,"default","Zoom Out","Zoom out on the map.")QBM.zoomOutBtn:SetPoint(n,QBM.zoomInBtn,"LEFT",-3,0)if QBM.zoomOutBtn.SetFrameLevel then QBM.zoomOutBtn:SetFrameLevel(H)end
QBM.zoomResetBtn=a.MakeBtn(d,"1x",36,20,QBM.ResetMapZoom,"subtle","Reset Zoom","Return to full Azeroth view (1x).")QBM.zoomResetBtn:SetPoint(n,QBM.zoomOutBtn,"LEFT",-3,0)if QBM.zoomResetBtn.SetFrameLevel then QBM.zoomResetBtn:SetFrameLevel(H)end
QBM.zoomResetBtn:Hide()local f=s("Frame",nil,d,F)f:SetSize(248,86);f:EnableMouse(true)if f.SetFrameLevel then f:SetFrameLevel(H+10)end
m.ApplyPanelFrame(f,p.voidPurpleLight)f.title=a.MakeClip(f,"Pick a destination","GameFontNormalSmall",10,-7,nil,nil,-28)f.closeBtn=a.MakeBtn(f,"X",18,18,QBM.CloseClusterPicker,"danger","Close","Close hub picker.")f.closeBtn:SetPoint(z,f,z,-6,-5)f.rows={}for g=1,K do
local c=s("Button",nil,f,F)c:SetSize(232,24);c:SetPoint(b,f,b,8,-26-(g-1)*25)c:RegisterForClicks("LeftButtonUp","RightButtonUp");m.ApplyCard(c,false)local d=c:CreateTexture(nil,"OVERLAY",nil,1)d:SetTexture(m.WOW.questHl)if d.SetBlendMode then d:SetBlendMode("ADD")end
d:SetPoint(b,c,b,2,-2);d:SetPoint(A,c,A,-2,2);d:Hide()c.hl=d
local e=c:CreateTexture(nil,"OVERLAY",nil,2)e:SetSize(6,6);e:SetPoint("LEFT",c,"LEFT",8,0);c.dot=e
c.priceTxt=c:CreateFontString(nil,"OVERLAY",v)c.priceTxt:SetPoint(n,c,n,-8,0)c.nameTxt=a.MakeClip(c,"",v,19,nil,c.priceTxt,"LEFT",-6)c:SetScript("OnClick",aP)c:SetScript("OnEnter",aQ)c:SetScript("OnLeave",aR)c:SetScript("OnHide",aS)c:Hide();f.rows[g]=c
end
f.moreBtn=a.MakeBtn(f,"View all in List",232,18,ao,"subtle","View all in List","Open list view for all hubs in this cluster.")f.moreBtn:SetPoint(b,f,b,8,-26);f.moreBtn:Hide()f:Hide();QBM.clusterPop=f
local o=a.MakeCard(G,464,27,0,-235,p.bannerBg,p.stoneBorder)o.line1=a.MakeClip(o,"Select a hub pin on the map",v,8,-2,nil,nil,-148)o.line2=a.MakeClip(o,"",u,8,-14,nil,nil,-148)o.drvBtn=a.MakeBtn(o,"Drivers",52,21,aO,"default","View Drivers","Open full driver list for this hub.")o.drvBtn:SetPoint(n,o,n,-90,0)o.actBtn=a.MakeBtn(o,"Select",80,21,an,"subtle","Book","Quick Ride or normal booking.")o.actBtn:SetPoint(n,o,n,-5,0)QBM.strip,QBM.canvas=o,d
E()G:Hide();QBM.mapWrap=G
local e=a.MakeCard(C,380,112,50,-184,p.obsidian,p.voidPurpleLight)m.ApplyPanelFrame(e,p.voidPurpleLight)if C.GetFrameLevel and e.SetFrameLevel then e:SetFrameLevel((L(C,"GetFrameLevel")or 1)+12)end
e.title=a.MakeClip(e,"|cffe8eef7No active summon locations yet|r","GameFontNormal",12,-10,nil,nil,-12)a.MakeClip(e,"|cff8294a9Broadcast a ride request bounty to Warlocks on your network:|r",u,12,-28,nil,nil,-12)a.MakeLabel(e,"Dest:",v,12,-52)local w=a.MakeBox(e,186,22);w:SetPoint(b,e,b,50,-47);w:SetText("Orgrimmar");QBM.reqDestBox=w
a.MakeLabel(e,"Price:",v,246,-52)local x=a.MakeBox(e,80,22);x:SetPoint(b,e,b,288,-47);x:SetText("1g");QBM.reqPriceBox=x
local function V()local b=OS.Sanitize(w:GetText(),40);if b==""then b="Orgrimmar"end
local a=OS.ParseMoney(OS.Sanitize(x:GetText(),24));if a<=0 then a=10000 end
if w.ClearFocus then pcall(w.ClearFocus,w)end
if x.ClearFocus then pcall(x.ClearFocus,x)end
if OS.Rider and OS.Rider.RequestRideBounty then
local d,c=OS.Rider.RequestRideBounty(b,a)if not d and c then OS.Print("Request a Ride failed: "..S(c,"invalid"))end
end
t(true)end
local function Y(a)if a.ClearFocus then a:ClearFocus()end V()end
w:SetScript("OnEnterPressed",Y);x:SetScript("OnEnterPressed",Y)QBM.reqSubmitBtn=a.MakeBtn(e,"Request a Ride",156,24,V,"primary","Request a Ride","Broadcast a ride bounty so nearby Warlocks can offer a summon.")QBM.reqSubmitBtn:SetPoint(b,e,b,12,-78)local ab=a.MakeBtn(e,"Refresh",82,24,function()if OS.AdapterHost and OS.AdapterHost.PingAll then OS.AdapterHost.PingAll()end
t(true)end,"default","Refresh Networks","Ping active networks for drivers (20s cooldown).")ab:SetPoint("LEFT",QBM.reqSubmitBtn,n,8,0)local I=a.MakeCard(e,356,32,12,-110,p.bannerBg,p.voidPurpleLight)e.cancelBtn=a.MakeBtn(I,"Cancel",60,20,function()if OS.Rider and OS.Rider.CancelRideBounty then OS.Rider.CancelRideBounty("cancel")end
t(true)end,"danger","Cancel Request","Cancel your active ride bounty request.")e.cancelBtn:SetPoint(n,I,n,-6,0)e.bountyTxt=a.MakeClip(I,"",v,8,nil,e.cancelBtn,"LEFT",-6)I:Hide();e.bountyBar=I;QBM.reqCancelBtn=e.cancelBtn;e:Hide();QBM.reqCard=e
end
function QBM.SetTopOffset(d)local a=e(d,-72)if QBM._lastTopY==a then return end
QBM._lastTopY=a
local c=(QBM.listWrap and QBM.listWrap.GetParent)and QBM.listWrap:GetParent()or nil
if not c then return end
if QBM.listWrap then QBM.listWrap:ClearAllPoints();QBM.listWrap:SetPoint(b,c,b,8,a)end
if QBM.mapWrap then QBM.mapWrap:ClearAllPoints();QBM.mapWrap:SetPoint(b,c,b,8,a)end
if QBM.reqCard then QBM.reqCard:ClearAllPoints();QBM.reqCard:SetPoint(b,c,b,50,a-56)end
end
function QBM.HideAll()QBM.hovering,QBM.dirty=false,false
QBM.CloseClusterPicker()if QBM._stopMapDrag then QBM._stopMapDrag()end
QBM.mapZoom,QBM.panX,QBM.panY=1,0,0
if QBM.tileHost then E()end
if QBM.listWrap then QBM.listWrap:Hide()end
if QBM.listScroll then QBM.listScroll:Hide()end
if QBM.mapWrap then QBM.mapWrap:Hide()end
if QBM.reqCard then QBM.reqCard:Hide()end
if QBM.pins then for a=1,#QBM.pins do y(QBM.pins[a])end end
end
function QBM.Refresh(i,v,P)if not QBM.built then return nil,nil end
if i~="qb_list"and i~="qb_map"then QBM.HideAll();return nil,nil end
local s=QBM.listWrap
if QBM.hovering and s and type(s.IsMouseOver)=="function"and not s:IsMouseOver()then QBM.hovering=false end
if not P and i=="qb_list"and s and s:IsShown()and QBM.hovering and not(QBM.reqCard and QBM.reqCard:IsShown())then
QBM.dirty=true;return QBM.lastLoc,QBM.lastMeta
end
if P then QBM.dirty=false end
local l,D,C=OS.UITheme,OS.MainWindow,OS.AdapterHost and OS.AdapterHost.GetDriversVersion
local q=l.PALETTE
local S,O=(type(C)=="function")and C()or nil,v or""local F=h(QBM.mapZoom or 1,r,x)local I=(i=="qb_map")and p(F*100+0.5)or 100
local Q=(type(OS.Epoch)=="function")and OS.Epoch()or 0
local R=(type(OS.CurrentHour)=="function")and OS.CurrentHour()or 0
local L=(type(OS.PlayerFaction)=="function")and OS.PlayerFaction()or""local M=(type(OS.Key)=="function"and type(OS.PlayerName)=="function")and OS.Key(OS.PlayerName())or""local a,e,n,t,z=QBM._cache,nil,nil,nil,nil
if S~=nil and a and a.ver==S and a.mode==i and a.filter==O and a.zoomKey==I and a.hour==R and a.faction==L and a.selfKey==M and(not a.nextCdExp or Q<a.nextCdExp)then
e,n,t,z=a.locs,a.meta,a.clusters,a.unmapped
else
e,n=OS.Rider.GetQuickBookLocations({filter=v})if i=="qb_map"then
local c,d={},{}for a=1,#e do
local b=e[a]if type(b.drivers)=="table"then
for e=1,#b.drivers do
local a=b.drivers[e]if a and a.mapID and a.mapID>0 and a.x and a.y and(a.x~=0 or a.y~=0)then
local e,f=QBM.ProjectToCroppedAzeroth(a.mapID,a.x,a.y)if e and f then c[b],d[b]=e,f;break end
end
end
end
end
t,z=QBM.ComputeClusters(e,g*F,j*F,c,d)end
local a,b=nil,OS.db and OS.db.rider and OS.db.rider.freeCooldown
if type(b)=="table"then
for _,b in pairs(b)do
if type(b)=="number"and b>Q and(not a or b<a)then a=b end
end
end
local c=(type(C)=="function")and C()or nil
QBM._cache=(c~=nil)and{ver=c,mode=i,filter=O,zoomKey=I,hour=R,faction=L,selfKey=M,nextCdExp=a,locs=e,meta=n,clusters=t,unmapped=z}or nil
end
if i=="qb_map"then QBM._lastClusters=t end
QBM.lastMeta=n
local u,f=D.selectedLocationKey,nil
for a=1,#e do if e[a].key==u then f=e[a];break end end
if not f and u then D.selectedLocationKey=nil end
QBM.lastLoc=f
local A=OS.InCombat()if i=="qb_list"then
QBM.CloseClusterPicker()c(QBM.mapWrap,false);c(s,true)local f=o(D.qbScrollOffset or 0,k(0,#e-J))D.qbScrollOffset=f
local a=(#e==0)if QBM.colHdrs and QBM._colHdrsShown~=(not a)then
QBM._colHdrsShown=not a
for b=1,#QBM.colHdrs do c(QBM.colHdrs[b],not a)end
end
if a then ak(v)else c(QBM.reqCard,false)end
local g=(QBM.listScroll and QBM.listScroll:Update(f,J,#e))and 452 or 464
for h=1,J do
local a,b=QBM.rows[h],e[f+h]if b then
if a._lastW~=g then a._lastW=g;a:SetWidth(g)end
local e,j,f=Y(b)f=(b.key==u)local h,i=f and q.cardSelected or q.cardBg,(f or b.qrAvailable)and e or q.stoneBorder
if a._lastBg~=h or a._lastBd~=i then a._lastBg,a._lastBd=h,i;l.PaintBackdrop(a,h,i)end
if a._lastLoc~=b or a._lastCombat~=A then
a.loc,a._lastLoc,a._lastCombat=b,b,A
if a._lastDot~=e then a._lastDot=e;l.SetSolid(a.dot,e)end
d(a.nameTxt,"|cffe8eef7"..H(b.name,22).."|r")d(a.availTxt,aK(b))d(a.priceTxt,j..m(b.displayPrice,w(b)).."|r")aj(a.actBtn,b,A,l)end
c(a,true)else a.loc,a._lastLoc=nil,nil;c(a,false)end
end
local h,b=#e-(f+J),V()local i=a and""or(h>0 and("+"..h.." more (scroll wheel)")or(b and("|cff7c6bff"..G(b).."|r")or(n.totalLocations.." active locations · "..n.qrLocations.." Quick Ride")))d(QBM.footerTxt,i)elseif i=="qb_map"then
c(s,false);c(QBM.mapWrap,true)if not QBM.officialMapLoaded and not QBM.officialMapAttempted then QBM.officialMapAttempted=true;QBM.LoadOfficialMap()end
E()if#e==0 then ak(v)else c(QBM.reqCard,false)end
local x,C=QBM.panX or 0,QBM.panY or 0
local n=nil
for e=1,N do
local a,d=QBM.pins[e],t[e]if d then
local m=false
for a=1,#d.locations do if d.locations[a].key==u then m=true;n=d;break end end
local h,i=d.x-x,d.y-C
local r=(h>=-28 and h<=g+28 and i>=-28 and i<=j+28)local p=(a._lastCluster==d)a.cluster=d
if not(p and a._lastIsSel==m and a._lastX==h and a._lastY==i and a:IsShown()==r)then
a._lastCluster,a._lastIsSel=d,m
local g=d.primary
local j,n=Y(g)local f=m and 26 or 22
if a._baseSz~=f then
a._baseSz=f;a:SetSize(f,f)local b=a._hoverT or 0
local c=(f-4)*(1+b*0.18)a.icon:SetSize(c,c)if b>0 then a.glow:SetSize((f+14)+b*14,(f+14)+b*14)end
end
local e=m and q.runeLavender or j
if a._lastRingBd~=e then a._lastRingBd=e;l.PaintBackdrop(a.ring,ag,e)end
a._pbgBorder=e
if not a._hoverBdHi and a._lastPbgBd~=e then a._lastPbgBd=e;l.PaintBackdrop(a.pbg,T,e)end
if not p then
local f=aD(g.displayPrice,w(g))local e=n..f.."|r"if a._lastPriceTxt~=e then
a._lastPriceTxt=e;a.ptxt:SetText(e);a.pbg:SetWidth(k(30,o(58,#f*6+12)))end
local b=#d.locations
if a._lastClusterCount~=b then
a._lastClusterCount=b
if b>1 then a.btxt:SetText(tostring(b))end
c(a.bbg,b>1)end
end
if r then
if a._lastX~=h or a._lastY~=i then
if a._lastX~=nil and not p then y(a)end
a._lastX,a._lastY=h,i;a:ClearAllPoints();a:SetPoint(B,QBM.canvas,b,h,-i)end
c(a,true)else
y(a);c(a,false)end
end
else a.cluster,a._lastCluster,a._lastIsSel,a._lastX,a._lastY=nil,nil,nil,nil,nil;y(a);c(a,false)end
end
local p=#z
if QBM._lastUnmappedCount~=p then
QBM._lastUnmappedCount=p
if p>0 then d(QBM.unmappedBtn.text,"+"..p.." other")end
c(QBM.unmappedBtn,p>0)end
local a=QBM.clusterPop
if a and QBM.clusterPopOpen and n and#n.locations>1 then
local i,s=#n.locations,o(K,#n.locations)local t=i>K
d(a.title,"|cfff5c86bPick a destination ("..i..")|r")for f=1,K do
local b,e=a.rows[f],n.locations[f]if e then
local a,j=Y(e)local f=(e.key==u)local g=f and q.cardSelected or q.cardBg
local h=(f or e.qrAvailable)and a or q.stoneBorder
if b._lastBg~=g or b._lastBd~=h then b._lastBg,b._lastBd=g,h;l.PaintBackdrop(b,g,h)end
if b._lastDot~=a then b._lastDot=a;l.SetSolid(b.dot,a)end
b.loc=e
d(b.nameTxt,(f and"|cfff5c86b"or"|cffe8eef7")..e.name.."|r")local i=(e.qrAvailable and"QR "or"")..m(e.displayPrice,w(e))d(b.priceTxt,j..i.."|r")c(b,true)else b.loc=nil;c(b,false)end
end
if t then
d(a.moreBtn.text,"+"..(i-K).." more in List")a.moreBtn:ClearAllPoints();a.moreBtn:SetPoint(b,a,b,8,-26-s*25)c(a.moreBtn,true)else c(a.moreBtn,false)end
local f=28+s*25+(t and 21 or 4)if a._lastH~=f then a._lastH=f;a:SetHeight(f)end
local p,v=n.x-x,n.y-C
local e=(p>g*0.5)and(p-264)or(p+18)e=h(e,6,k(6,g-254))local r=h(v-16,28,k(28,j-f-6))if a._lastX~=e or a._lastY~=r then
a._lastX,a._lastY=e,r
a:ClearAllPoints();a:SetPoint(b,QBM.canvas,b,e,-r)end
c(a,true)else
QBM.CloseClusterPicker()end
local i=QBM.strip
if f then
d(i.line1,f.name.." · "..m(f.displayPrice,w(f)))d(i.line2,f.qrAvailable and("|cfff5c86bQuick Ride · "..f.qrCount.." open|r")or("|cff38bdf8"..(f.canBookNormal and"Normal list"or"Unavailable for instant book").."|r"))else
local a=V()d(i.line1,#e>0 and"Click a hub pin to select"or"No active locations yet")d(i.line2,a and("|cff7c6bff"..G(a).."|r")or(#e>0 and""or"Use Request a Ride above"))end
i.drvBtn.loc=f
if f then aj(i.actBtn,f,A,l);c(i.drvBtn,true)else i.actBtn.loc=nil;ab(i.actBtn,"Select pin","subtle",false,l);c(i.drvBtn,false)end
end
return f,n
end
