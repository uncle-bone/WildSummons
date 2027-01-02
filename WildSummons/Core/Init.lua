local Bh,OS=...
if type(OS)~="table"then OS={}end
_G.WildSummons=OS
local T,D,O,X,An,AE,Bs=type,pcall,pairs,tostring,tonumber,next,select
local K,L,Af,Ao=math.floor,math.max,math.min,math.huge
local Bi,Ag,Aa,Az=table.concat,table.remove,string.byte,string.char
local function B(v)return T(v)=="function"end
local function A(v)return T(v)=="table"end
local function H(v)return T(v)=="string"end
local function I(v)return T(v)=="number"end
local function G(s)return s:match("^%s*(.-)%s*$")or""end
OS.NAME,OS.DISPLAY_NAME,OS.PROTO,OS.SOUL_SHARD_ID=Bh or"WildSummons","WildSummons",1,6265
OS.VERSION="0.5.0"
local function M(v)
if v==nil then return false end
local a=issecretvalue
return T(a)=="function"and a(v)and true or false
end
local function E(v)return not M(v)end
OS.IsSecret=M
function OS.Plain(v,a)if M(v)then return a end;return v end
local function C(v,a)
if M(v)then return a or""end
local t=T(v)
if t=="string"then return v end
if t=="number"or t=="boolean"then return X(v)end
return a or""
end
OS.Str=C
local function Y(v)
if v==nil or M(v)then return nil end
local n=T(v)=="number"and v or An(v)
if n==nil or n~=n or n==Ao or n==-Ao then return nil end
return n
end
OS.OptNum=Y
local function N(v,a)local n=Y(v);if n==nil then return a or 0 end;return n end
OS.Num=N
function OS.TruncUtf8(s,f)
local b,c=C(s,""),K(N(f,0))
if c<=0 then return""end
if#b<=c then return b end
local a,d=c,Aa(b,c+1)
if d and d>=128 and d<=191 then
while a>0 do
local e=Aa(b,a)
a=a-1
if not e or e<128 or e>191 then break end
end
end
return a<=0 and""or b:sub(1,a)
end
function OS.Sanitize(v,a)
if v==nil or M(v)then return""end
if v==""then return""end
local s=C(v,"")
if s==""then return""end
if Aa(s,1)==32 or Aa(s,#s)==32 or s:find("  ",1,true)or s:find("[%c~|]")then
s=G(s:gsub("[%c~|]"," "):gsub("%s+"," "))
end
if a and#s>a then s=G(OS.TruncUtf8(s,a))end
return s
end
local function AF(s)
if s==""or not s:find("[%c~|%s]")then return s end
return G(s:gsub("[%c~|]"," "):gsub("%s+"," "))
end
function OS.FullName(a)return AF(C(a,""))end
local function Ab(s)
local b=s:lower()
if not b:find("[\195\208]")then return b end
return(b:gsub("([\195\208])([\128-\191])",function(c,d)
local e,a=Aa(c),Aa(d)
if e==195 then if a>=128 and a<=158 and a~=151 then return"\195"..Az(a+32)end
elseif a==129 then return"\209\145"
elseif a>=144 and a<=159 then return"\208"..Az(a+32)
elseif a>=160 and a<=175 then return"\209"..Az(a-32)end
end))
end
local function AG(a)
if not B(a)then return""end
local b,r=D(a)
return(b and E(r)and H(r)and r~="")and r or""
end
local function AH(s)
local d=s:find("-",1,true)
if not d then return nil end
return G(s:sub(1,d-1)),G(s:sub(d+1))
end
local AI,A0=nil,nil
local function Ap()
local a=OS.PlayerRealm()
if a==""or a=="Unknown"or a:lower():find("^camwow")then return nil end
if a~=AI then AI,A0=a,Ab(a):gsub("[%s'%-]+","")end
return A0~=""and A0 or nil
end
local function AJ(c)
if not c:find("-",1,true)then return c,false end
local w,a=c,false
local e=G(w:gsub("%-[Cc][Aa][Mm][Ww][Oo][Ww][%w%s_%-]*$",""))
if e~=""and e~=w then w,a=e,true end
local f=G(w:gsub("%s*%-+$",""))
if f~=""and f~=w then w,a=f,true end
local g=G(w:gsub("%s*%-[Uu][Nn][Kk][Nn][Oo][Ww][Nn]$",""))
if g~=""and g~=w then w,a=g,true end
local h=w:match("^(%S+ [^%s%-]+)%-.+$")
if h then return h,true end
local b,t=w:match("^(.-)%-([^%-]+)$")
if b and t then
b,t=G(b),G(t)
if b~=""and t:find("%d")then
local d=t:lower()
if d:find("realm%d")or d:find("^eu%d")or d:find("^us%d")then return b,true end
end
end
local i=Ap()
if i then
local j=1
while true do
local d=w:find("-",j,true)
if not d then break end
local k,r=G(w:sub(1,d-1)),G(w:sub(d+1))
if k~=""and r~=""and Ab(r):gsub("[%s'%-]+","")==i then return k,true end
j=d+1
end
else
local d=w:match("^([^%s%-]+%-[^%s%-]+)%-.+$")
if d then return d,true end
end
return w,a
end
function OS.AltRealmlessKey(k)
if not H(k)or k==""then return nil end
if k:find(" ",1,true)then return(k:gsub("%s+","-"))end
if k:find("-",1,true)and Ap()==nil then return(k:gsub("%-"," "))end
return nil
end
function OS.CleanName(b)
local a=OS.FullName(b)
if a==""then return""end
return(AJ(a))
end
function OS.Key(d)
local s=C(d,"")
if s==""then return""end
if not s:find("[%c~|%s%-\195\208]")then return s:lower()end
local a=AF(s)
if a==""then return""end
local c=Ab((AJ(a)))
if Ap()then local b,r=AH(c)
if b then
r=r:gsub("[%s'%-]+","")
if b~=""and r~=""then return b.."-"..r end
if b~=""then return b end
end
end
return c
end
function OS.IsSelf(b)
local a=OS.Key(OS.PlayerName())
if a==""then return false end
local k=OS.Key(b)
if k==""then return false end
if k==a then return true end
if not H(b)or not b:find("-",1,true)then return false end
if a:find(" ",1,true)then
local c=a:gsub("%s+","-")
if k==c then return true end
local d=Ab(OS.CleanName(b))
return d==c or d:sub(1,#a+1)==(a.."-")or d:sub(1,#c+1)==(c.."-")
end
return false
end
function OS.CompactTarget(c,a)
local s=OS.CleanName(c)
if s==""then return""end
if Ap()then local b,r=AH(s)
if b then
r=r:gsub("[%s'%-]+","")
if b~=""and r~=""then return(a and(b:gsub("%s+","-"))or b).."-"..r end
s=b~=""and b or s
end
end
return a and(s:gsub("%s+","-"))or s
end
function OS.UnitFullNameKey(c)
if not B(UnitName)then return nil,nil end
local d,a,r=D(UnitName,c)
if not d or M(a)or not H(a)or a==""then return nil,nil end
local b=a
if E(r)and H(r)and r~=""then
b=a..(Ap()==nil and" "or"-")..r
elseif M(r)then return nil,nil end
local k=OS.Key(b)
return k~=""and k or nil,b
end
function OS.Split(d,e)
local a,s={},C(d,"")
if s==""then return a end
local c,b,i=e or"~",1,1
while true do
local p=s:find(c,b,true)
if not p then a[i]=s:sub(b);break end
a[i],b,i=s:sub(b,p-1),p+#c,i+1
end
return a
end
local A1,AK=0,"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
function OS.NewId()
A1=A1+1
local a,b=K((OS.Now()*1000)%2147483647)+A1*7919,{}
for i=1,6 do
a=(a*1103515245+12345)%2147483647
local p=(a%#AK)+1
b[i]=AK:sub(p,p)
end
return Bi(b)
end
function OS.Now()
if B(GetTime)then local a,t=D(GetTime);if a and E(t)and I(t)then return t end end
return B(time)and time()or 0
end
function OS.Epoch()
if B(time)then local a,t=D(time);if a and E(t)and I(t)then return t end end
return K(OS.Now())
end
function OS.CurrentHour()return K(OS.Epoch()/3600)end
function OS.FormatMoney(b,d)
local c=K(N(b,0))
if c<=0 then return d or"Ask"end
local g,s,a=K(c/10000),K((c%10000)/100),c%100
if g>0 then return s>0 and(g.."g "..s.."s")or(g.."g")end
if s>0 then return a>0 and(s.."s "..a.."c")or(s.."s")end
return a.."c"
end
function OS.ParseMoney(f)
local s=G(C(f,""):lower())
if s==""or s=="ask"or s=="free"or s=="0"or s:sub(1,1)=="-"then return 0 end
local d
repeat d=s;s=s:gsub("(%d),(%d%d%d)(%D)","%1%2%3"):gsub("(%d),(%d%d%d)$","%1%2")until s==d
s=s:gsub(",",".")
local a,e=0,false
local function b(c,m)
local x=s:match(c)
if not x then return end
local v=Y(x)
if v and v>0 then a=a+Af(999999999,K(v*m+(m>1 and 0.5 or 0)))end
e=true
end
b("(%d+%.?%d*)%s*g",10000);b("(%d+%.?%d*)%s*s",100);b("(%d+)%s*c",1)
if not e and s:find("^%d+%.?%d*$")then local c=Y(s);if c and c>0 then a=Af(999999999,K(c*10000+0.5))end end
if a~=a or a==Ao or a==-Ao then return 0 end
return L(0,Af(999999999,a))
end
local Bj={rider=true,driver=true,dest=true,price=true,kw=true}
function OS.FormatTemplate(e,d,c)
local f,v=C(e,""):gsub("[%c|]"," "),A(d)and d or{}
local b=f:gsub("{(%a+)}",function(k)
if not Bj[k]then return"{"..k.."}"end
local a=v[k]
if a==nil then return""end
if k=="price"and I(a)then return OS.FormatMoney(a)end
return G(C(a,""):gsub("[%c|]"," "):gsub("%s+"," "))
end)
b=G(b:gsub("[%c|]"," "):gsub("%s+"," "))
return(c and c>0)and OS.TruncUtf8(b,c)or b
end
local AL={{"Combat",0,"combat"},{"Encounter",1,"encounter"},{"ChallengeMode",2,"challenge"},{"PvPMatch",3,"pvp"},{"Map",4,"map"}}
local Bk={[0]="combat","encounter","challenge","pvp","map"}
local function Ac(a,c)
if not B(a)then return false end
local b,v
if c~=nil then b,v=D(a,c)else b,v=D(a)end
return(b and E(v)and v)and true or false
end
function OS.InCombat()return Ac(InCombatLockdown)or Ac(UnitAffectingCombat,"player")end
function OS.PlayerClassAndLevel()
local a,b="",0
if B(UnitClass)then local d,_,c=D(UnitClass,"player");if d and E(c)and H(c)then a=c:upper()end end
if B(UnitLevel)then local c,l=D(UnitLevel,"player");if c and E(l)and I(l)and l==l then b=L(0,K(l))end end
return a,b
end
function OS.IsQuickRideEligible()local c,l=OS.PlayerClassAndLevel();return c=="WARLOCK"and l>=20 end
local AM,A2=nil,nil
local function Bl(a)
if A2~=nil and AM==a then return A2 end
local b,d={},{}
for i=1,#AL do
local c=AL[i]
local e=Y(a and a[c[1]]or nil)or c[2]
d[e],b[#b+1]=true,{code=e,reason=c[3]}
end
if a then
for e,f in O(a)do
local c=Y(f)
if c~=nil and not d[c]then d[c],b[#b+1]=true,{code=c,reason=Bk[c]or X(e):lower()}end
end
end
AM,A2=a,b
return b
end
function OS.IsRestricted()
if OS.InCombat()then return true,"combat"end
if A(C_ChatInfo)and Ac(C_ChatInfo.InChatMessagingLockdown)then return true,"lockdown"end
if A(C_RestrictedActions)and B(C_RestrictedActions.IsAddOnRestrictionActive)then
local c=(A(Enum)and E(Enum)and A(Enum.AddOnRestrictionType)and E(Enum.AddOnRestrictionType))and Enum.AddOnRestrictionType or nil
local a=Bl(c)
for i=1,#a do
local d,b=D(C_RestrictedActions.IsAddOnRestrictionActive,a[i].code)
if d and E(b)and b then return true,a[i].reason end
end
end
return false,nil
end
function OS.PlayerName()
if B(UnitName)then
local c,n,r=D(UnitName,"player")
if c and E(n)and H(n)and n~=""then
local a=n
if E(r)and H(r)and r~=""and Ap()==nil then
a=n.." "..r
end
local b=OS.CleanName(a)
if b~=""then return b end
end
end
return"Unknown"
end
function OS.PlayerFaction()
if B(UnitFactionGroup)then
local a,g=D(UnitFactionGroup,"player")
if a and E(g)then if g=="Horde"or g=="H"then return"H"elseif g=="Alliance"or g=="A"then return"A"end end
end
return""
end
local AN,AO=nil,""
function OS.PlayerRealm()
local r=AG(GetNormalizedRealmName)
if r==""then r=AG(GetRealmName)end
if r==""then return""end
if r~=AN then AN,AO=r,OS.Sanitize(r)end
return AO
end
function OS.ServerId()
if B(UnitGUID)then
local c,b=D(UnitGUID,"player")
if c and E(b)then
local g=OS.Plain(b,nil)
if H(g)then local a=An(g:match("^Player%-(%d+)%-")or"");if a and a>0 and a<10000000 then return a end end
end
end
return nil
end
local A3={
["EU-PVE"]="A",["EU-PVP"]="B",["EU-RP"]="C",["EU-RP-PVP"]="D",["EU-RPPVP"]="D",["EU-HC"]="E",
["US-PVE"]="F",["US-PVP"]="G",["US-RP"]="H",["US-RP-PVP"]="I",["US-RPPVP"]="I",["US-HC"]="J",
}
local W={A="EU-PvE",B="EU-PvP",C="EU-RP",D="EU-RP-PvP",E="EU-HC",F="US-PvE",G="US-PvP",H="US-RP",I="US-RP-PvP",J="US-HC"}
local A4={}
for c,a in O({
A={6841,6855,6937,6939,6941,6945,6947,6949},
B={6842,6856,6938,6940,6942,6946,6948,6950},
D={6943,6951},
F={6794,6796,6797,6921,6923,6925,6929,6931,6933},
G={6798,6800,6801,6922,6924,6926,6930,6932,6934},
H={6928,7055},
I={6927,6935},
})do for i=1,#a do A4[a[i]]=c end end
local A5={rppvp="RP-PVP",hardcore="HC",hc="HC",pvp="PVP",pve="PVE",normal="PVE",rp="RP"}
function OS.RulesetFromCode(c)return W[C(c,""):upper()]or""end
function OS.ParseRuleset(g)
local s=G(C(g,""));if s==""then return""end
local d=s:upper()
if W[d]then return W[d]end
local e=A3[d];if e then return W[e]end
local c=s:lower():gsub("roleplay","rp"):gsub("rp[%s%-]+pvp","rppvp")
local a,b=nil,nil
for h in c:gmatch("[%w%-]+")do
local t=h:gsub("^%-+",""):gsub("%-+$","")
if not a then a=t:match("^(eu)%d*$")or t:match("^(us)%d*$")end
if A5[t]then b=A5[t]end
end
if not(a and b)and not c:find("%s")then
a=a or(c:find("eu%d")and"eu"or(c:find("us%d")and"us"or nil))
for _,k in ipairs({"rppvp","hardcore","normal","pve","pvp","rp","hc"})do
if c:sub(-#k)==k then b=b or A5[k];break end
end
end
local f=(a and b)and A3[a:upper().."-"..b]or nil
return f and W[f]or""
end
function OS.DetectRuleset()
local c=OS.db and OS.db.driver and G(C(OS.db.driver.ruleset,""))or""
if c~=""then local p=OS.ParseRuleset(c);return p~=""and p or c end
local e=OS.ParseRuleset(OS.PlayerRealm());if e~=""then return e end
local a=OS.ServerId()
if a then
local b=_G.WuberHelperData
if A(b)and E(b)and A(b.servers)and E(b.servers)then
local f=OS.ParseRuleset(b.servers[a]or b.servers[X(a)])
if f~=""then return f end
end
if A4[a]then return W[A4[a]]end
local d=OS.db and OS.db.stats and OS.db.stats.learnedRuleset
if A(d)then local f=OS.ParseRuleset(d[a]or d[X(a)]);if f~=""then return f end end
end
return""
end
function OS.RulesetCode(b)
local a=G(C(b,""));if a==""then a=OS.DetectRuleset()end
if a==""then return""end
local p=OS.ParseRuleset(a)
return A3[(p~=""and p or a):upper()]or""
end
function OS.SameServerClaim(c)
local a=An(C(c,""):upper():match("^[A-J@](%d+)$")or"")
local b=OS.ServerId()
return(a~=nil and b~=nil and a==b)and true or false
end
local Aq,Ar,AP={},0,nil
function OS.NoteServerClaim(e,j)
local a=OS.ServerId();if not a or not H(e)or e==""then return false end
local g,k=C(j,""):upper():match("^([A-J])(%d+)$")
if not g or An(k)~=a or not W[g]then return false end
if AP~=a then Aq,Ar,AP={},0,a end
if Aq[e]==nil then if Ar>=64 then return false end;Ar=Ar+1 end
Aq[e]=g
local h,b,c,d={},nil,0,0
for _,v in O(Aq)do h[v]=(h[v]or 0)+1 end
for v,n in O(h)do
if n>c or(n==c and b and v<b)then if b then d=L(d,c)end;b,c=v,n else d=L(d,n)end
end
if not b or c<3 or c<=2*d then return false end
OS.EnsureDB();local f=OS.db.stats;if not A(f.learnedRuleset)then f.learnedRuleset={}end
local i=W[b];if f.learnedRuleset[a]==i then return false end
f.learnedRuleset[a]=i
if B(OS.Emit)then OS.Emit("NETWORKS_CHANGED");OS.Emit("DRIVERS_CHANGED")end
return true
end
local P,U={},0
function OS.NoteOtherRuleset(f)
local k=OS.Key(f);if k==""then return end
local b=OS.Now()
if P[k]==nil then
if U>=250 then
local c,d,e=0,nil,nil
for g,a in O(P)do if(b-a)>=600 or b<a then P[g]=nil else c=c+1;if not e or a<e then e,d=a,g end end end
if c>=250 and d then P[d],c=nil,c-1 end
U=c
end
U=U+1
end
P[k]=b
local h=OS.AdapterHost
if h and B(h.RemoveDriver)then for _,a in ipairs({"native","wuber","wyft","sumunion"})do h.RemoveDriver(a,f)end end
end
function OS.IsOtherRuleset(c)
local k=OS.Key(c);local a=k~=""and P[k]or nil
if not a then return false end
local b=OS.Now();if b<a or(b-a)>=600 then P[k],U=nil,L(0,U-1);return false end
return true
end
function OS.ClearOtherRuleset(a)
if a==nil then P,U={},0;return end
local k=OS.Key(a);if k~=""and P[k]~=nil then P[k],U=nil,L(0,U-1)end
end
function OS.PlayerIsDead()return Ac(UnitIsDeadOrGhost,"player")end
function OS.PlayerInInstance()
if B(IsInInstance)then local a,v,t=D(IsInInstance);if a and E(v)and v then return true,C(t,"instance")end end
return false,nil
end
function OS.PlayerOnTaxi()return Ac(UnitOnTaxi,"player")end
function OS.PlayerIsAFK()return Ac(UnitIsAFK,"player")end
local function AQ(a)if B(a)then local b,n=D(a,OS.SOUL_SHARD_ID);if b and E(n)then return N(n,0)end end end
function OS.ShardCount()return AQ(GetItemCount)or(A(C_Item)and AQ(C_Item.GetItemCount))or 0 end
local AR={request={"TELL_MESSAGE",3081},invite={"IG_PLAYER_INVITE",880},summon={"READY_CHECK",8960},arrived={"IG_QUEST_LIST_COMPLETE",878},cancel={"IG_QUEST_LIST_CLOSE",876}}
function OS.PlayAlert(a)
if not(OS.db and OS.db.driver and OS.db.driver.sounds)then return false end
local e=AR[C(a,""):lower()]or AR.request
local b=(A(SOUNDKIT)and I(SOUNDKIT[e[1]]))and SOUNDKIT[e[1]]or e[2]
if B(PlaySound)then D(PlaySound,b,"Master")end
if B(FlashClientIcon)then D(FlashClientIcon)end
return true
end
function OS.RegisterPrefix(b)
local a=(A(C_ChatInfo)and B(C_ChatInfo.RegisterAddonMessagePrefix)and C_ChatInfo.RegisterAddonMessagePrefix)or(B(RegisterAddonMessagePrefix)and RegisterAddonMessagePrefix)
if a then D(a,b);return true end
return false
end
local function Bm(a)
if not I(a)then return false end
local e=A(Enum)and Enum.SendAddonMessageResult or nil
if A(e)and((e.AddonMessageThrottle~=nil and a==e.AddonMessageThrottle)or(e.ChannelThrottle~=nil and a==e.ChannelThrottle))then return true end
return a==3 or a==8
end
local function Bn(b,a)
if not b then return false,"error"end
if M(a)then return false,"secret"end
local e=A(Enum)and Enum.SendAddonMessageResult or nil
if a==nil or a==true or a==((A(e)and I(e.Success))and e.Success or 0)then return true,nil end
if Bm(a)then return false,"throttle"end
if a==((A(e)and I(e.AddOnMessageLockdown))and e.AddOnMessageLockdown or 11)then return false,"restricted"end
if a==((A(e)and I(e.InvalidChannel))and e.InvalidChannel or 7)then return false,"invalid_channel"end
return false,a==false and"failed"or X(a)
end
function OS.IsTestMode()return(OS.db and OS.db.ui and OS.db.ui.testMode==true)and true or false end
function OS.SendAddonMsg(b,c,d,e)
local p=C(c,"")
if#p==0 or#p>255 then return false,"length"end
if OS.IsTestMode()then return true,"test_mode"end
if OS.IsRestricted()then return false,"restricted"end
local a=(A(C_ChatInfo)and B(C_ChatInfo.SendAddonMessage)and C_ChatInfo.SendAddonMessage)or(B(SendAddonMessage)and SendAddonMessage)
if a then
if E(d)and H(d)and d:upper()=="WHISPER"and e~=nil and not M(e)and C(e,"")~=""then OS.NoteAddonWhisper(e,10)end
return Bn(D(a,b,p,d,e))
end
return false,"unavailable"
end
local function Bo()return{GetChannelList()}end
local function Ah()
if not B(GetChannelList)then return nil,3 end
local a,l=D(Bo)
if not a or not A(l)then return nil,3 end
return l,(#l>=3 and(M(l[3])or T(l[3])=="boolean"))and 3 or 2
end
function OS.ScanChanList(e)
local l,b=Ah();if not l then return end
for i=1,#l,b do
local c,a,d=l[i],l[i+1],(b==3 and l[i+2])
if E(c)and E(a)and H(a)then e(c,a,M(d)or d==true)end
end
end
function OS.HidePwd()if not OS.InCombat()and B(StaticPopup_Hide)then D(StaticPopup_Hide,"CHAT_CHANNEL_PASSWORD")end end
function OS.IsChanBlocked()if OS.IsRestricted()then return true end;local a,t=OS.PlayerInInstance();return a and(t=="pvp"or t=="arena")or false end
local A6,As={},-99
local function Ai()As=-99 end
local function AS(l,b,t)
if l and b==3 then
for i=1,#l-2,3 do local a,d=l[i],l[i+2];if E(a)and I(a)and E(d)and d==true then t[a]=true end end
end
return t
end
local function AT(b)
local a=OS.Now()
if a<As or(a-As)>=2 then A6,As={},a;local l,c=Ah();AS(l,c,A6)end
return A6[b]==true
end
local function GA()
local cc=A(Constants)and A(Constants.ChatFrameConstants)and Constants.ChatFrameConstants.MaxChatChannels
if I(cc)and cc>0 then return Af(100,K(cc)) end
if B(GetBuildInfo)then
local ok,t=D(Bs,4,GetBuildInfo())
if ok and I(t)and t>0 then return t<16000 and 10 or 20 end
local ok2,v=D(GetBuildInfo)
if H(v)then
local n,mi=v:match("^(%d+)%.(%d+)")
if An(n)==1 and(not mi or An(mi)<60)then return 10 end
end
end
return 20
end
OS.channelCap=GA()
OS.joinLoginDelay=30
OS.highSlotJoin=true
local loginAt,gq=nil,{}
local function gP()
local w=OS.Now()
for k,v in O(gq)do local t=A(v)and v.t or v;if (w-t)>=4 then gq[k]=nil end end
end
function OS.IsLoginGraceActive()
local d=N(OS.joinLoginDelay,0)
return loginAt~=nil and d>0 and(OS.Now()-loginAt)<d
end
local function gS(l,f,nm)
if not l then return false end
local t=nm:lower()
for i=1,#l,f do
local v=l[i+1]
if H(v)and v:lower()==t then return true end
end
return false
end
function OS.GetChannelSlotStats()
local b,f=Ah()
local a,d=0,0
if b then
for i=1,#b,f do
local e=b[i]
if M(e)or(I(e)and e>0)then
a=a+1
if f==3 and E(b[i+2])and b[i+2]==true then d=d+1 end
end
end
end
local pd=0
gP()
for k in O(gq)do
if b and gS(b,f,k)then gq[k]=nil else pd=pd+1 end
end
local c=L(1,K(N(OS.channelCap,20)))
if a>c then c=a;OS.channelCap=a end
local u=a+pd
return{count=a,disabled=d,cap=c,free=L(0,c-u),full=u>=c,pending=pd}
end
function OS.NoteChannelCapHit()
for k in O(gq)do gq[k]=nil end
OS.channelCap=L(1,OS.GetChannelSlotStats().count)
return OS.channelCap
end
local function Ad(a)return G(C(a,""):gsub("^%d+%.%s*","")):lower()end
local function At(d)
local e=Ad(d);if e==""then return 0,nil,false end
if B(GetChannelName)then
local c,a,f=D(GetChannelName,d)
if c and(M(a)or M(f))then return 0,nil,false end
if c and I(a)and a>0 then return a,C(f,d),AT(a)end
end
local b,g=Ah()
if b then
for i=1,#b,g do
local a,c,f=b[i],b[i+1],(g==3 and b[i+2]or false)
if E(a)and E(c)and I(a)and a>0 and H(c)and Ad(c)==e then return a,c,(E(f)and f==true)end
end
end
if B(GetChannelName)then
for i=1,20 do
local f,a,c=D(GetChannelName,i)
if f and E(a)and E(c)and I(a)and a>0 and H(c)and Ad(c)==e then return a,c,AT(a)end
end
end
return 0,nil,false
end
function OS.GetChannelIdByName(b)
local a,c,d=At(b)
if a>0 and not d then return a,c end
return 0,nil
end
function OS.IsChannelDisabled(a)
local b,_,c=At(a)
return b>0 and c==true
end
function OS.ResolveAddonChan(e,a)
if a~=nil and not M(a)and H(a)then
local c=G(a)
if c~=""then return c end
end
local b=Y(e)
if b and b>0 and B(GetChannelName)then
local f,_,c=D(GetChannelName,K(b))
if f and E(c)and H(c)then
local d=G(c)
if d~=""then return d end
end
end
return a
end
local function A7(a)local s=C(a,""):gsub("^%d+%.%s*","");return Ab(G(s:match("^(.-)%s*%-%s*")or s))end
local SB={}
for _,k in O({
"services","trade (services)","handel (dienste)","handel (dienstleistungen)","dienste","dienstleistungen",
"commerce (services)","comercio (servicios)","servicios","comércio (serviços)","serviços",
"торговля (услуги)","Торговля (услуги)","Торговля (Услуги)","услуги","Услуги",
})do SB[k]=true end
OS.SERVICES_BASES=SB
local function A8(b,a)return b==a or(a=="services"and SB[b]==true)end
function OS.GetChannelIdBySubstr(f)
local d=Ab(G(C(f,"")));if d==""then return 0,nil end
local a,g=Ah();local h=AS(a,g,{})
if B(GetChannelName)then
for j=1,20 do
local k,b,e=D(GetChannelName,j)
if k and E(b)and E(e)and I(b)and b>0 and H(e)and A8(A7(e),d)and not h[b]then return b,e end
end
local l,c,i=D(GetChannelName,f)
if l and E(c)and E(i)and I(c)and c>0 then
local s=C(i,f);if A8(A7(s),d)and not h[c]then return c,s end
end
end
if a then
for i=1,#a,g do
local b,c,e=a[i],a[i+1],(g==3 and a[i+2]or false)
if E(e)and not e and E(b)and E(c)and I(b)and b>0 and H(c)and A8(A7(c),d)then return b,c end
end
end
return 0,nil
end
local function Aj(a)local l=Ad(a);return l:sub(1,10)=="opensummon"or l:sub(1,5)=="wuber"or l:sub(1,4)=="wyft"or l=="summonersunion"or l:sub(1,15)=="wildsummonshold"end
local function A9()if OS.IsRestricted()then return false end;local a,t=OS.PlayerInInstance();return not(a and(t=="pvp"or t=="arena"))end
local hSq,hSk,hSb,hSh,hSn,hSPoll,hSNext={},{},nil,false,0,nil,nil
local function hSList()
local l,f=Ah();if not l then return nil end
local u={}
for i=1,#l,f do local e=l[i];if I(e)and e>0 then u[e]=true end end
return u
end
local function hSLo(u,cap)
for i=1,cap do if not u[i]then return i end end
return nil
end
local function hSJoinD()
return(B(JoinTemporaryChannel)and JoinTemporaryChannel)or(B(JoinChannelByName)and JoinChannelByName)
end
local function hSClean()
local j=hSb
if not j then return end
if j.p then j.holds[#j.holds+1]=j.p;j.p=nil end
for i=1,#j.holds do pcall(D,LeaveChannelByName,j.holds[i]) end
j.holds={}
end
local function hSDone()
local j=hSb
if not j then return end
hSClean();gq[j.lk]=nil;hSk[j.lk]=nil;hSb=nil;OS.Emit("NETWORKS_CHANGED")
if#hSq>0 then OS.After(0.25,hSNext)else hSh=false end
end
local function hSStart(j,mode,wait)
j.mode,j.t=mode,OS.Now()+wait
if mode=="real"then local d=hSJoinD();if d then D(d,j.a)end end
end
hSNext=function()
if hSb then return end
if OS.IsTestMode()or not A9()or OS.IsLoginGraceActive()then
for i=1,#hSq do gq[hSq[i].lk]=nil;hSk[hSq[i].lk]=nil end
hSq,hSh={},false;return
end
local e=table.remove(hSq,1)
if not e then hSh=false;return end
hSh=true
local a=e.a
if OS.GetChannelIdByName(a)>0 then gq[e.lk]=nil;hSk[e.lk]=nil;OS.After(0.2,hSNext);return end
local u,cap=hSList(),L(1,K(N(OS.channelCap,20)))
local hi=0
if u then for i=1,cap do if u[i]and i>hi then hi=i end end end
local d,j=hSJoinD(),{a=a,lk=e.lk,holds={}}
gq[e.lk]={t=OS.Now(),s=0}
local lo=u and hSLo(u,cap)
if not d or not u or hi<=0 or hi>=cap or not lo or lo>hi then
hSb=j;hSStart(j,"real",3);OS.After(0.2,hSPoll);return
end
hSn=hSn+1
j.hi,j.p=hi,"WildSummonsHold"..hSn
hSb=j;hSStart(j,"hold",4)
D(d,j.p)
OS.After(0.2,hSPoll)
end
hSPoll=function()
local j=hSb
if not j then hSh=false;return end
local now=OS.Now()
gq[j.lk]={t=now,s=0}
if OS.IsTestMode()or not A9()or OS.IsLoginGraceActive()then hSDone();return end
if j.mode=="real"then
if OS.GetChannelIdByName(j.a)>0 or now>=j.t then hSDone();return end
OS.After(0.2,hSPoll);return
end
if j.mode=="open"then
if now>=j.t then hSStart(j,"real",3)end
OS.After(0.2,hSPoll);return
end
local id=OS.GetChannelIdByName(j.p)or 0
if id>0 then
if id>j.hi then
pcall(D,LeaveChannelByName,j.p);j.p=nil
hSStart(j,"open",0.2)
OS.After(0.2,hSPoll);return
end
j.holds[#j.holds+1]=j.p;j.p=nil
local u,cap=hSList(),L(1,K(N(OS.channelCap,20)))
local lo,d=u and hSLo(u,cap),hSJoinD()
if not d then hSDone();return end
if u and lo and lo<=j.hi then
hSn=hSn+1;j.p="WildSummonsHold"..hSn;j.t=now+4
D(d,j.p)
else
hSStart(j,"real",3)
end
OS.After(0.2,hSPoll);return
end
if now>=j.t then
hSStart(j,"real",3);OS.After(0.2,hSPoll);return
end
OS.After(0.2,hSPoll)
end
local Q,Au={},{}
function OS.CancelPendingLeave(b)
local s,a=Ad(b),false;if s==""then return false end
if s:sub(-1)=="*"then
local p=s:sub(1,-2)
if p~=""then for k in O(Q)do if k:sub(1,#p)==p then Q[k],a=nil,true end end end
elseif Q[s]~=nil then Q[s],a=nil,true end
return a
end
function OS.WasRecentOwnLeave(b,c)
local l=Ad(b);local a=l~=""and Au[l]or nil;if not a then return false end
local d=OS.Now()-a
if d>=0 and d<=N(c,2)then return true end
if d<0 or d>10 then Au[l]=nil end;return false
end
local function Bp()
if OS.IsTestMode()or not A9()or not B(LeaveChannelByName)then return end
for k,a in O(Q)do Q[k]=nil;if Aj(a)then Au[k]=OS.Now();Ai();D(LeaveChannelByName,a)end end
end
function OS.JoinChan(c)
if M(c)then return 0,"invalid"end
local a=G(C(c,""));if a==""then return 0,"invalid"end
Q[a:lower()]=nil
if OS.IsTestMode()then return 99 end
local b,e,f=At(a)
if b>0 and not f then return b end
if OS.IsLoginGraceActive()then return 0,"login_deferred"end
if b==0 then
local st=OS.GetChannelSlotStats()
if st.count>=st.cap then return 0,"channel_cap"end
if st.full then return 0,"channel_pending"end
end
if not A9()then return 0,"restricted"end
local lk=a:lower()
local d=(B(JoinTemporaryChannel)and JoinTemporaryChannel)or(B(JoinChannelByName)and JoinChannelByName)
if not d then return OS.GetChannelIdByName(a)end
Ai()
local u,cap=hSList(),L(1,K(N(OS.channelCap,20)))
if OS.highSlotJoin~=false and u and B(LeaveChannelByName)and lk:sub(1,15)~="wildsummonshold" then
local hi=0
for i=1,cap do if u[i]and i>hi then hi=i end end
local lo=hSLo(u,cap)
if hi>0 and hi<cap and lo and lo<=hi then
if hSk[lk]then return 0,"channel_pending"end
hSk[lk]=true
gq[lk]={t=OS.Now(),s=0}
hSq[#hSq+1]={a=a,lk=lk}
if not hSh then hSh=true;OS.After(0.05,hSNext)end
return 0,"channel_pending"
end
end
gq[lk]={t=OS.Now(),s=0}
D(d,e or a)
return OS.GetChannelIdByName(a)
end
function OS.LeaveChan(c)
local a=G(C(c,""));if a==""or not Aj(a)then return false end
if OS.IsTestMode()then return true end
local l,_,d=a:lower(),At(a)
local b=d or a
if not A9()then Q[l]=b;return false end
Q[l],gq[l]=nil,nil
if not B(LeaveChannelByName)then return false end
Au[l]=OS.Now();Ai();return D(LeaveChannelByName,b)and true or false
end
local cB,cN={},0
local function cS(t,w,r,u,m)
local k,h,z,o,p=0,0,0
for e,v in O(t)do
local x=A(v)and v.l or v
if w<x or(w-x)>r then t[e]=nil
else
k=k+1
if not p or x<p then p,o=x,e end
if u and(w-x)<=u then h=h+1;if x>z then z=x end end
end
end
if m and k>=m and o then t[o],k=nil,k-1 end
return k,h,z
end
local function cK(a,c)
if M(a)or M(c)then return""end
a,c=G(C(a,""):gsub("%c","")):lower(),Ad(C(c,""):gsub("%c",""))
return(a~=""and c~="")and(a.."\0"..c)or""
end
function OS.NoteChanAct(a,c,r,k)
local u=cK(a,c)
if u==""or M(r)or M(k)or not H(k)or(r~="d"and r~="r")then return end
local s=OS.Key(k)
if s==""or OS.IsSelf(k)then return end
local w,b=OS.Now(),cB[u]
if not b then
if cN>=64 then cN=cS(cB,w,3600,nil,64)end
b={d={},r={},n={d=0,r=0},l=0,p=w};cB[u],cN=b,cN+1
end
if w<b.p or(w-b.p)>=60 then b.n.d,b.n.r,b.p=cS(b.d,w,60),cS(b.r,w,60),w end
local t=b[r]
if t[s]==nil then
if b.n[r]>=120 then b.n[r]=cS(t,w,60,nil,120)end
b.n[r]=b.n[r]+1
end
t[s],b.l=w,w
end
function OS.GetChanAct(a,c,u)
local k=cK(a,c)
local b=k~=""and cB[k]or nil
if not b then return{drv=0,rdr=0,lastAt=0}end
u=Y(u);if not u or u<=0 then u=60 end
local w,r=OS.Now(),L(60,u)
local x,d,p=cS(b.d,w,r,u)
local y,q,z=cS(b.r,w,r,u)
b.n.d,b.n.r,b.p=x,y,w
local m=L(p,z)
if m==0 and b.l>0 and w>=b.l then m=b.l end
return{drv=d,rdr=q,lastAt=m,age=(m>0 and w>=m)and(w-m)or nil}
end
local function eI(t,f)return t[f]end
local function eG(t,f)if A(t)and E(t)and E(f)then local o,v=D(eI,t,f);if o and E(v)then return v end end end
local function eC(f,a)if B(f)and E(f)then local o,v=D(f,a);if o and E(v)then return v end end end
local function eS(t,f)local v=eG(t,f);if H(v)then v=OS.Sanitize(v,64);if v~=""then return v end end end
local function eP(v)local n=Y(v);return n and n>=1 and K(n)or nil end
local function eR(k)if k=="wuber"then return _G.Wuber elseif k=="wyft"then return _G.Wyft end;return _G.WuberHelperData end
function OS.ReadExternalAddonChannel(id)
local k=M(id)and""or G(C(id,"")):lower()
if k~="wuber"and k~="wyft"then return{loaded=false,hint="No cross-check"}end
local m=k=="wuber"and"Wuber"or"Wyft"
local e=eC(eR,k)
if not A(e)then
local f=eG(C_AddOns,"IsAddOnLoaded");if not B(f)then f=IsAddOnLoaded end
if eC(f,m)then return{loaded=true,name=m,hint=m.." loaded (no API)"}end
local h=m.." not loaded"
if k=="wuber"and A(eC(eR,"h"))then h="Wuber not loaded (WuberHelperData)"end
return{loaded=false,name=m,hint=h}
end
local s=eC(eG(e,"ChannelStatus"),e);if not A(s)then s=nil end
local p,gc=eG(s,"speaking"),OS.GetChannelIdByName
local lv,ps=eS(s,"live")or eS(s,"name")or eS(s,"channel"),H(p)and OS.Sanitize(p,64)or""
local l,q=eP(eG(s,"index"))or eP(eG(s,"slot"))or eP(eG(e,"slot")),eP(eG(s,"chatNum"))or eP(eG(s,"channelId"))
local pn,c=ps~=""and eP(eC(gc,ps))
if ps~=""and(not lv or(ps:lower()~=lv:lower()and pn))then c=ps;if lv then l=nil end;q=pn or q
else c=lv or eS(e,"CHANNEL")or eS(e,"channel")end
if not q and c then q=eP(eC(gc,c))end
local j,u=eG(s,"joined"),nil
if T(j)=="boolean"then u=j
else
local v=eC(eG(e,"OnNetwork"),e)
if T(v)=="boolean"then u=v elseif c then u=q~=nil end
end
local z
if T(p)=="boolean"then z=p elseif H(p)then z=ps~=""and u==true end
local h=not c and(m.." loaded (no channel)")or(eG(s,"paused")==true and"Paused"or(eG(s,"resting")==true and"Resting"or nil))
return{loaded=true,name=m,channel=c,slot=l,chatNum=q,joined=u,speaking=z,hint=h}
end
local AU,AV,AW,AX,AY,AZ,Ba=false
local function Bb(f,a)return"^"..f:gsub("%%[1-9]%$[ds]","\1"):gsub("%%[ds]","\1"):gsub("([%^%$%(%)%.%[%]%*%+%-%?%%])","%%%1"):gsub("\1",a).."$"end
function OS.MatchPlayerNotFound(b)
local s=C(b,"");if s==""then return nil end
local f=OS.Plain(_G.ERR_CHAT_PLAYER_NOT_FOUND_S)
if H(f)and f~=""and(f:find("%%s")or f:find("%%[1-9]%$s"))then
if f~=AV then AV,AW=f,Bb(f,"(.+)")end
local a=s:match(AW);if a and a~=""then return a end
end
local q=s:match("No player named '(.+)' is currently playing")or s:match("No player named '(.+)'")or s:match("No player named ([^%.]+)")
return(q and q~="")and q or nil
end
local function Bc(s,g,a,b)
if not H(g)or g==""then return false,a,b end
if s==g then return true,a,b end
if g:find("%%[ds]")or g:find("%%[1-9]%$[ds]")then if g~=a then a,b=g,Bb(g,".+")end;if s:match(b)then return true,a,b end end
return false,a,b
end
function OS.IsChannelCapMessage(c)
local s=C(c,"");if s==""then return false end
local b=s:lower()
if b:find("maximum number of channels",1,true)or b:find("too many chat channels",1,true)or b:find("too many channels",1,true)or b:find("can only be in",1,true)or b:find("channels at a time",1,true)or b:find("channel limit",1,true)then return true end
local a;a,AX,AY=Bc(s,OS.Plain(_G.ERR_TOO_MANY_CHAT_CHANNELS),AX,AY);if a then return true end
a,AZ,Ba=Bc(s,OS.Plain(_G.ERR_CHAT_CHANNEL_LIMIT_EXCEEDED),AZ,Ba);if a then return true end
a,AZ,Ba=Bc(s,OS.Plain(_G.ERR_TOO_MANY_CHANNELS),AZ,Ba);return a
end
local Bq={
NOT_ALLOWED_IN_CHANNEL="Blocked by server (busy/full)",
WRONG_PASSWORD="Password locked",
CHANNEL_PASSWORD_REQUEST="Password locked",
CHANNEL_FULL="Channel full",
BANNED="Banned from channel",
THROTTLED="Join rate-limited",
MUTED="Chat muted",
NO_CHAT_PERMISSION="No chat permission",
INVALID_NAME="Invalid channel name",
}
function OS.RefusalText(r)
local k=C(r,""):upper()
return Bq[k]or(k~=""and("Server refused ("..k..")")or"Server refused")
end
OS._suppressNotFoundUntil=0
local wS,wN={},0
local function wP(k,e,w,s)
local cur=wS[k]
if cur==nil then
if wN>=128 then
local c,o,p=0,nil,nil
for g,x in O(wS)do
if w>=x then wS[g]=nil
else c=c+1;if g~=s and(not p or x<p)then p,o=x,g end end
end
if c>=128 and o then wS[o],c=nil,c-1 end
wN=c
end
wN=wN+1
wS[k]=e
elseif e>cur then wS[k]=e end
end
function OS.NoteAddonWhisper(t,d)
if M(t)then return end
local k=OS.Key(t);if k==""then return end
local w=OS.Now();local e=w+L(1,Af(30,N(d,10)))
wP(k,e,w)
local a=OS.AltRealmlessKey(k);if a and a~=k then wP(a,e,w,k)end
end
local function wC(k,w)
local x=wS[k]
if not x then return false end
if w<x then return true end
wS[k],wN=nil,L(0,wN-1);return false
end
function OS.IsSuppressedNotFound(nm)
local w=OS.Now()
if w<N(OS._suppressNotFoundUntil,0)then return true end
if nm~=nil and not M(nm)then
local k=OS.Key(nm)
if k~=""then
if wC(k,w)then return true end
local a=OS.AltRealmlessKey(k);if a and wC(a,w)then return true end
end
end
return false
end
local function Bd(a,b)return(A(ChatFrameUtil)and B(ChatFrameUtil[a])and ChatFrameUtil[a])or(B(b)and b)or nil end
local function AA()
if AU then return end
local f1=B(ChatFrame_AddMessageEventFilter)and ChatFrame_AddMessageEventFilter or nil
local f2=(A(ChatFrameUtil)and B(ChatFrameUtil.AddMessageEventFilter))and ChatFrameUtil.AddMessageEventFilter or nil
if not f1 and not f2 then return end
AU=true
local cf=function(_,d,e,f,g,b,h,i,j,k,c)return Aj(c)or Aj(b)end
local sf=function(_,c,b)local m=OS.MatchPlayerNotFound(b);return m~=nil and OS.IsSuppressedNotFound(m)end
if f1 then D(f1,"CHAT_MSG_CHANNEL_NOTICE",cf);D(f1,"CHAT_MSG_SYSTEM",sf)end
if f2 and f2~=f1 then D(f2,"CHAT_MSG_CHANNEL_NOTICE",cf);D(f2,"CHAT_MSG_SYSTEM",sf)end
end
AA()
function OS.HideAddonChannel(e)
AA()
local a=G(C(e,""))
if a==""or not Aj(a)then return false end
local b=Bd("RemoveChannel",ChatFrame_RemoveChannel)
if not b then return false end
local _,c=OS.GetChannelIdByName(a)
for i=1,L(1,K(N(NUM_CHAT_WINDOWS,10)))do
local d=rawget(_G,"ChatFrame"..i)
if A(d)then
D(b,d,a)
if c and c~=a then D(b,d,c)end
end
end
return true
end
local function Z(d,...)
local b,c=D(d,...)
if not b then local a=_G.__OS_TEST_ERRORS;if A(a)then a[#a+1]=X(c)end end
return b,c
end
local AB={}
function OS.On(a,b)
if not B(b)then return end
local l=AB[a];if not l then l={};AB[a]=l end;l[#l+1]=b
end
function OS.Emit(a,...)local l=AB[a];if l then for i=1,#l do Z(l[i],...)end end end
local function AC(a,b)
for k,v in O(b)do
if A(v)then if not A(a[k])then a[k]={}end;AC(a[k],v)
elseif a[k]==nil then a[k]=v end
end
end
OS.DEFAULTS={
version=OS.VERSION,schemaVersion=2,blocklist={},
adapters={native=true,wuber=true,wyft=true,chat=true,sumunion=true,demondash=false,oddjobs=false,muber=false},
driver={
dest="Orgrimmar",price=100000,seats=3,seatsMode="auto",ruleset="",
minShards=1,note="",autoPause=true,holdInCombat=false,
adText="WTS Summon to {dest} - {price} (WildSummons)",adCooldown=900,
partyCallout=true,partyText="Summoning {rider} to {dest} - click the portal!",
sounds=true,crew={},autoInvite=true,acceptQuickRides=false,
whisperKeyword="summon",whisperBack=false,
whisperBackText="{dest} summon ({price}) - whisper \"{kw}\" for an invite!",inviteText="",
thanksText="Thanks for riding with WildSummons! Safe travels.",autoKickAfterThanks=true,
},
rider={
favs={},letDown={},freeCooldown={},activeByChar={},
autoLeaveOnCancel=false,autoAcceptInvite=true,autoThank=true,
thanksText="Thanks for the summon!",bounty=nil,
},
history={rides=0,summons=0},
stats={ignoredVigProofs=0,ignoredVigFlags=0,chatAdsSeen=0,servicesPosts=0,lastServicesPostAt=0,wuberLiveChannel={}},
ui={minimapAngle=220,point="CENTER",x=0,y=0,activeTab="ride",showMinimap=true,showMapPins=true,mapIconSize="large",testMode=false,scaleMain=1,scaleDriver=1,scaleRider=1},
}
function OS.ClampScale(v)local n=Y(v);if not n then return 1 end;return L(0.20,Af(2.00,K(n*100+0.5)/100))end
local function cU(u)if A(u)then local c=OS.ClampScale;u.scaleMain,u.scaleDriver,u.scaleRider=c(u.scaleMain),c(u.scaleDriver),c(u.scaleRider)end end
local function Be(a)
if not A(a)then return a end
a._osDefaultsApplied=nil
if K(N(a.schemaVersion,1))<2 then
a.version,a.schemaVersion=OS.VERSION,2
if A(a.ui)and a.ui.activeTab=="fairness"then a.ui.activeTab="ride"end
if not A(a.blocklist)then a.blocklist={}end
if A(a.rider)then
local c=OS.Epoch()
if A(a.rider.hidden)then
local d=A(a.rider._hiddenBackupV1)and a.rider._hiddenBackupV1 or{}
for k,v in O(a.rider.hidden)do
if v then
d[k]=v
local b=OS.Key(k)
if b~=""and not A(a.blocklist[b])then a.blocklist[b]={name=X(k),role="driver",note="",ts=c}end
end
end
a.rider._hiddenBackupV1,a.rider.hidden=d,{}
end
if A(a.rider.letDown)then
for k,v in O(a.rider.letDown)do
if v==true then a.rider.letDown[k]=c elseif not I(v)then a.rider.letDown[k]=nil end
end
end
end
else a.version=OS.VERSION end
local r=a.rider;if A(r)then
if not A(r.freeCooldown)then r.freeCooldown={}end
local l=r.letDown;if A(l)then
local b=OS.Epoch()
for k,v in O(l)do
if not I(v)or v~=v or(b-v)>86400 then l[k]=nil end
end
end
end
local d=a.driver;if A(d)then
if d.price~=nil then d.price=L(0,K(N(d.price,100000)))end
if d.minShards~=nil then d.minShards=L(0,K(N(d.minShards,1)))end
if d.adCooldown~=nil then d.adCooldown=L(300,Af(1800,K(N(d.adCooldown,900))))end
end
cU(a.ui)
if A(a.blocklist)then for k,v in O(a.blocklist)do if not A(v)then a.blocklist[k]=nil end end end
return a
end
function OS.EnsureDB()
local a=_G.WildSummonsDB
if not A(a)then a={};_G.WildSummonsDB=a end
local u=a.ui
if OS.db==a and a._osDefaultsApplied==true and a.schemaVersion==2
and A(a.driver)and A(a.rider)and A(a.rider.freeCooldown)and A(a.stats)and A(u)
and A(a.blocklist)and A(a.adapters)and A(a.history)then return a end
if K(N(a.schemaVersion,1))<2 and AE(a)~=nil then Be(a)end
AC(a,OS.DEFAULTS)
cU(a.ui)
a._osDefaultsApplied,OS.db=true,a
return a
end
local function Bf(k)
if OS.IsTestMode()then return 0 end
OS.EnsureDB()
local h=OS.db.history;if not A(h)then h={rides=0,summons=0};OS.db.history=h end
h[k]=K(N(h[k],0))+1;return h[k]
end
function OS.RecordRide()return Bf("rides")end
function OS.RecordSummon()return Bf("summons")end
function OS.Print(b)
local a="|cff38bdf8"..OS.DISPLAY_NAME.."|r: "..C(b,"")
if A(DEFAULT_CHAT_FRAME)and B(DEFAULT_CHAT_FRAME.AddMessage)then DEFAULT_CHAT_FRAME:AddMessage(a)
elseif B(print)then print(a)end
end
local pV,pVN,pVW={},0,false
local function _pv(v)
if M(v)or not H(v)or#v>16 then return nil end
local a,b,c=v:match("^(%d+)%.(%d+)%.(%d+)$")
a,b,c=An(a),An(b),An(c)
if not a or not b or not c or a>99 or b>99 or c>999 then return nil end
return a*1000000+b*1000+c,a.."."..b.."."..c
end
function OS.NotePeerVersion(v,k)
if pVW or M(k)or not H(k)or k==""then return false end
local mn,pn,vs=_pv(OS.VERSION),_pv(v)
if not mn or not pn or pn<=mn then return false end
local t=pV[vs]
if not t then
if pVN>=16 then return false end
t={};pV[vs],pVN=t,pVN+1
end
t[k]=true
local n=0;for _ in O(t)do n=n+1 end
if n>=2 then
pVW,pV,pVN=true,{},0
OS.Print("|cfff5c86bA newer version (v"..vs..") is available on CurseForge (you have v"..OS.VERSION..").|r")
return true
end
return false
end
local Av,Ae={},nil
if B(CreateFrame)then
Ae=CreateFrame("Frame","WildSummonsEventFrame")
Ae:SetScript("OnEvent",function(_,a,...)local l=Av[a];if l then for i=1,#l do Z(l[i],a,...)end end end)
end
function OS.RegisterEvent(a,b)
if not B(b)then return end
local l=Av[a]
if not l then l={};Av[a]=l;if Ae and B(Ae.RegisterEvent)then D(Ae.RegisterEvent,Ae,a)end end
l[#l+1]=b
end
function OS.FireWowEvent(a,...)local l=Av[a];if l then for i=1,#l do Z(l[i],a,...)end end end
local Aw,R={},{}
function OS.Every(b,a)
if not B(a)then return nil end
local e={interval=b or 5,fn=a,last=OS.Now()}
Aw[#Aw+1]=e
if A(C_Timer)and B(C_Timer.NewTicker)then D(C_Timer.NewTicker,e.interval,function()Z(a)end)end
return e
end
function OS.After(g,c)
if not B(c)then return nil end
local d=L(0,N(g,0))
local e={due=OS.Now()+d,fn=c,fired=false,cancelled=false}
function e.Cancel()e.cancelled=true end
local function f()if not e.fired and not e.cancelled then e.fired=true;Z(e.fn)end end
e._run=f
if A(C_Timer)and B(C_Timer.After)and D(C_Timer.After,d,f)then return e end
if#R>=64 then
local a={}
for i=1,#R do local b=R[i];if not b.fired and not b.cancelled then a[#a+1]=b end end
R=a
end
R[#R+1]=e
return e
end
function OS.RunTickers()
local c=OS.Now()
for i=1,#Aw do local t=Aw[i];if c-t.last>=t.interval then t.last=c;Z(t.fn)end end
if#R>0 then
local b,d={},{}
for i=1,#R do
local a=R[i]
if not a.fired and not a.cancelled then if c>=a.due then b[#b+1]=a else d[#d+1]=a end end
end
R=d
for i=1,#b do b[i]._run()end
end
end
local J={BURST=6,RATE=1,MAX_QUEUE=40}
OS.ChannelOutbox=J
local V,Ak,Ax,F,S,Ay=J.BURST,OS.Now(),0,{},{},false
local function Br()local a=OS.Now();if a>Ak then V,Ak=Af(J.BURST,V+(a-Ak)*J.RATE),a end end
local function Al(d)if not Ay then Ay=true;OS.After(L(0.25,N(d,1)),function()Ay=false;J.Drain()end)end end
local function Am(a)Ag(F,1);S[a.key]=nil end
function J.Drain()
local e=OS.Now()
if#F==0 then return 0 end
if e<Ax then Al(Ax-e);return 0 end
Br()
local c=0
while#F>0 and V>=1 do
local a=F[1]
if a.adapterId and a.kind~="X"and not(OS.AdapterHost and OS.AdapterHost.IsEnabled(a.adapterId))then
Am(a)
elseif not OS.IsTestMode()and OS.IsRestricted()then
Al(1);break
else
local d,f,b=a.target,false,nil
if a.chatType=="CHANNEL"and a.channelName and not OS.IsTestMode()then
d=OS.GetChannelIdByName(a.channelName)
if d<=0 then b="left"end
end
if not b then f,b=OS.SendAddonMsg(a.prefix,a.msg,a.chatType,d)end
if f then
Am(a);V,c=L(0,V-1),c+1
elseif b=="throttle"then
if a.chatType=="CHANNEL"then
if a.kind=="X"and(a.retries or 0)<2 then a.retries=(a.retries or 0)+1 else Am(a)end
end
local t=OS.Now()
V,Ax,Ak=0,t+2,t+1
Al(2);break
elseif b=="restricted"then
Al(1);break
elseif b=="invalid_channel"then
Am(a)
if B(a.onInvalidChan)then Z(a.onInvalidChan,a.channelName)end
else Am(a)end
end
end
if#F>0 and V<1 then Al((1-V)/J.RATE)end
return c
end
function J.Enqueue(p,n,u,v,f,o,b,q)
local d=C(u,"")
if#d==0 or#d>255 then return false,"length"end
local g,h,i=nil,nil,nil
if A(b)then g,h,i=b.adapterId,b.onInvalidChan,b.coalesceKey
else
if H(b)and b~=""then g=b end
if B(q)then h=q end
end
local j,e=C(p,""),C(n,"")
local k=(H(o)and o~="")and o or nil
local l=C(v,"CHANNEL"):upper()
local m=l..":"..(l=="CHANNEL"and(k and k:lower()or C(f,""):lower())or C(f,""):lower())
if e=="D"or e=="X"then
local r=j..":"..m..":"..(e=="D"and"X"or"D")
local s=S[r]
if s then S[r]=nil;for t=#F,1,-1 do if F[t]==s then Ag(F,t);break end end end
end
local c
if H(i)and i~=""then
c=j..":"..m..":"..i
elseif e=="W"then
c=j..":"..m..":W:"..(d:match("^W~[^~]*~([^~]*)")or""):lower()
else
c=j..":"..m..":"..e
end
local a=S[c]
if a then
a.kind,a.msg,a.chatType,a.target,a.channelName,a.adapterId,a.onInvalidChan,a.retries=n,d,l,f,k,g,h,nil
for r=1,#F do if F[r]==a then Ag(F,r);break end end
F[#F+1]=a
else
if#F>=J.MAX_QUEUE then local r=Ag(F,1);if r then S[r.key]=nil end end
local s={key=c,prefix=p,kind=n,msg=d,chatType=l,target=f,channelName=k,adapterId=g,onInvalidChan=h}
F[#F+1],S[c]=s,s
end
return true,J.Drain()
end
function J.FlushCloseNow()
if#F==0 or(not OS.IsTestMode()and OS.IsRestricted())then return 0 end
local b,c=0,false
for i=1,#F do
local a=F[i]
if a and a.kind=="X"then
c=true
local t=a.target
if a.chatType=="CHANNEL"and a.channelName and not OS.IsTestMode()then t=OS.GetChannelIdByName(a.channelName)end
if(t==nil or T(t)~="number"or t>0)and OS.SendAddonMsg(a.prefix,a.msg,a.chatType,t)then b=b+1 end
if a.key and S[a.key]==a then S[a.key]=nil end;F[i]=false
end
end
if c then
local j=1;for i=1,#F do if F[i]then F[j]=F[i];j=j+1 end end
for i=j,#F do F[i]=nil end
end
return b
end
local function Bg(b)
local n=0;for i=#F,1,-1 do local a=F[i];if a and b(a)then Ag(F,i);if a.key then S[a.key]=nil end;n=n+1 end end;return n
end
function J.PurgeAdapter(a)return a and Bg(function(x)return x.adapterId==a end)or 0 end
function J.DropShiftBeacons()return Bg(function(x)return x.kind=="D"or(H(x.msg)and x.msg:sub(1,2)=="D~")end)end
function J.Size()return#F end
function J.Clear()F,S,Ay={},{},false end
function J.Reset()J.Clear();V,Ak,Ax=J.BURST,OS.Now(),0 end
local function AD()
if OS.Driver and B(OS.Driver.OnCombatExit)then OS.Driver.OnCombatExit()end
if OS.AdapterHost and B(OS.AdapterHost.FlushCombatDeferred)then OS.AdapterHost.FlushCombatDeferred()end
J.Drain();Bp()
if OS.TestMode and B(OS.TestMode.FlushPendingRejoin)then OS.TestMode.FlushPendingRejoin()end
end
OS.Every(1,function()
local a=AE(Q)~=nil or(OS.AdapterHost and B(OS.AdapterHost.HasCombatDeferred)and OS.AdapterHost.HasCombatDeferred())
or(OS.TestMode and B(OS.TestMode.HasPendingRejoin)and OS.TestMode.HasPendingRejoin())
if(#F>0 or a)and not OS.IsRestricted()then AD()end
end)
OS.RegisterEvent("CHAT_MSG_CHANNEL_NOTICE",Ai)
OS.RegisterEvent("CHANNEL_UI_UPDATE",Ai)
OS.RegisterEvent("PLAYER_REGEN_ENABLED",AD)
OS.RegisterEvent("ADDON_RESTRICTION_STATE_CHANGED",function()if not OS.IsRestricted()then AD()end end)
OS.db={}
AC(OS.db,OS.DEFAULTS)
OS.RegisterEvent("ADDON_LOADED",function(_,a)
if C(a,"")==OS.NAME then
if not A(_G.WildSummonsDB)then _G.WildSummonsDB={}end
Be(_G.WildSummonsDB);OS.EnsureDB();OS.Emit("DB_READY",OS.db)
end
end)
OS.RegisterEvent("PLAYER_LOGIN",function()loginAt=OS.Now();OS.EnsureDB();AA()end)
