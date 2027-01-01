local _,a=...local b={}a.StepBar=b
local c,d,e=math.floor,math.max,math.sin
b.RIDER_LABELS={"Requested","Join","Accept","Pay","Done"}b.DRIVER_LABELS={"Request","Join","Summon","Pay","Finish"}local f={bgFile="Interface\\Buttons\\WHITE8X8"}local g={purple={tint={.31,.706,1,1},glow={.31,.706,1,.45},caption={.961,.784,.42,1},act={.22,.52,.84,1}},green={tint={.4,.87,.62,1},glow={.4,.87,.62,.45},caption={.8,.97,.86,1},act={.28,.68,.48,1}}}local h={w={.97,.985,1,1},dl={.4,.87,.62,1},al={.31,.706,1,1},mn={.51,.58,.663,1},ml={.41,.49,.585,.95},da={.18,.5,.36,1},dr={.4,.87,.62,1},ar={.72,.85,1,1},ma={.1,.15,.22,1},mr={.25,.33,.45,.95}}local function i(s)return s~=nil and s~=false and s~=""end
local function j(s)return type(s)=="string"and s:lower()or""end
local function k(s)if type(s)=="string"then local t=s:lower()if g[t]then return t,g[t]end end
return"purple",g.purple end
local function l(s,t)s:SetTextColor(t[1],t[2],t[3],t[4]or 1)end
local function m(s,t)if s and s.SetVertexColor then s:SetVertexColor(t[1],t[2],t[3],t[4]or 1)end end
local function n(s,t)if s then if t then s:Show()else s:Hide()end end end
local function o(s,t,u,v,w,x,y)if s.SetShadowColor then s:SetShadowColor(t,u,v,w)end
if s.SetShadowOffset then s:SetShadowOffset(x,y)end end
function b.ComputeProgress(s,t)local u,v=c(tonumber(t)or 5),c(tonumber(s)or 0)if u<=1 then return v>=1 and 1 or 0 end
if v<=0 then return 0 end
local w=(v-1)/(u-1)return w>1 and 1 or w end
function b.RiderStep(s,t,u)if type(s)~="table"then return 0,""end
local v,w=j(s.stage),c(tonumber(s.price)or 0)if v=="done"then return 5,"Done - finish"elseif v=="paid"then return 5,"Paid - thank & leave"elseif v=="arrived"then return w<=0 and 5 or 4,w<=0 and"Free ride - thank & leave"or"Pay summoner via trade"elseif i(u)then return 3,"Accept summon popup"elseif v=="summon_accepted"then return 3,"Teleporting to destination"elseif v=="portal"then return 3,"Portal open - waiting clickers"elseif v=="summoning"then return 3,"Warlock casting summon"elseif v=="failed"then return 3,"Summon failed - waiting retry"elseif i(t)then return 2,"Accept group invite"elseif v=="ingroup"then return 2,"In group - waiting for summon"elseif v=="invited"then return 2,"Invite sent - join group"elseif v=="accepted"then return 2,"Accepted - waiting invite"end
return 1,"Summon requested"end
function b.DriverStep(s,t)if type(s)~="table"then return 0,""end
local u,v=j(s.stage),c(tonumber(s.price)or 0)local w=type(t)=="table"and t.open and t.reqId~=nil and s.id~=nil and t.reqId==s.id
if u=="paid"then return 5,"Paid - click Thank & Finish"elseif u=="arrived"and v<=0 then return 5,(s.isQuickRide or s.adapterId=="sumunion"or s.adapterId=="wyft")and"Free ride - click Finish"or"Arrived - click Finish"elseif w then return 4,"Trading - verify & confirm"elseif u=="arrived"then return 4,"Waiting for trade & payment"elseif u=="summon_accepted"then return 3,"Rider accepted - teleporting"elseif u=="portal"then return 3,"Portal up - waiting accept"elseif u=="summoning"then return 3,"Casting - crew click portal"elseif u=="joined"then return 3,"In group - click Summon"elseif u=="invited"then return 2,"Invited - waiting to join"elseif u=="accepted"then return 2,"Accepted - click Invite"end
return 1,"Request received"end
local function p(s)if type(s.IsVisible)=="function"then return s:IsVisible()and true or false end
return not s.IsShown or s:IsShown()end
local function q(s,t)local u=type(t)=="number"and t>0 and t or s._width
local v,w,x,y=s._height,s._stepCount,s._pillSize,s._compact
local z,A=y and 12 or 18,y and 7 or 10
s._width=u
s:SetSize(u,v)local B=c(x/2)local C=y and B+2 or d(B+6,math.min(34,c(u/(w*2))))local D,E=d(1,u-2*C),y and-c(v/2)or-(B+5)s._trackSpan,s._lastFillW=D,nil
s.trackMid:ClearAllPoints()s.trackMid:SetPoint("LEFT",s,"TOPLEFT",C,E)s.trackMid:SetSize(D,d(4,z-4))if s.classicTrackBg then s.classicTrackBg:ClearAllPoints()s.classicTrackBg:SetPoint("TOPLEFT",s.trackMid,"TOPLEFT",-2,2)s.classicTrackBg:SetPoint("BOTTOMRIGHT",s.trackMid,"BOTTOMRIGHT",2,-2)end
s.trackFill:ClearAllPoints()s.trackFill:SetPoint("LEFT",s,"TOPLEFT",C,E)s.trackFill:SetHeight(A)local F=w>1 and D/(w-1)or 0
for G=1,w do local H=s.nodes[G]if H then local I=H.state=="active"and x+(y and 4 or 6)or x
H:ClearAllPoints()H:SetPoint("CENTER",s,"TOPLEFT",C+F*(G-1),E)H:SetSize(I,I)end end end
local function r(s,t,u,v,w)s:SetSize(v=="active"and u or t,v=="active"and u or t)if v=="done"then m(s.art,h.da)m(s.ring,h.dr)l(s.num,h.w)if s.label then l(s.label,h.dl)end
s.glow:Hide()elseif v=="active"then m(s.art,w.act)m(s.ring,h.ar)l(s.num,h.w)if s.label then l(s.label,h.al)end
m(s.glow,w.glow)s.glow:Show()else m(s.art,h.ma)m(s.ring,h.mr)l(s.num,h.mn)if s.label then l(s.label,h.ml)end
s.glow:Hide()end
o(s.num,0,0,0,.95,1,-1)end
function b.Create(s,t,u,v)if type(CreateFrame)~="function"then return nil end
local w=type(t)=="number"and t>0 and t or 280
local x,y=type(u)=="number"and u>=2 and c(u)or 5,v and true or false
local z,A,B=y and 34 or 58,y and 22 or 28,a.UITheme.WOW
local C=CreateFrame("Frame",nil,s or UIParent)C._width,C._height,C._stepCount,C._compact,C._pillSize=w,z,x,y,A
C._pulseT,C._pulseRunning,C.currentStep,C.progress,C.accent,C.captionText,C.nodes=0,false,0,0,"purple","",{}C:EnableMouse(false)local D=CreateFrame("Frame",nil,C,"BackdropTemplate")if D.EnableMouse then D:EnableMouse(false)end
if D.SetFrameLevel and C.GetFrameLevel then D:SetFrameLevel((C:GetFrameLevel()or 1)+1)end
if D.SetBackdrop then D:SetBackdrop(f)if D.SetBackdropColor then D:SetBackdropColor(.031,.039,.055,.55)end if D.SetBackdropBorderColor then D:SetBackdropBorderColor(.31,.706,1,.35)end end
C.classicTrackBg=D
local E=C:CreateTexture(nil,"BACKGROUND",nil,1)E:SetTexture(B.statusBar)m(E,{.055,.086,.125,1})C.trackMid=E
local F=C:CreateTexture(nil,"ARTWORK",nil,0)F:SetTexture(B.statusBar)C.trackFill=F
local G=C:CreateTexture(nil,"ARTWORK",nil,2)G:SetTexture(a.UITheme.MEDIA_TEX.ring)G:SetBlendMode("ADD")G:SetSize(y and 16 or 22,y and 16 or 22)G:SetPoint("CENTER",F,"RIGHT",0,0)C.trackTip=G
local H=C:CreateFontString(nil,"OVERLAY","GameFontHighlightSmall")H:SetPoint("BOTTOMLEFT",C,"TOPLEFT",0,2)H:SetPoint("BOTTOMRIGHT",C,"TOPRIGHT",0,2)H:SetJustifyH("LEFT")H:SetWordWrap(false)if a.UITheme.StyleText then a.UITheme.StyleText(H,"bodySemi",y and 10 or 11)end C.caption=H
local I,J=C:GetFrameLevel()or 1,y and"GameFontNormalSmall"or"GameFontNormal"for K=1,x do local L=CreateFrame("Frame",nil,C)L:EnableMouse(false)L:SetFrameLevel(I+2)local M=L:CreateTexture(nil,"BACKGROUND",nil,-1)M:SetPoint("CENTER",L,"CENTER",0,0)M:SetSize(A+16,A+16)M:SetTexture(a.UITheme.MEDIA_TEX.glow)M:SetBlendMode("ADD")L.glow=M
local N=L:CreateTexture(nil,"ARTWORK",nil,0)N:SetTexture(B.mmBg)N:SetPoint("TOPLEFT",L,"TOPLEFT",0,0)N:SetPoint("BOTTOMRIGHT",L,"BOTTOMRIGHT",0,0)L.art=N
local O=L:CreateTexture(nil,"ARTWORK",nil,2)O:SetTexture(B.goldRing)O:SetPoint("TOPLEFT",L,"TOPLEFT",-2,2)O:SetPoint("BOTTOMRIGHT",L,"BOTTOMRIGHT",2,-2)L.ring=O
local P=L:CreateFontString(nil,"OVERLAY",J)P:SetPoint("CENTER",L,"CENTER",0,0)P:SetText(tostring(K))if a.UITheme.StyleText then a.UITheme.StyleText(P,"displaySemi",y and 11 or 13)end L.num=P
if not y then local Q=L:CreateFontString(nil,"OVERLAY","GameFontHighlightSmall")Q:SetPoint("TOP",L,"BOTTOM",0,-4)Q:SetJustifyH("CENTER")Q:SetWordWrap(false)Q:SetText("")if a.UITheme.StyleText then a.UITheme.StyleText(Q,"bodySemi",y and 9 or 10)end L.label=Q end
C.nodes[K]=L end
local K=0
local function L()if C._pulseRunning then C._pulseRunning,K=false,0
C:SetScript("OnUpdate",nil)end end
local function M(_,O)if not p(C)then L()return end
K=K+(type(O)=="number"and O>0 and O<.25 and O or .016)if K<.05 then return end
C._pulseT,K=C._pulseT+K,0
local P=C.nodes[C.currentStep]if P and P.glow then P.glow:SetAlpha(.52+e(C._pulseT*3.6)*.2)end end
local function N()if C.currentStep>0 and p(C)then if not C._pulseRunning then C._pulseRunning,K=true,.05
C:SetScript("OnUpdate",M)end
else L()end end
C.Layout=function(O,P)q(O,P)if O.progress>0 then local Q=d(1,O._trackSpan*O.progress)O._lastFillW=Q
O.trackFill:SetWidth(Q)O.trackFill:SetTexCoord(0,d(.05,O.progress),0,1)end end
C.SetState=function(O,P,Q,R,S)local T,U=c(tonumber(P)or 0),O._stepCount
if T<0 then T=0 elseif T>U then T=U end
local V,W=k(R)local X=b.ComputeProgress(T,U)O.currentStep,O.progress,O.accent=T,X,V
if O._lastFillAccent~=V then O._lastFillAccent=V
m(O.trackFill,W.tint)O.trackTip:SetVertexColor(W.tint[1],W.tint[2],W.tint[3],.9)end
if X>0 then local Y=d(1,O._trackSpan*X)if O._lastFillW~=Y or O._lastProgress~=X then O._lastFillW,O._lastProgress=Y,X
O.trackFill:SetWidth(Y)O.trackFill:SetTexCoord(0,d(.05,X),0,1)end
if not O._fillShown then O._fillShown=true
O.trackFill:Show()end
local Z=X<1
if O._tipShown~=Z then O._tipShown=Z
n(O.trackTip,Z)end
else O._lastProgress,O._lastFillW=0,0
if O._fillShown~=false then O._fillShown=false
O.trackFill:Hide()end
if O._tipShown~=false then O._tipShown=false
O.trackTip:Hide()end end
local Y,Z=type(Q)=="table",O._pillSize+(O._compact and 4 or 6)for g=1,U do local h=O.nodes[g]if h then if Y and h.label then local i=Q[g]or""if h._lastLabel~=i then h._lastLabel=i
h.label:SetText(i)end end
local i=T>0 and g<T and"done"or T>0 and g==T and"active"or"upcoming"if h._lastState~=i or i=="active"and h._lastAccent~=V then h._lastState,h._lastAccent,h.state=i,V,i
r(h,O._pillSize,Z,i,W)end end end
N()local g=type(S)=="string"and S or""O.captionText=g
if g~=""then if O._lastCaption~=g then O._lastCaption=g
O.caption:SetText(g)end
if O._lastCapAccent~=V then O._lastCapAccent=V
l(O.caption,W.caption)end
if not O._capShown then O._capShown=true
O.caption:Show()end
else if O._lastCaption~=""then O._lastCaption=""O.caption:SetText("")end
if O._capShown~=false then O._capShown=false
O.caption:Hide()end end end
C:HookScript("OnShow",N)C:HookScript("OnHide",L)q(C,w)return C end