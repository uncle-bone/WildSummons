local _,OS=...
local UI={
activeTab="ride",rideMode="choose",driverScrollOffset=0,blockScrollOffset=0,queueScrollOffset=0,
selectedReqId=nil,selectedDriverKey=nil,blockRoleIdx=1,castButtonDirty=false,castScaleDirty=false,resizeMode=false,
hadActiveRide=false,lastReachTick=0,listHovering=false,listDirty=false,
}
OS.MainWindow=UI
local R,N,aC,ax,U,af=10,3,8,3,9,15
local am=698
local an={"","EU-PvE","EU-PvP","EU-RP","EU-RP-PvP","EU-HC","US-PvE","US-PvP","US-RP","US-RP-PvP","US-HC"}
local as,V={"both","driver","rider"},{"auto","raid","manual"}
local A=OS.UITheme
local Z,ao,C=A.PALETTE,A.PaintBackdrop,A.ApplyButtonStyle
local aD={0.220,0.741,0.973,0.7}
local T,aH,bz,FH,FN,bZ,aR="GameFontHighlightSmall","GameFontDisableSmall","GameFontNormalLarge","GameFontHighlight","GameFontNormal","GameFontNormalSmall","BackdropTemplate"
local TL,TR,BL,BR,LT,RT,CT,TP,BM="TOPLEFT","TOPRIGHT","BOTTOMLEFT","BOTTOMRIGHT","LEFT","RIGHT","CENTER","TOP","BOTTOM"
local Q,aS,a9,aT=math.floor,math.max,math.min,table.concat
local G,g,M,bm,O,aI,ba,FM,Tr=OS.AdapterHost,OS.Driver,OS.Rider,OS.Block,OS.Str,OS.Num,OS.Sanitize,OS.FormatMoney,OS.TruncUtf8
local aN,z,aU=OS.IsSecret,OS.EnsureDB,OS.RegisterEvent
local function E(f)return type(f)=="function"end
local function ag(t)return type(t)=="table"end
local function aV(s)return type(s)=="string"end
local function B(s)OS.Print(s)end
local function aj()return OS.InCombat()end
local function aE()return OS.IsRestricted()end
local function aY()return OS.IsTestMode()end
local function L()return OS.db and OS.db.driver end
local function ap()return OS.QuickBookMenu end
local function aJ(p,f)return p:CreateFontString(nil,"OVERLAY",f or T)end
local function Sh(f,a)if not f then return end;if a then if not f:IsShown()then f:Show()end else if f:IsShown()then f:Hide()end end end
local function ad()return UI.frame and UI.frame:IsShown()end
local function aK(b,d)if A.SetSummonButtonDim then A.SetSummonButtonDim(b,d)end end
local function W(b,a)if A.SetButtonAttention then A.SetButtonAttention(b,a)end end
local function J(f,a,r,x,y)f:SetPoint(a,r,a,x or 0,y or 0);return f end
local function P2(f,a,r,b,x,y)f:SetPoint(a,r,b,x or 0,y or 0);return f end
local function aL(f,m)if not f or not E(f[m])then return nil end;local a,v=pcall(f[m],f);return a and OS.OptNum(v)or nil end
local function bG()return(L()and L().autoInvite==false)and"Auto-invite must be enabled"or"Opt in to the Quick Ride pool (Free or 10s - 2g)."end
local function bu(a,d,e)
if not a then return end
local b=OS.IsQuickRideEligible()and not(L()and L().autoInvite==false)
local c=b and L()and L().acceptQuickRides==true
local f=(a._osLastCanQr~=b);a._osLastCanQr=b
if a.SetEnabled then a:SetEnabled(b)end
a.text:SetText(c and d or e);C(a,c and"gold"or"subtle",f)
end
local function a4(a,d,f,e,b)
if not a or not a.SetState then return end
local c=b or""
if a.currentStep==d and a.accent==e and a._osLastStep==d and a._osLastAccent==e and a._osLastCaption==c and a._osLastLabels==f then return end
a._osLastStep,a._osLastAccent,a._osLastCaption,a._osLastLabels=d,e,c,f;a:SetState(d,f,e,b)
end
local function bb()
local p=M.NextButtonPlan()
if p.kind=="summon"then M.AcceptPendingSummon()elseif p.kind=="invite"then M.AcceptPendingInvite()
elseif p.kind=="trade"then M.OpenTradeWithDriver()elseif p.kind=="thanks"then M.ThankAndLeave()end
end
local function aO(self)if self and self.StopMovingOrSizing then pcall(self.StopMovingOrSizing,self)end end
local function aA(f,a)if f.HookScript then f:HookScript("OnHide",a)else f:SetScript("OnHide",a)end end
local function aB(a,b,c,d,e)
UI.lastRidePlan=b;local t,s=c or"",d or""
if a._osLastTitle~=t then a._osLastTitle=t;a.text:SetText(t)end
if a.sub and a._osLastSub~=s then a._osLastSub=s;a.sub:SetText(s)end
aK(a,e and true or false)
end
local at
local function aa(a)if not a or not E(a.HasFocus)then return false end;local b,f=pcall(a.HasFocus,a);return b and not aN(f)and f and true or false end
local function ah(p,b,d,x,y,a)local c=aJ(p,d or T);J(c,a or TL,p,x,y);c:SetText(b or"");return c end
local function H(p,c,i,e,d,b,f,h)
local a=aJ(p,i or T)
if d~=nil then J(a,TL,p,e or 8,d);P2(a,TR,b or p,b and(f or TL)or TR,h or-8,b and 0 or d)
else J(a,LT,p,e or 8,0);P2(a,RT,b or p,b and(f or LT)or RT,h or-8,0)end
if a.SetWordWrap then a:SetWordWrap(false)end;if a.SetJustifyH then a:SetJustifyH(LT)end
a:SetText(c or"");return a
end
local function aq(p,w,h,x,y,a,b)local c=CreateFrame("Frame",nil,p,aR);c:SetSize(w,h);J(c,TL,p,x,y);ao(c,a or Z.cardBg,b or Z.stoneBorder);return c end
local function bA(w,a,c)
if not w then return end
w._osTipTitle,w._osTipBody=a,c
w:SetScript("OnEnter",function(self)
A.SetButtonHover(self,true)
if not GameTooltip or not self._osTipTitle then return end
local t=E(self._osTipTitle)and self._osTipTitle(self)or self._osTipTitle
local b=E(self._osTipBody)and self._osTipBody(self)or self._osTipBody
if not t or t==""then return end
GameTooltip:SetOwner(self,"ANCHOR_TOP");GameTooltip:AddLine(t,0.753,0.518,0.988)
if b and b~=""then GameTooltip:AddLine(b,0.85,0.88,0.94,true)end;GameTooltip:Show()
end)
w:SetScript("OnLeave",function(self)A.SetButtonHover(self,false);if GameTooltip then GameTooltip:Hide()end end)
w:SetScript("OnHide",function(self)
A.SetButtonHover(self,false)
if GameTooltip and E(GameTooltip.IsOwned)then local b,o=pcall(GameTooltip.IsOwned,GameTooltip,self);if b and not aN(o)and o then GameTooltip:Hide()end end
end)
end
local function I(p,c,w,h,d,a,f,i)
local b=CreateFrame("Button",nil,p,a=="tab"and nil or aR);b:SetSize(w,h)
local e=aJ(b,T);e:SetPoint(CT,0,0);e:SetText(c);b.text=e
if d then b:SetScript("OnClick",d)end;bA(b,f or c,i)
if a=="tab"then A.ApplyTab(b,false)else C(b,a or"default")end;return b
end
local function ai(p,w,h,a,r)
local b=CreateFrame("EditBox",nil,p,aR);b:SetSize(w,h);b:SetAutoFocus(false)
if b.SetFontObject then b:SetFontObject("ChatFontNormal")end;if b.SetTextInsets then b:SetTextInsets(6,6,2,2)end
ao(b,Z.inputBg,Z.stoneBorder)
local function c(s)if s.ClearFocus then s:ClearFocus()end end;b:SetScript("OnEscapePressed",function(s)s._osEsc=true;c(s);s._osEsc=nil;local f=r or(a and UI.RefreshSettings);if f then f()end end)
if a then local d;b:SetScript("OnEnterPressed",function(s)d=false;c(s);if not d then a(s)end end);b:SetScript("OnEditFocusLost",function(s)if s._osEsc then s._osEsc=nil;return end;d=true;a(s)end)end
return b
end
local ac={native="[|cff38bdf8OS|r]",wuber="[|cffa855f7W|r]",wyft="[|cff5fd4c8WY|r]",sumunion="[|cff34d399U|r]",chat="[|cff8294a9Chat|r]",whisper="[|cff8294a9Whisp|r]"}
local bn={native="|cff38bdf8OS|r",wuber="|cffa855f7W|r",wyft="|cff5fd4c8WY|r",sumunion="|cff34d399U|r",chat="|cff8294a9Chat|r",whisper="|cff8294a9Whisp|r"}
local function a5(d)
local a=d.sources
if not a then return ac[d.adapterId]or(d.adapterId and("["..d.adapterId.."]")or"[?]")end
local n=#a
if n==1 then local c=a[1];return ac[c]or("["..c.."]")end
if n==0 then return"[?]"end
local b={}
for i=1,n do local c=a[i];b[i]=bn[c]or c end
return"["..aT(b,"+").."]"
end
local function bc(a)
if a=="open"then return"|cff34d399available|r"
elseif a=="busy"then return"|cfff5c86bbusy|r"
elseif a=="paused"then return"|cfff56b6bpaused|r"end
return"|cff8294a9"..O(a,"?").."|r"
end
local function aZ(a)
local s=aS(0,Q(aI(a,0)))
return string.format("Wait %02d:%02d",Q(s/60),s%60)
end
local F
local function aP()
if F then return F end
local a=(ag(C_Spell)and E(C_Spell.GetSpellName))and C_Spell.GetSpellName or(E(GetSpellInfo)and GetSpellInfo or nil)
if a then
local c,b=pcall(a,am)
if c and not aN(b)and aV(b)and b~=""then F=ba(b,48);return F end
end
return"Ritual of Summoning"
end
local function a0(a)
if not E(a)then return false end
local b,v=pcall(a)
return b and not aN(v)and v and true or false
end
local function P(a)
local q=g and g.queue
if not a or not ag(q)then return nil end
for i=1,#q do if q[i].id==a then return q[i]end end
return nil
end
function UI.BuildSummonMacro(a)
local b={"/stopmacro [combat]"}
if a0(IsMounted)then b[#b+1]="/dismount"end
if a then
local d=g and g.FindUnitToken and g.FindUnitToken(a.rawRider or a.rider)or nil
if d then b[#b+1]="/target [@"..d.."]"
else
local e=ba(a.rider or"",48):gsub("[%[%];]","")
if e~=""then b[#b+1]="/targetexact "..e end
end
end
b[#b+1]="/cast "..aP()
local c=aT(b,"\n")
if a and L()and L().partyCallout then
local d=OS.db.driver
local e=O(d.partyText,"")
if e~=""then
local f=OS.FormatTemplate(e,{
rider=a.rider,driver=OS.PlayerName(),dest=O(d.dest,""),
price=(a.isQuickRide or a.adapterId=="sumunion"or a.adapterId=="wyft")and FM(a.price,"Free")or(a.price or Q(aI(d.price,0))),
})
local h=a0(IsInRaid)and"/ra "or"/p "
local i=255-#c-(#h+1)
if f~=""and i>0 then
local j=Tr(f,i)
if j~=""then c=c.."\n"..h..j end
end
end
end
return#c>255 and Tr(c,255)or c
end
local function bM()
local a=UI.miniHud;if not a or not a.postAdBtn then return end
local c=G.Get("chat");local b=(c and c.ServicesCooldownRemaining)and c.ServicesCooldownRemaining()or 0
local t=b>0 and aZ(b)or"Post Ad";if a.postAdBtn._osLastTxt~=t then a.postAdBtn._osLastTxt=t;a.postAdBtn.text:SetText(t)end
end
local function bf()
local a=UI.miniHud;if not a or not a.reachBtn or not OS.Driver or not g.ReachabilityStatus then return end
local b=g.ReachabilityStatus()
a.lastReachSummary,a.lastReachFix=b.summary or"Checking",b.fixText or"Open live reachability & network diagnostics."
a.reachBtn.text:SetText((b.level=="ok")and"Visible"or((b.level=="bad")and"Fix"or"Check"))
C(a.reachBtn,(b.level=="ok")and"success"or((b.level=="bad")and"danger"or"default"))
end
local function cA(a,h)
local c=a and a.queueDrawer;if not c then return end;c:ClearAllPoints()
local b=aL(a,"GetBottom")
if b and b<(h+12)then
local sc=aL(a,"GetScale")or 1;if sc<=0 then sc=1 end
local l,d=aL(a,"GetLeft"),(aL(UIParent,"GetWidth")or 1024)/sc
if l and(l+416)>(d-428)and l>=420 then P2(c,TR,a,TL,-4,0)else P2(c,TL,a,TR,4,0)end
else P2(c,TP,a,BM,0,-4)end
end
local function av(self)
local a,r=self._qAction,self._qRow;if not(a and r and r.reqId)then return end
local D,b=OS.Driver,r.reqId
if a=="accept"then D.AcceptById(b)elseif a=="decline"then D.Decline(b,"busy")elseif a=="invite"then D.OnInviteClicked(b)
elseif a=="paid"then D.MarkPaid(b)elseif a=="trade"then D.OpenTradeWith(b)elseif a=="done"then D.MarkDone(b)elseif a=="kick"then D.KickRider(b)
elseif a=="whisper"then local c=G.Get("chat");if c and c.OpenWhisper then c.OpenWhisper(r.rawR,r.dest)end
elseif a=="block"then
local e,f,h=P(b),r.rawR,false;local c,d=OS.Key(f),L()and L().crew
if ag(d)then for i=1,#d do if OS.Key(d[i])==c then h=true;break end end end
if e and c~=""and c~=OS.Key(OS.PlayerName())and not h then D.Decline(b,"blocked")end;bm.Add(f,"rider","","queue_row")
end
end
local function K(b,l,v,t,a)if b._osLastLbl~=l then b._osLastLbl=l;b.text:SetText(l)end;b._qAction,b._osTipTitle,b._osTipBody=a,l,t;C(b,v);Sh(b,true)end
local function aW(f)
local b=UI.miniHud;if not b or not b.queueDrawer then return end
local a,q=b.queueDrawer,(g and g.queue)or{}
if not b:IsShown()or#q==0 then UI.queueScrollOffset,a._lastH=0,nil;a:Hide();return end
UI.queueScrollOffset=aS(0,a9(UI.queueScrollOffset,aS(0,#q-N)))
local c,d=a9(N,#q),(#q>N)
local h=12+c*50+(d and 16 or 0)
if f or a._lastH~=h then a._lastH=h;a:SetSize(416,h);cA(b,h)end
for i=1,N do
local j,k=a.rows[i],UI.queueScrollOffset+i;local e=q[k]
if e then
local l=(e.id==UI.selectedReqId)
ao(j,l and Z.cardSelected or Z.cardBg,e.isQuickRide and Z.goldBorder or(l and Z.voidPurpleLight or aD))
j.reqId,j.rawR,j.dest=e.id,e.rawRider or e.rider,e.dest
local m,n=O(e.stage,e.status),(e.isQuickRide or e.adapterId=="sumunion"or e.adapterId=="wyft")and"Free"or nil
j.text:SetText("#"..k.." "..(e.isQuickRide and"|cfff5c86b[QUICK]|r"or"|cff38bdf8[NORM]|r")..(ac[e.adapterId]or"").." "..Tr(e.rider,16).." · "..FM(e.price,n).." · "..m)
if m=="queued"or e.status=="pending"then K(j.btn1,"Accept","primary","Accept request.","accept");K(j.btn2,"Decline","default","Decline request.","decline");K(j.btn3,"Block","danger","Block rider locally.","block")
elseif m=="accepted"or m=="invited"then K(j.btn1,"Invite","primary","Send party invite.","invite");K(j.btn2,"Whisper","default","Open manual whisper.","whisper");K(j.btn3,"Decline","subtle","Decline request.","decline")
elseif m=="arrived"then
if Q(aI(e.price,0))>0 then K(j.btn1,"Paid","primary","Mark payment received (manual/crew).","paid");K(j.btn2,"Trade","default","Open trade window.","trade")
else K(j.btn1,"Done","primary",n and"Mark free summon complete."or"Mark summon complete.","done");K(j.btn2,"Whisper","default","Open manual whisper.","whisper")end
K(j.btn3,"Kick","danger","Remove from group.","kick")
else K(j.btn1,"Done","primary","Mark summon complete.","done");K(j.btn2,"Trade","default","Open trade window.","trade");K(j.btn3,"Kick","danger","Remove from group.","kick")end
Sh(j,true)
else j.reqId=nil;Sh(j,false)end
end
if d then a.moreLabel:SetText("Showing "..(UI.queueScrollOffset+1).."-"..a9(#q,UI.queueScrollOffset+c).." of "..#q.." (scroll wheel)");a.moreLabel:Show()else a.moreLabel:Hide()end
a:Show()
end
local function bw(b)
local a=UI.miniHud;if not a then return end
local c=a._dragging;a._dragging=false
if aj()then if c then a._stopDragOnRegen=true end;return end
a._stopDragOnRegen=false;if c or b then pcall(a.StopMovingOrSizing,a)end;if b then aW(true)end
end
local function bo()
local a=UI.miniHud;if not a then return end;z()
local b,c,e,d=g and g.state or"closed",g and g.GetShift and g.GetShift()or{},L()and L().whisperBack and true or false,aY()and"|cfff5c86b[TEST] |r"or""
if b=="open"then a.statusText:SetText(d.."|cff34d399AVAILABLE · "..O(c.dest,"").." · "..FM(c.price,(L()and L().acceptQuickRides)and"Free"or nil).."|r")
elseif b=="paused"then a.statusText:SetText(d.."|cfff5c86bPAUSED"..(g.pauseReason and(" ("..g.pauseReason..")")or"").."|r")
else a.statusText:SetText(d.."|cff8294a9UNAVAILABLE|r")end
bf();a.wbBtn.text:SetText("Whisper: "..(e and"ON"or"OFF"));C(a.wbBtn,e and"primary"or"default")
bu(a.qrBtn,"QR: ON","QR: OFF");bM();a.pauseBtn.text:SetText(b=="paused"and"Resume"or"Pause")
a.shardsText:SetText("|cff7c6bff"..OS.ShardCount().." Shards|r · "..tostring(c.seats or 0).." Seats")
if a.stepBar and OS.StepBar and E(OS.StepBar.DriverStep)then
local q=g and g.queue
local i=(q and#q>1 and g.NextButtonPlan)and g.NextButtonPlan(nil,UI.selectedReqId).reqId or nil
local j=(i and P(i))or(UI.selectedReqId and P(UI.selectedReqId))or(q and q[1])or nil
local f,h=OS.StepBar.DriverStep(j,g and g.tradeState)
a4(a.stepBar,f,OS.StepBar.DRIVER_LABELS,(f>=5)and"green"or"purple",h)
end
aW()
end
local function bO()
if UI.miniHud or not E(CreateFrame)then return UI.miniHud end
local a=CreateFrame("Frame","WildSummonsMiniHud",UIParent,aR)
a:SetSize(416,214);J(a,CT,UIParent,260,-40);a:SetFrameStrata("DIALOG");a:SetMovable(true);a:EnableMouse(true)
if a.SetClampedToScreen then a:SetClampedToScreen(true)end;if a.SetClampRectInsets then a:SetClampRectInsets(0,0,72,0)end
aA(a,function()bw(false)end);A.ApplyPanelFrame(a,Z.stoneBorder)
local e=aq(a,396,30,10,-10,Z.inputBg,Z.stoneBorder)
a.reachBtn=J(I(e,"Check",74,22,function()UI.ToggleReachModal()end,"default",
function()return"Reachability: "..(a.lastReachSummary or"Checking")end,
function()return a.lastReachFix or"Open live reachability & network diagnostics."end),RT,e,-4,0)
a.statusText=H(e,"",FH,8,nil,a.reachBtn,LT,-6)
a.stepBar=(OS.StepBar and E(OS.StepBar.Create))and OS.StepBar.Create(a,396,5,true)or nil
if a.stepBar then J(a.stepBar,TL,a,10,-60)end
a.wbBtn=J(I(a,"Whisper: OFF",144,28,function()
z();L().whisperBack=not(L().whisperBack and true or false);bo()
if ad()then if UI.activeTab=="drive"then UI.RefreshDrive()elseif UI.activeTab=="settings"then UI.RefreshSettings()end end
end,"default","Whisper Back","Opt-in auto-whisper for matching /Services demand (1x/player/hr, >=8s gap)."),TL,a,10,-100)
a.qrBtn=P2(I(a,"QR: OFF",98,28,function()z();g.SetAcceptQuickRides(not(L().acceptQuickRides==true))end,"subtle","Quick Rides",bG),LT,a.wbBtn,RT,6,0)
if a.qrBtn.SetMotionScriptsWhileDisabled then a.qrBtn:SetMotionScriptsWhileDisabled(true)end
a.postAdBtn=P2(I(a,"Post Ad",142,28,function()
local c=G.Get("chat")
if c and c.PostServicesAd then
local h,d,f=c.PostServicesAd()
if h then B("Posted ad to /Services.")elseif d=="cooldown"and f then B("Services cooldown: "..aZ(f))else B("Ad blocked: "..O(d,"services_only"))end;bM()
end
end,"default","Post /Services","Post ad template to /Services only (cooldown enforced)."),LT,a.qrBtn,RT,6,0)
a.pauseBtn=J(I(a,"Pause",100,28,function()if g.state=="paused"then g.Resume()else g.Pause("manual")end end,"default","Pause / Resume","Pause or resume taking new riders."),TL,a,10,-136)
a.stopBtn=J(I(a,"Stop Service",124,28,function()g.Close()end,"danger","Stop Service","Close shift, decline queued riders, and hide Mini HUD."),TR,a,-10,-136)
a.shardsText=aJ(a,FH);P2(a.shardsText,LT,a.pauseBtn,RT,4,0);P2(a.shardsText,RT,a.stopBtn,LT,-4,0)
if a.shardsText.SetJustifyH then a.shardsText:SetJustifyH(CT)end
a.grip=J(I(a,"::",34,28,nil,"subtle","Drag Mini HUD","Drag to reposition (disabled in combat)."),BL,a,10,10)
a.grip:RegisterForDrag("LeftButton")
a.grip:SetScript("OnDragStart",function()if not aj()then a._dragging,a._stopDragOnRegen=true,false;a:StartMoving()end end)
a.grip:SetScript("OnDragStop",function()bw(true)end)
a.setupBtn=P2(I(a,"Setup",356,28,function()UI.ShowTab("drive")end,"default","Drive Setup","Edit Destination, Price, Note, and Clicker Crew."),LT,a.grip,RT,6,0)
local b=CreateFrame("Frame","WildSummonsQueueDrawer",a,aR)
b:SetSize(416,62);P2(b,TP,a,BM,0,-4);b:SetFrameStrata("DIALOG")
if b.SetClampedToScreen then b:SetClampedToScreen(true)end
if b.EnableMouseWheel then b:EnableMouseWheel(true);b:SetScript("OnMouseWheel",function(_,d)UI.queueScrollOffset=aS(0,UI.queueScrollOffset-(d or 0));aW()end)end
A.ApplyPanelFrame(b,Z.stoneBorder);b.rows={}
for i=1,N do
local c=CreateFrame("Button",nil,b,aR);c:SetSize(400,46);J(c,TL,b,8,-6-(i-1)*50);A.ApplyCard(c,false)
c:SetScript("OnClick",function(self)
if self.reqId then if g then g.pendingSummonReqId,g.pendingSummonAt=nil,0 end;UI.selectedReqId=self.reqId;if UI.castBtn then UI.SyncCastButton()else aW()end end
end)
c.text=H(c,"",T,6,-4,nil,nil,-6)
c.btn1=J(I(c,"Accept",126,20,av,"primary","Action","Contextual queue action."),BL,c,6,4);c.btn1._qRow=c
c.btn2=P2(I(c,"Decline",126,20,av,"default","Action","Contextual queue action."),LT,c.btn1,RT,5,0);c.btn2._qRow=c
c.btn3=P2(I(c,"Block",126,20,av,"subtle","Action","Contextual queue action."),LT,c.btn2,RT,5,0);c.btn3._qRow=c
c:Hide();b.rows[i]=c
end
b.moreLabel=J(aJ(b,aH),BM,b,0,4);b.moreLabel:Hide();b:Hide();a.queueDrawer=b;a:Hide();UI.miniHud=a;UI.ApplyAllScales();return a
end
function UI.SyncCastButton(i)
if not UI.castBtn and not aj()and E(at)then at()end
if not aj()and UI.castScaleDirty then UI.ApplyAllScales()end
local a=UI.castBtn
local f,d,h=(g and g.state~="closed")and true or false,aj(),aE()
local e,c=d or h,f or(d and a~=nil and a:IsShown())
if UI.miniHud then Sh(UI.miniHud,c);if c and not i then bo()elseif not c and UI.miniHud.queueDrawer then UI.miniHud.queueDrawer:Hide()end end
if not a then return end
if a.combatText then local k=d and"|cfff5c86bPaused during combat|r"or"|cfff5c86bPaused (restricted)|r";if a._osLastCbtTxt~=k then a._osLastCbtTxt=k;a.combatText:SetText(k)end end
Sh(a.combatLabel,e and c);aK(a,e and c)
if d then W(a,false);UI.castButtonDirty=true;return end
if not f then
UI.castButtonDirty,UI.lastDrivePlan,a.boundReqId,a.actionMode=false,nil,nil,"idle"
if a.SetAttribute and a._osLastMacro~=""then a._osLastMacro="";a:SetAttribute("macrotext","")end
W(a,false);Sh(a,false);return
end
if h then
UI.castButtonDirty,a.boundReqId,a.actionMode=true,nil,"idle"
if a.SetAttribute and a._osLastMacro~=""then a._osLastMacro="";a:SetAttribute("macrotext","")end
if a.text and a._osLastTitle~="Paused (restricted)"then a._osLastTitle="Paused (restricted)";a.text:SetText("Paused (restricted)")end
if a.sub and a._osLastSub~=""then a._osLastSub="";a.sub:SetText("")end
W(a,false);Sh(a,true);return
end
local j=UI.castButtonDirty;UI.castButtonDirty=false
local b=(g and g.NextButtonPlan)and g.NextButtonPlan(UI.BuildSummonMacro,UI.selectedReqId)or{mode="idle",title="Unavailable",sub="Start Summon Service in Drive",macro="",reqId=nil}
UI.lastDrivePlan,a.boundReqId,a.actionMode=b,b.reqId,b.mode
if a.SetAttribute then local m=aY()and""or(b.macro or"");if j or a._osLastMacro~=m then a._osLastMacro=m;a:SetAttribute("macrotext",m)end end
local t,s=b.title or"",b.sub or""
if a.text and a._osLastTitle~=t then a._osLastTitle=t;a.text:SetText(t)end
if a.sub and a._osLastSub~=s then a._osLastSub=s;a.sub:SetText(s)end
if A.SetSummonButtonAccent then A.SetSummonButtonAccent(a,(b.mode=="invite"and b.isQuickRide==true)and"gold"or"purple")end
W(a,not e and(b.mode=="invite"or b.mode=="summon"or b.mode=="trade"or b.mode=="thanks"));Sh(a,true)
end
at=function()
if UI.castBtn or not E(CreateFrame)then return UI.castBtn end
local c=bO();if aj()or aE()then UI.castButtonDirty=true;return nil end
local a=CreateFrame("Button","WildSummonsCastButton",UIParent,"SecureActionButtonTemplate")
a:SetSize(416,66);P2(a,BM,c,TP,0,6);a:SetFrameStrata("DIALOG")
if c.GetFrameLevel and a.SetFrameLevel then a:SetFrameLevel((aL(c,"GetFrameLevel")or 1)+4)end
a:RegisterForClicks("LeftButtonUp")
if a.SetAttribute then a:SetAttribute("type","macro");a:SetAttribute("useOnKeyDown",false);a:SetAttribute("macrotext","");a._osLastMacro=""end
a.text=ah(a,"Summon Portal",bz,0,0,CT)
bA(a,function()return(UI.lastDrivePlan and UI.lastDrivePlan.title)or"Summon Portal"end,function()return(UI.lastDrivePlan and UI.lastDrivePlan.sub)or"Shown while driving (bindable in Key Bindings)."end)
A.ApplySummonButton(a)
local b=CreateFrame("Frame",nil,a);b:SetAllPoints(a)
local d=J(aJ(b,bZ),BM,b,0,4);d:SetText("|cfff5c86bPaused during combat|r");b:Hide()
a.combatLabel,a.combatText,a.boundReqId,a.actionMode=b,d,nil,"idle"
a:SetScript("PreClick",function(self,_,e)
self._hasClick,self._clickReqId,self._clickMode=false,nil,nil
if e==true or aj()or aE()then return end
self._hasClick,self._clickReqId,self._clickMode=true,self.boundReqId,self.actionMode
if self.actionMode=="summon"and self.boundReqId and g and P(self.boundReqId)then g.pendingSummonReqId,g.pendingSummonAt=self.boundReqId,OS.Now()end
end)
a:SetScript("PostClick",function(self,_,h)
local f,e=self.boundReqId,self.actionMode
if self._hasClick then f,e=self._clickReqId,self._clickMode;self._hasClick,self._clickReqId,self._clickMode=false,nil,nil end
if h==true or aj()or aE()or not f or not P(f)then return end
if e=="thanks"then g.OnThanksClicked(f)elseif e=="invite"then g.OnInviteClicked(f)elseif e=="summon"then g.OnSummonClicked(f)elseif e=="trade"then g.OpenTradeWith(f)end
end)
a:Hide();UI.castBtn=a;UI.ApplyAllScales();return a
end
local function bR()
if UI.riderHud or not E(CreateFrame)then return UI.riderHud end
local a=CreateFrame("Frame","WildSummonsRiderHud",UIParent,aR)
a:SetSize(420,168);J(a,CT,UIParent,0,-140);a:SetFrameStrata("DIALOG");a:SetMovable(true);a:EnableMouse(true)
if a.SetClampedToScreen then a:SetClampedToScreen(true)end;a:RegisterForDrag("LeftButton")
a:SetScript("OnDragStart",function(self)self:StartMoving()end);a:SetScript("OnDragStop",function(self)self:StopMovingOrSizing()end)
aA(a,aO);A.ApplyPanelFrame(a,Z.stoneBorder)
local b=CreateFrame("Button","WildSummonsRiderHudBtn",a);b:SetSize(400,62);J(b,TL,a,10,-10);b:RegisterForDrag("LeftButton")
b:SetScript("OnDragStart",function()a:StartMoving()end);b:SetScript("OnDragStop",function()a:StopMovingOrSizing()end)
b.text=ah(b,"Waiting...",bz,0,0,CT)
bA(b,function()return(UI.lastRiderHudPlan and UI.lastRiderHudPlan.title)or"Summon Status"end,function()return(UI.lastRiderHudPlan and UI.lastRiderHudPlan.sub)or"Follow the step shown on the button."end)
A.ApplySummonButton(b);b:SetScript("OnClick",function()if not b._osDimmed and OS.Rider and M.active then bb()end end)
a.actionBtn=b
a.cancelBtn=J(I(a,"X",20,20,function()if OS.Rider and M.Cancel then M.Cancel()end end,"danger","Cancel Ride","Cancel active summon request."),TR,a,-10,-77);a.cancelBtn:Hide()
a.dismissBtn=J(I(a,"X",20,20,function()if OS.Rider and M.EndRide then M.EndRide()end end,"subtle","Finish / Dismiss","Dismiss arrived or completed ride."),TR,a,-10,-77);a.dismissBtn:Hide()
a.infoText=H(a,"",FH,12,-79,a.cancelBtn,LT,-8)
a.stepBar=(OS.StepBar and E(OS.StepBar.Create))and OS.StepBar.Create(a,400,5,false)or nil
if a.stepBar then J(a.stepBar,TL,a,10,-104)end;a:Hide();UI.riderHud=a;UI.ApplyAllScales();return a
end
function UI.SyncRiderHud()
if not UI.riderHud and E(CreateFrame)then bR()end
local b=UI.riderHud;if not b then return end
local a=OS.Rider and M.active
if not a or ad()then W(b.actionBtn,false);Sh(b,false);return end
local d=(M.NextButtonPlan and M.NextButtonPlan())or{kind="wait",title="Requested",sub="",enabled=false};UI.lastRiderHudPlan=d
if b.actionBtn then if b.actionBtn.text then b.actionBtn.text:SetText(d.title or"Summon")end;if b.actionBtn.sub then b.actionBtn.sub:SetText(d.sub or"")end;aK(b.actionBtn,not d.enabled)end
local f,h=(M.STAGE_RANK and M.STAGE_RANK.arrived)or 8,(M.STAGE_RANK and M.STAGE_RANK[a.stage])or 0
Sh(b.cancelBtn,h<f);Sh(b.dismissBtn,h>=f)
local c,e=1,O(a.stage,a.status)
if OS.StepBar and E(OS.StepBar.RiderStep)then c,e=OS.StepBar.RiderStep(a,M.pendingInviteFrom,M.pendingSummon)end
local i=(M.PriceZeroLabel and M.PriceZeroLabel(a))or((a.isQuickRide or a.adapterId=="sumunion"or a.gifted)and"Free"or nil)
if b.infoText then b.infoText:SetText((a.isQuickRide and"|cfff5c86b[QUICK]|r "or"|cff38bdf8[NORMAL]|r ")..O(a.dest,"").." ("..FM(a.price,i)..") · "..O(e,""))end
if b.stepBar then a4(b.stepBar,c,OS.StepBar.RIDER_LABELS,(c>=5)and"green"or"purple",nil);Sh(b.stepBar,true)end
W(b.actionBtn,d.enabled and true or false);Sh(b,true)
end
local function bp(p)
p.modeListBtn=J(I(p,"List",152,24,function()UI.SetRideMode("drivers")end,"default","List","Browse all active summon drivers."),TL,p,8,-6)
p.modeMapBtn=P2(I(p,"Map",152,24,function()UI.SetRideMode("qb_map")end,"default","Map","View active summon hubs on the Azeroth map."),LT,p.modeListBtn,RT,4,0)
p.modeQuickBtn=P2(I(p,"Quick Ride",152,24,function()UI.SetRideMode("qb_list")end,"default","Quick Ride","Fair-price Quick Ride hub list."),LT,p.modeMapBtn,RT,4,0)
local f=CreateFrame("Frame",nil,p);f:SetSize(464,404);J(f,TL,p,8,-40)
ah(f,"|cffe8eef7Choose how to find a summon|r",bz,0,-10,TP)
local o=A.WOW.iconQuick
local q=(ag(C_Spell)and E(C_Spell.GetSpellTexture)and C_Spell.GetSpellTexture)or(E(GetSpellTexture)and GetSpellTexture)or nil
if q then local d,c=pcall(q,am);c=d and OS.Plain(c,nil)or nil;if c and c~=""then o=c end end
local t={
{key="list",title="List",sub="Browse every active driver and price",mode="drivers",icon=A.WOW.iconList,accent="purple",w=396,h=90,y=-42},
{key="map",title="Map",sub="Pick a hub on the Azeroth map",mode="qb_map",icon=A.WOW.iconMap,accent="purple",w=396,h=90,y=-144},
{key="quick",title="Quick Ride",sub="Fair-price hubs · Free or 10s - 2g",mode="qb_list",icon=o,accent="gold",w=464,h=126,y=-250},
}
f.btns={}
for i=1,#t do
local c=t[i];local d=CreateFrame("Button",nil,f);d:SetSize(c.w,c.h);J(d,TP,f,0,c.y)
d:SetScript("OnClick",function()UI.SetRideMode(c.mode)end);bA(d,c.title,c.sub);A.ApplyChoiceCard(d,c.accent,c);f.btns[c.key]=d
end
f:Hide();p.chooseWrap=f
local h=aq(p,464,34,8,-34);p.filterCard=h
p.filterBox=J(ai(h,206,22),TL,h,8,-6);p.filterHint=ah(p.filterBox,"|cff5c6b80Where to?|r",T,8,-5)
p.filterBox:SetScript("OnTextChanged",function(self)
if(self:GetText()or"")~=""then p.filterHint:Hide()else p.filterHint:Show()end
if not p._suppressFilterChange then UI.driverScrollOffset,UI.qbScrollOffset=0,0;UI.RefreshRide(true)end
end)
p.filterBox:SetScript("OnEnterPressed",function(self)if self.ClearFocus then self:ClearFocus()end;UI.RefreshRide(true)end)
p.clearFilterBtn=P2(I(h,"X",22,22,function()
p._suppressFilterChange=true;p.filterBox:SetText("");p._suppressFilterChange=false
if p.filterHint then p.filterHint:Show()end;UI.driverScrollOffset,UI.qbScrollOffset=0,0;UI.RefreshRide(true)
end,"subtle","Clear Filter","Reset destination search."),LT,p.filterBox,RT,2,0)
p.pingBtn=P2(I(h,"Refresh",78,22,function()
local s,c=G.PingAll();if s>0 then B("Refreshed active networks for drivers.")elseif c and c>0 then B("Refresh cooldown: "..c.."s.")end;UI.RefreshRide(true)
end,"default","Refresh Networks","Refresh active summon networks (20s cooldown)."),LT,p.clearFilterBtn,RT,6,0)
p.countLabel=H(h,"",aH,328,nil,h,RT,-8);if p.countLabel.SetJustifyH then p.countLabel:SetJustifyH(RT)end
local b=aq(p,464,58,8,-72,Z.bannerBg,Z.voidPurpleLight)
b.actionBtn=J(I(b,"Cancel",58,18,function(self)if self._isDismiss then if M.EndRide then M.EndRide()end else M.Cancel()end end,"danger","Cancel Ride","Cancel active summon request."),TR,b,-6,-4);b.actionBtn:Hide()
b.text=H(b,"",T,10,-7,nil,nil,-10)
b.stepBar=(OS.StepBar and E(OS.StepBar.Create))and OS.StepBar.Create(b,444,5,true)or nil
if b.stepBar then J(b.stepBar,BL,b,10,2);b.stepBar:Hide()end;b:Hide();p.banner=b
local a=CreateFrame("Frame",nil,p);a:SetSize(464,300);J(a,TL,p,8,-72)
local function n()UI.listHovering=true end
local function m()if a.IsMouseOver and a:IsMouseOver()then return end;UI.listHovering=false;if UI.listDirty then UI.listDirty=false;if a:IsShown()then UI.RefreshRide(true)end end end
if a.EnableMouse then a:EnableMouse(true)end;a:SetScript("OnEnter",n);a:SetScript("OnLeave",m)
a:SetScript("OnHide",function()UI.listHovering,UI.listDirty=false,false end)
if a.EnableMouseWheel then a:EnableMouseWheel(true);a:SetScript("OnMouseWheel",function(_,d)UI.driverScrollOffset=aS(0,UI.driverScrollOffset-(d or 0));UI.RefreshRide(true)end)end
p.listFrame,p.rows=a,{}
p.driverScroll=J(A.CreateScrollbar(a,8,297,function(c)UI.driverScrollOffset=c;UI.RefreshRide(true)end),TR,a,0,0)
if p.driverScroll.HookScript then p.driverScroll:HookScript("OnLeave",m)end
for i=1,R do
local l=CreateFrame("Button",nil,a,aR);l:SetSize(464,27);J(l,TL,a,0,-(i-1)*30);A.ApplyCard(l,false)
l._lastW,l._lastSel,l._lastRo,l._lastFav,l._lastLine=464,false,false,false,""
l:SetScript("OnEnter",n);l:SetScript("OnLeave",m)
l:SetScript("OnClick",function(self)
local k=self.driverKey;if not k or UI.selectedDriverKey==k then return end
local c=UI.selectedDriverKey;UI.selectedDriverKey=k
for j=1,R do local r=p.rows[j];if r and r.driverKey then if r.driverKey==c and r._lastSel~=false then r._lastSel=false;A.ApplyCard(r,false)elseif r.driverKey==k and r._lastSel~=true then r._lastSel=true;A.ApplyCard(r,true)end end end
end)
l.blockBtn=J(I(l,"Block",42,20,function(self)if self.driver then bm.Add(self.driver.name,"driver","","ride_row")end end,"subtle","Block Driver","Hide driver locally."),RT,l,-6,0)
l.favBtn=P2(I(l,"Fav",42,20,function(self)if self.driver then M.ToggleFav(self.driver.name);UI.RefreshRide(true)end end,"default","Favorite","Pin driver locally."),RT,l.blockBtn,LT,-4,0)
l.actBtn=P2(I(l,"Book",56,20,function(self)
local d=self.driver;if not d then return end
if d.readOnly then local c=G.Get("chat");if c and c.OpenWhisper then c.OpenWhisper(d.name,d.dest)end
else local j,c=M.BookDriver(d);if not j then B("Book failed: "..O(c,"error"))end end
end,"primary","Book / Whisper","Book driver or whisper [Chat] listing."),RT,l.favBtn,LT,-4,0)
for _,c in ipairs({l.actBtn,l.favBtn,l.blockBtn})do if c.HookScript then c:HookScript("OnEnter",n);c:HookScript("OnLeave",m)end end
l.text=H(l,"",T,8,nil,l.actBtn,LT,-6);l:Hide();p.rows[i]=l
end
p.emptyLabel=H(p,"No drivers heard yet. Click Refresh or open Quick Ride.",aH,16,-94,nil,nil,-16)
p.moreLabel=H(p,"",aH,16,-380,nil,nil,-16)
local e=CreateFrame("Button","WildSummonsRideActionBtn",p);e:SetSize(436,46);J(e,TL,p,22,-408)
e.text=ah(e,"Quick Ride Summons",bz,0,0,CT)
bA(e,function()return(UI.lastRidePlan and UI.lastRidePlan.title)or"Quick Ride Summons"end,function()return(UI.lastRidePlan and UI.lastRidePlan.sub)or"Select bookings with fair drivers."end)
A.ApplySummonButton(e);if e.sub then e.sub:SetText("Select bookings with fair drivers")end
e:SetScript("OnClick",function()
if e._osDimmed then return end;if M.active then bb();return end
if UI.rideMode=="qb_list"or UI.rideMode=="qb_map"then
local l=ap()and ap().lastLoc;if l and l.qrAvailable then M.QuickRideLocation(l.key,l.qrPrice)elseif l and l.canBookNormal then M.QuickBookLocation(l.key,l.normalBookPrice)end;return
end
UI.SetRideMode("qb_list")
end)
p.rideActionBtn=e
end
local function bU(t)for _,b in ipairs(t)do if b and E(b.ClearFocus)then pcall(b.ClearFocus,b)end end end
local function bh(p)
local a=aq(p,464,184,8,-6);ah(a,"|cff7c6bffShift Setup|r",bZ,10,-8)
ah(a,"Destination:",T,10,-35);p.destBox=J(ai(a,224,22),TL,a,100,-30)
p.currentLocBtn=P2(I(a,"Current Location",122,22,function()
local e=OS.Places.Current();if e and e~=""then p.destBox:SetText(e);g.UpdateShiftFields(e,nil,nil)else B("Could not read your current zone.")end
end,"default","Use Current Location","Fill Destination with your current WoW zone or subzone."),LT,p.destBox,RT,6,0)
ah(a,"Price:",T,10,-65);p.priceBox=J(ai(a,102,22),TL,a,100,-60);H(a,"e.g. 1g, 1g 50s, 0 = free",aH,210,-65,nil,nil,-10)
ah(a,"Note:",T,10,-95);p.noteBox=J(ai(a,352,22),TL,a,100,-90)
ah(a,"Quick Rides:",T,10,-125);H(a,"Quick Ride pool: Free or 10s - 2g",aH,100,-125,nil,nil,-112)
p.qrOptInBtn=J(I(a,"OFF",96,22,function()z();g.SetAcceptQuickRides(not(L().acceptQuickRides==true));bu(p.qrOptInBtn,"ON","OFF")end,"subtle","Quick Rides",bG),TR,a,-10,-120)
if p.qrOptInBtn.SetMotionScriptsWhileDisabled then p.qrOptInBtn:SetMotionScriptsWhileDisabled(true)end
ah(a,"Whisper back:",T,10,-155);H(a,"Auto-reply once/hr to /Services demand",aH,100,-155,nil,nil,-112)
p.wbSetupBtn=J(I(a,"OFF",96,22,function()z();L().whisperBack=not(L().whisperBack and true or false);UI.RefreshDrive()end,"default","Whisper Back","Opt-in auto-whisper to matching /Services demand (1x/player/hr, >=8s gap)."),TR,a,-10,-150)
local c=aq(p,464,140,8,-198);ah(c,"|cff7c6bffClicker Crew|r",bZ,10,-10)
p.inviteCrewBtn=J(I(c,"Invite Crew",96,20,function()
local n,e=g.InviteCrew();if n and n>0 then B("Invited "..n.." crew member(s).")elseif e then B("Invite Crew failed: "..e)end
end,"default","Invite Crew","Invite listed clicker crew to party/raid."),TR,c,-10,-6)
local function d()local f,e=g.AddCrew(p.crewBox:GetText());if f then p.crewBox:SetText("")else B("Crew add failed: "..O(e,"error"))end end
p.crewBox=J(ai(c,386,22),TL,c,10,-32)
p.crewBox:SetScript("OnEnterPressed",function(self)d();if self.ClearFocus then self:ClearFocus()end end)
p.addCrewBtn=P2(I(c,"Add",52,22,d,"default","Add Crew","Add clicker character name (max 3)."),LT,p.crewBox,RT,6,0)
p.crewEmptyLabel=H(c,"Add up to 3 clicker names (Friends/Guild for pre-invite online status).",aH,12,-74,nil,nil,-12)
p.crewRows={}
for i=1,ax do
local e=aq(c,444,22,10,-60-(i-1)*26,Z.cardSubBg,Z.btnBorder)
e.rmBtn=J(I(e,"x",20,16,function(self)if self.crewName then g.RemoveCrew(self.crewName)end end,"danger","Remove Crew","Remove clicker from list."),RT,e,-3,0)
e.statusBadge=P2(aJ(e,T),RT,e.rmBtn,LT,-8,0);e.text=H(e,"",T,8,nil,e.statusBadge,LT,-8);e:Hide();p.crewRows[i]=e
end
local b=CreateFrame("Button",nil,p);b:SetSize(436,46);J(b,TL,p,22,-402)
b.text=ah(b,"Start Summon Service",bz,0,0,CT);bA(b,"Start / Return","Open the Mini HUD as your only active shift window.")
A.ApplySummonButton(b);if b.sub then b.sub:SetText("Opens Mini HUD & Summon Portal")end
b:SetScript("OnClick",function()
local f,h,j=ba(p.destBox:GetText(),40),ba(p.priceBox:GetText(),24),ba(p.noteBox:GetText(),48)
if f==""then B("Enter a Destination or click Current Location first.");return end
local i,e=OS.ParseMoney(h),h:lower()
local k=e==""or e:find("^0+%.?0*%s*[gsc]?$")~=nil or e:find("^0+%s*g%s+0+%s*s$")~=nil or e:find("free",1,true)~=nil or e:find("ask",1,true)~=nil
if i==0 and not k then B("Invalid Price '"..h.."' — use e.g. 1g, 1g 50s, or 0 for free.");return end
bU({p.destBox,p.priceBox,p.noteBox,p.crewBox});p._lastDbDest,p._lastDbPrice,p._lastDbNote=nil,nil,nil;if UI.frame then UI.frame:Hide()end
if g.state=="closed"then g.Open(f,i,nil,j)elseif not g.UpdateShiftFields(f,i,j)then UI.SyncCastButton()end
end)
p.startServiceBtn=b
end
local function aF()
if G and E(G.ConnectionHealth)then local a,h=pcall(G.ConnectionHealth);if a and ag(h)then return h end end
return{level="loading",summary="Checking networks...",rows={},primaryFix=nil}
end
local ay=-1
local function aw(a)
local c=UI.reachModal and UI.reachModal:IsShown();if not(ad()or c)then return end
local b=OS.Now()
if not a and not c and UI.connBtn and UI.connBtn._osLastConnLbl=="OK"and ay>=0 and b>=ay and(b-ay)<1 then return end
ay=b;local h=UI.RefreshConnectionBadge();if c then UI.RefreshReachModal(h)end
end
local function a6(a)if not a then return end;if G and E(G.RunFix)then G.RunFix(a)end;aw(true);if ad()then UI.RefreshAll()end end
local function bq(p)
p.rows={}
for i=1,aC do
local a=aq(p,464,48,8,-8-(i-1)*53)
a.toggleBtn=J(I(a,"Toggle",72,24,function(self)
if not self.adapterId then return end
if aj()or aE()then B("Finish combat/restriction before toggling networks.");return end
G.SetEnabled(self.adapterId,not G.IsEnabled(self.adapterId))
end,"default","Toggle Adapter","Enable or disable network adapter."),RT,a,-10,0)
a.chBtn=P2(I(a,"CH",34,24,function(self)local b=self.adapterId or a.aid;if b then UI.ToggleChannelsModal(b)end end,"default","Channels","Inspect live/next channels, WoW slots, and activity."),RT,a.toggleBtn,LT,-6,0)
a.chBtn:Hide()
a.fixBtn=P2(I(a,"Fix",54,24,function(self)if self.fix then a6(self.fix)end end,"warn","Fix Network","Run one-click fix for this network."),RT,a.chBtn,LT,-6,0)
a.fixBtn:Hide();a.title=H(a,"",FN,10,-8,nil,nil,-188);a.meta=H(a,"",aH,10,-27,nil,nil,-188);a._lastRI=-188;a:Hide();p.rows[i]=a
end
end
local function bD(p)
local a=aq(p,464,62,8,-6)
ah(a,"Name:",T,8,-13);p.nameBox=J(ai(a,156,22),TL,a,50,-8);ah(a,"Role:",T,214,-13)
p.roleBtn=J(I(a,"both",68,22,function()UI.blockRoleIdx=(UI.blockRoleIdx%#as)+1;p.roleBtn.text:SetText(as[UI.blockRoleIdx])end,"default","Block Role","Cycle both / driver / rider."),TL,a,248,-8)
p.addBtn=J(I(a,"Add Block",132,22,function()
local d,c=bm.Add(p.nameBox:GetText(),as[UI.blockRoleIdx]or"both",p.noteBox:GetText(),"manual")
if d then p.nameBox:SetText("");p.noteBox:SetText("")else B("Block failed: "..O(c,"invalid"))end
end,"primary","Add Block","Add player to local blocklist (silent drop)."),TL,a,324,-8)
ah(a,"Note:",T,8,-39);p.noteBox=J(ai(a,266,22),TL,a,50,-34)
p.clearLetDownBtn=J(I(a,"Clear Let-Downs",132,22,function()M.ClearLetDown();B("Cleared local let-down penalties.");UI.RefreshBlocklist()end,"subtle","Clear Let-Downs","Clear active 24h let-down penalties."),TL,a,324,-34)
p.letDownLabel=H(p,"",aH,10,-76,nil,nil,-10)
local b=CreateFrame("Frame",nil,p);b:SetSize(464,290);J(b,TL,p,8,-96)
if b.EnableMouseWheel then b:EnableMouseWheel(true);b:SetScript("OnMouseWheel",function(_,d)UI.blockScrollOffset=aS(0,UI.blockScrollOffset-(d or 0));UI.RefreshBlocklist()end)end
p.rows={}
for i=1,U do
local c=aq(b,464,28,0,-(i-1)*32)
c.unblockBtn=J(I(c,"Unblock",66,20,function(self)if self.entryKey or self.entryName then bm.Remove(self.entryKey or self.entryName)end end,"default","Unblock","Remove from blocklist."),RT,c,-6,0)
c.text=H(c,"",T,8,nil,c.unblockBtn,LT,-6);c:Hide();p.rows[i]=c
end
p.emptyLabel=H(p,"Blocklist is empty.",aH,16,-110,nil,nil,-16);p.moreLabel=H(p,"",aH,24,-418,nil,nil,-24)
end
local function bE(p)
local a=aq(p,464,436,8,-2);H(a,"WildSummons Settings (saved locally per account):",FN,12,-6,nil,nil,-12)
local function b(c,y,l,d,i,k)H(a,l,T,c==0 and 12 or 237,y-3,nil,nil,c==0 and-288 or-63);local m=I(a,"ON",46,17,function()k(not i());UI.RefreshSettings()end,"default",l,d);return c==0 and J(m,TL,a,181,y)or J(m,TR,a,-12,y)end
p.autoInviteBtn=b(0,-22,"Auto-Invite Riders","Invite incoming riders automatically when Available.",function()return L().autoInvite~=false end,function(v)if g and g.SetAutoInvite then g.SetAutoInvite(v)else L().autoInvite=v;UI.SyncCastButton()end;if UI.panels and UI.panels.drive then bu(UI.panels.drive.qrOptInBtn,"ON","OFF")end end)
p.whisperBackBtn=b(1,-22,"Whisper-Back /Services","Reply once/hr to matching public requests (opt-in).",function()return L().whisperBack and true or false end,function(v)L().whisperBack=v;if UI.miniHud and UI.miniHud:IsShown()then bo()end end)
p.autoThankBtn=b(0,-41,"Auto-Thank Driver (Rider)","Whisper thanks on Thank & Leave click.",function()return OS.db.rider.autoThank~=false end,function(v)OS.db.rider.autoThank=v end)
p.soundsBtn=b(1,-41,"Alert Sounds & Flash","Sound & flash on request, invite, summon.",function()return L().sounds and true or false end,function(v)L().sounds=v end)
p.autoPauseBtn=b(0,-60,"Auto-Pause Driver Shift","Auto-pause on combat, death, shards, AFK, taxi, instance.",function()return L().autoPause and true or false end,function(v)L().autoPause=v;g.EvaluateAutoPause()end)
p.autoLeaveBtn=b(1,-60,"Auto-Leave Party on Cancel","Leave group automatically when clicking Cancel.",function()return OS.db.rider.autoLeaveOnCancel and true or false end,function(v)OS.db.rider.autoLeaveOnCancel=v end)
p.partyCalloutBtn=b(0,-79,"Party Callout in Macro","Append /p callout trimmed first to <=255B.",function()return L().partyCallout and true or false end,function(v)L().partyCallout=v;UI.SyncCastButton()end)
p.minimapBtn=b(1,-79,"Show Minimap Button","Show/hide minimap icon (/wsum minimap).",function()return OS.db.ui.showMinimap~=false end,function(v)if OS.MinimapButton then OS.MinimapButton.SetShown(v)else OS.db.ui.showMinimap=v end end)
p.mapPinsBtn=b(0,-98,"Show World Map Pins","Show WildSummons logo pins on World Map (/wsum mappins).",function()return OS.db.ui.showMapPins~=false end,function(v)OS.db.ui.showMapPins=v;if OS.WorldMapPins and OS.WorldMapPins.Refresh then OS.WorldMapPins.Refresh()end end)
H(a,"Map icon size",T,237,-101,nil,nil,-112)
p.mapIconSizeBtn=J(I(a,"Large Pin",94,17,function()
z();local s=O(OS.db.ui.mapIconSize,"large"):lower()
OS.db.ui.mapIconSize=(s=="small")and"logo"or((s=="logo")and"large"or"small")
if OS.WorldMapPins and OS.WorldMapPins.Refresh then OS.WorldMapPins.Refresh()end;UI.RefreshSettings()
end,"default","Map icon size","Cycle World Map pin style: Large Pin / Small Pin / Logo."),TR,a,-12,-98)
H(a,"Realm Ruleset",T,12,-124,nil,nil,-108)
p.rulesetBtn=J(I(a,"Auto",78,20,function()
z();local l,k=O(L().ruleset,""),an[1]
for i=1,#an do if an[i]:lower()==l:lower()then k=an[(i%#an)+1];break end end
L().ruleset=k
if OS.ClearOtherRuleset then OS.ClearOtherRuleset()end
if G and G.RemoveDriver then for _,d in ipairs(G.GetDrivers("",true))do local i=d.rawName or d.name;for _,m in ipairs({"native","wuber","wyft","sumunion"})do G.RemoveDriver(m,i)end end end
if G and G.PingAll then G.PingAll(true)end
if g.IsBroadcasting()then G.BroadcastShift(g.GetShift())end;UI.RefreshSettings()
end,"default","Realm Ruleset","Cycle Auto / EU-PvE..US-HC ruleset code."),TR,a,-12,-120)
H(a,"Seats Mode",T,12,-148,nil,nil,-168)
p.seatsModeBtn=J(I(a,"Auto",78,20,function()
z();local k,d=O(L().seatsMode,"auto"):lower(),V[1]
for i=1,#V do if V[i]==k then d=V[(i%#V)+1];break end end
g.SetSeatsMode(d);UI.RefreshSettings()
end,"default","Seats Mode","Auto detects party (5) / raid (40); Manual uses the count beside it."),TR,a,-62,-144)
local q={};local function m(...)local b=ai(...);q[#q+1]=b;return b end
p.seatsBox=J(m(a,42,20,function(self)local n=Q(aI(self:GetText(),-1));if n>=0 then g.SetSeats(n)end;UI.RefreshSettings()end),TR,a,-12,-144)
local function c()z();L().minShards=aS(0,Q(aI(p.minShardsBox:GetText(),1)));g.EvaluateAutoPause()end
local function e()z();L().adCooldown=aS(300,a9(1800,Q(aI(p.adCooldownBox:GetText(),900))))end
local function f()z();local d=ba(p.kwBox:GetText(),20);if d~=""then L().whisperKeyword=d end end
ah(a,"Min Shards:",T,12,-172);p.minShardsBox=J(m(a,38,20,function()c();UI.RefreshSettings()end),TL,a,84,-169)
ah(a,"CD(s):",T,132,-172);p.adCooldownBox=J(m(a,52,20,function()e();UI.RefreshSettings()end),TL,a,170,-169)
ah(a,"Whisper word:",T,232,-172);p.kwBox=J(m(a,134,20,function()f();UI.RefreshSettings();UI.SyncCastButton()end),TR,a,-12,-169)
H(a,"Custom Messages",T,12,-198,nil,nil,-154)
p.customMsgsBtn=J(I(a,"Custom Messages",134,22,function()UI.ToggleMessagesModal()end,"default","Custom Messages","Edit ad, whisper-back, invite, party & thank-you messages."),TR,a,-12,-194)
H(a,"Resize HUDs",T,12,-226,nil,nil,-154)
p.resizeHudsBtn=J(I(a,"Resize HUDs",134,22,function()UI.ToggleResizeMode()end,"default","Resize HUDs","Resize Main Panel, Driver HUD, and Rider HUD with live previews (/wsum resize)."),TR,a,-12,-222)
p.saveBtn=J(I(a,"Save Settings",112,24,function()bU(q);c();e();f();B("Settings saved.");UI.RefreshAll()end,"primary","Save Settings","Apply numeric and keyword settings."),TL,a,12,-252)
p.historyLabel=H(a,"",bZ,136,-258,nil,nil,-12)
H(a,"Test Mode (UI Sandbox)",T,12,-292,nil,nil,-108)
p.testModeBtn=J(I(a,"OFF",78,20,function()OS.TestMode.SetEnabled(not aY())end,"subtle","Test Mode (UI Sandbox)","Seed local synthetic drivers to test UI without sending network traffic (/wsum testmode)."),TR,a,-12,-288)
H(a,"Keybindings: ESC -> Key Bindings -> AddOns -> WildSummons",aH,12,-320,nil,nil,-12)
end
local function a7()
if not UI.tabs then return end
local a=(OS.Block and bm.Count)and bm.Count()or 0
if UI.tabs.blocklist and UI.tabs.blocklist.text and UI._lastBlockCnt~=a then UI._lastBlockCnt=a;UI.tabs.blocklist.text:SetText("Blocklist ("..a..")")end
for c,b in pairs(UI.tabs)do A.ApplyTab(b,c==UI.activeTab)end
end
function UI.RefreshTestBadge()Sh(UI.testBadge,aY())end
function UI.RefreshConnectionBadge(a)
if not UI.connBtn then return a end
ay=OS.Now();local h=a or aF();local c=h and h.level or"loading"
local d,b=(c=="ok")and"success"or((c=="error")and"danger"or"warn"),(c=="ok")and"OK"or((c=="error")and"!"or"..")
if UI.connBtn._osLastConnLbl~=b then UI.connBtn._osLastConnLbl=b;UI.connBtn.text:SetText(b)end
C(UI.connBtn,d);UI.connBtn._osTipTitle="Connection: "..O(h and h.summary,c)
UI.connBtn._osTipBody=(h and h.primaryFix and h.primaryFix.label)and("Click to open diagnostics · Fix: "..h.primaryFix.label)or"Click to open Connection & Fix diagnostics."
return h
end
function UI.RefreshRide(c)
local p=UI.panels and UI.panels.ride;if not p then return end;z()
local m=G.PingCooldownRemaining and G.PingCooldownRemaining()or 0
local h=m>0 and("Refresh "..m.."s")or"Refresh";if p.pingBtn._osLastTxt~=h then p.pingBtn._osLastTxt=h;p.pingBtn.text:SetText(h)end
local a,b=M.active,UI.rideMode or"choose";if b=="choose"and a then b,UI.rideMode="drivers","drivers"end
if p._lastMode~=b then
p._lastMode=b
if p.modeListBtn then C(p.modeListBtn,b=="drivers"and"tabActive"or"default")end
if p.modeMapBtn then C(p.modeMapBtn,b=="qb_map"and"tabActive"or"default")end
if p.modeQuickBtn then C(p.modeQuickBtn,b=="qb_list"and"tabActive"or"default")end
end
if b=="choose"then
Sh(p.chooseWrap,true);Sh(p.filterCard,false);p.banner:Hide();p.listFrame:Hide();p.emptyLabel:Hide();p.moreLabel:Hide();Sh(p.rideActionBtn,false)
if ap()and ap().HideAll then ap().HideAll()end;return
end
Sh(p.chooseWrap,false);Sh(p.filterCard,true);Sh(p.rideActionBtn,true)
local f=a and-134 or-72
if a then
local s=M.STAGE_RANK or{};local i=(s[a.stage]or 0)>=(s.arrived or 8)
local d,r=1,O(a.stage,a.status)
if OS.StepBar and E(OS.StepBar.RiderStep)then d,r=OS.StepBar.RiderStep(a,M.pendingInviteFrom,M.pendingSummon)end
local t=(aI(a.queuePos,0)>0 and(" Q#"..Q(a.queuePos))or"")..(aI(a.eta,0)>0 and(" ~"..Q(a.eta).."s")or"")
if p.banner._lastIsArr~=i then
p.banner._lastIsArr,p.banner.actionBtn._isDismiss=i,i
p.banner.actionBtn.text:SetText(i and"Dismiss"or"Cancel");C(p.banner.actionBtn,i and"subtle"or"danger")
p.banner.actionBtn._osTipTitle=i and"Finish / Dismiss"or"Cancel Ride"
p.banner.actionBtn._osTipBody=i and"Dismiss arrived or completed ride."or"Cancel active summon request."
p.banner.text:ClearAllPoints();J(p.banner.text,TL,p.banner,10,-7);J(p.banner.text,TR,p.banner,-70,-7)
end
local u=(M.PriceZeroLabel and M.PriceZeroLabel(a))or((a.isQuickRide or a.adapterId=="sumunion"or a.gifted)and"Free"or nil)
p.banner.text:SetText((a.isQuickRide and"|cfff5c86b[QUICK]|r "or"|cff38bdf8[NORMAL]|r ")..a.driver.." -> "..a.dest.." ("..FM(a.price,u)..") · "..r..t)
Sh(p.banner.actionBtn,true)
if p.banner.stepBar then
if p.banner.stepBar._osLastLayoutW~=444 then p.banner.stepBar._osLastLayoutW=444;p.banner.stepBar:Layout(444)end
a4(p.banner.stepBar,d,OS.StepBar.RIDER_LABELS,(d>=5)and"green"or"purple",nil);Sh(p.banner.stepBar,true)
end
Sh(p.banner,true)
elseif p.banner:IsShown()then
p.banner.actionBtn:Hide();if p.banner.stepBar then a4(p.banner.stepBar,0,OS.StepBar.RIDER_LABELS,"purple",nil);p.banner.stepBar:Hide()end;p.banner:Hide()
end
if p._lastListY~=f then
p._lastListY=f;if ap()and ap().SetTopOffset then ap().SetTopOffset(f)end
p.listFrame:ClearAllPoints();J(p.listFrame,TL,p,8,f);p.listFrame:SetSize(464,a and 240 or 300)
p.emptyLabel:ClearAllPoints();J(p.emptyLabel,TL,p,16,f-16);J(p.emptyLabel,TR,p,-16,f-16)
end
local n=p.filterBox and p.filterBox:GetText()or""
if b=="qb_list"or b=="qb_map"then
p.listFrame:Hide();p.emptyLabel:Hide();p.moreLabel:Hide()
local d,i=nil,nil;if ap()and ap().Refresh then d,i=ap().Refresh(b,n,c)end
local r=(i and i.totalLocations or 0).." hubs · |cfff5c86b"..(i and i.qrLocations or 0).." Quick|r"
if p._lastCountTxt~=r then p._lastCountTxt=r;p.countLabel:SetText(r)end
if p.rideActionBtn then
local t=aj()or aE()
if a then local s=M.NextButtonPlan();aB(p.rideActionBtn,s,s.title or"Ride",s.sub or"",not s.enabled)
elseif d and d.qrAvailable then local s="Quick Ride · "..d.qrCount.." open";aB(p.rideActionBtn,{title="Quick Ride: "..d.name,sub=s,enabled=not t},"Quick Ride: "..Tr(d.name,16).." ("..FM(d.qrPrice,"Free")..")",s,t)
elseif d and d.canBookNormal then local s="No Quick Ride available · normal list";aB(p.rideActionBtn,{title="Book Normal: "..d.name,sub=s,enabled=not t},"Book Normal: "..Tr(d.name,14).." ("..FM(d.normalBookPrice)..")",s,t)
else aB(p.rideActionBtn,{title="Select a hub",sub="",enabled=false},"Select a hub","",true)end
W(p.rideActionBtn,(a~=nil and UI.lastRidePlan and UI.lastRidePlan.enabled)and true or false)
end
return
end
if ap()and ap().HideAll then ap().HideAll()end
if p.listFrame:IsShown()then
if UI.listHovering and p.listFrame.IsMouseOver and not p.listFrame:IsMouseOver()then UI.listHovering=false end
if not c and UI.listHovering then UI.listDirty=true;return end
end
if c then UI.listDirty=false end;p.listFrame:Show();p.moreLabel:Show()
local X,e=G.GetDrivers(n,false),a and 8 or R
UI.driverScrollOffset=a9(UI.driverScrollOffset,aS(0,#X-e))
local o=false;if p.driverScroll then p.driverScroll:SetHeight(e*30-3);o=p.driverScroll:Update(UI.driverScrollOffset,e,#X)end
local j,q=o and 452 or 464,(OS.db and OS.db.rider and OS.db.rider.favs)or{}
Sh(p.emptyLabel,#X==0)
local k=#X..(#X==1 and" driver"or" drivers");if p._lastCountTxt~=k then p._lastCountTxt=k;p.countLabel:SetText(k)end
for i=1,R do
local r,d=p.rows[i],(i<=e)and X[UI.driverScrollOffset+i]or nil
if d then
if r._lastW~=j then r._lastW=j;r:SetWidth(j)end
local s=(d.key==UI.selectedDriverKey);if r._lastSel~=s then r._lastSel=s;A.ApplyCard(r,s)end
local u=OS.AltRealmlessKey and OS.AltRealmlessKey(d.key)or nil
local t=(q[d.key]or(u and q[u]))and true or false
if r._lastDrv~=d or r._lastFav~=t then
r._lastDrv,r.driverKey=d,d.key;local v=d.readOnly and true or false
local w=(t and"|cfff5c86b*|r "or"")..d.name.." - "..d.dest.."  "..FM(d.price,d.quickRide and"Free"or nil).."  "..bc(d.state)..((d.seats~=nil and d.seats==0)and" |cfff56b6bFULL|r"or"").." Q:"..d.queue.." "..a5(d)
if r._lastLine~=w then r._lastLine=w;r.text:SetText(w)end
r.actBtn.driver,r.favBtn.driver,r.blockBtn.driver=d,d,d
if r._lastRo~=v then r._lastRo=v;r.actBtn.text:SetText(v and"Whisper"or"Book");C(r.actBtn,v and"default"or"primary")end
if r._lastFav~=t then r._lastFav=t;r.favBtn.text:SetText(t and"Unfav"or"Fav")end
end
if not r:IsShown()then r:Show()end
else r.driverKey,r._lastDrv=nil,nil;if r:IsShown()then r:Hide()end end
end
local l=#X>e and("Showing "..(UI.driverScrollOffset+1).."-"..a9(#X,UI.driverScrollOffset+e).." of "..#X)or""
if p._lastMoreTxt~=l then p._lastMoreTxt=l;p.moreLabel:SetText(l)end
if p.rideActionBtn then
if a and M.NextButtonPlan then local d=M.NextButtonPlan();aB(p.rideActionBtn,d,d.title or"Quick Ride Summons",d.sub or"",not d.enabled)
else aB(p.rideActionBtn,{title="Quick Ride Summons",sub="Select bookings with fair drivers",enabled=true},"Quick Ride Summons","Select bookings with fair drivers",false)end
W(p.rideActionBtn,(a~=nil and UI.lastRidePlan and UI.lastRidePlan.enabled)and true or false)
end
end
function UI.RefreshDrive()
local p=UI.panels and UI.panels.drive;if not p then return end;z()
local a,e,b=L().dest or"Orgrimmar",Q(aI(L().price,0)),L().note or"";local d=e>0 and FM(e)or"0"
if not aa(p.destBox)and p._lastDbDest~=a then p._lastDbDest=a;p.destBox:SetText(a)end
if not aa(p.priceBox)and p._lastDbPrice~=d then p._lastDbPrice=d;p.priceBox:SetText(d)end
if not aa(p.noteBox)and p._lastDbNote~=b then p._lastDbNote=b;p.noteBox:SetText(b)end
bu(p.qrOptInBtn,"ON","OFF")
if p.wbSetupBtn then local c=L().whisperBack and true or false;p.wbSetupBtn.text:SetText(c and"ON"or"OFF");C(p.wbSetupBtn,c and"primary"or"default")end
local f=g.CrewList();Sh(p.crewEmptyLabel,#f==0)
for i=1,ax do
local h,c=p.crewRows[i],f[i]
if c then h.text:SetText(Tr(c.name,26));h.statusBadge:SetText((c.status=="group")and"|cff34d399In Group|r"or((c.status=="online")and"|cff38bdf8Online|r"or"|cff8294a9Offline|r"));h.rmBtn.crewName=c.name;h:Show()
else h:Hide()end
end
if p.startServiceBtn then local c=g.state~="closed";p.startServiceBtn.text:SetText(c and"Return to Mini HUD"or"Start Summon Service");if p.startServiceBtn.sub then p.startServiceBtn.sub:SetText(c and"Show active shift Mini HUD"or"Opens Mini HUD & Summon Portal")end end
if UI.reachModal and UI.reachModal:IsShown()then UI.RefreshReachModal()end;UI.SyncCastButton()
end
local function cu(l)return l=="ok"and"|cff34d399"or(l=="error"and"|cfff56b6b"or(l=="loading"and"|cfff5c86b"or"|cff8294a9"))end
function UI.RefreshReachModal(a)
local m=UI.reachModal;if not m then return end
local h=a or aF();local e=(h and ag(h.rows))and h.rows or{}
if m.subText then m.subText:SetText(cu(h and h.level)..O(h and h.summary,"Checking connection...").."|r")end
for i=1,af do
local r,d=m.rows[i],e[i]
if r and d then
r.lbl:SetText(O(d.label,""));r.val:SetText(cu(d.level)..O(d.value,"").."|r");r.val:ClearAllPoints()
if d.fix then r.fixBtn.fix,r.fixBtn._osTipTitle,r.fixBtn._osTipBody=d.fix,O(d.fix.label,"Fix"),"Run one-click fix for "..O(d.label,"issue")..".";r.fixBtn.text:SetText(O(d.fix.label,"Fix"));r.fixBtn:Show();P2(r.val,RT,r.fixBtn,LT,-6,0)
else r.fixBtn.fix=nil;r.fixBtn:Hide();J(r.val,RT,r,-8,0)end;r:Show()
elseif r then r.fixBtn.fix=nil;r.fixBtn:Hide();r:Hide()end
end
local b=aS(1,a9(af,#e));m.fixCard:ClearAllPoints();J(m.fixCard,TL,m,14,-(56+b*24))
local c=false
if h and h.primaryFix then
c=true;m.primaryFixBtn.fix,m.primaryFixBtn._osTipTitle,m.primaryFixBtn._osTipBody=h.primaryFix,O(h.primaryFix.label,"Fix"),"Apply recommended one-click fix."
m.primaryFixBtn.text:SetText(O(h.primaryFix.label,"Fix"));m.primaryFixBtn:Show();m.fixText:ClearAllPoints();J(m.fixText,LT,m.fixCard,10,0);P2(m.fixText,RT,m.primaryFixBtn,LT,-8,0);m.fixText:SetText("Fix first: "..O(h.primaryFix.label,h.summary))
elseif h and h.level~="ok"and h.summary and h.summary~=""then
c=true;m.primaryFixBtn.fix=nil;m.primaryFixBtn:Hide();m.fixText:ClearAllPoints();J(m.fixText,LT,m.fixCard,10,0);J(m.fixText,RT,m.fixCard,-10,0);m.fixText:SetText(h.summary)
else m.primaryFixBtn.fix=nil;m.primaryFixBtn:Hide()end
if c then ao(m.fixCard,Z.bannerBg,(h.level=="error")and Z.dangerBorder or((h.level=="loading")and Z.warnBorder or Z.stoneBorder));m.fixCard:Show();m:SetSize(380,148+b*24)
else m.fixCard:Hide();m:SetSize(380,100+b*24)end
end
local function dM(a,w,h,st,nb)
local m=CreateFrame("Frame",a,UIParent,nb and nil or aR)
m:SetSize(w,h);J(m,CT,UIParent,0,0);m:SetFrameStrata(st or"FULLSCREEN_DIALOG");m:SetMovable(true);m:EnableMouse(true);m:RegisterForDrag("LeftButton")
if m.SetClampedToScreen then m:SetClampedToScreen(true)end
m:SetScript("OnDragStart",function(s)s:StartMoving()end);m:SetScript("OnDragStop",aO)
aA(m,aO);if not nb then A.ApplyPanelFrame(m,st and Z.stoneBorder or Z.voidPurpleLight)end;return m
end
function UI.ToggleReachModal()
if not UI.reachModal then
if not E(CreateFrame)then return end
local m=dM("WildSummonsReachModal",380,296)
ah(m,"|cffe8eef7Connection & Diagnostics|r",bz,14,-12);m.subText=H(m,"|cff8294a9Checking network status...|r",aH,14,-32,nil,nil,-14);m.rows={}
for i=1,af do
local r=aq(m,352,22,14,-52-(i-1)*24,Z.cardBg,Z.stoneBorder)
r.fixBtn=J(I(r,"Fix",64,18,function(self)if self.fix then a6(self.fix)end end,"warn","Fix","Run one-click fix."),RT,r,-4,0)
r.fixBtn:Hide();r.lbl=H(r,"",T,8,nil,nil,nil,-175);r.val=J(aJ(r,T),RT,r,-8,0);r:Hide();m.rows[i]=r
end
m.fixCard=aq(m,352,42,14,-200,Z.bannerBg,Z.dangerBorder)
m.primaryFixBtn=J(I(m.fixCard,"Fix",72,22,function(self)if self.fix then a6(self.fix)end end,"warn","Fix","Run recommended one-click fix."),RT,m.fixCard,-8,0);m.primaryFixBtn:Hide()
m.fixText=J(J(aJ(m.fixCard,T),LT,m.fixCard,10,0),RT,m.fixCard,-10,0)
if m.fixText.SetWordWrap then m.fixText:SetWordWrap(true)end;if m.fixText.SetJustifyH then m.fixText:SetJustifyH(LT)end
J(I(m,"Check again",170,26,function()if g and g.CheckReachabilityNow then g.CheckReachabilityNow()end;if G and G.PingAll then G.PingAll()end;UI.RefreshReachModal(UI.RefreshConnectionBadge())end,"primary","Check Again","Send a fresh beacon and ping now."),BL,m,14,12)
J(I(m,"Close",170,26,function()m:Hide()end,"default","Close","Close diagnostics."),BR,m,-14,12)
m:Hide();UI.reachModal=m
end
if UI.reachModal:IsShown()then UI.reachModal:Hide()else UI.RefreshReachModal(UI.RefreshConnectionBadge());UI.reachModal:Show()end
end
local function dA(s)s=aS(0,Q(aI(s,0)));return s<60 and(s.."s")or(s<3600 and(Q(s/60).."m")or(Q(s/3600).."h"))end
local function dS(v,b,c)
local s=(v~=nil and not aN(v))and(O(v,""):match("^%s*(.-)%s*$")or"")or""
return s~=""and s or((b~=nil or c~=nil)and dS(b,c)or"")
end
function UI.RefreshChannelsModal(kr)
local m=UI.channelsModal;if not m then return end
local b=dS(m.adapterId,UI.channelsAdapterId,"wuber"):lower()
m.adapterId,UI.channelsAdapterId=b,b
local a,Y=(G and E(G.Get))and G.Get(b)or nil,(G and E(G.IsEnabled))and G.IsEnabled(b)and true or false
m.titleText:SetText("|cffe8eef7"..dS(a and a.label,a and a.name,b).." - Channels|r")
local nw,l,j,w,f=OS.Now(),"|cff34d399","|cfff5c86b","|cfff56b6b","|cff8294a9"
if not kr or not m.lastRefreshAt then m.lastRefreshAt=nw end
local ra,n=aS(0,Q(nw-m.lastRefreshAt)),E(OS.GetChannelSlotStats)and OS.GetChannelSlotStats()or nil
local o=ag(n)and Q(aI(n.count,0))or(E(OS.CountChannels)and Q(aI(OS.CountChannels(),0))or 0)
local p=ag(n)and Q(aI(n.cap,20))or(E(OS.GetChannelCap)and Q(aI(OS.GetChannelCap(),20))or Q(aI(OS.channelCap,20)))
local h=ag(n)and Q(aI(n.disabled,0))or 0
if h==0 and E(OS.ListDisabledChannels)then local c=OS.ListDisabledChannels();if ag(c)then h=#c end end
m.subText:SetText(f.."Updated "..(ra<2 and"just now"or(dA(ra).." ago")).." · WoW slots: |r"..(o>=p and w or f)..o.."/"..p.."|r"..(h>0 and(" "..j.."("..h.." disabled)|r")or""))
local d,k=(a and E(a.ReachFacts))and a.ReachFacts()or nil,(a and E(a.Stats))and a:Stats()or nil
if not ag(d)then d=nil end;if not ag(k)then k=nil end
local gN,x,gD,gA=E(OS.GetChannelIdByName)and OS.GetChannelIdByName,E(OS.GetChannelIdBySubstr)and OS.GetChannelIdBySubstr,E(OS.IsChannelDisabled)and OS.IsChannelDisabled,E(OS.GetChanAct)and OS.GetChanAct
local q=dS(a and E(a.ActiveChannelName)and a.ActiveChannelName()or nil,d and d.channel,k and k.channel)
if q==""then if b=="sumunion"then q="SummonersUnion"elseif b=="chat"then local _,c=x and x("services");q=dS(c,"Services")end end
local e,t,D,cf={},{},(b=="wuber"or b=="wyft"),d and(d.addonConflict or d.wuberConflict or d.wyftConflict)
local function u(r,s,i,mn,vc)
if#e>=3 then return end;local c=i:lower()
if c~=""then if t[c]then return end;t[c]=true end
e[#e+1]={r=r,cl=s,ch=i,mn=mn,vc=vc}
end
if D then
u("LIVE",cf and j or l,q,true)
local c=dS(d and d.nextChannel,a and E(a.NextChannelName)and a.NextChannelName()or nil,k and(k.nextChannel or k.nx))
if c~=""then local r=d and not aN(d.nextVoice)and d.nextVoice==true;u(r and"Most Active"or"NEXT",r and"|cfff5c86b"or"|cff38bdf8",c,false,r)end
local i=dS(d and d.lookChannel);if i~=""then u("LOOK",f,i)end
if Y and#e<3 and E(OS.ScanChanList)then
local r=b=="wuber"and"wuber"or"wyft"
OS.ScanChanList(function(ci,nm,ds)if#e<3 and not ds and type(ci)=="number"and ci>0 then local s=dS(nm);if s~=""and s:lower():sub(1,#r)==r then u("OTHER",f,s)end end end)
end
else u("Active","|cff38bdf8",q,true)end
local X=#e
for i=1,3 do
local c,r=m.cards[i],e[i]
if r then
local s,ci=r.ch,0
if s~=""and gN then ci=Q(aI(gN(s),0))end
if ci<=0 and b=="chat"and x then local sc,sn=x("services");sc=Q(aI(sc,0));if sc>0 then ci=sc;local cs=dS(sn);if cs~=""then s=cs end end end
c.channel,c.role,c.chatNum=s,r.r,ci
c.head:SetText(r.cl.."["..r.r.."]|r "..(s~=""and s or(f.."(none)|r")))
c.slot:SetText(ci>0 and(l.."/"..ci.."|r")or(f.."not joined|r"))
local dc,sT,hT,hB=(s~=""and gD and gD(s))and true or false,nil,nil,nil
if not Y then sT=f.."Disabled|r"
elseif aY()then sT=l.."Test Mode|r"
elseif r.mn then
if cf then local ex=b=="wyft"and"Wyft"or"Wuber";hT=ex.." & WildSummons Both Loaded";hB="WildSummons paused its "..ex.." sender so both addons do not fight over chat channels. Disable the "..ex.." addon and /reload for full WildSummons control, or keep "..ex.." enabled and open for refreshes."
elseif d and d.tsuConflict then hT="Summoners Union & WildSummons Both Loaded";hB="WildSummons paused its Summoners Union sender so both addons do not collide. Disable Summoners Union and /reload for full control, or keep it enabled."end
sT=cf and(ci>0 and j.."Addon conflict (paused)|r"or w.."Addon conflict|r")
or(d and d.tsuConflict)and(j.."TSU active|r")
or(d and d.channelCapHit)and(w.."Channels full|r")
or(d and d.refusedReason)and(w..dS(E(OS.RefusalText)and OS.RefusalText(d.refusedReason)or d.refusedReason).."|r")
or(d and d.needsManualJoin)and(j.."Manual /join needed|r")
or(ci>0)and((d and d.locked)and(l.."Live (locked)|r")or(D and(j.."Joined (checking)|r")or(l.."Joined|r")))
or(dc and(j.."Disabled slot|r"))or(d and d.loginDeferred and(j.."Joining...|r"))or(j.."Not joined|r")
else sT=ci>0 and(l..(r.vc and"Joined (voice)|r"or"Joined|r"))or(j..(dc and"Disabled slot|r"or"Not joined|r"))end
c.status:SetText(sT)
if c.helpBtn then
if hT then c.helpBtn._osTipTitle,c.helpBtn._osTipBody=hT,hB;c.helpBtn:Show()else c.helpBtn:Hide()end
if E(c.status.ClearAllPoints)then c.status:ClearAllPoints()end
J(c.status,TL,c,hT and 30 or 10,-27);P2(c.status,TR,c.act,TL,-8,0)
end
local ac=(s~=""and gA)and gA(b,s,60)or nil
local dn,rn,av=ag(ac)and Q(aI(ac.drv,0))or 0,ag(ac)and Q(aI(ac.rdr,0))or 0,ag(ac)and OS.OptNum(ac.age)or nil
local ab=av and(dA(av).." ago")or"idle"
c.act:SetText(((dn>0 or rn>0)and"|cffe8eef7"or f)..(b=="chat"and(dn.." WTS · "..rn.." WTB · "..ab)or(dn.." drv · "..rn.." rdr · "..ab)).."|r");c:Show()
else c.channel,c.role,c.chatNum=nil,nil,nil;if c.helpBtn then c.helpBtn:Hide()end;c:Hide()end
end
local v,y,et=m.extBtn,m.extCard,m.extText
if D then
local c=b=="wuber"and"Wuber Ch"or"Wyft Ch"
v.text:SetText(c);v._osTipTitle=c;v._osTipBody="Cross-check external addon channel."
y:ClearAllPoints();J(y,TL,m,14,-(60+X*52))
et:SetText((m._extRes and m._extRes.aid==b)and m._extRes.text or(f.."Click "..c.." to cross-check external addon.|r"))
v:Show();y:Show();m:SetSize(400,152+X*52)
else v:Hide();y:Hide();m:SetSize(400,104+X*52)end
end
function UI.ToggleChannelsModal(b)
if not UI.channelsModal then
if not E(CreateFrame)then return end
local m=dM("WildSummonsChannelsModal",400,256)
m.titleText=H(m,"|cffe8eef7Channels|r",bz,14,-12,nil,nil,-14);m.subText=H(m,"",aH,14,-34,nil,nil,-14);m.cards={}
for i=1,3 do
local c=aq(m,372,48,14,-56-(i-1)*52,Z.cardBg,Z.stoneBorder)
c.slot=J(aJ(c,T),TR,c,-10,-8);c.head=H(c,"",FN,10,-7,c.slot,TL,-8)
c.act=J(aJ(c,T),TR,c,-10,-27);c.status=H(c,"",aH,10,-27,c.act,TL,-8);c.helpBtn=J(I(c,"?",16,16,nil,"default"),TL,c,10,-25);c.helpBtn:Hide();c:Hide();m.cards[i]=c
end
local d=aq(m,372,44,14,-164,Z.bannerBg,Z.stoneBorder);m.extCard=d
local f=J(I(d,"Wuber Ch",76,22,function()
local p=m.adapterId or"wuber"
local c=E(OS.ReadExternalAddonChannel)and OS.ReadExternalAddonChannel(p)or nil
if not ag(c)then c={loaded=false,hint="unavailable"}end
local s,k,h,i=(not aN(c.loaded))and c.loaded==true,dS(c.name),dS(c.channel),dS(c.hint)
if k==""then k=p=="wyft"and"Wyft"or"Wuber"end
local q,j,t,u=OS.OptNum(c.slot),OS.OptNum(c.chatNum),nil,nil
if(not j or j<=0)and h~=""and E(OS.GetChannelIdByName)then j=Q(aI(OS.GetChannelIdByName(h),0))end
if not aN(c.joined)then t=c.joined end;if not aN(c.speaking)then u=c.speaking end
local o,l,n=(j and j>0)and("/"..Q(j))or"not joined",nil,nil
if s and h~=""then
local r=((q and q>0)and(" #"..Q(q))or"")..(u==true and" · speaking"or(t==false and j and j>0 and" · not joined"or""))..(i~=""and(" · "..i)or"")
l="|cff34d399"..k.."|r: "..h.." ("..o..")"..r;n=k.." channel: "..h.." ("..o..")"..r.."."
elseif s then local r=i~=""and i or(k.." loaded (no channel)");l="|cfff5c86b"..r.."|r";n=r.."."
elseif h~=""then local r=i~=""and i or(k.." not loaded");l="|cff8294a9"..r.."|r · "..h.." ("..o..")";n=r.." ("..h.." "..o..")."
else local r=i~=""and i or(k.." not loaded");l="|cff8294a9"..r.."|r";n=r.."."end
m._extRes={aid=p,text=l,res=c};m.extText:SetText(l);B(n)
end,"default","Wuber Ch","Cross-check external addon."),RT,d,-8,0)
local e=P2(J(aJ(d,T),LT,d,10,0),RT,f,LT,-8,0)
if e.SetWordWrap then e:SetWordWrap(true)end;if e.SetJustifyH then e:SetJustifyH(LT)end
m.extBtn,m.extText,d.btn,d.text=f,e,f,e;d:Hide()
m.refreshBtn=J(I(m,"Refresh",180,26,function()m.lastRefreshAt=OS.Now();UI.RefreshChannelsModal()end,"primary","Refresh","Refresh channels."),BL,m,14,12)
m.closeBtn=J(I(m,"Close",180,26,function()m:Hide()end,"default","Close","Close channels."),BR,m,-14,12)
m:Hide();UI.channelsModal=m
end
local m,a=UI.channelsModal,dS(b):lower()
if a==""then if m:IsShown()then m:Hide();return end;a=m.adapterId or"wuber"
elseif m:IsShown()and m.adapterId==a then m:Hide();return end
if not m:IsShown()or m.adapterId~=a then m._extRes=nil end
m.adapterId,UI.channelsAdapterId,m.lastRefreshAt=a,a,OS.Now();UI.RefreshChannelsModal();m:Show()
end
local dK={
{"adTextBox","/Services Ad ({dest}, {price}, {kw})","adText",180,true,false,false},
{"whisperBackTextBox","/Services Whisper-Back ({dest}, {price}, {kw})","whisperBackText",180,true,false,false},
{"inviteTextBox","Invite Whisper — optional ({rider}, {dest}, {price})","inviteText",180,false,false,false},
{"partyTextBox","Party Callout ({rider}, {dest}, {price})","partyText",160,false,true,false},
{"driverThanksBox","Driver Thank-You ({rider}, {dest}, {price})","thanksText",180,true,true,false},
{"riderThanksBox","Rider Thank-You ({driver}, {dest}, {price})","thanksText",180,true,false,true},
}
local function dN(f)local D=OS.DEFAULTS;local t=D and(f[7]and D.rider or D.driver);return O(t and t[f[3]],"")end
local function dP(m,f,sc)
z();local x,t=m[f[1]],f[7]and OS.db.rider or L();if not x then return end
local s=ba(x:GetText(),f[4]);if s==""and f[5]then s=dN(f)end
t[f[3]]=s;if not aa(x)then x:SetText(s)end;if sc and f[6]then UI.SyncCastButton()end
end
function UI.RefreshMessagesModal()
local m=UI.messagesModal;if not m then return end;z()
for i=1,#dK do
local f=dK[i];local x,t=m[f[1]],f[7]and OS.db.rider or L()
if x and not aa(x)then local s=ba(t[f[3]],f[4]);if s==""and f[5]then s=dN(f)end;x:SetText(s)end
end
end
function UI.ToggleMessagesModal()
if not UI.messagesModal then
if not E(CreateFrame)then return end
local m=dM("WildSummonsMessagesModal",460,444)
m.titleText=H(m,"|cffe8eef7Custom Messages|r",bz,14,-12,nil,nil,-14)
m.subText=H(m,"|cff8294a9Customize automated texts. Blank optional fields turn them off.|r",aH,14,-34,nil,nil,-14)
m.cards,m._boxes={},{}
local function esc()UI.RefreshMessagesModal()end
for i=1,#dK do
local f=dK[i];local c=aq(m,432,54,14,-54-(i-1)*57,Z.cardBg,Z.stoneBorder)
c.label=H(c,f[2],T,10,-7,nil,nil,-10)
local x=J(ai(c,412,22,function()dP(m,f,true)end,esc),TL,c,10,-24)
c.box,m[f[1]],m.cards[i],m._boxes[i]=x,x,c,x
end
m.saveBtn=J(I(m,"Save",140,26,function()
bU(m._boxes);for i=1,#dK do dP(m,dK[i],false)end;UI.SyncCastButton();UI.RefreshMessagesModal();B("Custom messages saved.")
end,"primary","Save","Apply all custom messages."),BL,m,14,12)
m.resetBtn=P2(I(m,"Reset",140,26,function()
for i=1,#m._boxes do m._boxes[i]._osEsc=true end;bU(m._boxes);for i=1,#m._boxes do m._boxes[i]._osEsc=nil end
z();for i=1,#dK do local f=dK[i];(f[7]and OS.db.rider or L())[f[3]]=dN(f)end;UI.SyncCastButton();UI.RefreshMessagesModal();B("Custom messages reset to defaults.")
end,"subtle","Reset","Restore all custom messages to defaults."),LT,m.saveBtn,RT,6,0)
m.closeBtn=J(I(m,"Close",140,26,function()m:Hide()end,"default","Close","Close custom messages."),BR,m,-14,12)
m:Hide();UI.messagesModal=m
end
if UI.messagesModal:IsShown()then UI.messagesModal:Hide()else UI.RefreshMessagesModal();UI.messagesModal:Show()end
end
local function bX(a,d,b)
if not a or a.isStub then return nil end
local c=O(a.label or a.name,a.id);if not d then return{label="Enable "..c,kind="enable_nets",target=a.id}end
if E(a.NeedsManualJoin)and a.NeedsManualJoin()then
local e=E(a.ActiveChannelName)and a.ActiveChannelName()or""
local f=(aV(e)and e~="")and e or(a.id=="sumunion"and"SummonersUnion"or a.id)
if OS.GetChannelIdByName(f)<=0 then return{label="Join "..f,kind="join",target=f}end
end
if b and ag(b.rows)then
local e,f=O(a.id,""):lower(),c:lower()
for i=1,#b.rows do
local h=b.rows[i]
if h and h.fix and h.level~="ok"then
local j,k=O(h.label,""):lower(),O(h.fix.target,""):lower()
if(h.adapterId and h.adapterId==a.id)or(e~=""and(j:find(e,1,true)or k==e))or(e=="native"and(j:find("opensummon",1,true)or j:find("opensum",1,true)))or(f~=""and j:find(f,1,true))then return h.fix end
end
end
end
return nil
end
function UI.RefreshNetworks()
local p=UI.panels and UI.panels.networks;if not p then return end;z()
local c,d,b=OS.db.stats or{},G.List(),aF()
for i=1,aC do
local e,a=p.rows[i],d[i]
if a then
local k,f,j=G.IsEnabled(a.id),E(a.Stats)and a:Stats()or{},O(a.label or a.name,a.id)
local m=(not a.isStub)and ac[a.id]or nil
e.title:SetText(j..(m and(" "..m)or"").."  "..(k and"|cff34d399ON|r"or"|cff8294a9OFF|r"))
if a.isStub then e.meta:SetText(a.stubNote or"Stub")
elseif a.id=="chat"then e.meta:SetText("RX: "..(f.rx or 0).."  Seen: "..(f.seen or 0).."  Ads: "..(c.chatAdsSeen or 0).."  /Services: "..(c.servicesPosts or 0))
elseif a.id=="native"or a.id=="wuber"or a.id=="wyft"or a.id=="sumunion"then
local q=E(a.ReachFacts)and a.ReachFacts()or nil
local r=(E(a.ActiveChannelName)and a.ActiveChannelName())or(q and q.channel)or""
local t=(aV(r)and r~="")and r or(a.id=="sumunion"and"SummonersUnion"or nil)
local u=(E(a.NeedsManualJoin)and a.NeedsManualJoin())or(q and q.needsManualJoin)or false
local v=k and((q and q.joined)or(t and t~=""and OS.GetChannelIdByName(t)>0))
local s=""
if k and t and t~=""then
if q and q.channelCapHit then s="  |cfff56b6bChannels full|r"
elseif q and q.refusedReason then s="  |cfff56b6b"..OS.RefusalText(q.refusedReason).."|r"
elseif v then s="  Ch: "..t
elseif u then s="  |cfff5c86bFix: /join "..t.."|r"
elseif OS.IsChannelDisabled(t)then s="  |cfff5c86bDisabled slot|r"
elseif q and q.loginDeferred then s="  |cfff5c86bJoining...|r"
else s="  |cfff5c86bNot joined|r"end
end
local w=(a.id=="sumunion"and not(k and(u or(q and(q.refusedReason or q.channelCapHit)))))and(s~=""and" · Passive; ignores flag sync"or"  Passive; ignores flag sync")or""
e.meta:SetText("RX:"..(f.rx or 0).." TX:"..(f.tx or 0).." Seen:"..(f.seen or 0)..s..w)
else e.meta:SetText("RX: "..(f.rx or 0).."  TX: "..(f.tx or 0).."  Seen: "..(f.seen or 0).."  Dropped: "..(f.dropped or 0))end
e.aid,e.toggleBtn.adapterId=a.id,a.id;e.toggleBtn.text:SetText(k and"Disable"or"Enable")
e.toggleBtn._osTipBody=a.id=="sumunion"and"Enable or disable Summoners Union (Passive; ignores flag sync)."or"Enable or disable network adapter."
local n=not a.isStub
if n then e.chBtn.adapterId,e.chBtn._osTipTitle=a.id,j.." - Channels";e.chBtn:Show()else e.chBtn.adapterId=nil;e.chBtn:Hide()end
local h=bX(a,k,b);local o=h~=nil
local l=o and-188 or(n and-128 or-88)
if e._lastRI~=l then
e._lastRI=l
e.title:ClearAllPoints();J(e.title,TL,e,10,-8);J(e.title,TR,e,l,-8)
e.meta:ClearAllPoints();J(e.meta,TL,e,10,-27);J(e.meta,TR,e,l,-27)
end
if h then e.fixBtn.fix,e.fixBtn._osTipTitle,e.fixBtn._osTipBody=h,O(h.label,"Fix Network"),"Run one-click fix for "..j..".";e.fixBtn:Show()else e.fixBtn.fix=nil;e.fixBtn:Hide()end
e:Show()
else e.aid,e.chBtn.adapterId,e.fixBtn.fix=nil,nil,nil;e:Hide()end
end
end
function UI.RefreshBlocklist()
local p=UI.panels and UI.panels.blocklist;if not p then return end;z()
local b=bm.List();UI.blockScrollOffset=a9(UI.blockScrollOffset,aS(0,#b-U))
local d,a=OS.Epoch(),{}
for k,v in pairs(OS.db.rider.letDown or{})do if OS.FairSort.IsLetDownActive(v,d)then a[#a+1]=k end end;table.sort(a)
p.letDownLabel:SetText(#a>0 and("Active let-downs ("..#a.."): "..aT(a,", "))or"Active let-downs (24h local penalty): none.")
Sh(p.emptyLabel,#b==0)
for i=1,U do
local f,e=p.rows[i],b[UI.blockScrollOffset+i]
if e then f.text:SetText(e.name.." |cffa855f7["..e.role.."]|r"..((e.note and e.note~="")and(" - "..e.note)or""));f.unblockBtn.entryKey,f.unblockBtn.entryName=e.key,e.name;f:Show()else f:Hide()end
end
local c=#b-(UI.blockScrollOffset+U)
p.moreLabel:SetText(c>0 and("+"..c.." more blocked (scroll wheel)")or("Total blocked: "..#b))
end
local function S(b,a)b.text:SetText(a and"ON"or"OFF");C(b,a and"primary"or"subtle")end
local function bj()local b=UI.panels and UI.panels.settings and UI.panels.settings.testModeBtn;if not b then return end;local a=aY();b.text:SetText(a and"ON"or"OFF");C(b,a and"warn"or"subtle")end
function UI.RefreshSettings()
local p=UI.panels and UI.panels.settings;if not p then return end;z()
local d,r,h=OS.db.driver,OS.db.rider,OS.db.history or{}
S(p.autoInviteBtn,d.autoInvite~=false);S(p.whisperBackBtn,d.whisperBack and true or false);S(p.autoThankBtn,r.autoThank~=false)
S(p.soundsBtn,d.sounds and true or false);S(p.autoPauseBtn,d.autoPause and true or false);S(p.autoLeaveBtn,r.autoLeaveOnCancel and true or false)
S(p.partyCalloutBtn,d.partyCallout and true or false);S(p.minimapBtn,OS.db.ui.showMinimap~=false)
if p.mapPinsBtn then S(p.mapPinsBtn,OS.db.ui.showMapPins~=false)end
if p.mapIconSizeBtn then local s=O(OS.db.ui.mapIconSize,"large"):lower();p.mapIconSizeBtn.text:SetText(s=="small"and"Small Pin"or(s=="logo"and"Logo"or"Large Pin"))end
local a=OS.DetectRuleset()or""
p.rulesetBtn.text:SetText((d.ruleset and d.ruleset~="")and d.ruleset or(a~=""and("Auto ("..a..")")or"Auto"))
if p.seatsModeBtn then
local m=O(d.seatsMode,"auto"):lower();p.seatsModeBtn.text:SetText(m:sub(1,1):upper()..m:sub(2))
if p.seatsBox and not aa(p.seatsBox)then p.seatsBox:SetText(tostring(Q(aI(d.seats,3))))end
if p.seatsBox and p.seatsBox.SetEnabled then p.seatsBox:SetEnabled(m=="manual")end
end
if not aa(p.minShardsBox)then p.minShardsBox:SetText(tostring(Q(aI(d.minShards,1))))end
if not aa(p.adCooldownBox)then p.adCooldownBox:SetText(tostring(Q(aI(d.adCooldown,900))))end
if not aa(p.kwBox)then p.kwBox:SetText(O(d.whisperKeyword,"summon"))end
bj();if p.historyLabel then p.historyLabel:SetText("Local history: "..Q(aI(h.rides,0)).." rides | "..Q(aI(h.summons,0)).." summons")end
if UI.messagesModal and UI.messagesModal:IsShown()then UI.RefreshMessagesModal()end
end
local function by(t,f)
if t=="ride"then UI.RefreshRide(f)elseif t=="drive"then UI.RefreshDrive()elseif t=="networks"then UI.RefreshNetworks()
elseif t=="blocklist"then UI.RefreshBlocklist()elseif t=="settings"then UI.RefreshSettings()end
end
function UI.RefreshAll()if not ad()then return end;a7();UI.RefreshTestBadge();UI.RefreshConnectionBadge();by(UI.activeTab,true)end
function UI.SetRideMode(a)
UI.rideMode=(a=="qb_list"or a=="qb_map"or a=="choose")and a or"drivers"
UI.qbScrollOffset,UI.listHovering,UI.listDirty=0,false,false;if OS.QuickBookMenu then ap().hovering,ap().dirty=false,false end
if UI.panels and UI.panels.ride then if ad()and UI.activeTab=="ride"then UI.RefreshRide(true)else UI.ShowTab("ride")end end
end
function UI.OpenDriversFiltered(b,c)
if not UI.frame then UI.Create()end;UI.rideMode,UI.selectedDriverKey="drivers",c
local a=UI.panels and UI.panels.ride
if a and a.filterBox and b~=nil then local t=O(b,"");a._suppressFilterChange=true;a.filterBox:SetText(t);a._suppressFilterChange=false;Sh(a.filterHint,t=="");UI.driverScrollOffset=0 end
if UI.ShowTab then UI.ShowTab("ride")end
end
function UI.ShowTab(a)
if not UI.frame then UI.Create()end;if not UI.frame then return end
local t=O(a,"ride"):lower();if not UI.panels[t]then t="ride"end
local b=UI.frame:IsShown();UI.activeTab=t;z();OS.db.ui.activeTab=t
if t=="drive"and g and g.RequestCrewExternalRefresh then g.RequestCrewExternalRefresh()end
for k,p in pairs(UI.panels)do if k==t then p:Show()else p:Hide()end end
UI.frame:Show();UI.SyncRiderHud();a7();if not b then UI.RefreshTestBadge();UI.RefreshConnectionBadge()end;by(t,true)
end
function UI.Toggle()
if not UI.frame then UI.Create()end;if not UI.frame then return end
if UI.frame:IsShown()then UI.frame:Hide();UI.SyncCastButton();UI.SyncRiderHud()else UI.ShowTab(OS.db and OS.db.ui and OS.db.ui.activeTab or"ride")end
end
local bY={TOPLEFT=true,TOP=true,TOPRIGHT=true,LEFT=true,CENTER=true,RIGHT=true,BOTTOMLEFT=true,BOTTOM=true,BOTTOMRIGHT=true}
local function a3(f)
if not f then return end
local u=OS.db and OS.db.ui
if f.SetScale then f:SetScale(OS.ClampScale(ag(u)and u.scaleMain or 1))end
local a=(ag(u)and not aN(u.point)and aV(u.point)and bY[u.point])and u.point or CT
local x,y=OS.OptNum(ag(u)and u.x or nil)or 0,OS.OptNum(ag(u)and u.y or nil)or 0
if math.abs(x)>12000 or math.abs(y)>12000 then a,x,y=CT,0,0 end;f:ClearAllPoints();J(f,a,UIParent,x,y)
end
local function bk(f,ns)
if not f or not E(f.GetPoint)then return end
local d,a,_,_,x,y=pcall(f.GetPoint,f,1);if not d or aN(a)or not aV(a)or not bY[a]then return end
local b,c=OS.OptNum(x),OS.OptNum(y);if not b or not c or math.abs(b)>12000 or math.abs(c)>12000 then return end
if ns then return{a,b,c}end;z();OS.db.ui.point,OS.db.ui.x,OS.db.ui.y=a,Q(b+0.5),Q(c+0.5)
end
local RS={}
;(function()
local U,cf,up,p,d,o,t,n,dr,op=UI,CreateFrame,UIParent,{.5,.75,1,1.25,1.5},{1,1,1},{1,1,1},{},{"Main ","Driver ","Rider "}
local function cs(v)return OS.ClampScale(v)end
local function ss(f,s)if f and f.SetScale then f:SetScale(s)end end
local function gs(f,b)local s=aL(f,"GetScale")or b or 1;return s>0 and s or 1 end
local function g3()z();local u=OS.db.ui;return cs(u.scaleMain),cs(u.scaleDriver),cs(u.scaleRider)end
local function pt(f,a,x,y)f:ClearAllPoints();J(f,a,up,x,y)end
local function lv(f,v)if f.SetFrameLevel then f:SetFrameLevel(v)end end
local function xy(f,a)if E(f)then local k,x,y=pcall(f,a);x,y=k and OS.OptNum(x),k and OS.OptNum(y);if x and y then return x,y end end end
local function sc(F,ns,b)if not F then return end;local s,x,y=gs(F,b),xy(F.GetCenter,F);local k=ns and cs(ns)or s;if ns then ss(F,k)end;if x then pt(F,CT,(x*s-(aL(up,"GetWidth")or 1024)*.5)/k,(y*s-(aL(up,"GetHeight")or 768)*.5)/k)end end
local function su()local b=U.resizeBar;for i=1,3 do local s=Q(cs(d[i])*100+.5).."%";if t[i]then local x=t[i].pill;x.text:SetText(s);x._osTipTitle=s end;if b then local x,m=b._b[i],n[i]..s;x.text:SetText(m);x._osTipTitle=m end end end
local function sd(ab)local x=dr;if x then dr=nil;if x.h then x.h:SetScript("OnUpdate",nil)end;if not ab then sc(x.f,nil,x.s)end end end
local function cl(sv)
sd(not sv);if not U.resizeMode then return end;U.resizeMode=false
for i=1,3 do Sh(t[i])end;Sh(U.resizeBar);local f=U.frame
if sv then z();local u=OS.db.ui;u.scaleMain,u.scaleDriver,u.scaleRider=cs(d[1]),cs(d[2]),cs(d[3]);if f then bk(f)end;U.ApplyAllScales();B("HUD scales saved.")
elseif f then ss(f,o[1]or 1);if op then pt(f,op[1],op[2],op[3])else a3(f)end end
end
RS.c=cl
local function od()
local x=dr;if not x then return end
if aj()or not U.resizeMode then cl();return end
if not x.f or not x.f:IsShown()then sd();return end
if E(IsMouseButtonDown)then local a,v=pcall(IsMouseButtonDown,"LeftButton");if a and not aN(v)and not v then sd();return end end
local cx,cy=xy(GetCursorPosition);if not cx then return end
local dx,dy=cx/x.u+x.x-x.l,x.t-(cy/x.u-x.y);local s=cs((dx*x.w+dy*x.H)/(x.w*x.w+x.H*x.H))
if s~=x.s then x.s,d[x.k]=s,s;ss(x.f,s);x.f:ClearAllPoints();P2(x.f,TL,up,BL,x.l/s,x.t/s);su()end
end
local function sa(k,s)s=cs(s);d[k]=s;sc(k==1 and U.frame or t[k],s);su()end
local function sp(k)if aj()or not U.resizeMode then return end;sd();local c,nx=d[k]or 1,.5;for i=1,5 do if p[i]>c+.005 then nx=p[i];break end end;sa(k,nx)end
local function ct(P,F,k,w,H,x,y)
local h,fl,g=cf("Button",nil,P),(aL(P,"GetFrameLevel")or 1)+10,"Interface\\ChatFrame\\UI-ChatIM-SizeGrabber-"
h:SetSize(18,18);J(h,BR,P,x,y);h:EnableMouse(true);lv(h,fl)
if h.SetNormalTexture then h:SetNormalTexture(g.."Up");if h.SetHighlightTexture then h:SetHighlightTexture(g.."Highlight")end;if h.SetPushedTexture then h:SetPushedTexture(g.."Down")end
elseif h.CreateTexture then local tx=h:CreateTexture(nil,"OVERLAY");if tx then tx:SetSize(18,18);J(tx,CT,h);tx:SetTexture(g.."Up")end end
h:SetScript("OnMouseDown",function(_,b)if(b and b~="LeftButton")or aj()or not U.resizeMode then return end;sd();local e,cx,cy=aL(up,"GetEffectiveScale")or 1,xy(GetCursorPosition);e=e>0 and e or 1;if not cx then return end;local s=gs(F);local l,tp=(aL(F,"GetLeft")or 0)*s,(aL(F,"GetTop")or 0)*s;dr={k=k,f=F,h=h,w=w,H=H,u=e,l=l,t=tp,x=l+w*s-cx/e,y=cy/e-(tp-H*s),s=s};h:SetScript("OnUpdate",od)end)
local function dn()if dr and dr.h==h then sd()end end;h:SetScript("OnMouseUp",dn);aA(h,dn)
local pl=P2(I(P,"100%",54,20,function()sp(k)end),RT,h,LT,-4,0);lv(pl,fl);P.handle,P.pill=h,pl
end
local function bt(P,w,h,x,y,tx,s)local b=cf("Button",nil,P);b:SetSize(w,h);J(b,TL,P,x,y);b.text=ah(b,tx,bz,0,0,CT);A.ApplySummonButton(b);if b.sub then b.sub:SetText(s)end;b:EnableMouse(false)end
local function sb(P,w,y,cp,c)local S=OS.StepBar;local st=(S and E(S.Create))and S.Create(P,w,5,cp);if st then J(st,TL,P,10,y);a4(st,3,cp and S.DRIVER_LABELS or S.RIDER_LABELS,"purple",c)end end
local function pf(P,h,y)local f=cf("Frame",nil,P,aR);f:SetSize(416,h);J(f,TL,P,0,y);A.ApplyPanelFrame(f,Z.stoneBorder);return f end
local function ep()
if not E(cf)then return end
local f=U.frame
if not U.resizeOverlay and f then local ov=cf("Frame",nil,f);ov:SetSize(80,24);J(ov,BR,f,-10,10);ov:EnableMouse(false);lv(ov,(aL(f,"GetFrameLevel")or 1)+20);ct(ov,f,1,520,580,0,0);ov:Hide();U.resizeOverlay,t[1]=ov,ov end
if not U.resizeDriver then
local r=dM("WildSummonsResizeDriver",416,352,"DIALOG",true);bt(r,416,66,0,0,"Summon: DemoRider","Click or press keybind")
local m=pf(r,214,-72);H(aq(m,396,30,10,-10,Z.inputBg,Z.stoneBorder),"|cff34d399AVAILABLE · Orgrimmar · 2g|r",FH,8,nil,nil,nil,-8)
sb(m,396,-60,true,"In group - click Summon");ah(m,"Whisper: ON | QR: ON | Post Ad",T,10,-106);ah(m,"Pause · 12 Shards · Stop Service",T,10,-142)
H(aq(pf(r,62,-290),400,46,8,-8,Z.cardBg,aD),"#1 |cff38bdf8[NORM]|r[|cff38bdf8OS|r] DemoRider · 2g · joined",T,6,-4,nil,nil,-6)
ct(r,r,2,416,352,-4,4);r:Hide();U.resizeDriver,t[2]=r,r
end
if not U.resizeRider then
local r=dM("WildSummonsResizeRider",420,168,"DIALOG");bt(r,400,62,10,-10,"Accept Summon","Click to accept portal")
H(r,"|cff38bdf8[NORMAL]|r Orgrimmar (2g) · Portal up",FH,12,-79,nil,nil,-70);sb(r,400,-104,false)
ct(r,r,3,420,168,-4,4);r.pill:ClearAllPoints();J(r.pill,TR,r,-10,-76);r:Hide();U.resizeRider,t[3]=r,r
end
if not U.resizeBar then
local b=dM("WildSummonsResizeBar",400,78);pt(b,TP,0,-40);aA(b,function()if U.resizeMode then cl()end end)
H(b,"Resize HUDs — Drag corners (20-200%) or click % (50-150%)",T,10,-8,nil,nil,-10);b._b={}
for i,k in ipairs({"mainBtn","driverBtn","riderBtn"})do b[k]=J(I(b,n[i].."100%",122,20,function()sp(i)end),TL,b,11+(i-1)*128,-26);b._b[i]=b[k]end
b.saveBtn=J(I(b,"Save / Done",122,20,function()cl(true)end,"primary"),TL,b,11,-50)
b.resetBtn=J(I(b,"Reset 100%",122,20,function()if not aj()and U.resizeMode then sd();for j=1,3 do sa(j,1)end end end,"subtle"),TL,b,139,-50)
b.cancelBtn=J(I(b,"Cancel",122,20,function()cl()end),TL,b,267,-50);b:Hide();U.resizeBar=b
end
end
function U.ApplyAllScales()
local sm,sd2,sr=g3();ss(U.frame,sm);ss(U.riderHud,sr)
if aj()then U.castScaleDirty,U.castButtonDirty=true,true;return end
local m=U.miniHud;U.castScaleDirty=false;ss(m,sd2);ss(U.castBtn,sd2)
if m and m.queueDrawer then cA(m,m.queueDrawer._lastH or 62)end
end
function U.ToggleResizeMode()
if U.resizeMode then cl();return end
if aj()then B("Finish combat before resizing HUDs.");return end
z();local f=U.frame or U.Create();if not f then return end
local sm,sd2,sr=g3();o,d,op={sm,sd2,sr},{sm,sd2,sr},bk(f,true)
ep();U.resizeMode=true;if not f:IsShown()then U.ShowTab(OS.db.ui.activeTab or"ride")end;ss(f,sm)
for i,v in ipairs({{260,0},{-260,-180}})do local r,k=t[i+1],d[i+1];if r then ss(r,k);pt(r,CT,v[1]/k,v[2]/k);r:Show()end end
Sh(t[1],true);Sh(U.resizeBar,true);su()
end
end)()
function UI.Create()
if UI.frame or not E(CreateFrame)then return UI.frame end
local f=CreateFrame("Frame","WildSummonsMainFrame",UIParent,aR)
f:SetSize(520,580);a3(f);f:SetFrameStrata("DIALOG");f:SetMovable(true);f:EnableMouse(true)
if f.SetClampedToScreen then f:SetClampedToScreen(true)end;f:RegisterForDrag("LeftButton")
f:SetScript("OnDragStart",function(self)self._dragging=true;self:StartMoving()end)
f:SetScript("OnDragStop",function(self)self._dragging=false;self:StopMovingOrSizing();if not UI.resizeMode then bk(self)end end)
aA(f,function(self)local w=self._dragging;self._dragging=false;aO(self);if w and not UI.resizeMode then bk(self)end end)
A.ApplyWindowChrome(f);A.ApplyHeader(f)
local a=CreateFrame("Frame",nil,f,aR);a:SetSize(48,18)
if f._osHeader and f._osHeader.title then P2(a,LT,f._osHeader.title,RT,8,0)else J(a,TL,f,240,-30)end
ao(a,Z.warnBg,Z.warnBorder);a.text=ah(a,"|cfff5c86b[TEST]|r",T,0,0,CT);a:Hide();UI.testBadge=a
UI.connBtn=J(I(f,"..",24,24,function()UI.ToggleReachModal()end,"warn","Connection Status","Click to open Connection & Fix diagnostics."),TR,f,-74,-27)
J(I(f,"X",24,24,function()f:Hide();UI.SyncCastButton();UI.SyncRiderHud()end,"danger","Close","Hide WildSummons."),TR,f,-44,-27)
local b=f:CreateTexture(nil,"BACKGROUND",nil,-3);A.SetSolid(b,{0.06,0.055,0.048,1})
J(b,TL,f,18,-61);J(b,TR,f,-18,-61);b:SetHeight(34);UI.tabStrip=b
local c=f:CreateTexture(nil,"BORDER",nil,1);A.SetSolid(c,{0.62,0.52,0.30,0.90})
J(c,TL,f,18,-95);J(c,TR,f,-18,-95);c:SetHeight(1);UI.tabDivider=c
UI.tabs,UI.panels={},{}
local d={{"ride","Ride",26,54,"Browse drivers and book summons."},{"drive","Drive",86,58,"Run a Warlock shift, crew, and queue."},{"networks","Networks",150,78,"Enable or disable summon networks."},{"blocklist","Blocklist (0)",322,96,"Manage local blocklist and let-downs."},{"settings","Settings",424,68,"Configure alerts, ruleset, and templates."}}
for i=1,#d do
local e=d[i];UI.tabs[e[1]]=J(I(f,e[2],e[4],32,function()UI.ShowTab(e[1])end,"tab",e[2],e[5]),TL,f,e[3],-62)
local h=CreateFrame("Frame",nil,f);h:SetSize(480,462);J(h,TL,f,20,-98);h:Hide();UI.panels[e[1]]=h
end
bp(UI.panels.ride);if ap()and ap().Build then ap().Build(UI.panels.ride)end
bh(UI.panels.drive);bq(UI.panels.networks);bD(UI.panels.blocklist);bE(UI.panels.settings)
f:Hide();UI.frame=f;at();UI.SyncRiderHud();a7();UI.RefreshTestBadge();UI.RefreshConnectionBadge();return f
end
local a8=false
local function bF()a8=false;if not(ad()or(UI.reachModal and UI.reachModal:IsShown()))then return end;aw();if ad()and UI.activeTab=="ride"then UI.RefreshRide()end end
OS.On("DRIVERS_CHANGED",function()if UI.channelsModal and UI.channelsModal:IsShown()then UI.RefreshChannelsModal()end;if a8 then return end;if not(ad()or(UI.reachModal and UI.reachModal:IsShown()))then return end;a8=true;OS.After(0.2,bF)end)
OS.On("DEMAND_CHANGED",function()if ad()and UI.activeTab=="ride"and(UI.rideMode=="qb_list"or UI.rideMode=="qb_map")then UI.RefreshRide()end end)
OS.On("RIDER_CHANGED",function()
if OS.QuickBookMenu then ap()._cache=nil end
local a=(OS.Rider and M.active~=nil)and true or false;if a and not UI.hadActiveRide and ad()then UI.frame:Hide()end
UI.hadActiveRide=a;UI.SyncRiderHud();if ad()and UI.activeTab=="ride"then UI.RefreshRide(true)end
end)
OS.On("DRIVER_CHANGED",function()aw();if ad()and UI.activeTab=="drive"then UI.RefreshDrive()else UI.SyncCastButton()end end)
OS.On("NETWORKS_CHANGED",function()aw(true);if ad()and UI.activeTab=="networks"then UI.RefreshNetworks()end;if UI.channelsModal and UI.channelsModal:IsShown()then UI.RefreshChannelsModal()end end)
OS.On("TESTMODE_CHANGED",function()UI.SyncCastButton();UI.SyncRiderHud();bj();if ad()then UI.RefreshAll()else UI.RefreshTestBadge()end end)
OS.On("BLOCKLIST_CHANGED",function()a7();if ad()then if UI.activeTab=="blocklist"then UI.RefreshBlocklist()elseif UI.activeTab=="ride"then UI.RefreshRide(true)end end end)
OS.On("DB_READY",function()UI.hadActiveRide=(OS.Rider and M.active~=nil)and true or false;if UI.frame then a3(UI.frame)end;UI.ApplyAllScales();UI.SyncCastButton();UI.SyncRiderHud();if ad()then UI.RefreshAll()end end)
aU("PLAYER_REGEN_DISABLED",function()
if UI.resizeMode then RS.c()end
if UI.castBtn then
UI.castButtonDirty=true
if UI.castBtn.combatText and UI.castBtn._osLastCbtTxt~="|cfff5c86bPaused during combat|r"then UI.castBtn._osLastCbtTxt="|cfff5c86bPaused during combat|r";UI.castBtn.combatText:SetText("|cfff5c86bPaused during combat|r")end
if UI.castBtn.combatLabel and(UI.castBtn:IsShown()or(g and g.state~="closed"))then UI.castBtn.combatLabel:Show()end
aK(UI.castBtn,true);W(UI.castBtn,false)
end
UI.SyncRiderHud();if ad()and UI.activeTab=="ride"then UI.RefreshRide(true)end
end)
aU("PLAYER_REGEN_ENABLED",function()
if UI.miniHud and UI.miniHud._stopDragOnRegen then UI.miniHud._stopDragOnRegen=false;pcall(UI.miniHud.StopMovingOrSizing,UI.miniHud);aW(true)end
if UI.castScaleDirty then UI.ApplyAllScales()end
if UI.castBtn then if UI.castBtn.combatLabel then UI.castBtn.combatLabel:Hide()end;aK(UI.castBtn,false);if UI.castButtonDirty then UI.castBtn._osLastMacro=nil end end
if UI.castButtonDirty or(g and g.state~="closed")then UI.SyncCastButton()end
UI.SyncRiderHud();if ad()and UI.activeTab=="ride"then UI.RefreshRide(true)end
end)
aU("ADDON_RESTRICTION_STATE_CHANGED",function()UI.SyncCastButton();UI.SyncRiderHud();if ad()and UI.activeTab=="ride"then UI.RefreshRide(true)end end)
aU("PLAYER_MOUNT_DISPLAY_CHANGED",function()if g and g.state~="closed"then UI.SyncCastButton()end end)
OS.Every(1,function()
if UI.miniHud and UI.miniHud:IsShown()then bM()end
if g and g.HasPendingQuickRide and g.HasPendingQuickRide()and not aj()and not aE()then UI.SyncCastButton(true)end
local a=OS.Now()
if(a-UI.lastReachTick)>=10 then
UI.lastReachTick=a;if UI.miniHud and UI.miniHud:IsShown()then bf()end
local h=(UI.connBtn and ad())and UI.RefreshConnectionBadge()or nil
if UI.reachModal and UI.reachModal:IsShown()then UI.RefreshReachModal(h)end
if UI.channelsModal and UI.channelsModal:IsShown()then UI.RefreshChannelsModal(true)end
end
if ad()and UI.activeTab=="ride"and UI.panels and UI.panels.ride and UI.panels.ride.pingBtn then
local d=UI.panels.ride.pingBtn;local c=G.PingCooldownRemaining and G.PingCooldownRemaining()or 0
local b=c>0 and("Refresh "..c.."s")or"Refresh";if d._osLastTxt~=b then d._osLastTxt=b;d.text:SetText(b)end
end
end)
function UI.HandleSlash(a)
local Y=O(a,""):lower():match("^%s*(.-)%s*$")or""
if Y==""or Y=="show"or Y=="toggle"then UI.Toggle()
elseif Y=="open"or Y=="available"then local b=g.Open();B(b=="open"and("Now AVAILABLE ("..g.GetShift().dest..").")or("Shift "..b:upper()..(g.pauseReason and(" ("..g.pauseReason..")")or"").."."))
elseif Y=="pause"then if g.state=="closed"then B("Shift is UNAVAILABLE. Start Summon Service first.")else g.Pause("manual");B("Driver shift PAUSED.")end
elseif Y=="resume"then if g.state=="closed"then B("Shift is UNAVAILABLE. Start Summon Service first.")else local b=g.Resume();B("Driver shift "..b:upper()..(g.pauseReason and(" ("..g.pauseReason..")")or"")..".")end
elseif Y=="close"or Y=="unavailable"then g.Close();B("Now UNAVAILABLE.")
elseif Y=="mini"then if g and g.state~="closed"then if UI.frame then UI.frame:Hide()end;UI.SyncCastButton()else UI.ShowTab("drive")end
elseif Y=="qb"or Y=="locations"then UI.SetRideMode("qb_list")
elseif Y=="map"then UI.SetRideMode("qb_map")
elseif Y=="reach"then UI.ToggleReachModal()
elseif Y=="resize"then UI.ToggleResizeMode()
elseif Y=="testmode"then OS.TestMode.SetEnabled(not aY())
elseif Y=="mappins"then z();OS.db.ui.showMapPins=not(OS.db.ui.showMapPins~=false);if OS.WorldMapPins and OS.WorldMapPins.Refresh then OS.WorldMapPins.Refresh()end;if ad()then UI.RefreshSettings()end;B("World Map pins "..(OS.db.ui.showMapPins and"shown."or"hidden."))
elseif Y=="fairness"then z();local b=OS.db.stats or{};B("Zero-VIP Guarantee: every driver sorts strictly by local prefs, availability, price, queue, and hourly TieHash (ignored VIP: "..(b.ignoredVigFlags or 0).." flags / "..(b.ignoredVigProofs or 0).." proofs). See FAIRNESS.md.")
elseif Y=="networks"or Y=="drive"or Y=="ride"then UI.ShowTab(Y)
elseif Y=="blocklist"or Y=="block"then UI.ShowTab("blocklist")
elseif Y=="settings"or Y=="config"then UI.ShowTab("settings")
elseif Y=="minimap"then if OS.MinimapButton and OS.MinimapButton.Toggle then B("Minimap button "..(OS.MinimapButton.Toggle()and"shown."or"hidden."));if ad()then UI.RefreshSettings()end end
elseif Y=="status"then z();local b,c=g.GetShift(),G.GetDrivers("");B("Shift="..g.state.." Dest="..b.dest.." Shards="..OS.ShardCount().." Drivers="..#c.." IgnoredProofs="..(OS.db.stats.ignoredVigProofs or 0))
else B("Commands: /wsum [toggle, ride, qb, map, drive, mini, reach, resize, testmode, mappins, networks, blocklist, settings, minimap, fairness, available, pause, resume, unavailable, status]")end
end
UI.Helpers={MakeLabel=ah,MakeClip=H,MakeCard=aq,MakeBtn=I,MakeBox=ai,HasFocusSafe=aa,SetShown=Sh}
_G.BINDING_HEADER_WILDSUMMONS="WildSummons"
_G.BINDING_NAME_WILDSUMMONS_TOGGLE="Toggle WildSummons Window"
rawset(_G,"BINDING_NAME_CLICK WildSummonsCastButton:LeftButton","Driver Summon / Next Action")
_G.SLASH_WILDSUMMONS1,_G.SLASH_WILDSUMMONS2,_G.SLASH_WILDSUMMONS3="/wsum","/wildsummon","/wildsummons"
if not ag(_G.SlashCmdList)then _G.SlashCmdList={}end
_G.SlashCmdList["WILDSUMMONS"]=UI.HandleSlash
aU("PLAYER_LOGIN",function()UI.Create()end)
