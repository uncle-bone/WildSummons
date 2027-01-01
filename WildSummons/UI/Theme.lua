local _,N=...
local U={}
N.UITheme=U
local fn,tp,pc,ma,mi,fl,sin,cos=type,type,pcall,math.max,math.min,math.floor,math.sin,math.cos
local V="Interface\\AddOns\\WildSummons\\Media\\"
local X=V.."theme\\"
local FONTS={
display=V.."fonts\\Rajdhani-Bold.ttf",
displaySemi=V.."fonts\\Rajdhani-SemiBold.ttf",
body=V.."fonts\\Barlow-Regular.ttf",
bodySemi=V.."fonts\\Barlow-SemiBold.ttf",
}
local TEX={
card=X.."card.tga",cardSoft=X.."card_soft.tga",cardHero=X.."card.tga",
btn=X.."btn.tga",btnHover=X.."btn_hover.tga",btnPrimary=X.."btn_primary.tga",btnPrimaryHover=X.."btn_primary_hover.tga",
btnDanger=X.."btn_danger.tga",btnDangerHover=X.."btn_danger_hover.tga",btnGold=X.."btn_gold.tga",btnGoldHover=X.."btn_gold_hover.tga",
btnSuccess=X.."btn_success.tga",btnSuccessHover=X.."btn_success_hover.tga",btnViolet=X.."btn_violet.tga",btnVioletHover=X.."btn_violet_hover.tga",
btnSubtle=X.."btn_subtle.tga",btnSubtleHover=X.."btn_subtle_hover.tga",
pill=X.."pill.tga",pillSoft=X.."pill_soft.tga",node=X.."node.tga",glow=X.."glow.tga",glowViolet=X.."glow_violet.tga",
ring=X.."ring.tga",divider=X.."divider.tga",accentBar=X.."accent_bar.tga",scrollThumb=X.."scroll_thumb.tga",miniButton=X.."minibutton.tga",
}
U.FONTS,U.MEDIA_TEX=FONTS,TEX
U.ASSETS={logo64=V.."logo64.tga",pin_drop=V.."pin_drop.tga"}
local functions_of=type
local function TB(v)return fn(v)=="table" end
local function FS(v)return fn(v)=="string" end
local W={
chatBg="Interface\\Buttons\\WHITE8X8",
tipBd="Interface\\Tooltips\\UI-Tooltip-Border",
hdrBg="Interface\\Buttons\\WHITE8X8",
rockBg="Interface\\FrameGeneral\\UI-Background-Rock",
questHl="Interface\\QuestFrame\\UI-QuestTitleHighlight",
statusBar="Interface\\Buttons\\WHITE8X8",
goldRing=TEX.ring,mmBg=TEX.node,mmRing=TEX.ring,mmHl=TEX.glow,mmButton=TEX.miniButton,
btnUp="Interface\\Buttons\\UI-Panel-Button-Up",btnDn="Interface\\Buttons\\UI-Panel-Button-Down",btnDis="Interface\\Buttons\\UI-Panel-Button-Disabled",btnHl="Interface\\Buttons\\UI-Panel-Button-Highlight",
dlgBd="Interface\\DialogFrame\\UI-DialogBox-Border",dlgGoldBd="Interface\\DialogFrame\\UI-DialogBox-Gold-Border",
tabAct="Interface\\OptionsFrame\\UI-OptionsFrame-ActiveTab",tabIn="Interface\\OptionsFrame\\UI-OptionsFrame-InActiveTab",tabHl="Interface\\PaperDollInfoFrame\\UI-Character-Tab-Highlight",
sliderBg="Interface\\Buttons\\UI-SliderBar-Background",slotBd="Interface\\Buttons\\UI-ActionButton-Border",
iconList="Interface\\Icons\\INV_Misc_Note_01",iconMap="Interface\\Icons\\INV_Misc_Map_01",iconQuick="Interface\\Icons\\INV_Misc_Coin_16",
}
U.WOW=W
function U.IsClassic()return true end

local P={
bg={0.031,0.039,0.055,0.98},obsidian={0.031,0.039,0.055,0.98},panel={0.067,0.102,0.149,0.98},panelSoft={0.055,0.086,0.125,0.96},field={0.043,0.067,0.098,0.98},
cardBg={0.067,0.102,0.149,0.96},cardSubBg={0.055,0.086,0.125,0.96},cardSelected={0.094,0.169,0.267,0.98},inputBg={0.043,0.067,0.098,0.98},
divider={0.153,0.227,0.322,0.95},stoneBorder={0.153,0.227,0.322,1},btnBorder={0.2,0.29,0.4,1},dangerBorder={0.96,0.42,0.42,1},
warnBg={0.286,0.216,0.063,0.98},warnBorder={0.961,0.784,0.42,1},goldBorder={0.961,0.784,0.42,1},slateBorder={0.353,0.427,0.51,1},
bannerBg={0.075,0.094,0.188,0.98},voidPurple={0.486,0.42,1,1},voidPurpleLight={0.62,0.55,1,1},runeLavender={0.66,0.8,0.98,1},
text={0.91,0.933,0.969,1},dim={0.51,0.58,0.663,1},faint={0.353,0.427,0.51,1},
accent={0.31,0.706,1,1},accentDim={0.72,0.85,1,1},accent2={0.486,0.42,1,1},
gold={0.961,0.784,0.42,1},goldDark={0.043,0.059,0.086,1},green={0.4,0.87,0.62,1},greenDark={0.03,0.08,0.05,1},red={0.96,0.42,0.42,1},white={1,1,1,1},
}
U.PALETTE=P

local function CT(t,path,color,alpha)
 if not t then return end
 if t.SetTexture and path then t:SetTexture(path) end
 if color and t.SetVertexColor then t:SetVertexColor(color[1],color[2],color[3],alpha or color[4] or 1) end
end
local function SF(fs,path,size,flags)
 if not fs then return end
 if fs.SetShadowOffset then fs:SetShadowOffset(0,0) end
 if fs.SetFont then
  local ok,res=pc(pcall,false)
  ok,res=pc(fs.SetFont,fs,path,size or 13,flags or "")
  if not ok or res==false then pc(fs.SetFont,fs,"Fonts\\FRIZQT__.TTF",size or 13,flags or "") end
 end
end
local function TC(fs,color)
 if fs and color and fs.SetTextColor then fs:SetTextColor(color[1],color[2],color[3],color[4] or 1) end
end
function U.StyleText(fs,kind,size,color,flags)
 if not fs then return end
 local path=kind=="display"and FONTS.display or kind=="displaySemi"and FONTS.displaySemi or kind=="bodySemi"and FONTS.bodySemi or FONTS.body
 SF(fs,path,size,flags)
 TC(fs,color or P.text)
 return fs
end
local function Sh(t,v)if t then if v then t:Show()else t:Hide()end end end
local function Fill(t,p,l,tp2,r,b)
 if not t then return end
 t:ClearAllPoints()
 t:SetPoint("TOPLEFT",p,"TOPLEFT",l or 0,tp2 or 0)
 t:SetPoint("BOTTOMRIGHT",p,"BOTTOMRIGHT",-(r or 0),-(b or 0))
end
local function NT(f,layer,sub)
 if not f or fn(f.CreateTexture)~="function" then return nil end
 return f:CreateTexture(nil,layer or "ARTWORK",nil,sub or 0)
end
local function SL(t,m)
 if not t or not t.SetTextureSliceMargins then return false end
 local ok=pc(t.SetTextureSliceMargins,t,m,m,m,m)
 if not ok then return false end
 if t.SetTextureSliceMode and Enum and Enum.UITextureSliceMode then pc(t.SetTextureSliceMode,t,Enum.UITextureSliceMode.Stretch) end
 return true
end
local function SliceTex(f)
 if not f then return nil end
 if f._osSlice~=nil then return f._osSlice or nil end
 local t=NT(f,"BACKGROUND",-8)
 if not t or not t.SetTextureSliceMargins then
  f._osSlice=false
  return nil
 end
 f._osSlice=t
 return t
end
local function SetSlice(f,tex,margin,color,alpha)
 local t=SliceTex(f)
 if not t then return nil end
 if t._osTex~=tex or t._osMargin~=margin then
  t:SetTexture(tex)
  t._osTex,t._osMargin=tex,margin
  SL(t,margin)
 end
 if color and t.SetVertexColor then t:SetVertexColor(color[1],color[2],color[3],alpha or 1) end
 t:Show()
 return t
end

local SPEC={bgFile=W.chatBg,edgeFile=W.chatBg,tile=false,edgeSize=1,insets={left=1,right=1,top=1,bottom=1}}
local function BdW(f,r,g,b,a)
 if f._osBgR~=r or f._osBgG~=g or f._osBgB~=b or f._osBgA~=a then
  f:SetBackdropColor(r,g,b,a)
  f._osBgR,f._osBgG,f._osBgB,f._osBgA=r,g,b,a
 end
end
local function BdB(f,r,g,b,a)
 if f._osBdR~=r or f._osBdG~=g or f._osBdB~=b or f._osBdA~=a then
  f:SetBackdropBorderColor(r,g,b,a)
  f._osBdR,f._osBdG,f._osBdB,f._osBdA=r,g,b,a
 end
end
local function Backdrop(f,bg,border)
 if not f or not f.SetBackdrop then return end
 if f._osBackdropSpec~=SPEC then f:SetBackdrop(SPEC);f._osBackdropSpec=SPEC end
 local c,b=bg or P.cardBg,border or P.stoneBorder
 BdW(f,c[1],c[2],c[3],c[4] or 1)
 BdB(f,b[1],b[2],b[3],b[4] or 1)
end
local function Strip(f)
 if f and f._osBackdropSpec~=nil and f.SetBackdrop then
  f:SetBackdrop(nil);f._osBackdropSpec,f._osBgR,f._osBdR=nil,nil,nil
 end
end
function U.SetSolid(t,c)
 if not t or not c then return end
 local r,g,b,a=c[1],c[2],c[3],c[4] or 1
 if t._osSolidR==r and t._osSolidG==g and t._osSolidB==b and t._osSolidA==a then return end
 t._osSolidR,t._osSolidG,t._osSolidB,t._osSolidA=r,g,b,a
 if fn(t.SetColorTexture)=="function" then t:SetColorTexture(r,g,b,a)
 elseif fn(t.SetTexture)=="function" then
  if not t._osSolidTexInit then t:SetTexture("Interface\\Buttons\\WHITE8X8");t._osSolidTexInit=true end
  if t.SetVertexColor then t:SetVertexColor(r,g,b,a) end
 end
end
function U.PaintBackdrop(f,bg,border,kind)
 if not f then return end
 local tex,m=kind=="panel"and TEX.card or(kind=="pill"and TEX.pillSoft or(kind=="scroll"and TEX.cardSoft or TEX.cardSoft)),(kind=="pill"and 20 or(kind=="scroll"and 8 or 14))
 if SliceTex(f) then
  local t=SetSlice(f,tex,m)
  -- keep the requested colors as a subtle tint so state changes stay visible
  if t and bg and t.SetVertexColor then
   local r,g,b=bg[1]or 1,bg[2]or 1,bg[3]or 1
   local mx=ma(r,ma(g,b))
   if mx>0 then local k=mi(1.35,0.55+0.45/mx) t:SetVertexColor(r*k,g*k,b*k) end
  end
  return
 end
 Backdrop(f,bg,border)
end
function U.ApplyPanelFrame(f,border)
 U.PaintBackdrop(f,P.obsidian,border or P.stoneBorder,"panel")
end

local function ChromeBar(a,compact)
 local bar=NT(a,"ARTWORK",4)
 if bar then
  bar:SetTexture(TEX.accentBar)
  bar:SetHeight(2)
  bar:SetPoint("TOPLEFT",a,"TOPLEFT",compact and 12 or 16,-(compact and 6 or 8))
  bar:SetPoint("TOPRIGHT",a,"TOPRIGHT",-(compact and 12 or 16),-(compact and 6 or 8))
 end
 return bar
end
function U.ApplyWindowChrome(a,b)
 if not a then return nil end
 b=TB(b)and b or nil
 local c={_panel=a,_compact=b and b.compact and true or false,_accent="purple"}
 if SliceTex(a) then
  local t=SetSlice(a,TEX.card,b and b.compact and 12 or 16,nil,1)
  if t then t:Show() end
  c.bar=ChromeBar(a,b and b.compact)
 elseif a.SetBackdrop then
  U.PaintBackdrop(a,P.obsidian,P.stoneBorder,"panel")
 else
  local bg=NT(a,"BACKGROUND",-8)
  if bg then
   U.SetSolid(bg,P.bg)
   Fill(bg,a,0,0,0,0)
   bg:Show()
   a._osBgFill=bg
  end
 end
 c.Layout=function(s)
  local gold=s._accent=="gold"
  if s._lastGold==gold then return end
  s._lastGold=gold
  local col=gold and P.gold or P.accent
  if s.bar then s.bar:SetVertexColor(col[1],col[2],col[3],0.9) end
  local sl=a._osSlice
  if sl and sl~=false and sl.SetVertexColor then
   if gold then sl:SetVertexColor(1,0.97,0.88) else sl:SetVertexColor(1,1,1) end
  end
 end
 c:Layout()
 a._osChrome=c
 return c
end
function U.SetWindowChromeAccent(b,d)
 local a=b and b._osChrome
 if not a then return end
 local c=d=="gold"and"gold"or"purple"
 if a._accent~=c or a._lastGold==nil then
  a._accent=c
  if a.Layout then a:Layout() end
 end
end
function U.ApplyHeader(b)
 if not b then return nil end
 local f=NT(b,"BACKGROUND",-4)
 if f then
  if SliceTex(b) then
   f:SetTexture(TEX.pillSoft);f:SetHeight(44);SL(f,20)
   f:SetPoint("TOPLEFT",b,"TOPLEFT",14,-10);f:SetPoint("TOPRIGHT",b,"TOPRIGHT",-14,-10)
   f:SetVertexColor(1,1,1,0.55);f:Show()
  else
   U.SetSolid(f,P.panelSoft)
   f:SetPoint("TOPLEFT",b,"TOPLEFT",16,-12);f:SetPoint("TOPRIGHT",b,"TOPRIGHT",-16,-12);f:SetHeight(42)
  end
 end
 local g=NT(b,"ARTWORK",1)
 if g then
  g:SetTexture(TEX.divider)
  g:SetPoint("TOPLEFT",b,"TOPLEFT",18,-58);g:SetPoint("TOPRIGHT",b,"TOPRIGHT",-18,-58);g:SetHeight(2)
  g:SetVertexColor(P.accent[1],P.accent[2],P.accent[3],0.85)
 end
 local c=NT(b,"ARTWORK",2)
 if c then c:SetTexture(U.ASSETS.logo64);c:SetSize(34,34);c:SetPoint("TOPLEFT",b,"TOPLEFT",28,-20) end
 local h=b:CreateFontString(nil,"OVERLAY","GameFontNormalLarge")
 SF(h,FONTS.display,19,"")
 if h.SetShadowOffset then h:SetShadowOffset(0,0) end
 if c then h:SetPoint("LEFT",c,"RIGHT",10,0) else h:SetPoint("TOPLEFT",b,"TOPLEFT",28,-28) end
 h:SetText("|cffe8eef7WildSummons|r  |cff4fb4ffv"..tostring(N.VERSION or"").."|r")
 local j={bg=f,line=g,logo=c,title=h}
 b._osHeader=j
 return j
end

local BV={
default={TEX.btn,TEX.btnHover,P.text},primary={TEX.btnPrimary,TEX.btnPrimaryHover,P.white},cta={TEX.btnPrimary,TEX.btnPrimaryHover,P.white},
purple={TEX.btnPrimary,TEX.btnPrimaryHover,P.white},blue={TEX.btnPrimary,TEX.btnPrimaryHover,P.white},tabActive={TEX.btnPrimary,TEX.btnPrimaryHover,P.white},
violet={TEX.btnViolet,TEX.btnVioletHover,P.white},danger={TEX.btnDanger,TEX.btnDangerHover,P.white},red={TEX.btnDanger,TEX.btnDangerHover,P.white},
gold={TEX.btnGold,TEX.btnGoldHover,P.goldDark},warn={TEX.btnGold,TEX.btnGoldHover,P.goldDark},
success={TEX.btnSuccess,TEX.btnSuccessHover,P.greenDark},green={TEX.btnSuccess,TEX.btnSuccessHover,P.greenDark},
subtle={TEX.btnSubtle,TEX.btnSubtleHover,P.dim},
}
local BCOL={primary=P.accent,cta=P.accent,purple=P.accent,blue=P.accent,tabActive=P.accent,violet=P.accent2,danger=P.red,red=P.red,gold=P.gold,warn=P.gold,success=P.green,green=P.green,subtle=P.panelSoft,default=P.panelSoft}
local function BtnPaint(a,variant,hovered)
 if not a then return end
 v=a._osDimmed and true or false
 local d=BV[variant]or BV.default
 local en=(not a.IsEnabled or a:IsEnabled()~=false)
 local sl=SliceTex(a)
 if sl then
  local tex
  if v then tex=TEX.btnSubtle
  elseif not en then tex=TEX.btnSubtle
  elseif hovered then tex=d[2] or d[1]
  else tex=d[1] end
  if sl._osTex~=tex then
   sl:SetTexture(tex);sl._osTex=tex;sl._osMargin=12;SL(sl,12)
  end
  if sl.SetVertexColor then sl:SetVertexColor(a._osPressed and 0.86 or 1,a._osPressed and 0.86 or 1,a._osPressed and 0.86 or 1,a._osDimmed and 0.75 or 1) end
  sl:Show()
 else
  local col=v and P.cardSubBg or BCOL[variant]or P.panelSoft
  Backdrop(a,col,col)
 end
 local col=(v or not en)and P.dim or(d[3]or P.text)
 if a.text then
  if not a._osFontSet then a._osFontSet=true;SF(a.text,(variant=="cta"or variant=="gold"or variant=="warn")and FONTS.displaySemi or FONTS.bodySemi,(variant=="cta"or variant=="gold"or variant=="warn")and 15 or 13,"") end
  a.text:SetTextColor(col[1],col[2],col[3],1)
 end
end
local function CardHover(a,on)
 if not a or not a._osCardTracked then return end
 a._osHover=on and true or false
 local sl=a._osSlice
 if sl and sl~=false and sl.SetVertexColor and not a._osCardSel then
  if on and not a._osDimmed then sl:SetVertexColor(1.14,1.16,1.2) else sl:SetVertexColor(1,1,1) end
 end
end
function U.SetButtonHover(a,on)
 if not a then return end
 if a._osIsTab then
  BtnPaint(a,a._osTabActive and"tabActive"or"default",on and not a._osTabActive)
 elseif a._osCardTracked then
  CardHover(a,on)
 else
  BtnPaint(a,a._osVariant or"default",on and not a._osDimmed)
 end
end
function U.AttachButtonPress(a)
 if not a or a._osPressReady or a._osIsTab or fn(a.HookScript)~="function" then return end
 a._osPressReady=true
 local function set(hover,pressed)
  a._osPressed=pressed and true or false
  BtnPaint(a,a._osVariant or"default",hover and not a._osDimmed)
  if a.text then
   local p=a.text.SetPoint
   if p then
    a.text:ClearAllPoints()
    a.text:SetPoint("CENTER",a,"CENTER",pressed and 1 or 0,pressed and -1 or 0)
   end
  end
 end
 a:HookScript("OnEnter",function()if not a._osDimmed then set(true,false) end end)
 a:HookScript("OnLeave",function()set(false,false) end)
 a:HookScript("OnMouseDown",function()if not a._osIsTab and(not a.IsEnabled or a:IsEnabled()~=false) then set(true,true) end end)
 a:HookScript("OnMouseUp",function()set(true,false) end)
 a:HookScript("OnHide",function()set(false,false) end)
 pcall(a.HookScript,a,"OnEnable",function()set(false,false) end)
 pcall(a.HookScript,a,"OnDisable",function()set(false,false) end)
end
function U.SetButtonAttention(b,on)
 if not b then return end
 local v=on and true or false
 b._osAttention=v
 local glow=b._osGlowTex
 if glow then
  if v then
   glow:Show()
   local drv=b._osAnimDriver
   if drv and not b._osPulseOn then
    b._osPulseOn,b._osPulseT=true,0
    drv:SetScript("OnUpdate",function(self,el)
     if not b._osAttention or not b:IsShown() then
      self:SetScript("OnUpdate",nil);b._osPulseOn=false
      if not b._osHover then glow:Hide() end
      return
     end
     local dt=(fn(el)=="number"and el>0 and el<0.25)and el or 0.016
     b._osPulseT=b._osPulseT+dt
     if b._osPulseT<0.05 then return end
     b._osPulseT=0
     local k=0.5+0.32*sin((b._osAnimPhase or 0)+0.18)
     b._osAnimPhase=(b._osAnimPhase or 0)+0.18
     local c=b._osAttentionCol or P.accent
     glow:SetVertexColor(c[1],c[2],c[3],k)
    end)
   end
  else
   local drv=b._osAnimDriver
   if drv then drv:SetScript("OnUpdate",nil) end
   b._osPulseOn=false
   if not b._osHover then glow:Hide() end
  end
 elseif b._osSetAttention then
  b._osSetAttention(v)
 end
end
function U.AttachGlowHover(a)
 if not a or a._osGlowReady then return a end
 a._osGlowReady=true
 a._osAttention=false
 local sl=SliceTex(a)
 if sl then
  local g=NT(a,"BACKGROUND",-6)
  if g then
   g:SetTexture(TEX.glow);g:SetPoint("TOPLEFT",a,"TOPLEFT",-3,-3);g:SetPoint("BOTTOMRIGHT",a,"BOTTOMRIGHT",3,3)
   SL(g,24)
   if g.SetBlendMode then g:SetBlendMode("ADD") end
   g:SetVertexColor(P.accent[1],P.accent[2],P.accent[3],0.55)
   g:Hide()
   a._osGlowTex=g
   if fn(CreateFrame)=="function" then a._osAnimDriver=CreateFrame("Frame",nil,a) end
  end
 end
 if fn(a.HookScript)=="function" then
  a:HookScript("OnEnter",function()if not a._osDimmed then a._osHover=true;CardHover(a,true);if a._osVariant and not a._osIsTab then BtnPaint(a,a._osVariant,true) end end end)
  a:HookScript("OnLeave",function()a._osHover=false;CardHover(a,false);if a._osGlowTex and not a._osAttention then a._osGlowTex:Hide() end;if a._osVariant and not a._osIsTab then BtnPaint(a,a._osVariant,false) end end)
  a:HookScript("OnMouseDown",function()a._osPressed=true;if a._osVariant and not a._osIsTab then BtnPaint(a,a._osVariant,true) end;if a.text then a.text:ClearAllPoints();a.text:SetPoint("CENTER",a,"CENTER",1,-1) end end)
  a:HookScript("OnMouseUp",function()a._osPressed=false;if a._osVariant and not a._osIsTab then BtnPaint(a,a._osVariant,true) end;if a.text then a.text:ClearAllPoints();a.text:SetPoint("CENTER",a,"CENTER",0,0) end end)
  a:HookScript("OnShow",function()if a._osAttention and a._osGlowTex then a._osGlowTex:Show() end end)
  a:HookScript("OnHide",function()a._osHover=false;a._osPressed=false;if a._osAnimDriver then a._osAnimDriver:SetScript("OnUpdate",nil) end;a._osPulseOn=false;if a._osGlowTex then a._osGlowTex:Hide() end end)
 end
 return a
end

local function MkScroll(t,w,h,cb)
 if fn(CreateFrame)~="function" then return nil end
 local ww=ma(4,w or 8)
 local a=CreateFrame("Frame",nil,t,"BackdropTemplate")
 a:SetSize(ww,h)
 if a.EnableMouse then a:EnableMouse(true) end
 if a.EnableMouseWheel then a:EnableMouseWheel(true) end
 U.PaintBackdrop(a,P.field,P.stoneBorder,"scroll")
 a.offset,a.visible,a.total,a.maxOffset,a._trackH=0,1,1,0,h
 local b=CreateFrame("Button",nil,a,"BackdropTemplate")
 b:SetSize(ma(4,ww-2),24)
 b:SetPoint("TOP",a,"TOP",0,0)
 local function h(hover)
  local sl=SliceTex(b)
  if sl then
   if sl._osTex~=TEX.scrollThumb then
    sl:SetTexture(TEX.scrollThumb);sl._osTex,sl._osMargin=TEX.scrollThumb,nil
   end
   if sl.SetVertexColor then
    local c=hover and P.accent or P.dim
    sl:SetVertexColor(c[1],c[2],c[3],hover and 0.95 or 0.75)
   end
   sl:Show()
  else
   local c=hover and P.accent or P.accent2
   Backdrop(b,c,c)
  end
 end
 h(false)
 local function cursorY()
  if fn(GetCursorPosition)~="function" then return nil end
  local ok,_,y=pc(GetCursorPosition)
  if not ok then return nil end
  y=N.OptNum(y)
  local sc=1
  local ok2,vs=pc(a.GetEffectiveScale,a)
  if ok2 then sc=N.OptNum(vs)or 1 end
  if sc<=0 then sc=1 end
  return y and(y/sc)or nil
 end
 local function layout()
  local d=ma(24,fl(a._trackH*(a.visible/ma(1,a.total))))
  local e=a.maxOffset>0 and fl(ma(1,fl(a._trackH-d)*(a.offset/a.maxOffset)))or 0
  if a._lastTh~=d then a._lastTh=d;b:SetHeight(d) end
  if a._lastTy~=e then
   a._lastTy=e
   b:ClearAllPoints();b:SetPoint("TOP",a,"TOP",0,-e)
  end
 end
 local function scrollTo(n)
  local nv=ma(0,mi(a.maxOffset,fl(n+0.5)))
  if nv~=a.offset then
   a.offset=nv;layout()
   if cb then cb(nv) end
  end
 end
 local oldSetHeight=a.SetHeight
 a.SetHeight=function(s2,d)
  local nv=ma(24,d or 200)
  if s2._trackH~=nv then
   s2._trackH=nv
   if oldSetHeight then oldSetHeight(s2,nv) end
   if s2.maxOffset>0 then layout() end
  end
 end
 a.Update=function(s2,off,vis,tot)
  s2.visible,s2.total=ma(1,vis or 1),ma(0,tot or 0)
  s2.maxOffset=ma(0,s2.total-s2.visible)
  s2.offset=ma(0,mi(s2.maxOffset,off or 0))
  if s2.maxOffset<=0 then s2:Hide();return false end
  layout();s2:Show();return true
 end
 local grabY,lastY,downY
 local function stopDrag()
  if grabY or lastY~=nil or downY~=nil then
   grabY,lastY,downY=nil,nil,nil
   b:SetScript("OnUpdate",nil)
   h(false)
  end
 end
 local function dragTick()
  if fn(IsMouseButtonDown)=="function" then
   local ok,down=pc(IsMouseButtonDown,"LeftButton")
   if ok and not N.IsSecret(down)and not down then stopDrag();return end
  end
  local y=cursorY()
  if not y or y==lastY or a.maxOffset<=0 then return end
  lastY=y
  local ok,top=pc(a.GetTop,a)
  top=ok and N.OptNum(top)or nil
  if top and grabY then
   local th=(b.GetHeight and b:GetHeight())or 24
   local span=ma(1,a._trackH-th)
   scrollTo(ma(0,mi(1,(top-y-grabY)/span))*a.maxOffset)
  end
 end
 b:SetScript("OnEnter",function()h(true) end)
 b:SetScript("OnLeave",function()if not grabY then h(false) end end)
 b:SetScript("OnMouseDown",function()
  local y=cursorY()
  local ok,top=pc(b.GetTop,b)
  top=ok and N.OptNum(top)or nil
  if y and top then
   grabY,lastY,downY=y-top,y,true
   b:SetScript("OnUpdate",dragTick)
  end
 end)
 b:SetScript("OnMouseUp",stopDrag)
 b:SetScript("OnHide",stopDrag)
 a:SetScript("OnHide",stopDrag)
 a:SetScript("OnMouseDown",function()
  local y=cursorY()
  local ok,top=pc(a.GetTop,a)
  top=ok and N.OptNum(top)or nil
  if y and top and a.maxOffset>0 then
   local th=fl(ma(24,fl(a._trackH*(a.visible/ma(1,a.total)))))
   local span=ma(1,a._trackH-th)
   scrollTo(ma(0,mi(1,(top-y-th/2)/span))*a.maxOffset)
  end
 end)
 a:SetScript("OnMouseWheel",function(_,d)scrollTo(a.offset-(d or 0)) end)
 a:Hide()
 return a
end
function U.CreateScrollbar(t,v,u,m)return MkScroll(t,v or 8,u or 200,m)end

function U.ApplyButtonStyle(a,d,c)
 if not a then return end
 local v=d or"default"
 local en=(not a.IsEnabled or a:IsEnabled()~=false)
 if not c and a._osIsTab==false and a._osVariant==v and a._osLastEn==en then return end
 a._osIsTab,a._osVariant,a._osLastEn=false,v,en
 BtnPaint(a,v,false)
 U.AttachButtonPress(a)
end
function U.ApplyTab(b,f,e)
 if not b then return end
 local d=f and true or false
 if not e and b._osIsTab==true and b._osTabActive==d then return end
 b._osIsTab,b._osTabActive=true,d
 BtnPaint(b,d and"tabActive"or"default",false)
 if b.text then
  SF(b.text,FONTS.bodySemi,13,"")
  local c=d and P.white or P.dim
  b.text:SetTextColor(c[1],c[2],c[3],1)
 end
 U.AttachButtonPress(b)
end
function U.ApplyCard(f,selected)
 if not f then return end
 f._osCardTracked=true
 f._osCardSel=selected and true or false
 local bg=selected and P.cardSelected or P.cardBg
 local bd=selected and P.voidPurpleLight or P.stoneBorder
 local sl=SliceTex(f)
 if sl then
  local t=SetSlice(f,selected and TEX.card or TEX.cardSoft,14)
  if t and t.SetVertexColor then
   if selected then t:SetVertexColor(0.86,0.96,1) else t:SetVertexColor(1,1,1) end
  end
  if selected then
   local gl=f._osCardGlow
   if not gl then
    gl=NT(f,"BACKGROUND",-7)
    if gl then
     gl:SetTexture(TEX.glowViolet)
     Fill(gl,f,-2,-2,-2,-2)
     SL(gl,24)
     if gl.SetBlendMode then gl:SetBlendMode("ADD") end
     f._osCardGlow=gl
    end
   end
   if gl then gl:SetVertexColor(P.accent2[1],P.accent2[2],P.accent2[3],0.28);gl:Show() end
  elseif f._osCardGlow then f._osCardGlow:Hide() end
 else
  Backdrop(f,bg,bd)
 end
end
function U.ApplySummonButton(a)
 if not a then return nil end
 a._osVariant,a._osAccent="primary","purple"
 if a.text then
  SF(a.text,FONTS.displaySemi,16,"")
  a.text:ClearAllPoints();a.text:SetPoint("CENTER",a,"CENTER",0,6)
 end
 if not a.sub and a.CreateFontString then
  local c=a:CreateFontString(nil,"OVERLAY","GameFontHighlightSmall")
  c:SetPoint("CENTER",a,"CENTER",0,-11)
  SF(c,FONTS.body,11,"")
  c:SetText("")
  a.sub=c
 end
 a._osFontSet=true
 BtnPaint(a,"primary",false)
 if a.sub then a.sub:SetTextColor(P.dim[1],P.dim[2],P.dim[3],1) end
 U.AttachGlowHover(a)
 U.AttachButtonPress(a)
 return a
end
function U.SetSummonButtonAccent(a,c)
 if not a then return end
 local b=c=="gold"and"gold"or"purple"
 if a._osAccent==b then return end
 a._osAccent=b
 local v=b=="gold"and"gold"or"primary"
 a._osVariant=v
 BtnPaint(a,v,false)
 if a._osGlowTex then
  local col=b=="gold"and P.gold or P.accent
  a._osAttentionCol=col
  a._osGlowTex:SetVertexColor(col[1],col[2],col[3],0.55)
 end
 if a.sub then a.sub:SetTextColor(P.dim[1],P.dim[2],P.dim[3],1) end
end
function U.SetSummonButtonDim(a,b)
 if not a then return end
 local d=b and true or false
 if a._osDimmed==d and a._osDimAccent==a._osAccent then return end
 a._osDimmed,a._osDimAccent=d,a._osAccent
 local v=a._osAccent=="gold"and"gold"or"primary"
 a._osVariant=v
 BtnPaint(a,v,false)
end
function U.ApplyChoiceCard(g,l,n)
 if not g then return nil end
 g._osVariant,g._osCardTracked="cta",true
 local k=TB(n)and n or{}
 local gold=l=="gold"
 local c
 if fn(CreateFrame)=="function" then
  c=CreateFrame("Frame",nil,g,"BackdropTemplate")
  c:SetAllPoints(g)
  if c.EnableMouse then c:EnableMouse(false) end
  local sl=SliceTex(c)
  if sl then
   SetSlice(c,gold and TEX.card or TEX.cardSoft,16)
   if gold and sl.SetVertexColor then sl:SetVertexColor(1.05,0.98,0.86) end
  else
   Backdrop(c,gold and P.cardSelected or P.cardSoft,gold and P.goldBorder or P.stoneBorder)
  end
  local h=NT(c,"BACKGROUND",-7)
  if h then
   h:SetTexture(gold and TEX.glow or TEX.glowViolet)
   Fill(h,c,-2,-2,-2,-2)
   SL(h,24)
   if h.SetBlendMode then h:SetBlendMode("ADD") end
   local hc=gold and P.gold or P.accent
   h:SetVertexColor(hc[1],hc[2],hc[3],gold and 0.16 or 0.12)
   c.hl=h
  end
  local d=NT(c,"ARTWORK",1)
  if d then
   d:SetTexture(k.icon or W.iconList)
   d:SetSize(44,44)
   d:SetPoint("LEFT",c,"LEFT",20,0)
  end
  local ring=NT(c,"ARTWORK",2)
  if ring and d then
   ring:SetTexture(TEX.ring)
   ring:SetSize(62,62)
   ring:SetPoint("CENTER",d,"CENTER",0,0)
   local rc=gold and P.gold or P.accent
   ring:SetVertexColor(rc[1],rc[2],rc[3],0.8)
  end
  local t,s=c:CreateFontString(nil,"OVERLAY","GameFontNormalLarge"),c:CreateFontString(nil,"OVERLAY","GameFontHighlight")
  SF(t,FONTS.display,18,"")
  SF(s,FONTS.body,12,"")
  if d then
   t:SetPoint("LEFT",d,"RIGHT",16,10)
   s:SetPoint("LEFT",d,"RIGHT",16,-12)
  else
   t:SetPoint("LEFT",c,"LEFT",20,10)
   s:SetPoint("LEFT",c,"LEFT",20,-12)
  end
  if s.SetJustifyH then s:SetJustifyH("LEFT") end
  t:SetText((gold and"|cfff5c86b"or"|cffe8eef7")..tostring(k.title or"").."|r")
  s:SetText("|cff8294a9"..tostring(k.sub or"").."|r")
  g._osClassicCard=c
 end
 U.AttachGlowHover(g)
 return g._osClassicCard
end
function U.ApplyMinimapLogo(a)
 if not a then return nil end
 local t=NT(a,"ARTWORK",2)
 if t then
  t:SetTexture(U.ASSETS.logo64)
  t:SetSize(24,24)
  t:SetPoint("CENTER",a,"CENTER",0,0)
  a._osLogoTex=t
 end
 return t
end
