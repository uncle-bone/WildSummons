local _,OS=...local MM={alertActive=false,pulseElapsed=0}OS.MinimapButton=MM
local w,p,q,m,y,x,b,f=math.floor,math.rad,math.cos,math.sin,math.deg,math.atan2,type,pcall
local u,z=OS.Num,OS.Str
local a,i,j,h=false,nil,nil,0
local function r(a,c)if not a or b(a[c])~="function"then return nil end;local d,e=f(a[c],a);return d and OS.OptNum(e)or nil end
local function s()local a=r(Minimap,"GetWidth")or 140;return a>0 and(a/2+10)or 80 end
local function t(a,d)if not a or not Minimap then return end
OS.EnsureDB();local b,c=d or s(),p(u(OS.db.ui.minimapAngle,220))a:ClearAllPoints();a:SetPoint("CENTER",Minimap,"CENTER",q(c)*b,m(c)*b)end
local function o()local a=OS.AdapterHost;if not a or not a.CountOpenDrivers then return 0 end
local c=b(a.GetDriversVersion)=="function"and a.GetDriversVersion or nil
local d,e=c and c()or nil,b(OS.PlayerFaction)=="function"and OS.PlayerFaction()or""if d~=nil and i==d and j==e then return h end
local f=a.CountOpenDrivers();i,j,h=(c and c()or d),e,f;return f
end
local function k(g,f)local c=OS.Driver and OS.Driver.state~="closed"local a=(OS.Driver and b(OS.Driver.queue)=="table")and#OS.Driver.queue or 0
local h=OS.Rider and(OS.Rider.pendingInviteFrom~=nil or OS.Rider.pendingSummon==true)local e=(c and a>0)or(h and true or false)if f then return 0,0,a,c and true or false,e end
local d=(g or not(c and a>0))and o()or 0
return(c and a>0)and a or d,d,a,c and true or false,e
end
local function g(a,b,c,d)if not a or not a.SetBackdropBorderColor then return end
if a._osBdR==b and a._osBdG==c and a._osBdB==d and a._osBdA==1 then return end
a:SetBackdropBorderColor(b,c,d,1)a._osBdR,a._osBdG,a._osBdB,a._osBdA=b,c,d,1
end
local function d(a,e,c)if not a then return end
if not e then
if a._osLogoTex and a._osLogoTex.SetVertexColor then a._osLogoTex:SetVertexColor(1,1,1,1)end
g(a.badge,0.31,0.706,1)return
end
local b=c and(0.5+0.5*m(c*4))or 1
local d=0.85+0.15*b
if a._osLogoTex and a._osLogoTex.SetVertexColor then a._osLogoTex:SetVertexColor(d,d*0.96,1,1)end
if c==nil or a._badgeShown then g(a.badge,0.31+0.14*b,0.706+0.08*b,1)end
end
local function e(a,c)local b,e=c and true or false,MM.alertActive
MM.alertActive=b
if not a then return end
if not b or not a:IsShown()then
if a._pulseRunning then
a._pulseRunning,MM.pulseElapsed=false,0
if a.pulseDriver then a.pulseDriver:SetScript("OnUpdate",nil)end
d(a,false,nil)elseif e or a._pulseInit~=true then
a._pulseInit=true;d(a,false,nil)end
return
end
if a._pulseRunning then return end
a._pulseRunning,a._pulseInit=true,true
d(a,true,1)if a.pulseDriver then
if not a._pulseStep then
local b=0
a._pulseStep=function(_,c)b=b+(c or 0)if b<0.05 then return end
MM.pulseElapsed,b=MM.pulseElapsed+b,0
if not MM.alertActive or not a:IsShown()then a._pulseRunning=false;a.pulseDriver:SetScript("OnUpdate",nil);return end
d(a,true,MM.pulseElapsed)end
end
a.pulseDriver:SetScript("OnUpdate",a._pulseStep)end
end
function MM.ApplyVisibility()OS.EnsureDB()local a=OS.db.ui.showMinimap~=false
if not MM.button then return a end
if a then MM.button:Show();MM.Refresh()else MM.button:Hide();e(MM.button,MM.alertActive)end
return a
end
function MM.SetShown(a)OS.EnsureDB()OS.db.ui.showMinimap=a and true or false
return MM.ApplyVisibility()end
function MM.Toggle()OS.EnsureDB();return MM.SetShown(not(OS.db.ui.showMinimap~=false))end
function MM.Refresh()local a=MM.button
if not a then return end
if a.IsShown and not a:IsShown()then e(a,select(5,k(false,true)));return end
local c,_,g,f,b=k()if a.badge and a.badgeText then
if c>0 then
local d=c>99 and"99+"or tostring(c)if a._lastBadgeText~=d then a.badgeText:SetText(d);a._lastBadgeText=d end
local b=(f and g>0)and true or false
if a._lastBadgeDriveQ~=b and a.badge.SetBackdropColor then
a._lastBadgeDriveQ=b
a.badge:SetBackdropColor(b and 0.12 or 0.055,b and 0.32 or 0.086,b and 0.5 or 0.125,1)
if a.badge.SetBackdropBorderColor then a.badge:SetBackdropBorderColor(b and 0.961 or 0.31,b and 0.784 or 0.706,b and 0.42 or 1,1)end end
if not a._badgeShown then a.badge:Show();a._badgeShown=true end
else
if a._lastBadgeText~=""then a.badgeText:SetText("");a._lastBadgeText=""end
if a._badgeShown~=false then a.badge:Hide();a._badgeShown=false end
end
end
e(a,b)end
local function l(c,g,h,d,i,j,b,e,f)local a=c:CreateTexture(nil,g,nil,h);a:SetTexture(d);a:SetSize(i,j);a:SetPoint(b,c,b,e or 0,f or 0);return a end
function MM.Create()if MM.button or b(CreateFrame)~="function"then return MM.button end
local q=Minimap or UIParent
if not q then return nil end
local a=CreateFrame("Button","WildSummonsMinimapButton",q)local u,o=OS.UITheme,OS.UITheme.WOW
a:SetSize(32,32);a:SetFrameStrata("FULLSCREEN");a:SetMovable(true)if a.SetClampedToScreen then a:SetClampedToScreen(true)end
a:RegisterForClicks("LeftButtonUp","RightButtonUp");a:RegisterForDrag("LeftButton")a._osMmBg=l(a,"BACKGROUND",-1,o.mmButton,32,32,"CENTER")local g=l(a,"OVERLAY",1,o.mmRing,44,44,"CENTER");if g.SetBlendMode then g:SetBlendMode("ADD")end;if g.SetVertexColor then g:SetVertexColor(.31,.706,1,.85)end;g:Hide();a._osMmHl=g
local c=CreateFrame("Frame",nil,a,"BackdropTemplate")c:SetSize(20,15);c:SetPoint("BOTTOMRIGHT",a,"BOTTOMRIGHT",2,-1)u.PaintBackdrop(c,{0.055,0.086,0.125,1},{0.31,0.706,1,1},"pill")local m=c:CreateFontString(nil,"OVERLAY","GameFontHighlightSmall")m:SetPoint("CENTER",0,0);if u.StyleText then u.StyleText(m,"displaySemi",10)end m:SetText("");c:Hide()a.badge,a.badgeText,a.pulseDriver=c,m,CreateFrame("Frame",nil,a)u.ApplyMinimapLogo(a)a:SetScript("OnClick",function(_,b)local a=OS.MainWindow
if not a then return end
if b=="RightButton"then if a.ShowTab then a.ShowTab("settings")end
elseif a.Toggle then a.Toggle()end
end)local h,i,n,j=nil,nil,nil,nil
local function v(l)if not Minimap or b(GetCursorPosition)~="function"then return end
local m,a,c=f(GetCursorPosition);if not m then return end
a,c=OS.OptNum(a),OS.OptNum(c);if not a or not c or(a==h and c==i)then return end
h,i=a,c
local k,d,e=false,nil,nil;if b(Minimap.GetCenter)=="function"then k,d,e=f(Minimap.GetCenter,Minimap)end
d,e=k and OS.OptNum(d)or nil,k and OS.OptNum(e)or nil
local g=r(Minimap,"GetEffectiveScale")or 1;if g<=0 then g=1 end
if d and e then
local b=w(y(x((c/g)-e,(a/g)-d))*2+0.5)*0.5;if b==j then return end
j=b;OS.EnsureDB();OS.db.ui.minimapAngle=b;t(l,n)end
end
local function p(a)a:SetScript("OnUpdate",nil);h,i,n,j=nil,nil,nil,nil end
a:SetScript("OnDragStart",function(a)n,h,i,j=s(),nil,nil,nil;a:SetScript("OnUpdate",v)end)a:SetScript("OnDragStop",p)a:SetScript("OnHide",function(a)p(a)if a._osMmHl then a._osMmHl:Hide()end
if GameTooltip and GameTooltip.IsOwned then
local c,b=f(GameTooltip.IsOwned,GameTooltip,a)if c and not OS.IsSecret(b)and b and GameTooltip.Hide then GameTooltip:Hide()end
end
if a._pulseRunning then
a._pulseRunning,MM.pulseElapsed=false,0
if a.pulseDriver then a.pulseDriver:SetScript("OnUpdate",nil)end
d(a,false,nil)end
end)a:SetScript("OnShow",function(a)if MM.alertActive then e(a,true)end end)a:SetScript("OnEnter",function(a)if a._osMmHl then a._osMmHl:Show()end
if not GameTooltip then return end
local _,b,d,c=k(true)GameTooltip:SetOwner(a,"ANCHOR_LEFT")GameTooltip:AddLine("WildSummons v"..OS.VERSION,0.31,0.706,1)if c then GameTooltip:AddLine("Driving: "..z(OS.Driver.state,"open").." (Queue: "..d..")",0.91,0.933,0.969)end
GameTooltip:AddLine("Open drivers: "..b,1,1,1)GameTooltip:AddLine("Left-click: Toggle window",0.51,0.58,0.663)GameTooltip:AddLine("Right-click: Settings",0.51,0.58,0.663)GameTooltip:AddLine("Drag: Move icon",0.51,0.58,0.663)GameTooltip:Show()end)a:SetScript("OnLeave",function(a)if a._osMmHl then a._osMmHl:Hide()end if GameTooltip then GameTooltip:Hide()end end)t(a)MM.button=a
MM.ApplyVisibility()return a
end
local function n()a=false;MM.Refresh()end
local function c()if a then return end
if not MM.button or(MM.button.IsShown and not MM.button:IsShown())then return end
local c=OS.Driver and OS.Driver.state~="closed"if c and b(OS.Driver.queue)=="table"and#OS.Driver.queue>0 then return end
a=true;OS.After(c and 0.2 or 1.0,n)end
OS.On("DRIVERS_CHANGED",c)OS.On("DRIVER_CHANGED",MM.Refresh)OS.On("RIDER_CHANGED",MM.Refresh)OS.On("DB_READY",MM.ApplyVisibility)OS.RegisterEvent("PLAYER_LOGIN",MM.Create)
