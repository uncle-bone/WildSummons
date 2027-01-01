local _,OS=...
if type(OS.CreateWuberCompatBridge)=="function"then
OS.CreateWuberCompatBridge({
id="wyft",label="Wyft Bridge (WYFT)",prefix="WUBER",
chanPrefix="Wyft",legacyChan="wyftnet",addonName="Wyft",
minPrice=0,useHelper=false,
liveDbKey="wyftLiveChannel",knownDbKey="wyftKnownDrivers",orderDbKey="wyftOrderLast",
peerBridgeId="wuber",isPrimaryWhisperOwner=false,
})
end
