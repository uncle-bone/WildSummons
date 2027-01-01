local _,OS=...local FS={}OS.FairSort=FS
local c,g,v,t,e,H,a,j,B=math.floor,math.max,math.min,math.huge,table.sort,string.byte,type,pairs,tostring
local h,q,d,f,w,x=OS.IsSecret,OS.OptNum,OS.Num,OS.Str,OS.Key,OS.AltRealmlessKey
local y,E,n=2147483647,86400,{}local u,l,i=nil,{},0
local function b(b)if a(b)=="number"and not h(b)and b==b and b~=t and b~=-t then return b end
return d(b,0)end
function FS.TieHash(j,g,e)e=c(b(e))if e~=u then u,l,i=e,{},0 end
local o=(a(j)=="string"and not h(j))and j:lower()or f(j,""):lower()local p=(a(g)=="string"and not h(g))and g:lower()or f(g,""):lower()local k=o.."|"..p
local n=l[k]if n~=nil then return n end
local m,d=B(e).."|"..k,5381
for a=1,#m do d=(d*33+H(m,a))%y end
for _=1,2 do local a,b=d%65536,c(d/65536);d=(a*48271+b*65537+a*b)%y end
if i>=1024 then l,i={},0 end
l[k],i=d,i+1
return d
end
function FS.StateRank(e,i,g)local d=(a(e)=="string"and not h(e))and e or f(e,"")if d~="open"and d~="busy"and d~="paused"then d=d:lower()end
if d=="open"then
if g~=nil then local a=q(g);if a~=nil and c(a)<=0 then return 3 end end
return c(b(i))<=0 and 1 or 2
elseif d=="busy"then return 4
elseif d=="paused"then return 5 end
return 6
end
local function p(b)local a=q(b);return a~=nil and g(0,c(a))or nil end
local function D(b)local a={};for b,c in j(b)do a[b]=c end;return a end
local function r(d)local c=f(d.destKey,""):lower():match("^%s*(.-)%s*$")or""if c~=""then return c end
local b=f(d.dest,""):lower():match("^%s*(.-)%s*$")or""if b~=""and OS.Places and a(OS.Places.Normalize)=="function"then local _,a=OS.Places.Normalize(b);return a end
return b
end
local function o(b,e)if a(b)~="table"or a(e)~="table"then return end
local i=e.seats~=nil and p(e.seats)or nil
local j=b.seats==nil and i~=nil
local k=(b.note==nil or h(b.note)or b.note=="")and e.note~=nil and not h(e.note)and a(e.note)=="string"and e.note~=""local l=not b.quickRide and not b.readOnly and e.quickRide==true and d(e.driverLevel,0)>=20
and b.adapterId~="native"and d(b.queue,0)==0 and d(e.queue,0)==0
and(b.seats==nil or d(b.seats,0)>0)and(i==nil or i>0)and f(b.state,"open"):lower()=="open"and f(e.state,"open"):lower()=="open"and(g(0,c(d(b.price,0)))==0)==(g(0,c(d(e.price,0)))==0)local m,n=d(e.x,0),d(e.y,0)local o=d(b.mapID,0)<=0 and d(e.mapID,0)>0 and not(m==0 and n==0)if not(j or k or l or o)or r(b)~=r(e)then return end
if j then b.seats=i end
if k then b.note=e.note end
if l then b.quickRide,b.driverLevel=true,c(d(e.driverLevel,0))end
if o then b.mapID,b.x,b.y=c(d(e.mapID,0)),m,n end
end
local I={native=4,wuber=3,wyft=2,sumunion=1}local function k(a)return I[a]or 0 end
local function s(c,d)local a,b=k(c),k(d);if a~=b then return a>b end;return f(c,"")<f(d,"")end
local function A(a,b)local c,j=a.readOnly and true or false,b.readOnly and true or false
if c~=j then return c end
local e,g=d(a.ts,0),d(b.ts,0);if g~=e then return g>e end
local h,i=k(a.adapterId),k(b.adapterId);if i~=h then return i>h end
return f(b.adapterId,"")<f(a.adapterId,"")end
local function m(b,c)return b==true or(a(b)=="number"and(c-b)<=E)end
FS.IsLetDownActive=m
function FS.QuickRidePrice(i,f)local b=c(d(i,0));if b<=0 then return nil end
local h=(b<=2 and 20000)or(b<=5 and 15000)or(b<=9 and 10000)or g(1000,5000-c((b-10)/2)*1000)if a(f)=="table"and#f>0 then
local a={}for e=1,#f do local b=c(d(f[e],0));if b>0 then a[#a+1]=b end end
local b=#a
if b>0 then
e(a)local d=(b%2==1)and a[(b+1)/2]or c((a[b/2]+a[b/2+1])/2)return v(h,g(1000,v(20000,c(d/1000)*1000)))end
end
return h
end
local function F(d,e)local k,r=d.allPenalized and true or false,e.allPenalized and true or false
if k~=r then return not k end
if d.availTier~=e.availTier then return d.availTier<e.availTier end
local i,j=g(0,c(b(d.displayPrice))),g(0,c(b(e.displayPrice)))if(d.availTier or 2)>1 and(i>0)~=(j>0)then return i>0 end
if i~=j then return i<j end
local l,m=b(d.freeCount),b(e.freeCount);if l~=m then return l>m end
local n,o=b(d.openBookableCount),b(e.openBookableCount);if n~=o then return n>o end
local p,q=b(d.minQueue),b(e.minQueue);if p~=q then return p<q end
local s=(a(d.key)=="string"and not h(d.key))and d.key or f(d.key,"")local t=(a(e.key)=="string"and not h(e.key))and e.key or f(e.key,"")return s<t
end
function FS.SortLocations(c)local b={}if a(c)~="table"then return b end
for a=1,#c do b[a]=c[a]end
e(b,F);return b
end
local function z(b,e,h,f)local a=D(b)a.key,a.name,a.price,a._hadPrice=e,OS.CleanName(b.name or e),g(0,c(d(b.price,0))),h
a.queue,a.seats,a.sources=g(0,c(d(b.queue,0))),p(b.seats),f
return a
end
local function G(i,e)if a(e)~="table"then return end
local g=w(e.key or e.name)if g==""or f(e.state,"open"):lower()=="offline"then return end
local j,l,b=e.price~=nil and not h(e.price),g,i[g]if not b then local a=x(g);if a and i[a]then l,b=a,i[a]end end
if not b then i[g]=z(e,g,j,e.adapterId and{e.adapterId}or{});return end
local k=e.adapterId
if k then
local a=false
for c=1,#b.sources do if b.sources[c]==k then a=true;break end end
if not a then b.sources[#b.sources+1]=k end
end
if A(b,e)then
local a=z(e,g,j,b.sources)if not j and b._hadPrice and b.price>0 then a.price,a._hadPrice=b.price,true end
o(a,b)if l~=g then i[l]=nil end
i[g]=a
else
if not b._hadPrice and j and d(e.price,0)>0 then b.price,b._hadPrice=c(d(e.price,0)),true end
o(b,e)end
end
function FS.Merge(d,c)if a(d)~="table"then return{}end
local g=(a(c)=="string"and c~="")and c or nil
local h,b={},{}for a in j(d)do b[#b+1]=a end
if#b>1 then e(b,s)end
for e=1,#b do
local c=d[b[e]]if a(c)=="table"then for _,b in j(c)do if not g or(a(b)=="table"and b.faction==g)then G(h,b)end end end
end
local f={}for _,a in j(h)do a._hadPrice=nil;if#a.sources>1 then e(a.sources,s)end;f[#f+1]=a end
return f
end
local function C(a,b)if a.ld~=b.ld then return not a.ld end
if a.fav~=b.fav then return a.fav end
if a.rank~=b.rank then return a.rank<b.rank end
if a.priced~=b.priced then return a.priced end
if a.price~=b.price then return a.price<b.price end
if a.queue~=b.queue then return a.queue<b.queue end
if a.ro~=b.ro then return not a.ro end
if a.hash~=b.hash then return a.hash<b.hash end
return a.k<b.k
end
function FS.Sort(i,d)local h={}if a(i)~="table"then return h end
local k=#i
if k<=1 then if k==1 then h[1]=i[1]end;return h end
d=a(d)=="table"and d or n
local p=a(d.favs)=="table"and d.favs or n
local q=a(d.letDown)=="table"and d.letDown or n
local l,j,r=d.hour,d.epoch,f(d.dest,"")if l==nil then l=OS.CurrentHour()end
if j==nil then j=OS.Epoch()end
local o={}for h=1,k do
local a=i[h]local d=w(a.key or a.name)local e,k,n=x(d),g(0,c(b(a.price))),g(0,c(b(a.queue)))o[h]={item=a,k=d,ld=m(q[d],j)or(e~=nil and m(q[e],j)),fav=(p[d]or(e~=nil and p[e]))and true or false,rank=FS.StateRank(a.state,n,a.seats),priced=k>0,price=k,queue=n,ro=a.readOnly and true or false,hash=FS.TieHash(d,r~=""and r or f(a.dest,""),l),}end
e(o,C)for a=1,k do h[a]=o[a].item end
return h
end
