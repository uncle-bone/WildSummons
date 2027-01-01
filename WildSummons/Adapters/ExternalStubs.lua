local _,OS=...
local function MakeStub(id,label)
return{
id=id,
label=label,
prefix=nil,
enabledDefault=false,
readOnly=true,
isStub=true,
stubNote="Coming soon.",
}
end
OS.AdapterHost.Register(MakeStub("demondash","Demon Dash"))
OS.AdapterHost.Register(MakeStub("oddjobs","Odd Jobs"))
OS.AdapterHost.Register(MakeStub("muber","MUBER Forever"))
