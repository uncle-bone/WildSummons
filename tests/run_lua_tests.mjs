// WildSummons Lua unit & 2-client E2E test suite powered by fengari.
// Loads the REAL production .lua files from WildSummons/ in exact TOC order.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import fengari from "fengari";

const { lua, lauxlib, lualib, to_luastring, to_jsstring } = fengari;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ADDON_DIR = path.resolve(__dirname, "..", "WildSummons");
const TOC_PATH = path.join(ADDON_DIR, "WildSummons.toc");

function readTocFiles() {
  const raw = fs.readFileSync(TOC_PATH, "utf8");
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"))
    .map((rel) => path.join(ADDON_DIR, rel.replace(/\\/g, path.sep)));
}

let activeStates = [];

function createLuaState(initOverridesLua = "") {
  const L = lauxlib.luaL_newstate();
  lualib.luaL_openlibs(L);

  const mockBootstrap = `
    __OS_TEST_ERRORS = {}
    local _unpack = table.unpack or unpack
    local function _pack(...) return { n = select("#", ...), ... } end

    MockState = {
      time = 1000,
      epoch = 1735500000,
      playerName = "Test Warlock",
      playerClass = "WARLOCK",
      playerLevel = 60,
      faction = "Horde",
      realm = "EU-PvE",
      guid = "Player-4454-00001234",
      zone = "Orgrimmar",
      subZone = "",
      mapID = 1454,
      mapType = 3,
      mapX = 0.452,
      mapY = 0.638,
      shards = 10,
      dead = false,
      combat = false,
      affectingCombat = nil,
      inInstance = false,
      instanceType = "none",
      onTaxi = false,
      afk = false,
      mounted = false,
      inGroup = false,
      inRaid = false,
      isLeader = true,
      isAssist = false,
      groupMembers = {},
      friends = {},
      inGuild = false,
      guildMembers = {},
      friendRefreshes = 0,
      guildRefreshes = 0,
      interactInRange = true,
      playerTradeMoney = 0,
      targetTradeMoney = 0,
      summonTimeLeft = 120,
      summonSummoner = "Test Warlock",
      sendAddonResult = 0,
      restricted = {},
      secretSet = {},
      sentAddon = {},
      sentChat = {},
      invited = {},
      uninvited = {},
      initiatedTrade = {},
      leftParty = 0,
      acceptedGroup = 0,
      declinedGroup = 0,
      confirmedSummon = 0,
      chatOpened = {},
      tellsOpened = {},
      soundsPlayed = {},
      flashedIcon = 0,
      popups = {},
      hiddenPopups = {},
      removedChannels = {},
      chatFilters = {},
      prints = {},
      joinedAttempts = {},
      refusedChannels = {},
      disabledChannels = {},
      channels = {
        ["OpenSummonH"] = 7,
        ["WuberRideH"] = 8,
        ["SummonersUnion"] = 6,
        ["Services"] = 4,
        ["Trade"] = 2,
        ["General"] = 1,
      },
      channelById = {
        [7] = "OpenSummonH",
        [8] = "WuberRideH",
        [6] = "SummonersUnion",
        [4] = "Services",
        [2] = "Trade",
        [1] = "General",
      },
      reloaded = 0,
      loggedOut = 0,
      setBackdropCalls = 0,
      setAlphaZeroCalls = 0,
      mapArtLayers = nil,
      mapArtTextures = nil,
      worldPosFn = nil,
      mapPosFn = nil,
      cursorX = 100,
      cursorY = 100,
      mouseDown = false,
      uiEffectiveScale = 1,
      debugStack = nil,
      secureHooks = {},
      frames = {},
      textures = {},
    }

    Enum = {
      AddOnRestrictionType = {
        Combat = 0,
        Encounter = 1,
        ChallengeMode = 2,
        PvPMatch = 3,
        Map = 4,
      },
      SendAddonMessageResult = {
        Success = 0,
        AddonMessageThrottle = 3,
        ChannelThrottle = 8,
        AddOnMessageLockdown = 11,
      },
      UITextureSliceMode = { Stretched = 0, Tiled = 1 },
    }

    SOUNDKIT = {
      TELL_MESSAGE = 3081,
      IG_PLAYER_INVITE = 880,
      READY_CHECK = 8960,
      IG_QUEST_LIST_COMPLETE = 878,
      IG_QUEST_LIST_CLOSE = 876,
    }

    ERR_TRADE_COMPLETE = "Trade complete."

    function GetTime() return MockState.time end
    function time() return MockState.epoch end
    function GetServerTime() return MockState.epoch end
    function date(fmt, t)
      if os and type(os.date) == "function" then
        return os.date(fmt, t or MockState.epoch)
      end
      return ""
    end
    function debugstack(start, count1, count2)
      if MockState.debugStack ~= nil then
        if type(MockState.debugStack) == "function" then
          return MockState.debugStack(start, count1, count2)
        end
        return MockState.debugStack
      end
      if type(debug) == "table" and type(debug.traceback) == "function" then
        return debug.traceback("", (tonumber(start) or 1) + 1)
      end
      return ""
    end
    function hooksecurefunc(tblOrName, nameOrFn, maybeFn)
      local tbl, key, fn
      if type(tblOrName) == "table" then
        tbl, key, fn = tblOrName, nameOrFn, maybeFn
      elseif type(tblOrName) == "string" then
        tbl, key, fn = _G, tblOrName, nameOrFn
      end
      if tbl and key and type(fn) == "function" and type(tbl[key]) == "function" then
        MockState.secureHooks[#MockState.secureHooks + 1] = { tbl = tbl, key = key }
        local orig = tbl[key]
        tbl[key] = function(...)
          local res = _pack(orig(...))
          fn(...)
          return _unpack(res, 1, res.n)
        end
      end
    end
    function UnitClass(u)
      if u == "player" then return MockState.playerClass, MockState.playerClass end
      return "WARRIOR", "WARRIOR"
    end
    function UnitLevel(u)
      if u == "player" then return MockState.playerLevel or 60 end
      return 60
    end
    function UnitName(u)
      if u == "player" then return MockState.playerName end
      if u == "NPC" then return MockState.npcName, MockState.npcRealm end
      for i = 1, #MockState.groupMembers do
        local m = MockState.groupMembers[i]
        if m.unit == u then return m.name, m.realm end
      end
      return nil
    end
    function UnitGUID(u) if u == "player" then return MockState.guid end return nil end
    function UnitFactionGroup(u) return MockState.faction, MockState.faction end
    function UnitIsDeadOrGhost(u)
      if u == "player" or u == nil then return MockState.dead end
      for i = 1, #MockState.groupMembers do
        local m = MockState.groupMembers[i]
        if m.unit == u then return m.dead == true end
      end
      return false
    end
    function UnitIsConnected(u)
      for i = 1, #MockState.groupMembers do
        local m = MockState.groupMembers[i]
        if m.unit == u then return m.connected ~= false end
      end
      return true
    end
    function UnitOnTaxi(u) return MockState.onTaxi end
    function UnitIsAFK(u) return MockState.afk end
    function IsInInstance() return MockState.inInstance, MockState.instanceType end
    function IsMounted() return MockState.mounted end
    function IsInGroup() return MockState.inGroup end
    function IsInRaid() return MockState.inRaid end
    function GetNumGroupMembers()
      if MockState.inRaid then return #MockState.groupMembers end
      if not MockState.inGroup then return 0 end
      return #MockState.groupMembers + 1
    end
    function UnitIsGroupLeader(u) return MockState.isLeader end
    function UnitIsGroupAssistant(u) return MockState.isAssist end
    function GetRaidRosterInfo(idx)
      local m = MockState.groupMembers[idx]
      if not m then return nil end
      local full = m.realm and (m.name .. "-" .. m.realm) or m.name
      return full, m.rank or 0, 1, 60, "Warlock", "WARLOCK", MockState.zone, m.connected ~= false
    end
    function GetRealmName() return MockState.realm end
    function GetRealZoneText() return MockState.zone end
    function GetSubZoneText() return MockState.subZone end
    function GetItemCount(id) if id == 6265 then return MockState.shards end return 0 end
    function InCombatLockdown() return MockState.combat end
    function UnitAffectingCombat(u)
      if u == "player" then
        if MockState.affectingCombat ~= nil then return MockState.affectingCombat end
        return MockState.combat
      end
      return false
    end
    function issecretvalue(v) return MockState.secretSet[v] == true end
    function CheckInteractDistance(unit, dist) return MockState.interactInRange end
    function InitiateTrade(unit) MockState.initiatedTrade[#MockState.initiatedTrade + 1] = unit end
    function GetPlayerTradeMoney() return MockState.playerTradeMoney end
    function GetTargetTradeMoney() return MockState.targetTradeMoney end
    function PlaySound(id, ch) MockState.soundsPlayed[#MockState.soundsPlayed + 1] = id end
    function FlashClientIcon() MockState.flashedIcon = MockState.flashedIcon + 1 end
    function GetCursorPosition() return MockState.cursorX or 100, MockState.cursorY or 100 end
    function IsMouseButtonDown(btn)
      local md = MockState.mouseDown
      if type(md) == "table" then
        if btn ~= nil then return md[btn] == true end
        for _, v in pairs(md) do if v then return true end end
        return false
      end
      return md == true
    end

    C_Item = {
      GetItemCount = function(id) if id == 6265 then return MockState.shards end return 0 end
    }

    C_Spell = {
      GetSpellName = function(id)
        if id == 698 then return "Ritual of Summoning" end
        return nil
      end
    }

    C_Map = {
      GetBestMapForUnit = function(u)
        if u == "player" then return MockState.mapID end
        return nil
      end,
      GetMapInfo = function(mapID)
        if not mapID or mapID <= 0 then return nil end
        return { mapID = mapID, mapType = MockState.mapType, name = MockState.zone }
      end,
      GetPlayerMapPosition = function(mapID, unit)
        if not mapID or mapID <= 0 or MockState.mapX == nil then return nil end
        return {
          GetXY = function() return MockState.mapX, MockState.mapY end
        }
      end,
      GetMapArtLayers = function(mapID)
        if MockState.mapArtLayers then return MockState.mapArtLayers[mapID] or MockState.mapArtLayers end
        return nil
      end,
      GetMapArtLayerTextures = function(mapID, layerIndex)
        if MockState.mapArtTextures then return MockState.mapArtTextures[mapID] or MockState.mapArtTextures end
        return nil
      end,
      GetWorldPosFromMapPos = function(mapID, pos)
        if MockState.worldPosFn then return MockState.worldPosFn(mapID, pos) end
        return nil
      end,
      GetMapPosFromWorldPos = function(contID, worldPos, mapID)
        if MockState.mapPosFn then return MockState.mapPosFn(contID, worldPos, mapID) end
        return nil
      end,
    }

    C_FriendList = {
      ShowFriends = function() MockState.friendRefreshes = MockState.friendRefreshes + 1 end,
      GetFriendInfo = function(name)
        if not name then return nil end
        return MockState.friends[name:lower()]
      end,
    }

    C_GuildInfo = {
      GuildRoster = function() MockState.guildRefreshes = MockState.guildRefreshes + 1 end,
    }

    function IsInGuild() return MockState.inGuild end
    function GetNumGuildMembers() return #MockState.guildMembers end
    function GetGuildRosterInfo(i)
      local g = MockState.guildMembers[i]
      if not g then return nil end
      -- Slot 9 is isOnline (slot 8 is officerNote).
      return g.name, "Member", 1, 60, "Warlock", "Orgrimmar", "", "SECRET_OFFICER_NOTE", g.online == true
    end

    C_RestrictedActions = {
      IsAddOnRestrictionActive = function(code)
        return MockState.restricted[code] == true
      end
    }

    C_ChatInfo = {
      RegisterAddonMessagePrefix = function(p) return true end,
      SendAddonMessage = function(prefix, msg, chatType, target)
        MockState.sentAddon[#MockState.sentAddon + 1] = {
          prefix = prefix, msg = msg, chatType = chatType, target = target
        }
        return MockState.sendAddonResult
      end,
      SendChatMessage = function(msg, chatType, lang, chanId)
        MockState.sentChat[#MockState.sentChat + 1] = {
          msg = msg, chatType = chatType, chanId = chanId
        }
      end,
    }

    C_PartyInfo = {
      InviteUnit = function(name)
        MockState.invited[#MockState.invited + 1] = name
      end,
      DeclineGroup = function()
        MockState.declinedGroup = (MockState.declinedGroup or 0) + 1
      end,
      LeaveParty = function()
        MockState.leftParty = MockState.leftParty + 1
        MockState.inGroup = false
        MockState.inRaid = false
      end,
    }
    function InviteUnit(name) MockState.invited[#MockState.invited + 1] = name end
    function UninviteUnit(name) MockState.uninvited[#MockState.uninvited + 1] = name end
    function AcceptGroup() MockState.acceptedGroup = MockState.acceptedGroup + 1 end
    function DeclineGroup() C_PartyInfo.DeclineGroup() end
    function LeaveParty() C_PartyInfo.LeaveParty() end

    C_SummonInfo = {
      ConfirmSummon = function() MockState.confirmedSummon = MockState.confirmedSummon + 1 end,
      GetSummonConfirmTimeLeft = function() return MockState.summonTimeLeft end,
      GetSummonConfirmSummoner = function() return MockState.summonSummoner end,
    }
    function ConfirmSummon() C_SummonInfo.ConfirmSummon() end

    function StaticPopup_FindVisible(which) return MockState.popups[which] end
    function StaticPopup_Hide(which) MockState.hiddenPopups[#MockState.hiddenPopups + 1] = which end

    function GetChannelList()
      local out = {}
      for id, nm in pairs(MockState.channelById) do
        out[#out + 1] = id
        out[#out + 1] = nm
        out[#out + 1] = MockState.disabledChannels[nm] == true
      end
      return _unpack(out)
    end
    function GetChannelName(q)
      if type(q) == "number" then
        local nm = MockState.channelById[q]
        if nm then return q, nm end
        return 0, nil
      end
      local id = MockState.channels[q]
      if id then return id, q end
      return 0, nil
    end
    function JoinTemporaryChannel(name)
      MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name
      if MockState.refusedChannels[name] then
        return
      end
      if not MockState.channels[name] then
        local nextId = 10
        while MockState.channelById[nextId] do nextId = nextId + 1 end
        MockState.channels[name] = nextId
        MockState.channelById[nextId] = name
      end
    end
    function JoinChannelByName(name) JoinTemporaryChannel(name) end
    function LeaveChannelByName(name)
      local id = MockState.channels[name]
      if id then
        MockState.channels[name] = nil
        MockState.channelById[id] = nil
      end
    end

    function SendChatMessage(msg, chatType, lang, chanId)
      MockState.sentChat[#MockState.sentChat + 1] = {
        msg = msg, chatType = chatType, chanId = chanId
      }
    end
    function ChatFrame_OpenChat(text)
      MockState.chatOpened[#MockState.chatOpened + 1] = text
    end
    function ChatFrame_SendTell(target)
      MockState.tellsOpened[#MockState.tellsOpened + 1] = target
    end
    NUM_CHAT_WINDOWS = 4
    ChatFrame1 = { _name = "ChatFrame1" }
    ChatFrame2 = { _name = "ChatFrame2" }
    function ChatFrame_RemoveChannel(cf, ch)
      MockState.removedChannels[#MockState.removedChannels + 1] = { frame = cf and cf._name or "", channel = ch }
    end
    function ChatFrame_AddMessageEventFilter(ev, fn)
      MockState.chatFilters[ev] = MockState.chatFilters[ev] or {}
      MockState.chatFilters[ev][#MockState.chatFilters[ev] + 1] = fn
    end
    function ReloadUI()
      MockState.reloaded = MockState.reloaded + 1
    end
    function Logout()
      MockState.loggedOut = MockState.loggedOut + 1
    end

    DEFAULT_CHAT_FRAME = {
      AddMessage = function(_, line)
        MockState.prints[#MockState.prints + 1] = tostring(line)
      end
    }

    local function NewMockTexture()
      local t = {
        _texture = nil,
        _shown = true,
        _alpha = 1,
        _color = nil,
        _vertexColor = nil,
        _desaturated = false,
        _points = {},
        _lastPoint = nil,
      }
      function t:SetTexture(path, ...) self._texture = path; MockState.textures[#MockState.textures + 1] = path end
      function t:SetColorTexture(...) self._color = { ... } end
      function t:SetVertexColor(...) self._vertexColor = { ... } end
      function t:SetDesaturated(b) self._desaturated = b and true or false end
      function t:IsDesaturated() return self._desaturated == true end
      function t:SetBlendMode(m) self._blend = m end
      function t:SetHorizTile() end
      function t:SetVertTile() end
      function t:SetTexCoord(...) self._texCoord = { ... } end
      if MockState.sliceEnabled then
        function t:SetTextureSliceMargins(l, tp, r, b) self._sliceMargins = { l, tp, r, b } end
        function t:SetTextureSliceMode(m) self._sliceMode = m end
      end
      function t:SetAlpha(a)
        if a == 0 then MockState.setAlphaZeroCalls = (MockState.setAlphaZeroCalls or 0) + 1 end
        self._alpha = a
      end
      function t:GetAlpha() return self._alpha end
      function t:SetSize(w, h) self._w, self._h = w, h end
      function t:SetWidth(w) self._w = w end
      function t:GetWidth() return self._w or 0 end
      function t:GetHeight() return self._h or 0 end
      function t:SetHeight(h) self._h = h end
      function t:SetPoint(a1, a2, a3, a4, a5)
        self._lastPoint = { a1, a2, a3, a4, a5 }
        self._points[#self._points + 1] = self._lastPoint
      end
      function t:GetPoint(idx)
        local p = self._points[idx or 1]
        if not p then return nil end
        return p[1], p[2], p[3], p[4], p[5]
      end
      function t:ClearAllPoints()
        self._points = {}
        self._lastPoint = nil
      end
      function t:Show() self._shown = true end
      function t:Hide() self._shown = false end
      function t:IsShown() return self._shown end
      return t
    end

    function setglobal(k, v) _G[k] = v end

    local function FireHooks(w, ev, ...)
      if w._scripts and w._scripts[ev] then return end
      local list = w._hooksList and w._hooksList[ev]
      if list then
        for i = 1, #list do list[i](w, ...) end
      end
    end

    local function AnchorXY(pt, l, b, r, t)
      pt = tostring(pt or "CENTER"):upper()
      local x = (l + r) * 0.5
      if pt:find("LEFT", 1, true) then x = l
      elseif pt:find("RIGHT", 1, true) then x = r end
      local y = (b + t) * 0.5
      if pt:find("TOP", 1, true) then y = t
      elseif pt:find("BOTTOM", 1, true) then y = b end
      return x, y
    end

    local function ScaleRelUIParent(w)
      if not w or w == UIParent then return 1 end
      local us = (UIParent and type(UIParent.GetEffectiveScale) == "function") and UIParent:GetEffectiveScale() or 1
      if type(us) ~= "number" or us <= 0 then us = 1 end
      local ws = (type(w.GetEffectiveScale) == "function") and w:GetEffectiveScale() or (w._scale or 1)
      if type(ws) ~= "number" or ws <= 0 then ws = 1 end
      return ws / us
    end

    local function ComputeScreenBounds(w, depth)
      if not w then return 0, 0, 1024, 768 end
      if w == UIParent and w._left == nil and w._right == nil and w._top == nil and w._bottom == nil then
        return 0, 0, w._w or 1024, w._h or 768
      end
      local rs = ScaleRelUIParent(w)
      if w._left ~= nil or w._right ~= nil or w._top ~= nil or w._bottom ~= nil then
        local l = w._left or 100
        local t = w._top or 500
        local r = w._right or (l + (w._w or 0))
        local b = w._bottom or (t - (w._h or 0))
        return l * rs, b * rs, r * rs, t * rs
      end
      local pts = w._points
      if not pts or #pts == 0 or (depth or 0) > 8 then
        local l, t = 100 * rs, 500 * rs
        return l, t - (w._h or 0) * rs, l + (w._w or 0) * rs, t
      end
      local l, b, r, t
      local ww, wh = (w._w or 0) * rs, (w._h or 0) * rs
      for i = 1, #pts do
        local p = pts[i]
        local pt = tostring(p[1] or "CENTER"):upper()
        local rel = p[2]
        if type(rel) == "string" then rel = _G[rel] end
        if type(rel) ~= "table" or rel == w then rel = UIParent end
        local rl, rb, rr, rt = ComputeScreenBounds(rel, (depth or 0) + 1)
        local rx, ry = AnchorXY(p[3] or pt, rl, rb, rr, rt)
        local ax = rx + (tonumber(p[4]) or 0) * rs
        local ay = ry + (tonumber(p[5]) or 0) * rs
        if pt:find("LEFT", 1, true) then
          l = ax
          if r == nil then r = ax + ww end
        elseif pt:find("RIGHT", 1, true) then
          r = ax
          if l == nil then l = ax - ww end
        else
          l = ax - ww * 0.5
          r = ax + ww * 0.5
        end
        if pt:find("TOP", 1, true) then
          t = ay
          if b == nil then b = ay - wh end
        elseif pt:find("BOTTOM", 1, true) then
          b = ay
          if t == nil then t = ay + wh end
        else
          b = ay - wh * 0.5
          t = ay + wh * 0.5
        end
      end
      return l or (100 * rs), b or (500 * rs - wh), r or (100 * rs + ww), t or (500 * rs)
    end

    local function ComputeBounds(w, depth)
      local l, b, r, t = ComputeScreenBounds(w, depth)
      local rs = ScaleRelUIParent(w)
      if rs <= 0 then rs = 1 end
      return l / rs, b / rs, r / rs, t / rs
    end

    local function FireShowCascade(w)
      if w._scripts["OnShow"] then w._scripts["OnShow"](w) end
      FireHooks(w, "OnShow")
      for i = 1, #w._children do
        local c = w._children[i]
        if c._shown then FireShowCascade(c) end
      end
    end

    local function CollectShownChildren(w, out)
      for i = 1, #w._children do
        local c = w._children[i]
        if c._shown then
          out[#out + 1] = c
          CollectShownChildren(c, out)
        end
      end
    end

    local function FireSizeChanged(w, oldW, oldH)
      if w._w ~= oldW or w._h ~= oldH then
        if w._scripts["OnSizeChanged"] then w._scripts["OnSizeChanged"](w, w._w, w._h) end
        FireHooks(w, "OnSizeChanged", w._w, w._h)
      end
    end

    local function NewMockWidget(wtype, name, parent)
      local w = {
        _type = wtype,
        _name = name,
        _parent = parent,
        _children = {},
        _points = {},
        _shown = true,
        _attrs = {},
        _scripts = {},
        _hooks = {},
        _hooksList = {},
        _text = "",
        _backdrop = nil,
        _bgColor = nil,
        _alpha = 1,
        _focused = false,
        _level = 1,
        _w = 0,
        _h = 0,
      }
      if parent and parent._children then
        parent._children[#parent._children + 1] = w
      end
      function w:SetSize(a, b)
        local ow, oh = self._w, self._h
        self._w, self._h = a or 0, b or 0
        FireSizeChanged(self, ow, oh)
      end
      function w:SetWidth(a)
        local ow, oh = self._w, self._h
        self._w = a or 0
        FireSizeChanged(self, ow, oh)
      end
      function w:SetHeight(b)
        local ow, oh = self._w, self._h
        self._h = b or 0
        FireSizeChanged(self, ow, oh)
      end
      function w:GetWidth() return self._w end
      function w:GetHeight() return self._h end
      function w:GetLeft() local l = ComputeBounds(self); return l end
      function w:GetRight() local _, _, r = ComputeBounds(self); return r end
      function w:GetTop() local _, _, _, t = ComputeBounds(self); return t end
      function w:GetBottom() local _, b = ComputeBounds(self); return b end
      function w:SetPoint(a1, a2, a3, a4, a5)
        self._lastPoint = { a1, a2, a3, a4, a5 }
        local pt = a1 or "CENTER"
        local rel, relPt, x, y
        if type(a2) == "number" or a2 == nil then
          rel, relPt, x, y = self._parent or UIParent, pt, a2 or 0, a3 or 0
        elseif type(a3) == "number" or a3 == nil then
          rel, relPt, x, y = a2, pt, a3 or 0, a4 or 0
        else
          rel, relPt, x, y = a2, a3, a4 or 0, a5 or 0
        end
        local replaced = false
        for i = 1, #self._points do
          if self._points[i][1] == pt then
            self._points[i] = { pt, rel, relPt, x, y }
            replaced = true
            break
          end
        end
        if not replaced then
          self._points[#self._points + 1] = { pt, rel, relPt, x, y }
        end
      end
      function w:GetPoint(idx)
        local pt = self._points[idx or 1]
        if not pt then return nil end
        return pt[1], pt[2], pt[3], pt[4], pt[5]
      end
      function w:GetNumPoints() return #self._points end
      function w:SetScale(s)
        self._setScaleCalls = (self._setScaleCalls or 0) + 1
        self._scale = s
      end
      function w:GetScale() return self._scale or 1 end
      function w:SetAllPoints(rel)
        local r = rel or self._parent or UIParent
        self._points = {
          { "TOPLEFT", r, "TOPLEFT", 0, 0 },
          { "BOTTOMRIGHT", r, "BOTTOMRIGHT", 0, 0 },
        }
      end
      function w:ClearAllPoints()
        self._points = {}
        self._lastPoint = nil
      end
      function w:SetFrameStrata(s) self._strata = s end
      function w:GetFrameStrata() return self._strata or "MEDIUM" end
      function w:SetFrameLevel(l) self._level = l end
      function w:GetFrameLevel() return self._level end
      function w:SetMovable(b) end
      function w:SetClampedToScreen(b) self._clamped = b and true or false end
      function w:SetClampRectInsets(...) self._clampInsets = { ... } end
      function w:EnableMouse(b) end
      function w:EnableMouseWheel(b) self._mouseWheel = b end
      function w:SetClipsChildren(b) self._clipsChildren = b end
      function w:SetEnabled(b) self._enabled = b and true or false end
      function w:IsEnabled() return self._enabled ~= false end
      function w:IsProtected()
        return self._protected == true or (type(self._template) == "string" and self._template:find("Secure", 1, true) ~= nil) or false
      end
      function w:IsMouseOver() return self._mouseOver == true end
      function w:SetMotionScriptsWhileDisabled(b) self._motionWhileDisabled = b and true or false end
      function w:RegisterForDrag(...) end
      function w:RegisterForClicks(...) end
      function w:RegisterEvent(e) end
      function w:SetScript(k, fn)
        self._scripts[k] = fn
        self._hooks[k] = nil
        self._hooksList[k] = nil
      end
      function w:GetScript(k) return self._scripts[k] end
      function w:HookScript(k, fn)
        self._hooks[k] = fn
        self._hooksList[k] = self._hooksList[k] or {}
        self._hooksList[k][#self._hooksList[k] + 1] = fn
        local prev = self._scripts[k]
        if prev then
          self._scripts[k] = function(...)
            prev(...)
            return fn(...)
          end
        else
          self._scripts[k] = fn
        end
      end
      function w:SetAttribute(k, v) self._attrs[k] = v end
      function w:GetAttribute(k) return self._attrs[k] end
      function w:SetBackdrop(bd) MockState.setBackdropCalls = MockState.setBackdropCalls + 1; self._backdrop = bd end
      function w:SetBackdropColor(...) self._bgColor = { ... } end
      function w:SetBackdropBorderColor(...) end
      function w:SetAlpha(a)
        if a == 0 then MockState.setAlphaZeroCalls = (MockState.setAlphaZeroCalls or 0) + 1 end
        self._alpha = a
      end
      function w:GetAlpha() return self._alpha end
      function w:GetParent() return self._parent end
      function w:SetParent(newParent)
        if self._parent == newParent then return end
        if self._parent and self._parent._children then
          for i = #self._parent._children, 1, -1 do
            if self._parent._children[i] == self then
              table.remove(self._parent._children, i)
              break
            end
          end
        end
        self._parent = newParent
        if newParent and newParent._children then
          newParent._children[#newParent._children + 1] = self
        end
      end
      function w:SetText(t) self._text = tostring(t or "") end
      function w:GetText() return self._text end
      function w:SetAutoFocus(b) end
      function w:SetMultiLine(b) self._multiLine = b and true or false end
      function w:SetScrollChild(c) self._scrollChild = c end
      function w:HighlightText(a, b) self._highlighted = { a or 0, b or -1 } end
      function w:SetNormalTexture(p) self._normalTex = p end
      function w:SetHighlightTexture(p) self._highlightTex = p end
      function w:SetPushedTexture(p) self._pushedTex = p end
      function w:SetFontObject(f) end
      function w:SetTextColor(...) self._textColor = { ... } end
      function w:SetTextInsets(...) end
      function w:SetWordWrap(b) self._wordWrap = b end
      function w:SetJustifyH(h) self._justifyH = h end
      function w:HasFocus() return self._focused end
      function w:SetFocus() self._focused = true end
      function w:ClearFocus()
        local was = self._focused
        self._focused = false
        if was then
          if self._scripts["OnEditFocusLost"] then self._scripts["OnEditFocusLost"](self) end
          FireHooks(self, "OnEditFocusLost")
        end
      end
      function w:IsVisible()
        if not self._shown then return false end
        local p = self._parent
        while p do
          if not p._shown then return false end
          p = p._parent
        end
        return true
      end
      function w:Show()
        local wasVis = self:IsVisible()
        self._shown = true
        if not wasVis and self:IsVisible() then
          FireShowCascade(self)
        end
      end
      function w:Hide()
        local wasVis = self:IsVisible()
        local visChildren = wasVis and {} or nil
        if visChildren then CollectShownChildren(self, visChildren) end
        self._shown = false
        if wasVis then
          if self._scripts["OnHide"] then self._scripts["OnHide"](self) end
          FireHooks(self, "OnHide")
          for i = 1, #visChildren do
            local c = visChildren[i]
            if c._scripts["OnHide"] then c._scripts["OnHide"](c) end
            FireHooks(c, "OnHide")
          end
        end
      end
      function w:IsShown() return self._shown end
      function w:StartMoving() end
      function w:StopMovingOrSizing() end
      function w:GetCenter()
        local l, b, r, t = ComputeBounds(self)
        return (l + r) * 0.5, (b + t) * 0.5
      end
      function w:GetEffectiveScale()
        local s = self._scale or 1
        if self == UIParent then
          return (MockState.uiEffectiveScale or 1) * s
        end
        local p = self._parent
        if p and type(p.GetEffectiveScale) == "function" then
          return p:GetEffectiveScale() * s
        end
        return (MockState.uiEffectiveScale or 1) * s
      end
      function w:CreateFontString(fsName, layer, fontObj)
        local fs = NewMockWidget("FontString", fsName, self)
        fs._layer = layer
        fs._fontObj = fontObj
        return fs
      end
      function w:CreateTexture() return NewMockTexture() end
      if name then
        _G[name] = w
        MockState.frames[name] = w
      end
      return w
    end

    UIParent = NewMockWidget("Frame", "UIParent")
    UIParent._w, UIParent._h = 1024, 768
    Minimap = NewMockWidget("Frame", "Minimap")
    GameTooltip = NewMockWidget("GameTooltip", "GameTooltip")
    GameTooltip._lines = {}
    GameTooltip._owner = nil
    GameTooltip._anchor = nil
    function GameTooltip:SetOwner(owner, anchor) self._owner = owner; self._anchor = anchor; self._lines = {} end
    function GameTooltip:IsOwned(owner) return self._owner == owner and self:IsShown() end
    function GameTooltip:AddLine(txt) self._lines[#self._lines + 1] = tostring(txt or "") end
    local _origTipHide = GameTooltip.Hide
    function GameTooltip:Hide() self._owner = nil; _origTipHide(self) end

    function CreateFrame(wtype, name, parent, template)
      local w = NewMockWidget(wtype, name, parent)
      w._template = template
      return w
    end

    SlashCmdList = {}
    WildSummonsDB = nil

    ${initOverridesLua}
  `;

  const rc = lauxlib.luaL_dostring(L, to_luastring(mockBootstrap));
  if (rc !== lua.LUA_OK) {
    throw new Error("Mock bootstrap failed: " + to_jsstring(lua.lua_tostring(L, -1)));
  }

  lua.lua_newtable(L);
  lua.lua_setglobal(L, to_luastring("__OS_NS"));

  const files = readTocFiles();
  for (const file of files) {
    const code = fs.readFileSync(file, "utf8");
    const loadRc = lauxlib.luaL_loadbuffer(L, to_luastring(code), null, to_luastring("@" + path.basename(file)));
    if (loadRc !== lua.LUA_OK) {
      throw new Error(`Load error in ${path.basename(file)}: ${to_jsstring(lua.lua_tostring(L, -1))}`);
    }
    lua.lua_pushstring(L, to_luastring("WildSummons"));
    lua.lua_getglobal(L, to_luastring("__OS_NS"));
    const callRc = lua.lua_pcall(L, 2, 0, 0);
    if (callRc !== lua.LUA_OK) {
      throw new Error(`Runtime error in ${path.basename(file)}: ${to_jsstring(lua.lua_tostring(L, -1))}`);
    }
  }

  {
    const ovRc = lauxlib.luaL_dostring(L, to_luastring("if WildSummons then WildSummons.joinLoginDelay=0; WildSummons.highSlotJoin=false end"));
    if (ovRc !== lua.LUA_OK) throw new Error("Harness override failed: " + to_jsstring(lua.lua_tostring(L, -1)));
  }

  activeStates.push(L);
  return L;
}

function runLua(L, code, label) {
  const rc = lauxlib.luaL_dostring(L, to_luastring(code));
  if (rc !== lua.LUA_OK) {
    const err = to_jsstring(lua.lua_tostring(L, -1));
    throw new Error(`${label || "Lua test"} failed: ${err}`);
  }
}

function evalLuaJson(L, expr, label) {
  const wrapped = `
    local function __esc(s)
      return tostring(s):gsub("\\\\", "\\\\\\\\"):gsub('"', '\\\\"'):gsub("\\n", "\\\\n"):gsub("\\r", "")
    end
    local function __enc(v)
      local tv = type(v)
      if tv == "nil" then return "null"
      elseif tv == "boolean" then return v and "true" or "false"
      elseif tv == "number" then return tostring(v)
      elseif tv == "string" then return '"' .. __esc(v) .. '"'
      elseif tv == "table" then
        local isArr = (#v > 0)
        if isArr then
          local parts = {}
          for i = 1, #v do parts[i] = __enc(v[i]) end
          return "[" .. table.concat(parts, ",") .. "]"
        else
          local parts = {}
          for k, val in pairs(v) do
            parts[#parts + 1] = '"' .. __esc(k) .. '":' .. __enc(val)
          end
          return "{" .. table.concat(parts, ",") .. "}"
        end
      end
      return "null"
    end
    __JSON_OUT = __enc(${expr})
  `;
  runLua(L, wrapped, label);
  lua.lua_getglobal(L, to_luastring("__JSON_OUT"));
  const jsonStr = to_jsstring(lua.lua_tostring(L, -1));
  lua.lua_pop(L, 1);
  return JSON.parse(jsonStr);
}

function checkAndReleaseStates(label) {
  for (let idx = 0; idx < activeStates.length; idx++) {
    const L = activeStates[idx];
    const errs = evalLuaJson(L, "_G.__OS_TEST_ERRORS", `${label} state #${idx + 1} __OS_TEST_ERRORS`);
    if (Array.isArray(errs) && errs.length > 0) {
      throw new Error(`${label} had ${errs.length} swallowed Lua error(s): ${errs.join(" | ")}`);
    }
    if (typeof lua.lua_close === "function") lua.lua_close(L);
  }
  activeStates = [];
}

const suites = [
  {
    name: "1. Zero-VIP Fairness, StateRank, seats==nil vs 0 & Chat Tie-Demotion",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        -- Driver A: expensive (10g), forged f[25], f[34], and Q f[3]
        local fA = {}
        for i = 1, 35 do fA[i] = "" end
        fA[1] = "Kargath"
        fA[5] = "100000"
        fA[7] = "open"
        fA[9] = "3"
        fA[10] = "H"
        fA[11] = "2.9.31"
        fA[13] = "0"
        fA[17] = "Expensive Guy"
        fA[25] = "1"
        fA[34] = "SIGPROOF_FAKE"
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fA, "~"), "CHANNEL", "Expensive Guy")

        -- Driver B: cheaper (5g), no flags
        local fB = {}
        for i = 1, 35 do fB[i] = "" end
        fB[1] = "Kargath"
        fB[5] = "50000"
        fB[7] = "open"
        fB[9] = "3"
        fB[10] = "H"
        fB[11] = "2.9.31"
        fB[13] = "0"
        fB[17] = "Fair Lock"
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fB, "~"), "CHANNEL", "Fair Lock")

        local list = OS.AdapterHost.GetDrivers("Kargath")
        assert(#list == 2, "Expected 2 drivers, got " .. #list)
        assert(list[1].name == "Fair Lock", "Cheaper driver MUST beat flagged expensive driver")
        assert(OS.db.stats.ignoredVigFlags == 1, "Expected 1 ignored flag")
        assert(OS.db.stats.ignoredVigProofs == 1, "Expected 1 ignored proof")

        -- StateRank: open free (1) < open queued (2) < open seats==0 (3) < busy (4) < paused (5)
        assert(OS.FairSort.StateRank("open", 0, nil) == 1, "seats==nil must remain rank 1")
        assert(OS.FairSort.StateRank("open", 1, nil) == 2, "queued open must be rank 2")
        assert(OS.FairSort.StateRank("open", 0, 0) == 3, "open seats==0 must be rank 3")
        assert(OS.FairSort.StateRank("busy", 0, 2) == 4, "busy must be rank 4")
        assert(OS.FairSort.StateRank("paused", 0, 2) == 5, "paused must be rank 5")

        -- Equal-tie ordering: structured [OS]/[W] beats readOnly [Chat], seats==nil beats seats==0
        local ranked = OS.FairSort.Sort({
          { key = "chatguy", name = "ChatGuy", dest = "Orgrimmar", state = "open", price = 50000, queue = 0, readOnly = true, seats = nil },
          { key = "fullguy", name = "FullGuy", dest = "Orgrimmar", state = "open", price = 50000, queue = 0, readOnly = false, seats = 0 },
          { key = "openguy", name = "OpenGuy", dest = "Orgrimmar", state = "open", price = 50000, queue = 0, readOnly = false, seats = nil },
        }, { hour = 10, dest = "Orgrimmar" })
        assert(ranked[1].key == "openguy", "Structured open(nil) must rank 1")
        assert(ranked[2].key == "chatguy", "Structured rank 1 [Chat] still beats seats==0 rank 3")
        assert(ranked[3].key == "fullguy", "open(seats==0) must rank 3")

        -- Hourly TieHash rotation & letDown 24h TTL
        local equal = {
          { key = "alpha", name = "Alpha", dest = "Orgrimmar", state = "open", price = 50000, queue = 0 },
          { key = "bravo", name = "Bravo", dest = "Orgrimmar", state = "open", price = 50000, queue = 0 },
          { key = "charlie", name = "Charlie", dest = "Orgrimmar", state = "open", price = 50000, queue = 0 },
        }
        local firstSeen = {}
        for h = 1, 24 do
          local s = OS.FairSort.Sort(equal, { hour = h, dest = "Orgrimmar" })
          firstSeen[s[1].key] = true
        end
        local distinct = 0
        for _ in pairs(firstSeen) do distinct = distinct + 1 end
        assert(distinct >= 2, "TieHash must rotate leaders across hours")

        local ldActive = OS.FairSort.Sort(equal, { hour = 1, epoch = 100000, dest = "Orgrimmar", letDown = { alpha = 99000 } })
        assert(ldActive[#ldActive].key == "alpha", "Active epoch letDown must sort last")
        local ldExpired = OS.FairSort.Sort(equal, { hour = 1, epoch = 200000, dest = "Orgrimmar", letDown = { alpha = 10000 } })
        local ldBase = OS.FairSort.Sort(equal, { hour = 1, epoch = 200000, dest = "Orgrimmar" })
        assert(ldExpired[1].key == ldBase[1].key, "Expired >24h letDown must not penalize")
      `,
        "Zero-VIP Fairness"
      );
    },
  },
  {
    name: "2. Cross-Network Dedupe, Faction/Self Rejection & Identity",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        -- Identity helpers preserve hyphenated names & realms, strip own realm only
        assert(OS.CleanName("Jean-Luc-EU-PvE") == "Jean-Luc", "Must strip own hyphenated realm only")
        assert(OS.CleanName("Jean-Luc-OtherRealm") == "Jean-Luc-OtherRealm", "Must keep foreign realm")
        assert(OS.Key("Two Word-EU-PvE") == "two word", "Canonical same-realm key mismatch")

        -- Reject self-driver, nil faction, and mismatched faction
        assert(OS.AdapterHost.ReportDriver("native", { name = "Test Warlock", dest = "Gadgetzan", price = 50000, faction = "H" }) == false)
        assert(OS.AdapterHost.ReportDriver("native", { name = "No Faction", dest = "Gadgetzan", price = 50000 }) == false)
        assert(OS.AdapterHost.ReportDriver("native", { name = "Ally Lock", dest = "Gadgetzan", price = 50000, faction = "A" }) == false)

        -- Cross-network merge (exact timestamp tie: native price wins over wuber, seats==nil preserved)
        OS.AdapterHost.ReportDriver("chat", { name = "Shared Warlock-EU-PvE", dest = "Gadgetzan", price = 80000, state = "open", faction = "H", readOnly = true, ts = 1000 })
        OS.AdapterHost.ReportDriver("wuber", { name = "Shared Warlock", dest = "Gadgetzan", price = 75000, state = "open", faction = "H", queue = 1, readOnly = false, ts = 1000 })
        OS.AdapterHost.ReportDriver("native", { name = "Shared Warlock", dest = "Gadgetzan", price = 70000, state = "open", faction = "H", queue = 0, readOnly = false, ts = 1000 })

        local list = OS.AdapterHost.GetDrivers("Gadgetzan")
        assert(#list == 1, "Expected 1 merged driver, got " .. #list)
        assert(list[1].price == 70000, "Structured native sighting must win exact tie, got " .. list[1].price)
        assert(list[1].seats == nil, "Merged seats==nil must remain nil")
        assert(not list[1].readOnly, "Merged row should not be readOnly when structured sightings exist")
        assert(#list[1].sources == 3, "Expected 3 merged sources")
      `,
        "Cross-Network Dedupe & Identity"
      );
    },
  },
  {
    name: "3. Wuber World Map Pin Beacon, f[17] Anti-Spoof, Overflow Walk & Q Jitter",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        OS.db.driver.ruleset = "US-HC" -- code "J"; MockState.guid serverId = 4454 => realmClaim "J4454"
        local longNote = string.rep("A", 45)
        OS.Driver.Open("Riverglades", 100000, 3, longNote)

        local foundWuber = nil
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "WUBER" and m.msg:sub(1, 4) == "D~1~" then
            foundWuber = m.msg
          end
        end
        assert(foundWuber ~= nil, "Expected outbound WUBER D beacon")
        assert(#foundWuber <= 250, "WUBER beacon exceeded 250 bytes: " .. #foundWuber)
        local p = OS.Split(foundWuber, "~")
        -- parts[3] = f[1], so f[k] is p[k+2]
        assert(p[3] == "Riverglades", "f[1] dest mismatch")
        assert(p[4] == "1454", "f[2] mapID mismatch: " .. tostring(p[4]))
        assert(p[5] == "452", "f[3] rounded x mismatch: " .. tostring(p[5]))
        assert(p[6] == "638", "f[4] rounded y mismatch: " .. tostring(p[6]))
        assert(tonumber(p[7]) >= 10000, "f[5] price must be >= 10000")
        assert(p[12] == "H", "f[10] faction mismatch")
        assert(p[16] == "", "f[14] must be blank before hearing peers")
        assert(p[18] == "1", "f[16] must be 1")
        assert(p[19] == "", "f[17] summoner must be blank when self summons")
        assert(p[27] == "" or p[27] == nil, "f[25] must be blank")
        assert(p[31] == "J", "f[29] rulesetCode mismatch: " .. tostring(p[31]))
        assert(p[34] == "J4454", "f[32] realmClaim mismatch: " .. tostring(p[34]))
        assert(p[36] == "" or p[36] == nil, "f[34] must be blank")

        -- Price < 10000c (including 0 = Ask and 5000c = 50s) MUST skip Wuber D while keeping Native D
        MockState.sentAddon = {}
        OS.Driver.Open("Riverglades", 5000, 3, "Cheap")
        local wuberSent, nativeSent = false, false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 4) == "D~1~" then wuberSent = true end
          if MockState.sentAddon[i].prefix == "OPENSUM" and MockState.sentAddon[i].msg:sub(1, 4) == "D~1~" then nativeSent = true end
        end
        assert(not wuberSent, "Must skip WUBER D when price < 10000c")
        assert(nativeSent, "Must still send OPENSUM D when price < 10000c")

        -- f[17] anti-spoof + GUILD/PARTY channel rejection
        local fSpoof = {}
        for i = 1, 35 do fSpoof[i] = "" end
        fSpoof[1] = "Kargath"
        fSpoof[5] = "50000"
        fSpoof[7] = "open"
        fSpoof[10] = "H"
        fSpoof[17] = "Victim Lock"
        fSpoof[33] = "999"
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fSpoof, "~"), "GUILD", "Evil Guy")
        assert(#OS.AdapterHost.GetDrivers("Kargath") == 0, "Must reject GUILD D beacon")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fSpoof, "~"), "CHANNEL", "Real Sender")
        local kList = OS.AdapterHost.GetDrivers("Kargath")
        assert(#kList == 1 and kList[1].name == "Real Sender", "Must bind D to sender, NOT f[17]")
        assert(kList[1].wuberHour == nil, "Must never leak f[33] wuberHour into sighting")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "X~1~Kargath", "CHANNEL", "Real Sender")
        assert(#OS.AdapterHost.GetDrivers("Kargath") == 0, "Sender-bound X must remove Real Sender")

        -- Q quiet (15s) + jitter (0.5..3.0s)
        OS.ChannelOutbox.Reset()
        OS.Driver.Open("Riverglades", 100000, 3)
        MockState.sentAddon = {}
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Some Rider")
        MockState.time = MockState.time + 5
        OS.RunTickers()
        local dRepliesEarly = 0
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 4) == "D~1~" then dRepliesEarly = dRepliesEarly + 1 end
        end
        assert(dRepliesEarly == 0, "Q must respect 15s quiet window")
        MockState.sentAddon = {}
        MockState.time = MockState.time + 16
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Some Rider")
        MockState.time = MockState.time + 4
        OS.RunTickers()
        local dReplyAfterQuiet = 0
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 4) == "D~1~" then dReplyAfterQuiet = dReplyAfterQuiet + 1 end
        end
        assert(dReplyAfterQuiet >= 1, "Q after quiet window must reply after jitter")

        -- Outbound portal -> waiting
        local events = {}
        OS.On("RIDE_EVENT", function(e) events[#events + 1] = e end)
        MockState.sentAddon = {}
        local wuber = OS.AdapterHost.Get("wuber")
        wuber:SendStage("Rider One", "AbCdEf", "portal", "Test Warlock", { "Alt Clicker" })
        local sentS = MockState.sentAddon[#MockState.sentAddon].msg
        assert(sentS:find("~waiting~", 1, true), "Outbound portal must encode as waiting: " .. sentS)
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "S~1~AbCdEf~waiting~Payee Lock~Crew One", "WHISPER", "Some Driver")
        assert(events[#events].stage == "portal" and events[#events].payee == "Payee Lock", "Inbound S waiting/payee parse failed")

        -- Overflow channel walk on WRONG_PASSWORD (4s gap)
        OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "8. WuberRideH", "", "", 0, 8, "WuberRideH")
        assert(MockState.channels["WuberRideH"] == nil, "WuberRideH must be left on WRONG_PASSWORD")
        assert(wuber:Stats().walkIndex == nil and wuber.PrimaryChannels == nil, "Deleted DC-41 walkIndex/PrimaryChannels must stay nil")
        MockState.time = MockState.time + 5
        OS.RunTickers()
        assert(wuber.ActiveChannelName() == "WuberLiftH" and wuber:Stats().channel == "WuberLiftH", "Must walk to WuberLiftH after 4s gap, got " .. tostring(wuber.ActiveChannelName()))
      `,
        "Wuber World Map Pin & Wire"
      );
    },
  },
  {
    name: "4. PublicChat Mage-Portal Exclusion, Money Formats, BUY Priority & 900s Cooldown",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        local chat = OS.AdapterHost.Get("chat")
        -- Mage portal / taxi exclusions
        assert(chat.ParseLine("WTS port to Orgrimmar 2g", "Mage Guy") == nil, "Must ignore 'port'")
        assert(chat.ParseLine("WTS portal to Stormwind", "Mage Guy") == nil, "Must ignore 'portal'")
        assert(chat.ParseLine("Need taxi to Kargath", "Guy") == nil, "Must ignore 'taxi'")
        assert(chat.ParseLine("WTS summon to Orgrimmar in 5s fast!", "Speed Lock") ~= nil)

        -- Money parsing & duration ignoring
        assert(chat.ExtractPrice("wts summon to kargath 1g 50s") == 15000, "1g 50s failed")
        assert(chat.ExtractPrice("wts summon to kargath 100s") == 10000, "100s failed")
        assert(chat.ExtractPrice("wts summon to kargath 1,5g") == 15000, "1,5g failed")
        assert(chat.ExtractPrice("wts summon to kargath 1,000g") == 10000000, "1,000g failed")
        assert(chat.ExtractPrice("wts summon to kargath in 5s") == 0, "in 5s duration must not parse as 5s price")

        -- BUY priority over "123"/"inv" when combined with "need"/"wtb"/"lf"
        local pBuy = chat.ParseLine("need summon to Kargath 123 inv", "Need Rider")
        assert(pBuy and pBuy.kind == "demand", "need+123+inv must parse as demand")

        -- Whisper ignored, Channel parsed with seats==nil and demand deduped by senderKey
        OS.FireWowEvent("CHAT_MSG_WHISPER", "WTS summon to Kargath 10g", "Whisper Lock")
        assert(#OS.AdapterHost.GetDrivers("Kargath") == 0, "Must never parse CHAT_MSG_WHISPER")

        OS.FireWowEvent("CHAT_MSG_CHANNEL", "WTS summon to Kargath 1g 50s", "Chat Lock-EU-PvE", "", "4. Services")
        local cDrivers = OS.AdapterHost.GetDrivers("Kargath")
        assert(#cDrivers == 1 and cDrivers[1].seats == nil and cDrivers[1].price == 15000, "Chat driver must have seats==nil and 1g 50s")

        local pWtb = chat.ParseLine("WTB summon to Riverglades", "Rider One")
        local pLf = chat.ParseLine("LF summon to Riverglades 123", "Rider One")
        assert(pWtb and pWtb.kind == "demand" and pLf and pLf.kind == "demand", "WTB/LF summon must parse as demand")
        assert(OS.AdapterHost.GetDemand == nil and OS.Rider.DemandGaps == nil, "Deleted DC-01 inbound demand APIs must stay nil")

        -- 900s /Services cooldown & strict Services base-name check
        MockState.channels["GuildServices"] = 9
        MockState.channelById[9] = "GuildServices"
        local okGS, errGS = chat.PostServicesAd("WTS Summon", 9)
        assert(not okGS and errGS == "services_only", "Must refuse GuildServices channel")

        local okSvc = chat.PostServicesAd("WTS Summon to {dest} - {price}")
        assert(okSvc, "First /Services post must succeed")
        assert(#MockState.sentChat == 1 and MockState.sentChat[1].chanId == 4)
        local okCD, errCD, rem = chat.PostServicesAd("WTS Summon to {dest}")
        assert(not okCD and errCD == "cooldown" and rem > 800, "Second post inside 900s must fail with cooldown")
        MockState.epoch = MockState.epoch + 901
        local okAfter = chat.PostServicesAd("WTS Summon to {dest}")
        assert(okAfter, "Post after 900s cooldown must succeed")
      `,
        "PublicChat & /Services Cooldown"
      );
    },
  },
  {
    name: "5. Driver Auto-Pause, Dynamic Raid Seats, Crew Roster & Click Helpers",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        OS.Driver.Open("Orgrimmar", 100000, 3)
        local sh = OS.Driver.GetShift()
        assert(sh.mapID == 1454 and math.abs(sh.x - 0.452) < 0.001, "Shift must carry C_Map coords")
        assert(sh.seats == 4, "Solo auto seats must be 5 - 1 = 4, got " .. tostring(sh.seats))

        -- Raid mode seats (up to 39/40, no 4-seat clamp)
        MockState.inRaid = true
        MockState.inGroup = true
        MockState.groupMembers = {
          { unit = "raid1", name = "Test Warlock", connected = true },
          { unit = "raid2", name = "Clicker A", connected = true },
          { unit = "raid3", name = "Clicker B", connected = false },
        }
        OS.Driver.AddCrew("Clicker A")
        OS.Driver.AddCrew("Clicker B")
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        assert(OS.Driver.GetShift().seats == 37, "Raid auto seats must be 40 - 3 = 37, got " .. tostring(OS.Driver.GetShift().seats))
        local cl5, onlineCnt5 = OS.Driver.CrewList(), 0
        for i = 1, #cl5 do
          if cl5[i].status == "group" or cl5[i].status == "online" then onlineCnt5 = onlineCnt5 + 1 end
        end
        assert(onlineCnt5 == 1 and OS.Driver.CrewOnlineCount == nil, "Only Clicker A is connected, got " .. onlineCnt5)

        -- manualPause must NOT be overwritten by combat/shards; encounter reason captured
        OS.Driver.Pause("manual", true)
        MockState.restricted[1] = true -- Encounter
        OS.Driver.EvaluateAutoPause()
        assert(OS.Driver.pauseReason == "manual", "Manual pause reason must survive transient encounter")
        assert(OS.Driver.autoPausedReason == "encounter", "Expected encounter autoPausedReason")
        MockState.restricted[1] = false
        OS.Driver.Resume()
        assert(OS.Driver.state == "open")

        -- Instance, taxi, AFK, and BAG_UPDATE_DELAYED auto-pause
        MockState.inInstance = true
        OS.Driver.EvaluateAutoPause()
        assert(OS.Driver.state == "paused" and OS.Driver.pauseReason == "instance")
        MockState.inInstance = false
        MockState.onTaxi = true
        OS.Driver.EvaluateAutoPause()
        assert(OS.Driver.pauseReason == "taxi")
        MockState.onTaxi = false
        MockState.afk = true
        OS.FireWowEvent("PLAYER_FLAGS_CHANGED", "player")
        assert(OS.Driver.pauseReason == "afk")
        MockState.afk = false
        MockState.shards = 0
        OS.FireWowEvent("BAG_UPDATE_DELAYED")
        assert(OS.Driver.pauseReason == "shards")
        MockState.shards = 5
        OS.FireWowEvent("BAG_UPDATE_DELAYED")
        assert(OS.Driver.state == "open")

        -- Solo-safe OnInviteClicked, KickRider, OpenTradeWith, OnSummonClicked cast confirm, Close
        MockState.inRaid = false
        MockState.inGroup = false
        MockState.groupMembers = {}
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~ReqOne~Orgrimmar~100000~0~0~0.2.0", "WHISPER", "Rider One")
        assert(#OS.Driver.queue == 1)
        assert(OS.Driver.OnInviteClicked("ReqOne") == true, "Solo invite must succeed")
        assert(OS.Driver.queue[1].stage == "invited")
        assert(MockState.invited[#MockState.invited] == "Rider One")

        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Rider One", connected = true } }
        assert(OS.Driver.FindUnitToken("Rider One") == "party1")
        assert(OS.Driver.OpenTradeWith("ReqOne") == true)
        assert(MockState.initiatedTrade[#MockState.initiatedTrade] == "party1")

        local _, pRes = OS.Driver.OnSummonClicked("ReqOne")
        assert(pRes == "pending_cast")
        OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "summoning")
        OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "portal")

        assert(OS.Driver.KickRider("ReqOne") == true)
        assert(MockState.uninvited[#MockState.uninvited] == "Rider One")
        assert(#OS.Driver.queue == 0, "KickRider must remove kicked rider from queue")

        OS.Driver.Close()
        assert(#OS.Driver.queue == 0, "Driver.Close must clear queue")
      `,
        "Driver Auto-Pause, Seats & Click Helpers"
      );
    },
  },
  {
    name: "6. v1->v2 DB Migration, Blocklist Silent Drop, Rider Safety & Places Fixes",
    run() {
      const L = createLuaState(`
        WildSummonsDB = {
          version = "0.1.0",
          driver = { price = 0, adCooldown = 50, minShards = 1 },
          rider = {
            hidden = { ["shady guy"] = true },
            letDown = { ["flaky lock"] = true },
            favs = {},
          },
          ui = { activeTab = "fairness" },
        }
      `);
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        -- Migration ran BEFORE EnsureDB
        assert(OS.db.schemaVersion == 2, "Expected schemaVersion 2")
        assert(OS.db.ui.activeTab == "ride", "fairness tab must migrate to ride")
        assert(OS.db.blocklist["shady guy"] ~= nil and OS.db.blocklist["shady guy"].role == "driver", "hidden must migrate to blocklist")
        assert(next(OS.db.rider.hidden) == nil, "live rider.hidden must be cleared")
        assert(OS.db.rider._hiddenBackupV1["shady guy"] == true, "backup must preserve v1 hidden")
        assert(type(OS.db.rider.letDown["flaky lock"]) == "number", "boolean letDown must migrate to epoch")
        assert(OS.db.driver.adCooldown == 300, "adCooldown must clamp >= 300")

        -- Blocklist silent drop on Driver (zero replies!)
        OS.Driver.Open("Orgrimmar", 0, 3) -- 0 = Ask
        assert(OS.FormatMoney(0) == "Ask")
        OS.Block.Add("Blocked Rider", "rider", "spam")
        MockState.sentAddon = {}
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~BlkOne~Orgrimmar~0~0~0~0.2.0", "WHISPER", "Blocked Rider")
        assert(#OS.Driver.queue == 0, "Blocked rider must not enter queue")
        assert(#MockState.sentAddon == 0, "Blocked rider must get ZERO replies")
        assert(OS.db.stats.blockedDrops == nil, "Deleted DC-44 blockedDrops stat must stay nil")
        OS.Driver.Close()

        -- Rider hides blocked driver, QuickBookLocation skips seats==0, crewKeys + trade overpay + UI_INFO_MESSAGE
        OS.AdapterHost.ReportDriver("native", { name = "Shady Guy", dest = "Orgrimmar", price = 50000, state = "open", faction = "H", seats = 2 })
        OS.AdapterHost.ReportDriver("native", { name = "Full Driver", dest = "Orgrimmar", price = 50000, state = "open", faction = "H", seats = 0 })
        OS.AdapterHost.ReportDriver("native", { name = "Good Driver", dest = "Orgrimmar", price = 80000, state = "open", faction = "H", seats = 2 })
        local visible = OS.AdapterHost.GetDrivers("Orgrimmar")
        assert(#visible == 2 and visible[1].name == "Good Driver" and visible[2].name == "Full Driver", "Blocked driver must be hidden and seats==0 ranked after open")

        assert(OS.Rider.QuickBook == nil, "Deleted DC-03 Rider.QuickBook must stay nil")
        local okQB, active = OS.Rider.QuickBookLocation("orgrimmar")
        assert(okQB and active.driver == "Good Driver", "QuickBookLocation must skip seats==0 and pick Good Driver")

        -- S event with crewKeys + late N ignored once summoning + StaticPopup_FindVisible
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "S~1~" .. active.id .. "~summoning~Good Driver~Helper Alt", "WHISPER", "Spoofed Guy")
        assert(OS.Rider.active.stage == "queued", "Spoofed RIDE_EVENT sender must be ignored")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "S~1~" .. active.id .. "~summoning~Good Driver~Helper Alt", "WHISPER", "Good Driver")
        assert(OS.Rider.active.stage == "summoning" and OS.Rider.active.crewKeys["helper alt"] == true)
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "N~1~" .. active.id .. "~busy", "WHISPER", "Good Driver")
        assert(OS.Rider.active ~= nil, "Late N after summoning must be ignored")

        MockState.popups["PARTY_INVITE"] = {}
        OS.db.rider.autoAcceptInvite = false
        OS.FireWowEvent("PARTY_INVITE_REQUEST", "Helper Alt")
        assert(OS.Rider.pendingInviteFrom == "Helper Alt", "Crew alt invite must be recognized")
        assert(OS.Rider.AcceptPendingInvite() == true)
        assert(MockState.popups["PARTY_INVITE"].inviteAccepted == 1, "Must set dialog.inviteAccepted = 1")
        OS.db.rider.autoAcceptInvite = true

        -- Trade safety: overpay warning >=3x (skipped when price == 0) + ERR_TRADE_COMPLETE -> paid
        MockState.npcName = "Helper Alt"
        OS.FireWowEvent("TRADE_SHOW")
        MockState.playerTradeMoney = 240000 -- 3x 80000
        OS.FireWowEvent("TRADE_MONEY_CHANGED")
        local foundOverpay = false
        for i = 1, #MockState.prints do
          if MockState.prints[i]:find("3x or more", 1, true) then foundOverpay = true end
        end
        assert(foundOverpay, "Expected 3x overpay warning")
        OS.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")
        assert(OS.Rider.active.paid == true and OS.Rider.active.stage == "summoning", "B-26: Pre-summon trade must set paid=true without overwriting summoning stage")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "S~1~" .. active.id .. "~summon_accepted", "WHISPER", "Good Driver")
        assert(OS.Rider.active.stage == "paid", "B-26: Expected auto-promotion to paid stage on summon_accepted")

        -- Skip overpay warning when agreed price == 0
        OS.Rider.active.price = 0
        MockState.prints = {}
        OS.FireWowEvent("TRADE_SHOW")
        MockState.playerTradeMoney = 500000
        OS.FireWowEvent("TRADE_MONEY_CHANGED")
        for i = 1, #MockState.prints do
          assert(not MockState.prints[i]:find("3x or more", 1, true), "Must skip overpay warning when price == 0")
        end

        -- Places.lua fixes
        assert(OS.Places.Match("epl").key == "eastern plaguelands")
        assert(OS.Places.Match("aq40").key == "aq40" and OS.Places.Match("aq20").key == "aq20")
        assert(OS.Places.Match("dm") == nil and OS.Places.Match("dme").key == "dire maul")
        assert(OS.Places.ByKey("sepulcher").key == "the sepulcher")
      `,
        "DB Migration, Blocklist & Rider Safety"
      );
    },
  },
  {
    name: "7. Secret-Value Guards (Strings, Booleans, C_Map) & Outbox Throttle",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        local poison = "SECRET_TOKEN"
        local secretBool = true
        MockState.secretSet[poison] = true
        MockState.combat = poison
        MockState.dead = poison
        MockState.inInstance = poison
        MockState.onTaxi = poison
        MockState.afk = poison
        MockState.restricted[0] = poison
        MockState.mapID = poison

        assert(OS.InCombat() == false, "Secret InCombatLockdown must not read as true")
        assert(OS.IsRestricted() == false, "Secret restriction must not read as true")
        assert(OS.PlayerIsDead() == false)
        assert(OS.PlayerInInstance() == false)
        assert(OS.PlayerOnTaxi() == false)
        assert(OS.PlayerIsAFK() == false)
        local mid, mx, my = OS.Places.Coords()
        assert(mid == 0 and mx == 0 and my == 0, "Secret C_Map must safely return 0,0,0")

        -- Tainted chat/addon payloads must not throw
        OS.FireWowEvent("CHAT_MSG_CHANNEL", poison, "Normal Sender", "", "4. Services")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", poison, "CHANNEL", "Normal Sender")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", poison, "CHANNEL", "Normal Sender")

        -- Legacy SendAddonMessage throttle result 3/8 -> false, "throttle"
        MockState.sendAddonResult = 3
        local ok3, err3 = OS.SendAddonMsg("OPENSUM", "Q~1~", "CHANNEL", 7)
        assert(not ok3 and err3 == "throttle", "Result 3 must return throttle")
        MockState.sendAddonResult = 8
        local ok8, err8 = OS.SendAddonMsg("OPENSUM", "Q~1~", "CHANNEL", 7)
        assert(not ok8 and err8 == "throttle", "Result 8 must return throttle")
      `,
        "Secret-Value Safety"
      );
    },
  },
  {
    name: "8. UI, Theme.lua Media Mounts, WildSummonsCastButton & Slash Commands",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        -- Verify Native Classic WoW UI mounts logo64.tga & pin_drop.tga only
        local expectedMedia = { "logo64.tga" }
        for i = 1, #expectedMedia do
          local suffix = "Interface\\\\AddOns\\\\WildSummons\\\\Media\\\\" .. expectedMedia[i]
          local found = false
          for j = 1, #MockState.textures do
            if MockState.textures[j] == suffix then found = true; break end
          end
          assert(found, "Theme.lua did not mount texture " .. suffix)
        end

        -- Fairness tab removed, 3 primary tabs + Blocklist + Settings
        assert(OS.MainWindow.tabs.fairness == nil, "Fairness tab must be removed")
        assert(OS.MainWindow.tabs.ride ~= nil and OS.MainWindow.tabs.drive ~= nil and OS.MainWindow.tabs.networks ~= nil)
        assert(OS.MainWindow.tabs.blocklist ~= nil and OS.MainWindow.tabs.settings ~= nil)

        -- WildSummonsCastButton: UIParent sibling, visible when open, NEVER SetAlpha(0), targeted macro <=255B, combat deferred
        local castBtn = MockState.frames["WildSummonsCastButton"]
        assert(castBtn ~= nil and castBtn._parent == UIParent, "CastButton must be UIParent sibling")
        assert(castBtn:GetAlpha() == 1, "CastButton must never use SetAlpha(0)")
        assert(not castBtn:IsShown(), "CastButton hidden when closed")

        MockState.mounted = true
        OS.Driver.Open("Orgrimmar", 100000, 3)
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~CastOn~Orgrimmar~100000~0~0~0.2.0", "WHISPER", "Target Rider")
        OS.Driver.OnInviteClicked("CastOn")
        assert(castBtn:IsShown(), "CastButton must show when shift is open")
        local macro = castBtn:GetAttribute("macrotext")
        assert(#macro <= 255, "Macro exceeded 255B: " .. #macro)
        assert(macro:find("/dismount", 1, true), "Expected /dismount when mounted")
        assert(macro:find("/targetexact Target Rider", 1, true), "Expected /targetexact in macro: " .. macro)
        assert(macro:find("/cast Ritual of Summoning", 1, true), "Expected /cast Ritual of Summoning")
        assert(macro:find("/p Summoning Target Rider", 1, true), "Expected /p callout in macro")

        -- PostClick ignores down==true, triggers OnSummonClicked on up
        castBtn._scripts["PostClick"](castBtn, "LeftButton", true)
        assert(OS.Driver.pendingSummonReqId == nil, "PostClick must ignore down==true")
        castBtn._scripts["PostClick"](castBtn, "LeftButton", false)
        assert(OS.Driver.pendingSummonReqId == "CastOn", "PostClick must arm pendingSummonReqId")

        -- Combat deferral on Close
        MockState.combat = true
        OS.Driver.Close()
        assert(castBtn:IsShown() and OS.MainWindow.castButtonDirty == true, "Must defer CastButton hide during combat")
        MockState.combat = false
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        assert(not castBtn:IsShown(), "Must hide CastButton after PLAYER_REGEN_ENABLED")

        -- /wsum fairness prints equality claim + FAIRNESS.md; /wsum minimap toggles persisted flag
        MockState.prints = {}
        SlashCmdList["WILDSUMMONS"]("fairness")
        assert(MockState.prints[#MockState.prints]:find("FAIRNESS.md", 1, true), "/wsum fairness must mention FAIRNESS.md")
        SlashCmdList["WILDSUMMONS"]("minimap")
        assert(OS.db.ui.showMinimap == false, "/wsum minimap must persist false")
        SlashCmdList["WILDSUMMONS"]("minimap")
        assert(OS.db.ui.showMinimap == true, "/wsum minimap must toggle back true")
      `,
        "UI, Theme & CastButton"
      );
    },
  },
  {
    name: "9. 2-Client E2E Flow (Driver + Crew Alt + Rider)",
    run() {
      const driverL = createLuaState(`
        MockState.playerName = "Driver Lock"
        MockState.guid = "Player-4454-00001111"
        MockState.zone = "Orgrimmar"
        MockState.mapID = 1454
        MockState.mapX = 0.50
        MockState.mapY = 0.50
      `);
      const riderL = createLuaState(`
        MockState.playerName = "Eager Rider"
        MockState.guid = "Player-4454-00002222"
        MockState.zone = "Durotar"
        MockState.mapID = 1411
        MockState.mapX = 0.40
        MockState.mapY = 0.40
      `);

      runLua(driverL, `WildSummons.FireWowEvent("ADDON_LOADED", "WildSummons"); WildSummons.FireWowEvent("PLAYER_LOGIN")`, "E2E Driver boot");
      runLua(riderL, `WildSummons.FireWowEvent("ADDON_LOADED", "WildSummons"); WildSummons.FireWowEvent("PLAYER_LOGIN")`, "E2E Rider boot");

      function relayAddon(fromL, fromName, toL) {
        const msgs = evalLuaJson(fromL, "MockState.sentAddon", "read sentAddon");
        runLua(fromL, "MockState.sentAddon = {}", "clear sentAddon");
        if (!Array.isArray(msgs)) return [];
        for (const m of msgs) {
          const safeMsg = m.msg.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
          const safePrefix = m.prefix.replace(/"/g, '\\"');
          const safeChat = m.chatType.replace(/"/g, '\\"');
          const chanArg = safeChat === "CHANNEL" ? (m.prefix === "WUBER" ? '"WuberRideH"' : (m.prefix === "SUMUNION" ? '"SummonersUnion"' : '"OpenSummonH"')) : '""';
          runLua(
            toL,
            `WildSummons.FireWowEvent("CHAT_MSG_ADDON", "${safePrefix}", "${safeMsg}", "${safeChat}", "${fromName}", nil, nil, nil, ${chanArg})`,
            `relay ${m.prefix}`
          );
        }
        return msgs;
      }

      // 1. Driver opens shift -> relays beacons to Rider -> Rider QuickBooks
      runLua(driverL, `WildSummons.Driver.AddCrew("Click Helper"); WildSummons.Driver.Open("Orgrimmar", 100000, 3)`, "Driver open");
      relayAddon(driverL, "Driver Lock", riderL);

      const okBook = evalLuaJson(riderL, `select(1, WildSummons.Rider.QuickBookLocation("orgrimmar"))`, "Rider QuickBookLocation");
      assert.equal(okBook, true, "Rider QuickBookLocation should succeed");
      relayAddon(riderL, "Eager Rider", driverL);

      // 2. Driver accepts & invites -> Rider receives S(crewKeys) & PARTY_INVITE_REQUEST from crew alt
      runLua(driverL, `
        local id = WildSummons.Driver.queue[1].id
        assert(WildSummons.Driver.OnInviteClicked(id) == true)
      `, "Driver invite");
      relayAddon(driverL, "Driver Lock", riderL);

      runLua(riderL, `
        assert(WildSummons.Rider.active.stage == "invited")
        assert(WildSummons.Rider.active.crewKeys["click helper"] == true)
        WildSummons.db.rider.autoAcceptInvite = false
        WildSummons.FireWowEvent("PARTY_INVITE_REQUEST", "Click Helper")
        assert(WildSummons.Rider.AcceptPendingInvite() == true)
        WildSummons.db.rider.autoAcceptInvite = true
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Driver Lock", connected = true } }
      `, "Rider accept crew invite");

      // 3. Driver clicks CastButton -> spellcast start + channel start (portal) -> Rider accepts summon (Y)
      runLua(driverL, `
        local castBtn = MockState.frames["WildSummonsCastButton"]
        castBtn._scripts["PostClick"](castBtn, "LeftButton", false)
        WildSummons.FireWowEvent("UNIT_SPELLCAST_START", "player", "Ritual of Summoning", 698)
        WildSummons.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", 698)
      `, "Driver cast summon");
      relayAddon(driverL, "Driver Lock", riderL);

      runLua(riderL, `
        assert(WildSummons.Rider.active.stage == "portal", "Rider must see portal stage")
        WildSummons.FireWowEvent("CONFIRM_SUMMON")
        assert(WildSummons.Rider.AcceptPendingSummon() == true)
        -- Rider arrives in Orgrimmar
        MockState.zone = "Orgrimmar"
        WildSummons.FireWowEvent("ZONE_CHANGED_NEW_AREA")
        assert(WildSummons.Rider.active.stage == "arrived", "Rider must reach arrived stage")
      `, "Rider accept summon & arrive");
      relayAddon(riderL, "Eager Rider", driverL);

      // 4. Rider trades Crew Helper, completes payment -> Driver marks Done
      runLua(driverL, `assert(WildSummons.Driver.queue[1].stage == "arrived")`, "Driver sees arrived");
      runLua(riderL, `
        MockState.npcName = "Click Helper"
        WildSummons.FireWowEvent("TRADE_SHOW")
        MockState.playerTradeMoney = 100000
        WildSummons.FireWowEvent("TRADE_MONEY_CHANGED")
        WildSummons.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")
        assert(WildSummons.Rider.active.stage == "paid")
      `, "Rider pays crew");

      runLua(driverL, `
        local id = WildSummons.Driver.queue[1].id
        assert(WildSummons.Driver.MarkDone(id) == true)
        assert(#WildSummons.Driver.queue == 0)
      `, "Driver MarkDone");
      relayAddon(driverL, "Driver Lock", riderL);

      runLua(riderL, `
        assert(WildSummons.Rider.active ~= nil and WildSummons.Rider.active.stage == "done", "Rider active must stay at done for rating")
        WildSummons.Rider.EndRide()
        assert(WildSummons.Rider.active == nil, "Rider active must clear on EndRide")
      `, "Rider done");
    },
  },
  {
    name: "10. WildSummons Brand, Rog'mar Hubs, WuberRouteH 10s Echo-Walk & #201 Regressions",
    run() {
      // 10a. WuberBridge prefers already-joined WuberRouteH (slot 6) over unjoined WuberRideH (slot 1)
      const L1 = createLuaState(`
        MockState.channels["WuberRideH"] = nil
        MockState.channelById[8] = nil
        MockState.channels["WuberRouteH"] = 11
        MockState.channelById[11] = "WuberRouteH"
      `);
      runLua(
        L1,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local wuber = OS.AdapterHost.Get("wuber")
        assert(wuber.ActiveChannelName() == "WuberRouteH", "Must prefer joined WuberRouteH over WuberRideH, got " .. wuber.ActiveChannelName())
        assert(wuber.NeedsManualJoin() == false)

        -- Branding & Rog'mar / WoW Forever hubs
        assert(OS.DISPLAY_NAME == "WildSummons", "Expected WildSummons DISPLAY_NAME")
        assert(_G.SLASH_WILDSUMMONS3 == "/wildsummons", "Expected /wildsummons slash alias")
        assert(OS.Places.Match("Rog'mar").name == "Rog'mar")
        assert(OS.Places.Match("Powderfuse Port").name == "Powderfuse Port")
        assert(OS.Places.Match("Farholde Keep").name == "Farholde Keep")
        assert(OS.Places.Match("Tidegear Coast").name == "Tidegear Coast")
        assert(OS.Places.Match("Krol'dok Stronghold").name == "Krol'dok Stronghold")
        OS.MainWindow.Create()
        assert(OS.MainWindow.frame._osHeader.title:GetText():find("WildSummons", 1, true), "Header must show WildSummons")

        -- #201 Driver ResolveEntry regression: explicit stale reqId must NOT hit Driver.queue[1]
        OS.Driver.Open("Rog'mar", 100000, 3)
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~OtherA~Rog'mar~100000~0~0~0.2.0", "WHISPER", "Other Rider")
        assert(#OS.Driver.queue == 1)
        local okInv, errInv = OS.Driver.OnInviteClicked("GoneId")
        assert(not okInv and errInv == "no_entry", "Stale reqId must return no_entry")
        local okKick, errKick = OS.Driver.KickRider("GoneId")
        assert(not okKick and errKick == "no_entry")
        local okTrd, errTrd = OS.Driver.OpenTradeWith("GoneId")
        assert(not okTrd and errTrd == "no_entry")
        local okSum, errSum = OS.Driver.OnSummonClicked("GoneId")
        assert(not okSum and errSum == "no_entry")

        -- #201 Rider C cancel & S~failed regression
        OS.AdapterHost.ReportDriver("native", { name = "Fair Driver", dest = "Rog'mar", price = 50000, state = "open", faction = "H" })
        local okB, act = OS.Rider.BookDriver({ name = "Fair Driver", dest = "Rog'mar", price = 50000, state = "open", adapterId = "native" })
        assert(okB and act)
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "S~1~" .. act.id .. "~failed", "WHISPER", "Fair Driver")
        assert(OS.Rider.active and OS.Rider.active.stage == "failed", "S~failed must update stage to failed")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "C~1~" .. act.id, "WHISPER", "Fair Driver")
        assert(OS.Rider.active == nil, "Driver C cancel must clear Rider.active")
      `,
        "WuberRouteH preference, Rog'mar & #201 regressions"
      );

      // 10b. 10s silent-slot walk + 4s gap + live-channel lock & persistence in wuberLiveChannel
      const L2 = createLuaState();
      runLua(
        L2,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local wuber = OS.AdapterHost.Get("wuber")
        assert(wuber.ActiveChannelName() == "WuberRideH", "Starts on WuberRideH")

        -- 10s of silence on WuberRideH leaves WuberRideH and walks after 4s to WuberLiftH
        MockState.time = MockState.time + 11
        OS.RunTickers()
        assert(MockState.channels["WuberRideH"] == nil, "Silent WuberRideH must be left via LeaveChannelByName")
        MockState.time = MockState.time + 5
        OS.RunTickers()
        assert(wuber.ActiveChannelName() == "WuberLiftH", "Must walk to WuberLiftH after 4s, got " .. wuber.ActiveChannelName())

        -- Receiving lone WUBER Q must NOT lock; 2nd distinct peer Q (or verified peer D) locks WuberLiftH and persists wuberLiveChannel
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Peer Lock", nil, nil, nil, "WuberLiftH")
        assert(wuber.ReachFacts().locked == false, "Lone peer Q must NOT lock live channel")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Peer Lock Two", nil, nil, nil, "WuberLiftH")
        local saved = OS.db.stats.wuberLiveChannel["EU-PvE|H"]
        assert(type(saved) == "table" and saved.name == "WuberLiftH", "Must persist locked channel in wuberLiveChannel")

        -- Additional 20s does NOT walk off locked live channel
        MockState.time = MockState.time + 20
        OS.RunTickers()
        assert(wuber.ActiveChannelName() == "WuberLiftH", "Locked channel must not walk away")
      `,
        "10s silent-slot walk & wuberLiveChannel persistence"
      );

      // 10c. Async JoinTemporaryChannel + YOU_JOINED fires Q probe once (no double-ping)
      const L3 = createLuaState(`
        MockState.channels["WuberRideH"] = nil
        MockState.channelById[8] = nil
      `);
      runLua(
        L3,
        `
        local OS = WildSummons
        -- Override JoinTemporaryChannel to behave asynchronously like live WoW 1.60.1
        function JoinTemporaryChannel(name)
          MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name
        end
        function JoinChannelByName(name) JoinTemporaryChannel(name) end

        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local qBefore = 0
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 4) == "Q~1~" then qBefore = qBefore + 1 end
        end
        assert(qBefore == 0, "No WUBER Q before async YOU_JOINED")

        -- Server delivers YOU_JOINED 100ms later
        MockState.channels["WuberRideH"] = 8
        MockState.channelById[8] = "WuberRideH"
        OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "8. WuberRideH", "", "", 0, 8, "WuberRideH")
        local qAfter = 0
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 4) == "Q~1~" then qAfter = qAfter + 1 end
        end
        assert(qAfter == 1, "Async YOU_JOINED must send exactly 1 WUBER Q probe, got " .. qAfter)
        OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_CHANGED", "", "", "8. WuberRideH", "", "", 0, 8, "WuberRideH")
        local qAfter2 = 0
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 4) == "Q~1~" then qAfter2 = qAfter2 + 1 end
        end
        assert(qAfter2 == 1, "YOU_CHANGED on same slot must not double-ping Q")
      `,
        "Async YOU_JOINED Q probe"
      );
    },
  },
  {
    name: "11. 1-Button Ride/Drive Flows, Whisper-Back, Mini-HUD, Ratings & Inward Corners",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        assert(OS.UITheme.IsClassic() == true and OS.UITheme.ASSETS.pin_drop ~= nil, "Native Classic WoW UI + pin_drop.tga must be active")

        assert(OS.db.rider.watched == nil and OS.Rider.DemandGaps == nil, "Deleted DC-01/DC-32b watched & DemandGaps must stay nil")

        -- Driver 1-button full lifecycle: Available -> whisper keyword -> auto-invite -> join -> summon -> trade -> paid -> thanks
        OS.Driver.Open("Riverglades", 40000, 3)
        local castBtn = MockState.frames["WildSummonsCastButton"]
        local miniHud = MockState.frames["WildSummonsMiniHud"]
        assert(castBtn ~= nil and castBtn:IsShown(), "CastButton must show when Available")
        assert(miniHud ~= nil and miniHud:IsShown(), "MiniHud must show when main window is closed & Available")
        assert(OS.Driver.NextButtonPlan(OS.MainWindow.BuildSummonMacro).title:find("Available", 1, true))

        -- Whisper keyword enqueues and auto-invites
        OS.FireWowEvent("CHAT_MSG_WHISPER", "hey summon please", "Whisper Rider")
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].stage == "invited", "Whisper keyword must enqueue & auto-invite")
        assert(MockState.invited[#MockState.invited] == "Whisper Rider")

        -- Rider joins group -> plan switches straight to Summon
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Whisper Rider", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        local pJoin = OS.Driver.NextButtonPlan(OS.MainWindow.BuildSummonMacro)
        assert(pJoin.mode == "summon" and pJoin.title == "Summon: Whisper Rider", "Joined rider must switch button to Summon")

        -- Summon cast -> portal -> arrived -> trade -> paid -> thanks
        castBtn._scripts["PostClick"](castBtn, "LeftButton", false)
        OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "Ritual of Summoning", 698)
        OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", 698)
        OS.Driver.queue[1].stage = "arrived"
        local pArr = OS.Driver.NextButtonPlan(OS.MainWindow.BuildSummonMacro)
        assert(pArr.mode == "trade" and pArr.title:find("Open Trade:", 1, true) and pArr.sub:find("open trade", 1, true), "Arrived stage must offer Open Trade button (Issue #3)")

        MockState.npcName = "Whisper Rider"
        OS.FireWowEvent("TRADE_SHOW")
        MockState.targetTradeMoney = 40000
        OS.FireWowEvent("TRADE_MONEY_CHANGED")
        local pTrd = OS.Driver.NextButtonPlan(OS.MainWindow.BuildSummonMacro)
        assert(pTrd.title:find("is trading", 1, true) and pTrd.sub:find("4g", 1, true))

        OS.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")
        local pPaid = OS.Driver.NextButtonPlan(OS.MainWindow.BuildSummonMacro)
        assert(pPaid.mode == "thanks" and pPaid.title:find("Thank Whisper Rider", 1, true))
        assert(pPaid.macro:find("/w Whisper-Rider", 1, true), "Thanks macro must compact slash target for /w")

        local beforeSum = OS.db.history.summons or 0
        castBtn._scripts["PostClick"](castBtn, "LeftButton", false)
        assert(#OS.Driver.queue == 0 and OS.db.history.summons == beforeSum + 1, "Thanks click must finish & count summon")

        -- Whisper-back opt-in + rate limit (1x/player/hr, >=8s gap, never in combat)
        local chat = OS.AdapterHost.Get("chat")
        chat.ResetWhisperBackLimits()
        MockState.sentChat = {}
        OS.db.driver.whisperBack = false
        assert(chat.TryWhisperBack("Ask One", "riverglades") == false, "Must not whisper back when OFF")
        OS.db.driver.whisperBack = true
        assert(chat.TryWhisperBack("Ask One", "riverglades") == true, "First whisper back must send")
        assert(#MockState.sentChat == 1 and MockState.sentChat[1].chatType == "WHISPER")
        local okDup, errDup = chat.TryWhisperBack("Ask One", "riverglades")
        assert(not okDup and errDup == "player_cd", "Must enforce 1hr per-player cooldown")
        local okGap, errGap = chat.TryWhisperBack("Ask Two", "riverglades")
        assert(not okGap and errGap == "gap", "Must enforce 8s global gap")
        MockState.epoch = MockState.epoch + 10
        MockState.combat = true
        local okCbt, errCbt = chat.TryWhisperBack("Ask Two", "riverglades")
        assert(not okCbt and errCbt == "combat", "Must refuse whisper back in combat")
        MockState.combat = false

        -- Rider 1-button lifecycle + review/stars removed (Zero-VIP unaffected)
        OS.Driver.Close()
        MockState.inGroup = false
        MockState.groupMembers = {}
        assert(not castBtn:IsShown() and not miniHud:IsShown(), "Closing shift must hide CastButton & MiniHud")
        OS.AdapterHost.ReportDriver("native", {
          name = "Fair Lock", dest = "Riverglades", price = 40000, state = "open", seats = 3, queue = 0, faction = "H"
        })
        local idlePlan = OS.Rider.NextButtonPlan()
        assert(idlePlan.kind == "quickride_menu" and idlePlan.title == "Quick Ride Summons" and idlePlan.sub == "Select bookings with fair drivers")
        local qbOk, qbErr = OS.Rider.QuickBookLocation("riverglades")
        assert(qbOk == true, "QuickBookLocation failed: " .. tostring(qbErr))
        assert(OS.Rider.NextButtonPlan().kind == "wait")
        MockState.popups["PARTY_INVITE"] = {}
        OS.db.rider.autoAcceptInvite = false
        OS.FireWowEvent("PARTY_INVITE_REQUEST", "Fair Lock")
        assert(OS.Rider.NextButtonPlan().kind == "invite")
        OS.Rider.AcceptPendingInvite()
        OS.db.rider.autoAcceptInvite = true
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Fair Lock", connected = true } }
        OS.FireWowEvent("CONFIRM_SUMMON")
        assert(OS.Rider.NextButtonPlan().kind == "summon")
        OS.Rider.AcceptPendingSummon()
        MockState.zone = "Riverglades"
        OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
        assert(OS.Rider.NextButtonPlan().kind == "trade")

        MockState.npcName = "Fair Lock"
        OS.FireWowEvent("TRADE_SHOW")
        MockState.playerTradeMoney = 40000
        OS.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")
        assert(OS.Rider.active.stage == "paid")
        assert(OS.Rider.NextButtonPlan().kind == "thanks")
        assert(OS.db.history.rides == 1, "Paid ride must increment local history.rides")

        -- Review/stars removed: RateActive, SendRating, banner.starBtns must be nil
        if not OS.MainWindow.frame then OS.MainWindow.Create() end
        local p = OS.MainWindow.panels.ride
        assert(OS.Rider.RateActive == nil and OS.AdapterHost.SendRating == nil, "RateActive and AdapterHost.SendRating must be removed")
        assert(OS.AdapterHost.Get("native").SendRating == nil and OS.AdapterHost.Get("wuber").SendRating == nil, "Adapter SendRating methods must be removed")
        assert(p and p.banner and p.banner.starBtns == nil, "Ride banner must not create starBtns")
        assert(OS.db.history.ratings == nil, "Deleted history.ratings must stay nil")

        MockState.sentChat = {}
        assert(OS.Rider.ThankAndLeave() == true)
        assert(#MockState.sentChat == 1 and MockState.sentChat[1].chatType == "WHISPER", "ThankAndLeave must whisper thanks")
        assert(OS.Rider.active == nil, "ThankAndLeave must finish active ride")
      `,
        "1-Button Ride/Drive, Whisper-Back, Mini-HUD & Ratings"
      );
    },
  },
  {
    name: "12. Reachability, Whisper-Q, WuberBridge f26/RPPvP/TTL, WorldMapPins & Audit Regressions",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        -- 1. Core/Init: OS.Num inf, ParseMoney negative, Outbox Open->Close->Open order
        assert(OS.Num(math.huge, 7) == 7, "OS.Num must reject math.huge")
        assert(OS.Num(-math.huge, 9) == 9, "OS.Num must reject -math.huge")
        assert(OS.ParseMoney("-5g") == 0, "ParseMoney must reject negative")
        MockState.combat = true
        OS.ChannelOutbox.Reset()
        OS.ChannelOutbox.Enqueue("OPENSUM", "D", "D~1~Org~open", "CHANNEL", 7)
        OS.ChannelOutbox.Enqueue("OPENSUM", "X", "X~1~Org", "CHANNEL", 7)
        OS.ChannelOutbox.Enqueue("OPENSUM", "D", "D~1~Org~reopen", "CHANNEL", 7)
        MockState.combat = false
        MockState.sentAddon = {}
        OS.ChannelOutbox.Drain()
        assert(#MockState.sentAddon == 1 and MockState.sentAddon[1].msg == "D~1~Org~reopen", "Combat Open->Close->Open must send final D only")

        -- 2. Core/Places: aliased zones, Forever hubs, Stockade, key Match
        assert(OS.Places.InZone == nil, "Deleted DC-21 Places.InZone must stay nil")
        assert(OS.Places.GoesTo("Zul'Farrak", "Tanaris") == true, "ZF must go to Tanaris")
        assert(OS.Places.Match("Stormwind Stockade").key == "stockade", "Stormwind Stockade must match stockade")
        assert(OS.Places.Match("lf summon aq20").key == "aq20", "Match must check p.key aq20")
        assert(OS.Places.Match("lf summon aq40").key == "aq40", "Match must check p.key aq40")
        assert(OS.Places.Match("Iron Forge").key == "ironforge", "Ironforge alias check")

        -- 3. Core/FairSort: TieHash hourly permutation & Merge order-invariance
        local h1 = OS.FairSort.TieHash("alice", "orgrimmar", 100)
        local h2 = OS.FairSort.TieHash("alice", "orgrimmar", 101)
        local b1 = OS.FairSort.TieHash("bobbi", "orgrimmar", 100)
        local b2 = OS.FairSort.TieHash("bobbi", "orgrimmar", 101)
        assert(h1 ~= h2 and (h2 - h1) ~= (b2 - b1), "TieHash must mix hour non-linearly")
        local m1 = OS.FairSort.Merge({
          native = { x = { adapterId = "native", key = "d1", name = "D1", price = nil, ts = 100, readOnly = false } },
          wuber  = { x = { adapterId = "wuber",  key = "d1", name = "D1", price = 50000, ts = 100, readOnly = false } },
        })
        assert(m1[1].price == 50000 and m1[1]._hadPrice == nil, "Merge must inherit price when winner omitted price")
        local m2 = OS.FairSort.Merge({
          native = { x = { adapterId = "native", key = "d2", name = "D2", price = 0, ts = 105, readOnly = false } },
          wuber  = { x = { adapterId = "wuber",  key = "d2", name = "D2", price = 50000, ts = 100, readOnly = false } },
        })
        assert(m2[1].price == 0, "Merge must NOT clobber newer explicit price=0")

        -- 4. Core/Blocklist: cross-role merge & crew protection
        OS.db.driver.crew = { "MyClicker" }
        local okCrew, errCrew = OS.Block.Add("MyClicker", "rider", "", "queue_row")
        assert(not okCrew and errCrew == "crew", "Block must protect active crew")
        assert(OS.Block.Add("Griefer One", "rider", "", "queue_row"))
        assert(OS.Block.Add("Griefer One", "driver", "", "ride_row"))
        assert(OS.Block.IsBlocked("Griefer One", "rider") and OS.Block.IsBlocked("Griefer One", "driver"), "Cross-role block must merge to both")

        -- 5. AdapterHost: no native fallback for whisper/chat, 660s Wuber TTL
        assert(OS.AdapterHost.SendStage("whisper", "SomeGuy", "AbCdEf", "invited") == false, "Must not fall back to native for whisper")
        assert(OS.AdapterHost.SendDecline("chat", "SomeGuy", "AbCdEf", "busy") == false, "Must not fall back to native for chat")
        OS.AdapterHost.ClearSightings()
        MockState.time = 1350
        OS.AdapterHost.ReportDriver("wuber", { name = "Wub Keep", dest = "Orgrimmar", price = 50000, state = "open", faction = "H", ts = MockState.time })
        MockState.time = MockState.time + 500
        local keptWub = OS.AdapterHost.GetDrivers("Orgrimmar", true, 0)
        assert(#keptWub == 1, "Wuber driver must survive 500s (< 660s TTL)")

        -- 6. PublicChat: non-Services channel no whisper-back; Trade (Services) allowed; Buying+inv = demand
        local chat = OS.AdapterHost.Get("chat")
        chat.ResetWhisperBackLimits()
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        OS.db.driver.whisperBack = true
        MockState.sentChat = {}
        chat.HandleChatEvent("CHAT_MSG_CHANNEL", "WTB summon to Orgrimmar", "TradeAsker", "", "2. Trade - Durotar", "", "", "", "", "Trade")
        assert(#MockState.sentChat == 0, "Trade channel must NEVER trigger whisper-back")
        chat.HandleChatEvent("CHAT_MSG_CHANNEL", "WTB summon to Orgrimmar", "SvcAsker", "", "5. Trade (Services) - Durotar", "", "", "", "", "Trade (Services)")
        assert(#MockState.sentChat == 1, "Trade (Services) must trigger whisper-back")
        local pBuy = chat.ParseLine("Buying summon to Org, inv", "BuyerX")
        assert(pBuy and pBuy.kind == "demand", "Buying+inv must classify as demand")

        -- 7. WuberBridge: EU-RPPvP code, epoch-seeded f[26], X order in f[26] beating equal-ord D, Q cold-ask f[8], WuberNet non-lock, whisper-Q reply & ReachFacts
        local wb = OS.AdapterHost.Get("wuber")
        assert(wb.RulesetCode("EU-RPPvP") == "D" and wb.RulesetCode("US-RPPvP") == "I", "RP-PvP ruleset codes must map to D/I")
        OS.db.stats.wuberOrderLast = 0
        MockState.epoch = 1798580000
        local bf1 = wb.BuildBeaconFields({ dest = "Orgrimmar", price = 50000, state = "open", ruleset = "EU-PvE", faction = "H" })
        local bf2 = wb.BuildBeaconFields({ dest = "Orgrimmar", price = 50000, state = "open", ruleset = "EU-PvE", faction = "H" })
        assert(tonumber(bf1[26]) > 100 and tonumber(bf2[26]) == tonumber(bf1[26]) + 1, "f[26] must be epoch-seeded and monotonic")
        assert(bf1[17] == "", "f[17] summoner must stay blank by default")

        -- Outbound X puts monotonic order in f[26] (parts[28]), NOT f[2] (parts[4]), and inbound X beats D on equal ord
        OS.ChannelOutbox.Reset()
        MockState.sentAddon = {}
        wb:CloseShift({ dest = "Orgrimmar" })
        local xMsg = nil
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 4) == "X~1~" then xMsg = MockState.sentAddon[i].msg end
        end
        assert(xMsg ~= nil, "CloseShift must emit WUBER X~1~")
        local xp = OS.Split(xMsg, "~")
        assert(xp[3] == "Orgrimmar" and xp[4] == "" and tonumber(xp[28]) == tonumber(bf2[26]) + 1,
          "Outbound X must put monotonic order in f[26] (p[28]) with empty f[2], got p[4]=" .. tostring(xp[4]) .. " p[28]=" .. tostring(xp[28]))

        wb.HandleMessage("Q~1~", "CHANNEL", "SomePeer", "WuberNet")
        assert(wb.ReachFacts().locked == false, "WuberNet peer Q must NOT lock live channel")

        OS.AdapterHost.ClearSightings()
        local eqOrd = tostring(tonumber(xp[28]) + 5)
        local fEqD, fEqX = {}, {}
        for i = 1, 35 do fEqD[i] = "" end
        for i = 1, 26 do fEqX[i] = "" end
        fEqD[1] = "Orgrimmar"; fEqD[5] = "50000"; fEqD[7] = "open"; fEqD[10] = "H"; fEqD[26] = eqOrd
        fEqX[1] = "Orgrimmar"; fEqX[26] = eqOrd
        wb.HandleMessage("D~1~" .. table.concat(fEqD, "~"), "CHANNEL", "Tie Lock", "WuberRideH")
        assert(#OS.AdapterHost.GetDrivers("Orgrimmar", true, 0) == 1, "Initial D at eqOrd must register")
        wb.HandleMessage("X~1~" .. table.concat(fEqX, "~"), "CHANNEL", "Tie Lock", "WuberRideH")
        assert(#OS.AdapterHost.GetDrivers("Orgrimmar", true, 0) == 0, "X at equal f[26] ord must remove driver")
        wb.HandleMessage("D~1~" .. table.concat(fEqD, "~"), "CHANNEL", "Tie Lock", "WuberRideH")
        assert(#OS.AdapterHost.GetDrivers("Orgrimmar", true, 0) == 0, "Stale D at equal f[26] ord must NOT resurrect driver after X")

        -- Outbound channel Q includes 4-char cold-ask token in f[8] (p[10])
        OS.ChannelOutbox.Reset()
        MockState.sentAddon = {}
        wb:Ping()
        local qMsg = nil
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].chatType == "CHANNEL" and MockState.sentAddon[i].msg:sub(1, 4) == "Q~1~" then
            qMsg = MockState.sentAddon[i].msg
          end
        end
        assert(qMsg ~= nil, "Bridge:Ping must emit channel Q~1~")
        local qp = OS.Split(qMsg, "~")
        assert(qp[9] == "2.6.5" and type(qp[10]) == "string" and qp[10]:match("^[A-Za-z][A-Za-z][A-Za-z][A-Za-z]$") ~= nil,
          "Channel Q must include '2.6.5' in f[7] and 4-char cold-ask token in f[8], got " .. tostring(qMsg))

        MockState.sentAddon = {}
        wb.HandleMessage("Q~1~", "WHISPER", "WubRider")
        local gotWhisD = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].chatType == "WHISPER" and MockState.sentAddon[i].msg:sub(1, 4) == "D~1~" then gotWhisD = true end
        end
        assert(gotWhisD, "WuberBridge must reply with whispered D on incoming whispered Q")

        -- 8. ReachabilityStatus & cross-shift reset
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        assert(OS.Driver.lastRiderAskAt == 0, "Open must reset lastRiderAskAt")
        OS.Driver.Open("Orgrimmar", 5000, 3, "")
        local rsLow = OS.Driver.ReachabilityStatus()
        assert(rsLow.level == "bad" and rsLow.summary == "Price < 1g", "Price < 1g must flag bad")
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        wb.HandleMessage("D~1~Orgrimmar~1454~452~638~50000~summon~open~1~3~H~0.2.0~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Test Warlock", "WuberRideH")
        wb.HandleMessage("D~1~Everlook~1452~610~380~50000~summon~open~1~3~H~0.2.0~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Peer Warlock", "WuberRideH")
        assert(OS.Driver.ReachabilityStatus().level == "ok", "Own echo + peer proof on active Wuber channel must turn Visible")

        -- 9. Driver: thanks macro 255B /uninvite preserved, underpay guard, inbound T~ silently ignored, EvaluateAutoPause resume
        OS.db.driver.thanksText = string.rep("A", 200)
        MockState.inGroup = true
        MockState.isLeader = true
        MockState.groupMembers = { { unit = "party1", name = "VeryLongName-Twisting Nether", connected = true } }
        OS.Driver.ScanRoster()
        OS.Driver.queue = { { id = "AbCdEf", rider = "VeryLongName", rawRider = "VeryLongName-Twisting Nether", key = "verylongname-twisting nether", adapterId = "native", price = 50000, stage = "paid", status = "accepted" } }
        local tPlan = OS.Driver.NextButtonPlan(nil)
        assert(#tPlan.macro <= 255 and tPlan.macro:find("/uninvite VeryLongName%-TwistingNether"), "Thanks macro must keep intact /uninvite <= 255B")
        OS.Driver.MarkDone("AbCdEf")
        MockState.prints = {}
        local natT = OS.AdapterHost.Get("native")
        local natDropT0, wubDropT0, errCountT0 = natT:Stats().dropped, wb:Stats().dropped, #__OS_TEST_ERRORS
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "T~1~AbCdEf~5", "WHISPER", "VeryLongName-Twisting Nether")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "T~1~AbCdEf~5", "WHISPER", "VeryLongName-Twisting Nether")
        OS.Emit("RIDE_EVENT", { kind = "T", id = "AbCdEf", from = "VeryLongName-Twisting Nether", stars = 5 })
        assert(#MockState.prints == 0 and #__OS_TEST_ERRORS == errCountT0, "Inbound T~1~AbCdEf~5 must be silently ignored with 0 prints and 0 errors")
        assert(natT:Stats().dropped == natDropT0 and wb:Stats().dropped == wubDropT0, "Valid inbound T~1~AbCdEf~5 must not increment dropped")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "T~1~~5", "WHISPER", "VeryLongName-Twisting Nether")
        assert(natT:Stats().dropped == natDropT0 + 1, "Malformed T~1~~5 with empty reqId must remain dropped")
        OS.Driver.queue = { { id = "ShRtTr", rider = "Cheap Rider", rawRider = "Cheap Rider", key = "cheap rider", adapterId = "native", price = 50000, stage = "arrived", status = "accepted" } }
        MockState.npcName = "Cheap Rider"
        OS.FireWowEvent("TRADE_SHOW")
        MockState.targetTradeMoney = 100
        OS.FireWowEvent("TRADE_MONEY_CHANGED")
        OS.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")
        assert(OS.Driver.queue[1].stage == "arrived", "Underpayment must NOT auto-mark paid")
        assert(OS.Driver.MarkPaid("ShRtTr") and OS.Driver.queue[1].stage == "paid", "Manual MarkPaid must advance crew/short trade")
        OS.db.driver.autoPause = true
        MockState.shards = 0
        OS.Driver.EvaluateAutoPause()
        assert(OS.Driver.state == "paused", "0 shards must auto-pause")
        OS.db.driver.autoPause = false
        OS.Driver.EvaluateAutoPause()
        assert(OS.Driver.state == "open", "Turning autoPause OFF while auto-paused must resume")
        MockState.shards = 10

        -- 10. Rider: pay-before-arrive non-regression, S~done retention, ratings removed, combat ThankAndLeave
        OS.Driver.Close()
        MockState.inGroup = false
        MockState.groupMembers = {}
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Safe Driver", dest = "Orgrimmar", price = 50000, state = "open", seats = 3, faction = "H" })
        OS.Rider.BookDriver(OS.AdapterHost.GetDrivers("Orgrimmar")[1])
        local rid = OS.Rider.active.id
        OS.Emit("RIDE_EVENT", { kind = "S", id = rid, from = "Safe Driver", stage = "summon_accepted" })
        MockState.npcName = "Safe Driver"
        OS.FireWowEvent("TRADE_SHOW")
        MockState.playerTradeMoney = 50000
        OS.FireWowEvent("TRADE_MONEY_CHANGED")
        OS.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")
        assert(OS.Rider.active.stage == "paid")
        MockState.zone = "Orgrimmar"
        OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
        assert(OS.Rider.active.stage == "paid", "CheckArrival must never regress paid->arrived")
        OS.Emit("RIDE_EVENT", { kind = "S", id = rid, from = "Safe Driver", stage = "done" })
        assert(OS.Rider.active ~= nil and OS.Rider.active.stage == "done", "S~done must keep active ride until Finish")
        assert(OS.Rider.RateActive == nil and OS.AdapterHost.SendRating == nil, "RateActive and AdapterHost.SendRating must be nil")
        assert(OS.db.history.trips == nil and OS.db.history.ratings == nil, "Deleted DC-11 history.trips/ratings must stay nil")
        MockState.combat = true
        MockState.inGroup = true
        local okTL, errTL = OS.Rider.ThankAndLeave()
        assert(not okTL and errTL == "restricted" and OS.Rider.active ~= nil, "ThankAndLeave must preserve active ride in combat")
        MockState.combat = false
        MockState.inGroup = false
        assert(OS.Rider.ThankAndLeave() == true and OS.Rider.active == nil)

        -- 11. WorldMapPins: bounds/NaN/secret safety & open-driver cluster minPrice
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Bad Coord", dest = "Orgrimmar", mapID = 1454, x = -0.2, y = 0.5, price = 10000, state = "open", faction = "H" })
        OS.AdapterHost.ReportDriver("native", { name = "Paused Cheap", dest = "Orgrimmar", mapID = 1454, x = 0.45, y = 0.64, price = 5000, state = "paused", faction = "H" })
        OS.AdapterHost.ReportDriver("native", { name = "Open Real", dest = "Orgrimmar", mapID = 1454, x = 0.452, y = 0.642, price = 20000, state = "open", seats = 3, faction = "H" })
        local pins = OS.WorldMapPins.ComputePins(1454)
        assert(#pins == 1 and pins[1].minPrice == 20000 and pins[1].count == 2, "WorldMapPins must drop negative coords and compute minPrice from open drivers")
        OS.WorldMapPins.HideAll()
      `,
        "Suite 12 Reachability, WuberBridge, WorldMapPins & Audit Regressions"
      );
    },
  },
  {
    name: "13. 4-Tier Golden Quick Ride Pool, Quick Book Locations & Mini-Azeroth Clustering",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        -- 1. QR-DYN-FREE paid supply curve (2g -> 1g50s -> 1g -> 50s -> 40s -> 30s -> 20s -> 10s floor, NEVER 0) + median cap
        local FS = OS.FairSort
        assert(FS.QuickRidePrice(0) == nil, "0 drivers -> nil")
        assert(FS.QuickRidePrice(1) == 20000 and FS.QuickRidePrice(2) == 20000, "1-2 -> 2g")
        assert(FS.QuickRidePrice(3) == 15000 and FS.QuickRidePrice(5) == 15000, "3-5 -> 1g 50s")
        assert(FS.QuickRidePrice(6) == 10000 and FS.QuickRidePrice(9) == 10000, "6-9 -> 1g")
        assert(FS.QuickRidePrice(10) == 5000 and FS.QuickRidePrice(11) == 5000, "10-11 -> 50s")
        assert(FS.QuickRidePrice(12) == 4000 and FS.QuickRidePrice(13) == 4000, "12-13 -> 40s")
        assert(FS.QuickRidePrice(14) == 3000 and FS.QuickRidePrice(15) == 3000, "14-15 -> 30s")
        assert(FS.QuickRidePrice(16) == 2000 and FS.QuickRidePrice(17) == 2000, "16-17 -> 20s")
        assert(FS.QuickRidePrice(18) == 1000 and FS.QuickRidePrice(25) == 1000, "18+ -> 10s paid floor (never 0)")
        assert(FS.QuickRidePrice(2, { 10000, 10000 }) == 10000, "Median cap: 2 drivers at 1g -> 1g")
        assert(FS.QuickRidePrice(4, { 40000, 40000, 40000, 40000 }) == 15000, "Median cap: 4 cartel drivers at 4g -> 1g50s supply cap")
        assert(FS.QuickRidePrice(5, { 1000, 20000, 20000, 20000, 20000 }) == 15000, "Median cap: 1 troll at 10s cannot crash 4x 2g pool")
        assert(FS.QuickRidePrice(2, { 10500, 12500 }) == 11000, "Even-count median 11500 rounds down to 10s step (11000)")

        -- SortLocations: 0c Free QR (availTier==1) sorts ahead of paid QR; 0c Ask normal (availTier>1) stays behind priced normal
        local sortedHubs = {
          { key = "paid_qr", name = "PaidQR", availTier = 1, displayPrice = 1000, freeCount = 1, openBookableCount = 1 },
          { key = "free_qr", name = "FreeQR", availTier = 1, displayPrice = 0, freeCount = 1, openBookableCount = 1 },
          { key = "ask_norm", name = "AskNorm", availTier = 2, displayPrice = 0, freeCount = 1, openBookableCount = 1 },
          { key = "paid_norm", name = "PaidNorm", availTier = 2, displayPrice = 50000, freeCount = 1, openBookableCount = 1 },
        }
        sortedHubs = FS.SortLocations(sortedHubs)
        assert(sortedHubs[1].key == "free_qr" and sortedHubs[2].key == "paid_qr", "SortLocations must sort 0c Free QR ahead of paid QR")
        assert(sortedHubs[3].key == "paid_norm" and sortedHubs[4].key == "ask_norm", "SortLocations must keep 0c Ask normal behind priced normal")

        -- 2. Level 20+ Warlock opt-in gate
        MockState.playerClass = "MAGE"; MockState.playerLevel = 60
        assert(OS.IsQuickRideEligible() == false, "Mage must not be QR eligible")
        local okM, errM = OS.Driver.SetAcceptQuickRides(true)
        assert(not okM and errM == "not_eligible", "Mage cannot opt into Quick Rides")
        MockState.playerClass = "WARLOCK"; MockState.playerLevel = 19
        assert(OS.IsQuickRideEligible() == false, "Lvl 19 Warlock must not be QR eligible")
        MockState.playerLevel = 60
        assert(OS.IsQuickRideEligible() == true and OS.Driver.SetAcceptQuickRides(true) == true)

        -- 3. Native wire rejects lvl 1/19 alt Quick Ride flags and accepts lvl 20+
        OS.AdapterHost.ClearSightings()
        local na = OS.AdapterHost.Get("native")
        na.HandleMessage("D~1~Orgrimmar~1454~452~638~40000~open~3~0~H~0.2.0~hi~~EU-PvE~1~WL:19", "CHANNEL", "Fake Alt", "OpenSummonH")
        na.HandleMessage("D~1~Orgrimmar~1454~452~638~40000~open~3~0~H~0.2.0~hi~~EU-PvE~1~WL:20", "CHANNEL", "Legit Lock", "OpenSummonH")
        local listOrg = OS.AdapterHost.GetDrivers("Orgrimmar", true, 0)
        assert(#listOrg == 2)
        for i = 1, #listOrg do
          if listOrg[i].key == "fake alt" then assert(listOrg[i].quickRide == false, "WL:19 must NOT count in QR pool") end
          if listOrg[i].key == "legit lock" then assert(listOrg[i].quickRide == true, "WL:20 MUST count in QR pool") end
        end

        -- 4. Driver rejects Quick Ride when opted out or bogus price, and 5s Accept -> Auto-Invite flow
        OS.MainWindow.Create()
        OS.Driver.Open("Orgrimmar", 40000, 3, "")
        OS.Driver.SetAcceptQuickRides(false)
        MockState.sentAddon = {}
        OS.Emit("RIDE_REQUEST", { id = "QrOffA", rider = "Buy A", rawRider = "Buy A", adapterId = "native", dest = "Orgrimmar", price = 20000, isQuickRide = true })
        assert(#OS.Driver.queue == 0, "Opted-out driver must decline Quick Ride")
        OS.Driver.SetAcceptQuickRides(true)
        OS.Emit("RIDE_REQUEST", { id = "QrBadP", rider = "Buy B", rawRider = "Buy B", adapterId = "native", dest = "Orgrimmar", price = 1234, isQuickRide = true })
        assert(#OS.Driver.queue == 0, "Driver must reject non-tier Quick Ride price")

        -- 4a. Quick Ride Auto-Invite gate & disabled hover tooltip
        assert(OS.Driver.SetAutoInvite(false) == true)
        assert(OS.db.driver.acceptQuickRides == false, "SetAutoInvite(false) must turn Quick Ride OFF")
        local okAiOff, errAiOff = OS.Driver.SetAcceptQuickRides(true)
        assert(not okAiOff and errAiOff == "auto_invite_off", "SetAcceptQuickRides(true) while autoInvite==false must return false, auto_invite_off")
        OS.MainWindow.RefreshDrive()
        OS.MainWindow.SyncCastButton()
        local dp13 = OS.MainWindow.panels.drive
        local mh13 = OS.MainWindow.miniHud
        assert(dp13.qrOptInBtn:IsEnabled() == false and dp13.qrOptInBtn._motionWhileDisabled == true, "Drive QR button must be disabled with SetMotionScriptsWhileDisabled(true)")
        assert(mh13.qrBtn:IsEnabled() == false and mh13.qrBtn._motionWhileDisabled == true, "MiniHUD QR button must be disabled with SetMotionScriptsWhileDisabled(true)")
        dp13.qrOptInBtn._scripts["OnEnter"](dp13.qrOptInBtn)
        assert(GameTooltip._lines[2] == "Auto-invite must be enabled", "Drive QR disabled hover tooltip mismatch: " .. tostring(GameTooltip._lines[2]))
        mh13.qrBtn._scripts["OnEnter"](mh13.qrBtn)
        assert(GameTooltip._lines[2] == "Auto-invite must be enabled", "MiniHUD QR disabled hover tooltip mismatch: " .. tostring(GameTooltip._lines[2]))
        assert(OS.Driver.SetAutoInvite(true) == true and OS.Driver.SetAcceptQuickRides(true) == true)

        -- 4b. Live GetShift().quickRide drops (combat + holdInCombat, AFK, seats==0, non-leader, queue>0, autoInvite==false) & deduplicated broadcast
        assert(OS.Driver.GetShift().quickRide == true, "Open eligible QR driver with empty queue must advertise quickRide=true")
        local bcastCalls, lastBcastQr = 0, nil
        local origBcast = OS.AdapterHost.BroadcastShift
        OS.AdapterHost.BroadcastShift = function(sh)
          bcastCalls = bcastCalls + 1
          lastBcastQr = sh and sh.quickRide
          return origBcast(sh)
        end
        OS.db.driver.holdInCombat = true
        MockState.combat = true
        OS.FireWowEvent("PLAYER_REGEN_DISABLED")
        assert(OS.Driver.state == "open" and OS.Driver.GetShift().quickRide == false, "holdInCombat combat must keep shift open but drop quickRide=false")
        assert(bcastCalls == 1 and lastBcastQr == false, "Combat availability drop must trigger BroadcastShift once with quickRide=false, got " .. bcastCalls)
        OS.FireWowEvent("PLAYER_REGEN_DISABLED")
        assert(bcastCalls == 1, "Repeated PLAYER_REGEN_DISABLED with unchanged availability must NOT re-broadcast")
        MockState.combat = false
        bcastCalls = 0
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        assert(OS.Driver.GetShift().quickRide == true and bcastCalls >= 1 and lastBcastQr == true, "Leaving combat must restore quickRide=true and broadcast")
        local postCombatCalls = bcastCalls
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        assert(bcastCalls == postCombatCalls, "Repeated PLAYER_REGEN_ENABLED must NOT spam broadcast")
        OS.db.driver.holdInCombat = false

        local prevAutoPause = OS.db.driver.autoPause
        OS.db.driver.autoPause = false
        MockState.time = MockState.time + 5
        MockState.sentAddon = {}
        bcastCalls = 0
        MockState.afk = true
        OS.FireWowEvent("PLAYER_FLAGS_CHANGED", "player")
        assert(OS.Driver.GetShift().quickRide == false and bcastCalls == 1 and lastBcastQr == false and #MockState.sentAddon > 0, "AFK must drop quickRide=false and broadcast immediately")
        OS.FireWowEvent("PLAYER_FLAGS_CHANGED", "player")
        assert(bcastCalls == 1, "Repeated AFK event must NOT spam broadcast")
        MockState.afk = false
        OS.FireWowEvent("PLAYER_FLAGS_CHANGED", "player")
        assert(OS.Driver.GetShift().quickRide == true and bcastCalls == 2 and lastBcastQr == true, "Clearing AFK must restore quickRide=true")
        OS.db.driver.autoPause = prevAutoPause
        OS.AdapterHost.BroadcastShift = origBcast

        OS.Driver.SetSeatsMode("manual")
        OS.Driver.SetSeats(0)
        assert(OS.Driver.GetShift().quickRide == false, "seats==0 must drop quickRide=false")
        OS.Driver.SetSeatsMode("auto")
        assert(OS.Driver.GetShift().quickRide == true, "Restoring seats>0 must restore quickRide=true")

        MockState.inGroup = true; MockState.isLeader = false; MockState.isAssist = false
        assert(OS.Driver.GetShift().quickRide == false, "Non-leader/non-assist must drop quickRide=false")
        MockState.inGroup = false; MockState.isLeader = true
        assert(OS.Driver.GetShift().quickRide == true)

        -- 4c. 5s Quick Ride Accept -> Auto-Invite (NO auto-invite before click; live countdown; golden CastButton only on Accept; busy safety net; 5s timeout)
        MockState.invited = {}
        MockState.sentAddon = {}
        OS.Emit("RIDE_REQUEST", { id = "QrGood", rider = "Buy C", rawRider = "Buy C", adapterId = "native", dest = "Orgrimmar", price = 15000, isQuickRide = true })
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].isQuickRide == true and OS.Driver.queue[1].price == 15000, "Opted-in driver must enqueue valid QR tier locked at 1g50s")
        assert(OS.Driver.queue[1].stage == "queued" and #MockState.invited == 0, "Quick Ride MUST NOT auto-invite before Driver clicks Accept")
        assert(OS.Driver.GetShift().quickRide == false and OS.Driver.HasPendingQuickRide() == true, "Active QR queue must drop quickRide=false and flag HasPendingQuickRide")
        local castBtn13 = MockState.frames["WildSummonsCastButton"]
        assert(castBtn13._osAccent == "gold" and castBtn13.text:GetText():find("Accept Quick Ride: Buy C %(5s%)", 1), "Golden CastButton must show 5s countdown: " .. tostring(castBtn13.text:GetText()))
        assert(mh13.stepBar.accent == "purple", "Driver MiniHUD StepBar must remain purple (not gold) during Quick Ride")
        MockState.time = MockState.time + 2
        OS.RunTickers()
        assert(castBtn13.text:GetText():find("%(3s%)", 1), "1s ticker must update countdown to 3s: " .. tostring(castBtn13.text:GetText()))

        -- Simultaneous/busy Quick Ride safety net sends N~busy without disabling QR
        MockState.sentAddon = {}
        OS.Emit("RIDE_REQUEST", { id = "QrBusy", rider = "Buy D", rawRider = "Buy D", adapterId = "native", dest = "Orgrimmar", price = 15000, isQuickRide = true })
        assert(#OS.Driver.queue == 1, "Second QR while queue>0 must not enqueue")
        local sawBusyDecline = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].msg == "N~1~QrBusy~busy" then sawBusyDecline = true end
        end
        assert(sawBusyDecline and OS.db.driver.acceptQuickRides == true, "Busy QR safety net must send N~busy without turning QR off")

        -- Clicking golden CastButton accepts & auto-invites, and flips CastButton back to purple
        castBtn13._scripts["PostClick"](castBtn13, "LeftButton", false)
        assert(OS.Driver.queue[1].stage == "invited" and MockState.invited[#MockState.invited] == "Buy C", "Clicking Accept must invite rider")
        assert(castBtn13._osAccent == "purple", "CastButton must flip back to purple immediately after Accept")
        OS.Driver.MarkDone("QrGood")

        -- 5s unaccepted timeout declines "timeout", turns QR OFF, and keeps normal shift OPEN
        MockState.sentAddon = {}
        OS.Emit("RIDE_REQUEST", { id = "QrDrop", rider = "Buy E", rawRider = "Buy E", adapterId = "native", dest = "Orgrimmar", price = 15000, isQuickRide = true })
        assert(#OS.Driver.queue == 1 and OS.Driver.HasPendingQuickRide() == true)
        MockState.time = MockState.time + 5.2
        OS.RunTickers()
        local sawTimeoutDecline = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].msg == "N~1~QrDrop~timeout" then sawTimeoutDecline = true end
        end
        assert(#OS.Driver.queue == 0 and sawTimeoutDecline, "5s unaccepted QR must remove entry and send N~timeout")
        assert(OS.db.driver.acceptQuickRides == false and OS.Driver.state == "open", "5s timeout must turn QR OFF while keeping normal shift OPEN")
        OS.Driver.Close()

        -- 5. GetQuickBookLocations: Golden QR tier on top, Blue Normal fallback ("No QR"), Wuber excluded from QR pool
        OS.AdapterHost.ClearSightings()
        for i = 1, 3 do
          na.HandleMessage("D~1~Orgrimmar~1454~452~638~30000~open~3~0~H~0.2.0~~~EU-PvE~1~WL:60", "CHANNEL", "OrgLock" .. i, "OpenSummonH")
        end
        OS.AdapterHost.ReportDriver("wuber", { name = "WubOnly", dest = "Everlook", price = 15000, state = "open", seats = 3, faction = "H", quickRide = true, driverClass = "WARLOCK", driverLevel = 60 })
        local locs, meta = OS.Rider.GetQuickBookLocations({})
        assert(#locs == 2 and meta.qrLocations == 1, "Expected 1 QR hub (Org) + 1 normal hub (Everlook)")
        assert(locs[1].key == "orgrimmar" and locs[1].qrAvailable == true and locs[1].qrPrice == 15000, "3 lvl 60 WL -> 1g 50s Golden QR")
        assert(locs[2].key == "everlook" and locs[2].qrAvailable == false and locs[2].canBookNormal == true, "Wuber-only hub must show No QR / Blue Normal")

        -- 6. QuickRideLocation TOCTOU abort, Fisher-Yates shuffle (max 5 tries), 6s backup timeout (no 8s resend, zero letDown), & timer disarm
        local okStale, errStale, newP = OS.Rider.QuickRideLocation("orgrimmar", 10000)
        assert(not okStale and errStale == "price_changed" and newP == 15000, "Must abort if QR price rose above clicked")
        local okQr = OS.Rider.QuickRideLocation("orgrimmar", 15000)
        assert(okQr == true and OS.Rider.active.isQuickRide == true and OS.Rider.active.price == 15000, "QR must lock 1g 50s")
        OS.Rider.Cancel()
        local okNoQr, errNoQr = OS.Rider.QuickRideLocation("everlook", 20000)
        assert(not okNoQr and errNoQr == "no_quickride", "Must return no_quickride for normal-only hub")

        -- Seed 6 QR drivers at Orgrimmar (tier 6-9 = 1g = 10000c), verify <=5 tries, 6s timeout, no resend, zero letDown writes, cache not mutated
        OS.AdapterHost.ClearSightings()
        OS.db.rider.letDown = {}
        for i = 1, 6 do
          na.HandleMessage("D~1~Orgrimmar~1454~452~638~30000~open~3~0~H~0.2.0~~~EU-PvE~1~WL:60", "CHANNEL", "PoolLock" .. i, "OpenSummonH")
        end
        local locsBefore = OS.Rider.GetQuickBookLocations({})
        local snapBefore = {}
        for i = 1, #locsBefore[1].qrDrivers do snapBefore[i] = locsBefore[1].qrDrivers[i].key end

        MockState.sentAddon = {}
        assert(OS.Rider.QuickRideLocation("orgrimmar", 10000) == true)
        -- Verify cached qrDrivers order was NOT mutated in place by Fisher-Yates shuffle
        for i = 1, #snapBefore do
          assert(locsBefore[1].qrDrivers[i].key == snapBefore[i], "QuickRideLocation must copy pool before Fisher-Yates shuffle")
        end
        -- Walk through all 5 sequential tries via 6s timeouts (no resend at 5s, stops after 5th try)
        local triedDrivers = { [OS.Rider.active.driverKey] = true }
        local tryCount = 1
        local prevId = OS.Rider.active.id
        MockState.time = MockState.time + 5.0
        OS.RunTickers()
        assert(OS.Rider.active and OS.Rider.active.id == prevId and OS.Rider.active.resent ~= true, "QR must NOT resend or timeout before 6s")
        for step = 2, 5 do
          MockState.time = MockState.time + (step == 2 and 1.2 or 6.2)
          OS.RunTickers()
          assert(OS.Rider.active ~= nil, "Expected QR fallback try #" .. step)
          assert(not triedDrivers[OS.Rider.active.driverKey], "Fallback must try a distinct driver on try #" .. step)
          triedDrivers[OS.Rider.active.driverKey] = true
          tryCount = tryCount + 1
        end
        assert(tryCount == 5, "QR must try up to 5 drivers")
        MockState.time = MockState.time + 6.2
        OS.RunTickers()
        assert(OS.Rider.active == nil, "QR must stop after 5 tries (never 6th)")
        assert(next(OS.db.rider.letDown) == nil, "QR timeouts must write ZERO letDown penalties")

        -- ENG-01 + M17: P, pre-A S~invited, and pre-A PARTY_INVITE_REQUEST keep 6s QR failover armed; A, S~ingroup, and GROUP_ROSTER_UPDATE disarm timeout
        assert(OS.Rider.QuickRideLocation("orgrimmar", 10000) == true)
        local actP = OS.Rider.active
        OS.Emit("RIDE_EVENT", { kind = "P", id = actP.id, from = actP.driver, pos = 1, eta = 15 })
        MockState.time = MockState.time + 8.0
        OS.RunTickers()
        assert(OS.Rider.active ~= nil and OS.Rider.active.id ~= actP.id and OS.Rider.active.driverKey ~= actP.driverKey,
          "ENG-01: P event must keep 6s QR timeout armed and fail over to next candidate")
        OS.Rider.Cancel()

        assert(OS.Rider.QuickRideLocation("orgrimmar", 10000) == true)
        local actPreS = OS.Rider.active
        OS.Emit("RIDE_EVENT", { kind = "S", id = actPreS.id, from = actPreS.driver, stage = "invited" })
        assert(OS.Rider.active.status == "requested", "M17: pre-A S~invited must NOT promote status to accepted")
        MockState.time = MockState.time + 8.0
        OS.RunTickers()
        assert(OS.Rider.active ~= nil and OS.Rider.active.id ~= actPreS.id,
          "M17: pre-A S~invited must keep 6s QR failover timer armed")
        OS.Rider.Cancel()

        assert(OS.Rider.QuickRideLocation("orgrimmar", 10000) == true)
        local actS = OS.Rider.active
        OS.Emit("RIDE_EVENT", { kind = "A", id = actS.id, from = actS.driver, price = 10000, eta = 15 })
        OS.Emit("RIDE_EVENT", { kind = "S", id = actS.id, from = actS.driver, stage = "invited" })
        MockState.time = MockState.time + 8.0
        OS.RunTickers()
        assert(OS.Rider.active and OS.Rider.active.id == actS.id, "Verified A + S event must disarm 6s QR timeout")
        OS.Rider.Cancel()

        assert(OS.Rider.QuickRideLocation("orgrimmar", 10000) == true)
        local actInv = OS.Rider.active
        MockState.popups["PARTY_INVITE"] = {}
        OS.FireWowEvent("PARTY_INVITE_REQUEST", actInv.driver)
        assert(OS.Rider.active.status == "requested" and OS.Rider.active.stage == "invited",
          "M17: pre-A PARTY_INVITE_REQUEST must auto-accept popup without killing failover before group join/A")
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = actInv.driver, connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        assert(OS.Rider.active.status == "accepted" and OS.Rider.active.stage == "ingroup",
          "GROUP_ROSTER_UPDATE with driver in party must promote status to accepted")
        MockState.time = MockState.time + 8.0
        OS.RunTickers()
        assert(OS.Rider.active and OS.Rider.active.id == actInv.id, "GROUP_ROSTER_UPDATE must disarm 6s QR timeout")
        MockState.inGroup = false
        MockState.groupMembers = {}
        OS.Rider.Cancel()

        -- ENG-01 normal ride: P cancels 8s resendTimer and extends timeout to QUEUE_TIMEOUT (150s)
        assert(OS.Rider.BookDriver({ name = "NormP Lock", dest = "Orgrimmar", price = 10000, state = "open", adapterId = "native" }) == true)
        local normP = OS.Rider.active
        MockState.sentAddon = {}
        OS.Emit("RIDE_EVENT", { kind = "P", id = normP.id, from = normP.driver, pos = 1, eta = 20 })
        MockState.time = MockState.time + 9.0
        OS.RunTickers()
        local extraR = 0
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].msg:sub(1, 4) == "R~1~" then extraR = extraR + 1 end
        end
        assert(OS.Rider.active and OS.Rider.active.id == normP.id and OS.Rider.active.resent ~= true and extraR == 0,
          "ENG-01: P event on normal ride must cancel 8s resendTimer with 0 extra R~1~")
        MockState.time = MockState.time + 32.0
        OS.RunTickers()
        assert(OS.Rider.active and OS.Rider.active.id == normP.id,
          "ENG-01: P event on normal ride must extend timeout past 40s to 150s QUEUE_TIMEOUT")
        MockState.time = MockState.time + 110.0
        OS.RunTickers()
        assert(OS.Rider.active == nil, "ENG-01: P event on normal ride must expire after 150s QUEUE_TIMEOUT")

        -- ENG-20: Dungeon/raid CheckArrival (Burning Steppes <-> Molten Core)
        local prevZone, prevSub = MockState.zone, MockState.subZone
        MockState.zone, MockState.subZone = "Mulgore", ""
        OS.AdapterHost.ReportDriver("native", { name = "MC RaidLock", dest = "Molten Core", price = 20000, state = "open", seats = 3, faction = "H" })
        assert(OS.Rider.BookDriver({ name = "MC RaidLock", dest = "Molten Core", price = 20000, state = "open", adapterId = "native" }) == true)
        local mcId = OS.Rider.active.id
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. mcId .. "~20000~10", "WHISPER", "MC RaidLock")
        OS.FireWowEvent("CONFIRM_SUMMON")
        OS.Rider.AcceptPendingSummon()
        assert(OS.Rider.active.stage == "summon_accepted")
        MockState.sentAddon = {}
        MockState.zone, MockState.subZone = "Burning Steppes", ""
        OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
        assert(OS.Rider.active.stage == "arrived" and OS.Rider.active.arrivalSent == true,
          "ENG-20: Landing in Burning Steppes must trigger Molten Core arrival")
        local landedSent = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "OPENSUM" and MockState.sentAddon[i].msg == ("L~1~" .. mcId) then landedSent = true; break end
        end
        assert(landedSent, "ENG-20: Molten Core arrival in Burning Steppes must send L~1~<id>")
        OS.Rider.Cancel()
        MockState.zone, MockState.subZone = prevZone, prevSub

        -- ENG-21: Quick Ride shuffle puts letDown-penalized drivers strictly AFTER clean drivers
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Clean QR", dest = "Orgrimmar", price = 10000, state = "open", seats = 2, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
        OS.AdapterHost.ReportDriver("native", { name = "Flaky QR", dest = "Orgrimmar", price = 10000, state = "open", seats = 2, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
        OS.db.rider.letDown[OS.Key("Flaky QR")] = OS.Epoch()
        for trial = 1, 8 do
          assert(OS.Rider.QuickRideLocation("orgrimmar", 20000) == true)
          assert(OS.Rider.active.driver == "Clean QR", "ENG-21: Clean QR driver must always precede letDown driver (trial " .. trial .. ")")
          if trial == 8 then
            local cleanId = OS.Rider.active.id
            OS.Emit("RIDE_EVENT", { kind = "N", id = cleanId, from = "Clean QR", reason = "busy" })
            assert(OS.Rider.active ~= nil and OS.Rider.active.driver == "Flaky QR", "ENG-21: Penalized QR driver must still serve as fallback")
          end
          OS.Rider.Cancel()
        end
        OS.db.rider.letDown = {}

        -- 7. Places.MiniMapPos covers all 106 catalog entries (0 missing!)
        local allP = OS.Places.All()
        assert(#allP >= 100)
        for i = 1, #allP do
          local ax, ay, ct = OS.Places.MiniMapPos(allP[i])
          assert(ax and ax >= 0 and ax <= 1 and ay and ay >= 0 and ay <= 1 and ct, "Missing MiniMapPos for " .. allP[i].key)
        end
        assert(OS.Places.MiniMapPos("completely unknown zzz") == nil, "Unknown string must return nil coords")

        -- 8. QuickBookMenu.ComputeClusters: BRM merges into 1 cluster, Org & Ratchet stay separate
        local function MockLoc(k, n)
          local ax, ay, ct = OS.Places.MiniMapPos(k)
          return { key = k, name = n, ax = ax, ay = ay, continent = ct, displayPrice = 15000, freeCount = 1 }
        end
        local cl, unm = OS.QuickBookMenu.ComputeClusters({
          MockLoc("blackrock spire", "Blackrock Spire"),
          MockLoc("blackrock depths", "Blackrock Depths"),
          MockLoc("molten core", "Molten Core"),
          MockLoc("thorium point", "Thorium Point"),
          MockLoc("flame crest", "Flame Crest"),
          MockLoc("orgrimmar", "Orgrimmar"),
          MockLoc("ratchet", "Ratchet"),
          { key = "customx", name = "CustomX", ax = nil, ay = nil, displayPrice = 0, freeCount = 0 },
        }, 462, 231)
        assert(#unm == 1 and unm[1].key == "customx", "Unmapped must route to unmapped list")
        assert(#cl == 3, "Expected 3 clusters (BRM + Org + Ratchet), got " .. #cl)

        -- 9. Ride tab 3-mode UI & WorldMapPins reset
        OS.MainWindow.Create()
        OS.MainWindow.SetRideMode("qb_list")
        assert(OS.MainWindow.rideMode == "qb_list" and OS.QuickBookMenu.listWrap:IsShown())
        OS.MainWindow.SetRideMode("qb_map")
        assert(OS.MainWindow.rideMode == "qb_map" and OS.QuickBookMenu.mapWrap:IsShown())
        OS.MainWindow.OpenDriversFiltered("Orgrimmar")
        assert(OS.MainWindow.rideMode == "drivers" and not OS.QuickBookMenu.listWrap:IsShown() and not OS.QuickBookMenu.mapWrap:IsShown())

        -- 10. QR-DYN-FREE: Two-Pool Free Choice 1, Local 10m Cooldown, Driver Shift-Aware Guard, Overcharge Guard & "Free" UI
        assert(OS.FormatMoney(0, "Free") == "Free" and OS.FormatMoney(0) == "Ask", "FormatMoney zeroLabel contract mismatch")

        -- 10a. Driver shift-aware QR price anti-spoof guard
        OS.Driver.Open("Orgrimmar", 40000, 3, "")
        OS.Driver.SetAcceptQuickRides(true)
        MockState.sentAddon = {}
        OS.Emit("RIDE_REQUEST", { id = "QrSpfZ", rider = "Spoof Free", rawRider = "Spoof Free", adapterId = "native", dest = "Orgrimmar", price = 0, isQuickRide = true })
        assert(#OS.Driver.queue == 0 and MockState.sentAddon[#MockState.sentAddon] and MockState.sentAddon[#MockState.sentAddon].msg == "N~1~QrSpfZ~price", "Paid shift must reject spoofed 0c Free QR with N~price")
        MockState.sentAddon = {}
        OS.Emit("RIDE_REQUEST", { id = "QrSpfS", rider = "Spoof Step", rawRider = "Spoof Step", adapterId = "native", dest = "Orgrimmar", price = 1500, isQuickRide = true })
        assert(#OS.Driver.queue == 0 and MockState.sentAddon[#MockState.sentAddon] and MockState.sentAddon[#MockState.sentAddon].msg == "N~1~QrSpfS~price", "Paid shift must reject non-10s QR price with N~price")
        OS.Emit("RIDE_REQUEST", { id = "QrTenS", rider = "Valid Floor", rawRider = "Valid Floor", adapterId = "native", dest = "Orgrimmar", price = 1000, isQuickRide = true })
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].price == 1000, "Paid shift must accept 10s (1000c) QR floor")
        OS.Driver.MarkDone("QrTenS")

        -- Free shift (price==0): accepts 0c Free QR (renders "Free" on CastButton), rejects >0c with N~price
        OS.Driver.Open("Orgrimmar", 0, 3, "")
        OS.Driver.SetAcceptQuickRides(true)
        MockState.sentAddon = {}
        OS.Emit("RIDE_REQUEST", { id = "QrFrHi", rider = "Over Bid", rawRider = "Over Bid", adapterId = "native", dest = "Orgrimmar", price = 10000, isQuickRide = true })
        assert(#OS.Driver.queue == 0 and MockState.sentAddon[#MockState.sentAddon] and MockState.sentAddon[#MockState.sentAddon].msg == "N~1~QrFrHi~price", "Free shift must reject >0c QR with N~price")
        OS.Emit("RIDE_REQUEST", { id = "QrFrOk", rider = "Free Rider", rawRider = "Free Rider", adapterId = "native", dest = "Orgrimmar", price = 0, isQuickRide = true })
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].price == 0, "Free shift must accept 0c Free QR")
        local castBtnF = MockState.frames["WildSummonsCastButton"]
        assert(castBtnF.sub and castBtnF.sub:GetText():find("Free", 1, true) and not castBtnF.sub:GetText():find("Ask", 1, true), "Free QR CastButton subtext must show Free (not Ask): " .. tostring(castBtnF.sub and castBtnF.sub:GetText()))
        OS.Driver.MarkDone("QrFrOk")
        OS.Driver.Close()

        -- 10b. Two-pool hub (2 paid 2g + 1 Free 0c) -> Choice 1 Free, UI shows "Free", fail sets local 10m cooldown with 0 channel blame & no silent gold charge
        OS.AdapterHost.ClearSightings()
        OS.db.rider.freeCooldown = {}
        OS.db.rider.letDown = {}
        na.HandleMessage("D~1~Orgrimmar~1454~452~638~20000~open~3~0~H~0.2.6~~~EU-PvE~1~WL:60", "CHANNEL", "PaidQrA", "OpenSummonH")
        na.HandleMessage("D~1~Orgrimmar~1454~452~638~20000~open~3~0~H~0.2.6~~~EU-PvE~1~WL:60", "CHANNEL", "PaidQrB", "OpenSummonH")
        na.HandleMessage("D~1~Orgrimmar~1454~452~638~0~open~3~0~H~0.2.6~~~EU-PvE~1~WL:60", "CHANNEL", "FreeQrA", "OpenSummonH")
        local locsTwo = OS.Rider.GetQuickBookLocations({})
        assert(#locsTwo == 1 and locsTwo[1].qrAvailable == true and locsTwo[1].qrPrice == 0 and locsTwo[1].qrIsFree == true and locsTwo[1].paidQrPrice == 20000, "Two-pool hub must present Choice 1 Free QR with paidQrPrice=20000")
        assert(#locsTwo[1].qrDrivers == 1 and locsTwo[1].qrDrivers[1].name == "FreeQrA", "Free QR pool must route ONLY to Free driver")

        OS.MainWindow.ShowTab("ride")
        OS.MainWindow.selectedLocationKey = "orgrimmar"
        OS.MainWindow.SetRideMode("qb_list")
        local qbm13 = OS.QuickBookMenu
        assert(qbm13.rows[1].priceTxt:GetText():find("Free", 1, true) and not qbm13.rows[1].priceTxt:GetText():find("Ask", 1, true), "qb_list Free QR row must display Free")
        assert(OS.MainWindow.panels.ride.rideActionBtn.text:GetText():find("Free", 1, true), "Ride CTA must display Free for 0c Free QR")
        OS.MainWindow.SetRideMode("qb_map")
        assert(qbm13.pins[1].ptxt:GetText():find("Free", 1, true) and not qbm13.pins[1].ptxt:GetText():find("Ask", 1, true), "qb_map pin must display Free")
        assert(qbm13.strip.line1:GetText():find("Free", 1, true) and not qbm13.strip.line1:GetText():find("Ask", 1, true), "qb_map strip line1 must display Free")

        -- Rider books Free QR -> Free driver declines -> local 10m cooldown, ZERO channel msgs, NO silent failover to paid driver, Browse List unaffected
        assert(OS.Rider.QuickRideLocation("orgrimmar", 0) == true)
        assert(OS.Rider.active and OS.Rider.active.driver == "FreeQrA" and OS.Rider.active.price == 0 and OS.Rider.active.isQuickRide == true)
        local freeReqId = OS.Rider.active.id
        MockState.sentAddon = {}
        MockState.sentChat = {}
        OS.Emit("RIDE_EVENT", { kind = "N", id = freeReqId, from = "FreeQrA", reason = "busy" })
        assert(OS.Rider.active == nil, "Failed Free QR must NOT silently book paid driver")
        assert(#MockState.sentChat == 0, "Local Free QR cooldown must emit ZERO chat blame messages")
        for i = 1, #MockState.sentAddon do
          assert(MockState.sentAddon[i].chatType ~= "CHANNEL", "Local Free QR cooldown must emit ZERO channel blame messages")
        end
        assert(type(OS.db.rider.freeCooldown["freeqra"]) == "number" and OS.db.rider.freeCooldown["freeqra"] > OS.Epoch(), "Failed Free QR must set local 10m freeCooldown")
        local locsPaid = OS.Rider.GetQuickBookLocations({})
        assert(locsPaid[1].qrIsFree == false and locsPaid[1].qrPrice == 20000, "After Free cooldown hub must switch to paid QR price (20000)")
        local browseList = OS.AdapterHost.GetDrivers("Orgrimmar", false)
        local foundFreeInBrowse = false
        for i = 1, #browseList do if browseList[i].key == "freeqra" then foundFreeInBrowse = true; break end end
        assert(foundFreeInBrowse, "Cooled-down Free driver MUST remain visible in Browse List")

        -- Cooldown expiry restores Free QR Choice 1 automatically
        MockState.epoch = MockState.epoch + 605
        local locsRestored = OS.Rider.GetQuickBookLocations({})
        assert(locsRestored[1].qrIsFree == true and locsRestored[1].qrPrice == 0, "Free driver must reappear in Choice 1 after 10m cooldown expires")

        -- 10c. Rider Free QR overcharge guard (rejects A > 0 on Free QR; normal 0="Ask" still accepts quote) + arrival skips Trade -> Step 5
        assert(OS.Rider.QuickRideLocation("orgrimmar", 0) == true)
        local ovId = OS.Rider.active.id
        OS.Emit("RIDE_EVENT", { kind = "A", id = ovId, from = "FreeQrA", price = 20000, eta = 10 })
        assert(OS.Rider.active == nil, "Rider must reject A with price > 0 on 0c Free QR")
        OS.db.rider.freeCooldown = {}
        OS.Emit("DRIVERS_CHANGED")

        assert(OS.Rider.BookDriver({ name = "Ask Normal", dest = "Orgrimmar", price = 0, state = "open", adapterId = "native" }) == true)
        local askId = OS.Rider.active.id
        OS.Emit("RIDE_EVENT", { kind = "A", id = askId, from = "Ask Normal", price = 50000, eta = 10 })
        assert(OS.Rider.active ~= nil and OS.Rider.active.price == 50000, "Normal 0=Ask ride must still accept driver price quote")
        OS.Rider.Cancel()

        -- Free QR arrival skips Trade straight to Step 5 and clears freeCooldown
        MockState.zone = "Mulgore"
        assert(OS.Rider.QuickRideLocation("orgrimmar", 0) == true)
        OS.db.rider.freeCooldown["freeqra"] = OS.Epoch() + 600
        OS.FireWowEvent("CONFIRM_SUMMON")
        OS.Rider.AcceptPendingSummon()
        MockState.zone = "Orgrimmar"
        OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
        assert(OS.Rider.active.stage == "arrived" and OS.Rider.NextButtonPlan().kind == "thanks", "Free QR arrival must skip Trade straight to thanks/Step 5")
        assert(OS.StepBar.RiderStep(OS.Rider.active) == 5, "Free QR arrival must map to Step 5")
        assert(OS.db.rider.freeCooldown["freeqra"] == nil, "Free QR arrival must clear freeCooldown entry")
        OS.Rider.EndRide()
        OS.MainWindow.frame:Hide()
      `,
        "Suite 13 4-Tier Golden Quick Ride Pool, Quick Book & Mini-Azeroth"
      );
    },
  },
  {
    name: "14. Drive Setup Redesign, Sole Mini HUD, Queue Drawer, Combat Lock & Auto Crew Sync",
    run() {
      const L = createLuaState();
      runLua(
        L,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        OS.MainWindow.Create()

        local dp = OS.MainWindow.panels.drive
        local sp = OS.MainWindow.panels.settings
        local mh = OS.MainWindow.miniHud
        local dr = mh.queueDrawer
        local castBtn = MockState.frames["WildSummonsCastButton"]

        -- 1. Pure Drive setup form: zero duplicate live/bloat controls, Seats moved to Settings
        assert(dp.startServiceBtn ~= nil and dp.currentLocBtn ~= nil and dp.wbSetupBtn ~= nil and dp.qrOptInBtn ~= nil)
        assert(dp.openBtn == nil and dp.pauseBtn == nil and dp.closeBtn == nil, "Drive must NOT have Available/Pause/Unavailable")
        assert(dp.seatsBox == nil and dp.seatsModeBtn == nil and dp.postAdBtn == nil and dp.queueRows == nil and dp.summonBayHint == nil)
        assert(dp.crewRows[1].togBtn == nil, "Crew rows must NOT have manual Tog button")
        assert(sp.seatsModeBtn ~= nil and sp.seatsBox ~= nil, "Seats Mode + Manual box must live in Settings")
        assert(OS.Driver.ToggleMyWindow == nil, "Dead ToggleMyWindow must be removed")

        -- 2. Current Location fills destination from WoW zone/subzone (and ignores empty zone)
        MockState.zone = "Riverglades"
        MockState.subZone = ""
        dp.currentLocBtn._scripts["OnClick"](dp.currentLocBtn)
        assert(dp.destBox:GetText() == "Riverglades" and OS.db.driver.dest == "Riverglades", "Current Location must set Riverglades")
        MockState.zone = ""
        dp.currentLocBtn._scripts["OnClick"](dp.currentLocBtn)
        assert(dp.destBox:GetText() == "Riverglades", "Empty zone must NOT overwrite existing Destination")

        -- 3. Invalid non-numeric price refused without opening free shift
        dp.priceBox:SetText("abc")
        dp.startServiceBtn._scripts["OnClick"](dp.startServiceBtn)
        assert(OS.Driver.state == "closed", "Invalid price must block Start Summon Service")

        -- 4. Start Summon Service hides Main Window & opens ONLY Mini HUD + CastButton (queue drawer hidden at 0)
        OS.MainWindow.ShowTab("drive")
        assert(OS.MainWindow.frame:IsShown() and dp.startServiceBtn.text:GetText() == "Start Summon Service")
        dp.priceBox:SetText("1g 50s")
        dp.noteBox:SetText("Fast lock")
        dp.startServiceBtn._scripts["OnClick"](dp.startServiceBtn)
        assert(OS.Driver.state == "open" and OS.db.driver.price == 15000)
        assert(not OS.MainWindow.frame:IsShown(), "Main frame must close on Start Summon Service")
        assert(mh:IsShown() and castBtn:IsShown(), "Mini HUD & CastButton must show")
        assert(not dr:IsShown(), "Queue drawer must stay hidden at 0 riders")

        -- 5. Setup during active shift keeps Mini HUD visible and switches CTA to Return to Mini HUD
        mh.setupBtn._scripts["OnClick"](mh.setupBtn)
        assert(OS.MainWindow.frame:IsShown() and OS.MainWindow.activeTab == "drive")
        assert(dp.startServiceBtn.text:GetText() == "Return to Mini HUD")
        assert(mh:IsShown() and castBtn:IsShown(), "Mini HUD + CastButton must remain visible while Setup is open")
        dp.noteBox:SetText("Updated note")
        dp.startServiceBtn._scripts["OnClick"](dp.startServiceBtn)
        assert(not OS.MainWindow.frame:IsShown() and OS.db.driver.note == "Updated note")

        -- 6. Auto Crew Sync: Friends online -> Guild online -> In Group -> DC'd offline (no fallthrough) + 20-char name
        MockState.friends["clickeralphalongname"] = { name = "Clickeralphalongname", connected = true }
        MockState.inGuild = true
        MockState.guildMembers = { { name = "Guildhelper-EU-PvE", online = true } }
        assert(OS.Driver.AddCrew("Clickeralphalongname") == true)
        assert(OS.Driver.AddCrew("Guildhelper") == true)
        assert(OS.Driver.AddCrew("Offlinealt") == true)
        -- BUG-CREW6-05: Duplicate check runs BEFORE cap of 3
        local dupOk, dupErr = OS.Driver.AddCrew("Clickeralphalongname")
        assert(not dupOk and dupErr == "duplicate", "BUG-CREW6-05: Duplicate crew at cap must return 'duplicate', got " .. tostring(dupErr))
        local capOk, capErr = OS.Driver.AddCrew("Fourthclicker")
        assert(not capOk and capErr == "max", "BUG-CREW6-05: New 4th crew must return 'max', got " .. tostring(capErr))
        local cl1 = OS.Driver.CrewList()
        assert(cl1[1].status == "online" and cl1[2].status == "online" and cl1[3].status == "offline", "Expected online/online/offline")
        OS.MainWindow.RefreshDrive()
        assert(dp.crewRows[1].text:GetText() == "Clickeralphalongname", "20-char name must NOT truncate to 10 chars")
        assert(dp.crewRows[1].statusBadge:GetText():find("Online", 1, true))

        -- Party join moves Clicker 1 to "group"; disconnect stays strictly "offline" even while on Friends list
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Clickeralphalongname", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        assert(OS.Driver.CrewList()[1].status == "group", "Connected group member must be 'group'")
        MockState.groupMembers[1].connected = false
        OS.FireWowEvent("UNIT_CONNECTION", "party1", false)
        assert(OS.Driver.CrewList()[1].status == "offline", "DC'd group member must be 'offline' (no Friends fallthrough)")
        MockState.inGroup = false
        MockState.groupMembers = {}
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")

        -- 7. Queue drawer shows on 1+ riders, supports 4+ via scroll, keeps Done/Trade/Kick/Block
        local qIds = { "QRowAA", "QRowBB", "QRowCC", "QRowDD" }
        for i = 1, 4 do
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~" .. qIds[i] .. "~Riverglades~15000~0~0~0.2.0", "WHISPER", "Rider" .. i)
        end
        assert(dr:IsShown() and dr.rows[1]:IsShown() and dr.rows[3]:IsShown(), "Drawer must show 3 visible rows")
        assert(dr.moreLabel:IsShown() and dr.moreLabel:GetText():find("1-3 of 4", 1, true))
        dr._scripts["OnMouseWheel"](dr, -1)
        assert(OS.MainWindow.queueScrollOffset == 1 and dr.rows[3].reqId == "QRowDD", "Scroll wheel must reach rider #4")
        assert(dr.rows[1].btn1.text:GetText() == "Invite" and dr.rows[1].btn2.text:GetText() == "Whisper" and dr.rows[1].btn3.text:GetText() == "Decline")

        -- 8. Combat lockdown keeps non-secure Mini HUD/Queue Drawer live, uses overlay, re-syncs cleanly after combat
        MockState.combat = true
        OS.FireWowEvent("PLAYER_REGEN_DISABLED")
        assert(castBtn.combatLabel:IsShown(), "Combat overlay must show during combat")
        assert(OS.MainWindow.castButtonDirty == true, "Combat must flag castButtonDirty")
        MockState.shards = 2
        OS.Emit("DRIVER_CHANGED")
        assert(mh.shardsText:GetText():find("2 Shards", 1, true), "Mini HUD shards must still update during combat")
        MockState.combat = false
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        assert(not castBtn.combatLabel:IsShown() and OS.MainWindow.castButtonDirty == false, "Exit combat must clear overlay & resync")

        -- 9. Stop Service hides Mini HUD, Queue Drawer, and CastButton
        mh.stopBtn._scripts["OnClick"](mh.stopBtn)
        assert(OS.Driver.state == "closed" and OS.MainWindow.forceMiniHud == nil)
        assert(not mh:IsShown() and not dr:IsShown() and not castBtn:IsShown(), "Stop Service must hide Mini HUD, Drawer, and CastButton")

        -- 10. BUG-CREW5-01: Combat exit drops stale paused beacons and sends only open
        OS.ChannelOutbox.Reset()
        OS.Driver.Open("Riverglades", 15000, 3, "")
        MockState.time = MockState.time + 5
        OS.ChannelOutbox.Reset()
        MockState.sentAddon = {}
        MockState.combat = true
        OS.FireWowEvent("PLAYER_REGEN_DISABLED")
        assert(OS.Driver.state == "paused" and OS.Driver.pauseReason == "combat", "BUG-CREW5-01: Entering combat must auto-pause")
        assert(#MockState.sentAddon == 0, "BUG-CREW5-01: Restricted combat must hold beacons in outbox")
        MockState.sentAddon = {}
        MockState.combat = false
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        assert(OS.Driver.state == "open", "BUG-CREW5-01: Exiting combat must resume open")
        local sawPausedExit, sawOpenExit = false, false
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i].msg or ""
          if m:find("~paused~", 1, true) then sawPausedExit = true end
          if m:find("~open~", 1, true) then sawOpenExit = true end
        end
        assert(not sawPausedExit and sawOpenExit, "BUG-CREW5-01: Combat exit must drain 0 stale paused beacons and broadcast open")
        OS.Driver.Close()

        -- 11. BUG-CREW6-02: QueueDrawer Block sends N~1~<id>~blocked before deleting row
        OS.db.driver.autoInvite = false
        OS.Driver.Open("Riverglades", 15000, 3, "")
        MockState.sentAddon = {}
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~BlkReg~Riverglades~15000~~0.2.6~", "WHISPER", "Block Target")
        assert(dr:IsShown() and dr.rows[1]:IsShown() and dr.rows[1].btn3.text:GetText() == "Block", "BUG-CREW6-02: Expected Block button on queued row")
        dr.rows[1].btn3._scripts["OnClick"](dr.rows[1].btn3)
        assert(#OS.Driver.queue == 0 and OS.Block.IsBlocked("Block Target", "rider"), "BUG-CREW6-02: QueueDrawer Block must remove and block rider")
        local sentBlockedN = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "OPENSUM" and MockState.sentAddon[i].msg == "N~1~BlkReg~blocked" then sentBlockedN = true; break end
        end
        assert(sentBlockedN, "BUG-CREW6-02: QueueDrawer Block must send N~1~BlkReg~blocked before deleting queue entry")
        OS.Block.Remove("Block Target")
        OS.Driver.Close()
        OS.db.driver.autoInvite = true
      `,
        "Suite 14 Drive Setup Redesign, Mini HUD, Queue Drawer & Auto Crew Sync"
      );
    },
  },
  {
    name: "15. Wuber Discovery, Ride Bounty, Official 947 Map, Connection Health, Test Mode & StepBar",
    run() {
      // 15a. Wuber discovery: no self-echo Q lock, WuberHelperData.made freshness, f[27] slot hop, K~ gossip & W~ bounty
      const L1 = createLuaState(`
        WildSummonsDB = {
          schemaVersion = 2,
          stats = {
            wuberLiveChannel = {
              ["EU-PvE|H"] = { name = "WuberRideH", slot = 1, ts = 1735400000 },
            },
          },
        }
        WuberHelperData = {
          servers = { [4454] = "EU-PvE" },
          channels = {
            ["EU-PvE"] = {
              Horde = {
                live = { channel = "WuberRouteH", made = 1735500000 },
                drivers = { "Seeded Lock" },
              },
            },
          },
        }
      `);
      runLua(
        L1,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        local wb = OS.AdapterHost.Get("wuber")
        assert(wb.ActiveChannelName() == "WuberRouteH", "Fresher WuberHelperData.made must beat stale saved WuberRideH, got " .. tostring(wb.ActiveChannelName()))
        assert(wb.ReachFacts().locked == false, "Startup without peer traffic must stay unlocked")

        -- Self-echo Q/D on CHANNEL must update lastOwnEchoAt without locking channel
        wb.HandleMessage("Q~1~1~~~~~~2.9.31", "CHANNEL", "Test Warlock", "WuberRouteH")
        assert(wb.ReachFacts().locked == false, "Self-echo Q must NEVER lock channel")
        assert(wb.ReachFacts().lastOwnEchoAt > 0, "Self-echo Q must record lastOwnEchoAt")

        -- K~ gossip queues valid fresh targets (<10m), drops >=10m and self, sends whispered Q without listing unconfirmed driver
        MockState.sentAddon = {}
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~GossipLock:2~StaleGossip:12~Test Warlock:1", "WHISPER", "Peer Source")
        assert(#OS.AdapterHost.GetDrivers() == 0, "Unconfirmed K~ gossip target must NOT list as driver before answering D")
        wb:WhisperDiscoveryRound(true)
        MockState.time = MockState.time + 2
        OS.RunTickers()
        local sawGossipQ, sawStaleQ, sawSelfQ = false, false, false
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "WUBER" and m.chatType == "WHISPER" and m.msg:sub(1, 4) == "Q~1~" then
            if m.target == "GossipLock" then sawGossipQ = true end
            if m.target == "StaleGossip" then sawStaleQ = true end
            if m.target == "Test Warlock" then sawSelfQ = true end
          end
        end
        assert(sawGossipQ and not sawStaleQ and not sawSelfQ, "K~ gossip must whisper Q only to fresh non-self targets")

        -- W~ bounty RX validation (cross-faction dropped, valid same-faction & cancel counted in rx) & TX
        local wDrop0, wRx0 = wb:Stats().dropped, wb:Stats().rx
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "W~1~Everlook~20000~A~25", "CHANNEL", "Ally Rider")
        assert(wb:Stats().dropped == wDrop0 + 1, "Cross-faction W~ bounty must increment dropped")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "W~1~Everlook~20000~H~25", "CHANNEL", "Bounty Rider")
        assert(wb:Stats().rx > wRx0 and wb:Stats().dropped == wDrop0 + 1, "Valid same-faction W~ bounty must be accepted")
        local wRx1 = wb:Stats().rx
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "W~1~Everlook~0~H~1", "WHISPER", "Bounty Rider")
        assert(wb:Stats().rx > wRx1 and wb:Stats().dropped == wDrop0 + 1, "Valid W~ cancel (copper=0) must be accepted")

        -- Seed a known Wuber driver, then TX bounty via BroadcastBounty
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~Kargath~1427~500~500~50000~summon~open~1~3~H~2.9.31~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Known Wub")
        MockState.sentAddon = {}
        local okTx = wb:BroadcastBounty("Kargath", 15000, 20)
        assert(okTx == true)
        local sawChanW, sawWhispW = false, false
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "WUBER" and m.msg == "W~1~Kargath~15000~H~20" then
            if m.chatType == "CHANNEL" then sawChanW = true
            elseif m.chatType == "WHISPER" and m.target == "Known Wub" then sawWhispW = true end
          end
        end
        assert(sawChanW and sawWhispW, "BroadcastBounty must send W~ on channel and whisper known drivers")
      `,
        "15a Wuber discovery, K~ gossip & W~ bounty"
      );
      checkAndReleaseStates("15a");

      // 15b. f[27] slot hop to WuberRouteH (slot 6) on fresh client starting on WuberRideH
      const L2 = createLuaState();
      runLua(
        L2,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local wb = OS.AdapterHost.Get("wuber")
        assert(wb.ActiveChannelName() == "WuberRideH" and wb.ReachFacts().locked == false)

        local f = {}
        for i = 1, 35 do f[i] = "" end
        f[1] = "Orgrimmar"; f[5] = "50000"; f[7] = "open"; f[10] = "H"; f[11] = "2.9.31"; f[27] = "6"
        -- Single whisper f[27] must NOT hijack unlocked client (ENV-B1 quorum >= 3); 3 distinct whispers hop cleanly
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(f, "~"), "WHISPER", "Voice Driver 1")
        assert(wb.ActiveChannelName() == "WuberRideH" and wb.ReachFacts().locked == false, "Single whisper f[27] must NOT hop")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(f, "~"), "WHISPER", "Voice Driver 2")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(f, "~"), "WHISPER", "Voice Driver 3")
        assert(wb.ActiveChannelName() == "WuberRouteH" and wb.ReachFacts().locked == false, "Quorum 3 f[27]=6 must hop to WuberRouteH without locking before channel peer traffic")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Route Peer", nil, nil, nil, "WuberRouteH")
        assert(wb.ReachFacts().locked == false, "Lone channel Q must NOT lock hopped slot")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Route Peer 2", nil, nil, nil, "WuberRouteH")
        assert(wb.ActiveChannelName() == "WuberRouteH" and wb.ReachFacts().locked == true, "2 distinct channel peers on WuberRouteH must lock the hopped slot")
      `,
        "15b Wuber f[27] slot hop"
      );
      checkAndReleaseStates("15b");

      // 15c. Ride Request bounty lifecycle + auto-cancel + UI + Official 947 Map + ConnectionHealth/RunFix + TestMode + StepBar
      const L3 = createLuaState();
      runLua(
        L3,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        OS.MainWindow.Create()

        -- 1. Ride Request bounty: RequestRideBounty / GetRideBounty / CancelRideBounty / auto-cancel
        MockState.sentAddon = {}
        local okB, bObj = OS.Rider.RequestRideBounty("Everlook", 25000)
        assert(okB and bObj.place == "Everlook" and bObj.copper == 25000)
        assert(OS.Rider.GetRideBounty().place == "Everlook")
        local sawBountyTx = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 13) == "W~1~Everlook~" then
            sawBountyTx = true
          end
        end
        assert(sawBountyTx, "RequestRideBounty must broadcast W~")

        -- Open driver serving requested hub auto-cancels bounty
        MockState.sentAddon = {}
        OS.AdapterHost.ReportDriver("native", { name = "Ever Lock", dest = "Everlook", price = 20000, state = "open", seats = 2, faction = "H" })
        MockState.time = MockState.time + 2
        OS.RunTickers()
        assert(OS.Rider.GetRideBounty() == nil, "Open driver for requested hub must auto-cancel bounty")
        local sawCancelTx = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg == "W~1~Everlook~0~H~1" then
            sawCancelTx = true
          end
        end
        assert(sawCancelTx, "Auto-cancel must emit W~ copper=0 cancel")

        -- Manual CancelRideBounty & auto-cancel on booking
        MockState.epoch = MockState.epoch + 65
        assert(OS.Rider.RequestRideBounty("Gadgetzan", 10000) == true)
        assert(OS.Rider.CancelRideBounty("cancel") == true and OS.Rider.GetRideBounty() == nil)
        MockState.epoch = MockState.epoch + 65
        OS.AdapterHost.ReportDriver("native", { name = "Tan Lock", dest = "Gadgetzan", price = 15000, state = "paused", faction = "H" })
        assert(OS.Rider.RequestRideBounty("Gadgetzan", 10000) == true)
        OS.AdapterHost.ReportDriver("native", { name = "Tan Book", dest = "Gadgetzan", price = 15000, state = "busy", faction = "H" })
        assert(OS.Rider.BookDriver({ name = "Tan Book", dest = "Gadgetzan", price = 15000, state = "busy", adapterId = "native" }) == true)
        assert(OS.Rider.GetRideBounty() == nil, "Booking a driver must auto-cancel active bounty")
        OS.Rider.Cancel()
        OS.AdapterHost.ClearSightings()

        -- 2. Official WoW Azeroth mapID = 947 tile loader + fallback + cropped UV projection
        local QBM = OS.QuickBookMenu
        assert(QBM.LoadOfficialMap() == false and QBM.officialMapLoaded == false and QBM.usingOfficialMap == nil, "Must fall back to native rockBg when art layers unavailable")
        assert(QBM.fallbackMapTex:IsShown(), "Fallback texture must show when art layers missing")

        MockState.mapArtLayers = {
          [947] = { { layerWidth = 1002, layerHeight = 668, tileWidth = 256, tileHeight = 256 } },
        }
        MockState.mapArtTextures = {
          [947] = { 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112 },
        }
        assert(QBM.LoadOfficialMap() == true and QBM.officialMapLoaded == true, "Must load official 947 art tiles")
        assert(not QBM.fallbackMapTex:IsShown(), "Fallback texture must hide when official map loaded")
        assert(#QBM.mapTiles == 12 and QBM.mapTiles[1]:IsShown(), "Expected 12 cropped map tiles")
        assert(QBM.canvas._clipsChildren == true, "Map canvas must set SetClipsChildren(true)")
        assert(QBM.mapTiles[1]._texCoord ~= nil, "Edge tiles must apply SetTexCoord crop")

        local cx, cy = QBM.ProjectToCroppedAzeroth(947, 0.50, 0.49)
        assert(math.abs(cx - 0.5) < 0.001 and math.abs(cy - 0.5) < 0.001, "947 direct crop projection mismatch")
        MockState.worldPosFn = function(mid, pos) return 1, { x = 100, y = 200 } end
        MockState.mapPosFn = function(cid, wpos, target)
          return target, { GetXY = function() return 0.50, 0.49 end }
        end
        local zx, zy = QBM.ProjectToCroppedAzeroth(1454, 0.45, 0.64)
        assert(math.abs(zx - 0.5) < 0.001 and math.abs(zy - 0.5) < 0.001, "Zone->947 world projection mismatch")
        assert(QBM.ProjectToCroppedAzeroth(1454, 0, 0) == nil, "0,0 must project nil")

        -- 3. Ride tab cleanup, 3-choice landing, top List|Map|Quick Ride bar, idle banner hidden
        local rp = OS.MainWindow.panels.ride
        assert(rp.maxPriceBox == nil and rp.openOnlyBtn == nil and rp.gapsLabel == nil, "Removed Ride bloat controls must stay nil")
        assert(rp.qbBtn == nil and rp.mapBtn == nil, "Top Quick Ride / Map buttons must be removed")
        assert(rp.banner.acceptInvBtn == nil and rp.banner.acceptSumBtn == nil and rp.banner.tradeBtn == nil and rp.banner.leaveBtn == nil)
        assert(QBM.topBar == nil, "Old QBM.topBar must be removed in favor of 3 full-width Ride buttons")
        OS.MainWindow.ShowTab("ride")
        assert(OS.MainWindow.rideMode == "choose", "Fresh login Ride tab must start on 3-choice landing")
        assert(rp.chooseWrap:IsShown() and not rp.banner:IsShown() and not rp.filterCard:IsShown() and not rp.rideActionBtn:IsShown())
        assert(rp.modeListBtn:IsShown() and rp.modeMapBtn:IsShown() and rp.modeQuickBtn:IsShown())
        rp.modeListBtn._scripts["OnClick"](rp.modeListBtn)
        assert(OS.MainWindow.rideMode == "drivers" and not rp.chooseWrap:IsShown() and not rp.banner:IsShown())
        assert(not rp.countLabel:GetText():find("Zero%-VIP sort"), "Must remove (Zero-VIP sort) suffix")
        assert(rp.pingBtn.text:GetText() == "Refresh", "Ping button must be renamed to Refresh")
        assert(rp.rideActionBtn.text:GetText() == "Quick Ride Summons", "Idle bottom CTA must say Quick Ride Summons")
        rp.rideActionBtn._scripts["OnClick"](rp.rideActionBtn)
        assert(OS.MainWindow.rideMode == "qb_list" and QBM.listWrap:IsShown(), "Clicking Quick Ride Summons must open Quick Ride list")
        -- Hover trap regression: hovering -> HideAll() -> SetRideMode("qb_list") must NOT leave screen blank
        QBM.hovering = true
        QBM.HideAll()
        assert(QBM.hovering == false and QBM.dirty == false, "HideAll must reset hovering and dirty")
        OS.MainWindow.SetRideMode("qb_list")
        assert(QBM.listWrap:IsShown(), "Returning to qb_list after HideAll must show listWrap")
        rp.modeMapBtn._scripts["OnClick"](rp.modeMapBtn)
        assert(OS.MainWindow.rideMode == "qb_map" and QBM.mapWrap:IsShown())
        -- Mini-Map pin combined OnEnter/OnLeave keeps hover animation
        QBM.pins[1]._scripts["OnEnter"](QBM.pins[1])
        assert(QBM.pins[1]._hoverGoal == 1, "Mini-Map pin OnEnter must trigger hover glow animation")
        QBM.pins[1]._scripts["OnLeave"](QBM.pins[1])
        assert(QBM.pins[1]._hoverGoal == 0, "Mini-Map pin OnLeave must reverse hover glow animation")
        rp.modeListBtn._scripts["OnClick"](rp.modeListBtn)
        assert(OS.MainWindow.rideMode == "drivers")

        -- 4. Header Connection icon (green/orange/red) + WildSummonsReachModal per-row Fix + RunFix
        local connBtn = OS.MainWindow.connBtn
        assert(connBtn ~= nil, "Header UI.connBtn must exist")
        -- Initially loading ("..") because no peers heard yet
        OS.MainWindow.RefreshConnectionBadge()
        assert(connBtn.text:GetText() == "..", "Expected '..' orange loading badge, got " .. connBtn.text:GetText())

        -- Disable all 4 networks -> red "!" error badge + modal Fix button
        OS.AdapterHost.SetEnabled("native", false)
        OS.AdapterHost.SetEnabled("wuber", false)
        OS.AdapterHost.SetEnabled("wyft", false)
        OS.AdapterHost.SetEnabled("sumunion", false)
        OS.MainWindow.RefreshConnectionBadge()
        assert(connBtn.text:GetText() == "!", "Disabled nets must show red '!' badge")
        OS.MainWindow.ToggleReachModal()
        local modal = OS.MainWindow.reachModal
        assert(modal ~= nil and modal:IsShown() and modal.rows[1].fixBtn:IsShown(), "Reach modal must show per-row Fix button")
        assert(OS.AdapterHost.RunFix({ kind = "enable_nets", target = "all" }) == true)
        assert(OS.AdapterHost.IsEnabled("native") and OS.AdapterHost.IsEnabled("wuber") and OS.AdapterHost.IsEnabled("wyft") and OS.AdapterHost.IsEnabled("sumunion"), "RunFix enable_nets must enable all 4 adapters")

        -- Leave Wuber channel -> join fix; low driver price -> price1g fix
        local wId = MockState.channels["WuberRideH"]
        MockState.channels["WuberRideH"] = nil
        if wId then MockState.channelById[wId] = nil end
        assert(OS.AdapterHost.RunFix({ kind = "join", target = "WuberRideH" }) == true)
        assert(MockState.channels["WuberRideH"] ~= nil, "RunFix join must join WuberRideH")
        OS.Driver.Open("Orgrimmar", 5000, 3, "")
        local hLow = OS.AdapterHost.ConnectionHealth()
        assert(hLow.level == "error" and hLow.primaryFix.kind == "price1g", "Low price must surface price1g fix")
        assert(OS.AdapterHost.RunFix(hLow.primaryFix) == true and OS.Driver.GetShift().price == 10000, "RunFix price1g must raise price to 1g")
        OS.Driver.Close()

        -- Peer Wuber + Wyft beacons lock both channels + add driver sighting -> green "OK" badge
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~Orgrimmar~1454~452~638~50000~summon~open~1~3~H~2.9.31~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Live Peer")
        local yId15 = MockState.channels["WyftRideH"]
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~Orgrimmar~1454~452~638~50000~summon~open~1~3~H~1.0.10~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Live Wyft Peer", "", "", yId15, tostring(yId15) .. ". WyftRideH")
        OS.MainWindow.RefreshConnectionBadge()
        assert(connBtn.text:GetText() == "OK", "Live sighting must show green 'OK' badge, got " .. connBtn.text:GetText())
        modal:Hide()
        OS.AdapterHost.ClearSightings()

        -- 5. Test Mode: zero outbound traffic, synthetic drivers across 5 hubs, simulated rider & driver, clean wipe
        MockState.sentAddon, MockState.sentChat, MockState.joinedAttempts, MockState.invited, MockState.initiatedTrade = {}, {}, {}, {}, {}
        local sp = OS.MainWindow.panels.settings
        assert(sp.testModeBtn ~= nil, "Settings must include testModeBtn")
        sp.testModeBtn._scripts["OnClick"](sp.testModeBtn)
        assert(OS.IsTestMode() == true, "Clicking testModeBtn must enable Test Mode")
        assert(OS.MainWindow.testBadge:IsShown(), "Header [TEST] badge must show")
        local tmDrivers = OS.AdapterHost.GetDrivers("", true, 0)
        local tmHubs = {}
        for i = 1, #tmDrivers do tmHubs[tmDrivers[i].destKey or tmDrivers[i].dest] = true end
        local hubCount = 0
        for _ in pairs(tmHubs) do hubCount = hubCount + 1 end
        assert(#tmDrivers >= 6 and hubCount == 5, "Expected >=6 synthetic drivers across 5 hubs, got " .. #tmDrivers .. " across " .. hubCount)

        -- Zero outbound calls during Test Mode Ping, Bounty, Rider QuickRide, Driver Open/Invite/Trade
        OS.AdapterHost.PingAll(true)
        assert(OS.Rider.RequestRideBounty("Everlook", 20000) == true)
        OS.Rider.CancelRideBounty("cancel")
        assert(OS.Rider.QuickRideLocation("orgrimmar", 15000) == true)
        assert(OS.Rider.active and OS.Rider.active._testMode == true)
        assert(OS.TestMode.SimulateAccept() == true and OS.Rider.active.stage == "ingroup")
        assert(OS.TestMode.SimulateSummon() == true and OS.Rider.active.stage == "summon_accepted")
        assert(OS.TestMode.SimulateTrade() == true and OS.Rider.active.stage == "paid")

        OS.Driver.Open("Orgrimmar", 15000, 3, "")
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1]._testMode == true, "Test Mode Driver.Open must seed synthetic Test Rider")
        local tmReqId = OS.Driver.queue[1].id
        assert(OS.Driver.OnInviteClicked(tmReqId) == true)
        assert(#MockState.sentAddon == 0 and #MockState.sentChat == 0 and #MockState.joinedAttempts == 0 and #MockState.invited == 0 and #MockState.initiatedTrade == 0,
          "Test Mode MUST produce ZERO outbound addon/chat/join/invite/trade calls")
        OS.Driver.Close()

        sp.testModeBtn._scripts["OnClick"](sp.testModeBtn)
        assert(OS.IsTestMode() == false, "Clicking testModeBtn again must disable Test Mode")
        assert(not OS.MainWindow.testBadge:IsShown(), "Header [TEST] badge must hide on disable")
        assert(#OS.AdapterHost.GetDrivers("", true, 0) == 0, "Disabling Test Mode must wipe synthetic drivers")
        assert(OS.Rider.active == nil, "Disabling Test Mode must wipe synthetic active ride")

        -- 6. OS.StepBar: Rider 5-step + Driver 5-step progression + b.stepBar + mh.stepBar
        local SB = OS.StepBar
        local rs2, _ = SB.RiderStep({ stage = "ingroup", price = 50000 })
        local rs3, _ = SB.RiderStep({ stage = "summon_accepted", price = 50000 })
        local rs4, _ = SB.RiderStep({ stage = "arrived", price = 50000 })
        local rs5Free, capFree = SB.RiderStep({ stage = "arrived", price = 0 })
        assert(rs2 == 2 and rs3 == 3 and rs4 == 4 and rs5Free == 5 and capFree:find("Free ride", 1, true), "RiderStep mapping mismatch")

        local ds2, _ = SB.DriverStep({ id = "AaBbCc", stage = "invited", price = 50000 }, nil)
        local ds3, _ = SB.DriverStep({ id = "AaBbCc", stage = "joined", price = 50000 }, nil)
        local ds4, _ = SB.DriverStep({ id = "AaBbCc", stage = "arrived", price = 50000 }, { open = true, reqId = "AaBbCc" })
        local ds5Free, _ = SB.DriverStep({ id = "AaBbCc", stage = "arrived", price = 0 }, nil)
        assert(ds2 == 2 and ds3 == 3 and ds4 == 4 and ds5Free == 5, "DriverStep mapping mismatch")

        -- Mounted b.stepBar & mh.stepBar (182px MiniHud, 452px Settings)
        OS.AdapterHost.ReportDriver("native", { name = "Step Lock", dest = "Orgrimmar", price = 50000, state = "open", seats = 2, faction = "H" })
        OS.Rider.BookDriver({ name = "Step Lock", dest = "Orgrimmar", price = 50000, state = "open", adapterId = "native" })
        OS.MainWindow.ShowTab("ride")
        assert(rp.banner.stepBar ~= nil and rp.banner.stepBar:IsShown() and rp.banner.stepBar.currentStep == 1, "b.stepBar must render active ride step")
        OS.Rider.Cancel()

        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~SbTest~Orgrimmar~50000~0~0~0.2.0", "WHISPER", "Step Rider")
        local mh = OS.MainWindow.miniHud
        assert(mh:GetWidth() == 416 and mh:GetHeight() == 214 and mh.stepBar ~= nil and mh.stepBar:IsShown(), "MiniHud must be 416x214 with mh.stepBar")
        assert(MockState.frames["WildSummonsCastButton"]:GetWidth() == 416 and MockState.frames["WildSummonsCastButton"]:GetHeight() == 66, "CastButton must be 416x66")
        assert(mh.stepBar.currentStep >= 1, "mh.stepBar must reflect active queue step")
        OS.Driver.Close()

        assert(sp.testModeBtn ~= nil, "Settings must include testModeBtn")

        -- 7. Wave 2 fixes + WorldMapPins offset/OpenMapAPI/no-seats-badge/glow + Big CTA glow hover (NO square rim)
        assert(rp.rideActionBtn._osGlowReady == true and rp.rideActionBtn._osHoverRim == nil, "Quick Ride Summons must glow with NO square outer rim")
        assert(OS.MainWindow.panels.drive.startServiceBtn._osGlowReady == true and OS.MainWindow.panels.drive.startServiceBtn._osHoverRim == nil, "Start Summon Service must glow with NO square outer rim")
        assert(MockState.frames["WildSummonsCastButton"]._osGlowReady == true and MockState.frames["WildSummonsCastButton"]._osHoverRim == nil, "Mini HUD 1-button must glow with NO square outer rim")

        -- Driver.AcceptById auto-invites when pending; Rider auto-accepts authorized PARTY_INVITE_REQUEST
        OS.db.driver.autoInvite = false
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        MockState.invited = {}
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~AccInv~Orgrimmar~50000~0~0~0.2.0", "WHISPER", "Auto Rider")
        assert(OS.Driver.queue[1] and OS.Driver.queue[1].status == "pending")
        assert(OS.Driver.AcceptById("AccInv") == true)
        assert(OS.Driver.queue[1].stage == "invited" and MockState.invited[#MockState.invited] == "Auto Rider", "Manual AcceptById must auto-invite")
        OS.Driver.Close()
        OS.db.driver.autoInvite = true

        OS.AdapterHost.ReportDriver("native", { name = "Auto Lock", dest = "Orgrimmar", price = 50000, state = "open", seats = 2, faction = "H" })
        assert(OS.Rider.BookDriver({ name = "Auto Lock", dest = "Orgrimmar", price = 50000, state = "open", adapterId = "native" }) == true)
        MockState.popups["PARTY_INVITE"] = {}
        OS.FireWowEvent("PARTY_INVITE_REQUEST", "Random Guy")
        assert(MockState.popups["PARTY_INVITE"].inviteAccepted == nil, "Unauthorized invite must NOT auto-accept")
        OS.FireWowEvent("PARTY_INVITE_REQUEST", "Auto Lock")
        assert(MockState.popups["PARTY_INVITE"].inviteAccepted == 1 and OS.Rider.pendingInviteFrom == nil and OS.Rider.active.stage == "invited",
          "Authorized driver invite must auto-accept")
        OS.Rider.Cancel()

        -- TestMode emits TESTMODE_CHANGED, wipes activeByChar & _testMode bounty, zeroes CastButton macrotext
        local tmEvents = 0
        OS.On("TESTMODE_CHANGED", function() tmEvents = tmEvents + 1 end)
        OS.TestMode.SetEnabled(true)
        assert(tmEvents == 1, "TestMode.SetEnabled(true) must emit TESTMODE_CHANGED")
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        assert(MockState.frames["WildSummonsCastButton"]:GetAttribute("macrotext") == "", "CastButton macrotext must stay empty in Test Mode")
        OS.Driver.Close()
        OS.Rider.RequestRideBounty("Everlook", 10000)
        assert(OS.db.rider.bounty and OS.db.rider.bounty._testMode == true, "Test Mode bounty must carry _testMode tag")
        OS.Rider.active = nil
        OS.db.rider.activeByChar = { ["alt-eu-pve"] = { driver = "Testlock Alpha", _testMode = true } }
        OS.TestMode.SetEnabled(false)
        assert(tmEvents == 2, "TestMode.SetEnabled(false) must emit TESTMODE_CHANGED")
        assert(OS.db.rider.activeByChar["alt-eu-pve"] == nil, "activeByChar synthetic rides must wipe even when Rider.active is nil")
        assert(OS.db.rider.bounty == nil, "Test Mode bounty must wipe on OFF")

        -- RunFix enable_nets blocked during combat
        MockState.combat = true
        local okEn, errEn = OS.AdapterHost.RunFix({ kind = "enable_nets", target = "all" })
        assert(not okEn and errEn == "combat", "RunFix enable_nets must block in combat")
        MockState.combat = false

        -- WorldMapPins: no seats badge, /pinScale SetPoint math, OpenMapAPI stitched support, glow hover
        local fakeChild = CreateFrame("Frame", nil, UIParent)
        fakeChild:SetSize(1000, 500)
        fakeChild:SetScale(0.5)
        WorldMapFrame = CreateFrame("Frame", "WorldMapFrame", UIParent)
        WorldMapFrame.ScrollContainer = { Child = fakeChild }
        WorldMapFrame.GetMapID = function() return 1454 end
        WorldMapFrame:Show()
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Pin Lock", dest = "Orgrimmar", mapID = 1454, x = 0.5, y = 0.4, price = 30000, state = "open", seats = 7, faction = "H" })
        OS.WorldMapPins.Refresh()
        local p1 = OS.WorldMapPins.pins[1]
        assert(p1 ~= nil and p1:IsShown(), "WorldMapPin 1 must show")
        assert(p1.badgeBg == nil and p1.badgeText == nil, "Seats number badge must be removed")
        -- canvasScale = 0.5 => pinScale = 2 => offset (0.5*1000)/2 = 250, -(0.4*500)/2 = -100
        assert(p1._lastPoint[4] == 250 and p1._lastPoint[5] == -100, "Pin coords must divide by pinScale, got " .. tostring(p1._lastPoint[4]) .. "," .. tostring(p1._lastPoint[5]))
        assert(p1.glow ~= nil and p1.drop ~= nil and p1.priceShadow ~= nil, "Teardrop pin, price pill & glow halo must exist")
        p1._scripts["OnEnter"](p1)
        assert(p1._hoverGoal == 1, "Pin hover OnEnter must animate glow")
        p1._scripts["OnUpdate"](p1, 0.2)
        assert(p1._hoverLevel == 1 and p1.icon:GetWidth() == 26, "Pin icon must stay fixed at 26px on hover (zero resize artifacts)")
        p1._scripts["OnLeave"](p1)
        assert(p1._hoverGoal == 0, "Pin hover OnLeave must reverse animation")
        -- OpenMapAPI stitched projection
        OpenMapAPI = {
          IsStitched = function() return true end,
          WorldFromMap = function(mid, x, y) return 0.3, 0.6 end,
          MapFromWorld = function(smid, u, v) return 0.25, 0.5 end,
          ArtTopLevel = function() return 400 end,
        }
        OS.WorldMapPins.Refresh()
        assert(p1._lastPoint[4] == 125 and p1._lastPoint[5] == -125, "Stitched OpenMapAPI projection must apply")
        assert(p1:GetFrameLevel() >= 2600, "Teardrop pin frame level must stay above WoW icons (>=2600)")
        OpenMapAPI = nil
        -- Inline World Map Pin Popover (Quick Ride & Normal + Request Summon + Browse)
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Qr Pin Lock", dest = "Orgrimmar", mapID = 1454, x = 0.5, y = 0.4, price = 40000, state = "open", seats = 2, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
        OS.WorldMapPins.Refresh()
        if OS.MainWindow.frame then OS.MainWindow.frame:Hide() end
        local qp1 = OS.WorldMapPins.pins[1]
        qp1._scripts["OnClick"](qp1)
        local pop = OS.WorldMapPins.popover
        assert(OS.UITheme.ASSETS.logo64 and OS.UITheme.ASSETS.pin_drop, "Theme.ASSETS must register logo64 & pin_drop")
        assert(pop ~= nil and pop:IsShown() and not OS.MainWindow.frame:IsShown(), "Pin click must open inline popover without hijacking MainWindow")
        assert(pop._osChrome ~= nil and pop.topAccent == nil, "Popover must use chrome with no flat topAccent")
        assert(pop._osChrome._accent == "gold" and pop.reqBtn._osAccent == "gold", "Quick Ride pin must switch popover chrome and summon button to gold accent")
        assert(pop.offer.isQuick == true and pop.reqBtn.text:GetText() == "Request Summon", "Quick Ride pin must show Golden Request Summon popover")
        local function assertNoLvl20Leak(txt, where)
          local s = tostring(txt or "")
          local lo = s:lower()
          assert(not s:find("20%+") and not lo:find("lvl 20", 1, true) and not lo:find("level 20", 1, true) and not s:find("%f[%a]WL%f[%A]") and not lo:find("golden", 1, true), "Foreground lvl 20+/WL/Golden leak in " .. where .. ": " .. s)
        end
        assertNoLvl20Leak(pop.badgeTxt:GetText(), "WorldMapPopover.badgeTxt")
        assertNoLvl20Leak(pop.reqBtn.sub and pop.reqBtn.sub:GetText(), "WorldMapPopover.reqBtn.sub")
        assert(pop.reqBtn._osGlowReady == true and pop.reqBtn._osAttention == false, "Popover Request Summon must have hover cue only (not pre-highlighted)")
        -- Check QuickBook strip, Ride plan subtext, and ineligible Drive/MiniHud button labels
        OS.MainWindow.selectedLocationKey = "orgrimmar"
        OS.MainWindow.SetRideMode("qb_map")
        assertNoLvl20Leak(QBM.strip.line2:GetText(), "QBM.strip.line2 (single)")
        assertNoLvl20Leak(OS.MainWindow.lastRidePlan and OS.MainWindow.lastRidePlan.sub, "MainWindow.lastRidePlan.sub")
        OS.AdapterHost.ReportDriver("native", { name = "Cluster Lock", dest = "Ratchet", mapID = 1413, x = 0.63, y = 0.37, price = 40000, state = "open", seats = 2, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
        QBM.Refresh("qb_map", "", true)
        assertNoLvl20Leak(QBM.strip.line2:GetText(), "QBM.strip.line2 (cluster)")
        local prevCls, prevLvl = MockState.playerClass, MockState.playerLevel
        MockState.playerClass = "MAGE"; MockState.playerLevel = 60
        OS.MainWindow.RefreshDrive()
        OS.MainWindow.SyncCastButton()
        assertNoLvl20Leak(OS.MainWindow.panels.drive.qrOptInBtn.text:GetText(), "drive.qrOptInBtn")
        if OS.MainWindow.miniHud and OS.MainWindow.miniHud.qrBtn then
          assertNoLvl20Leak(OS.MainWindow.miniHud.qrBtn.text:GetText(), "miniHud.qrBtn")
        end
        MockState.playerClass, MockState.playerLevel = prevCls, prevLvl
        OS.MainWindow.RefreshDrive()
        OS.MainWindow.SyncCastButton()
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Qr Pin Lock", dest = "Orgrimmar", mapID = 1454, x = 0.5, y = 0.4, price = 40000, state = "open", seats = 2, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
        OS.WorldMapPins.Refresh()
        OS.MainWindow.SetRideMode("drivers")
        OS.MainWindow.frame:Hide()
        OS.WorldMapPins.HidePopover()
        qp1 = OS.WorldMapPins.pins[1]
        qp1._scripts["OnClick"](qp1)
        assert(pop:IsShown(), "Popover must re-open for browseBtn assertion")
        pop.browseBtn._scripts["OnClick"](pop.browseBtn)
        assert(not pop:IsShown() and OS.MainWindow.frame:IsShown() and OS.MainWindow.rideMode == "drivers", "Browse must hide popover and open filtered Ride List")
        assert(rp.filterBox:GetText() == "Orgrimmar", "Browse must pre-fill destination filter")
        rp.filterBox:SetText("")
        OS.MainWindow.frame:Hide()
        qp1._scripts["OnClick"](qp1)
        pop.reqBtn._scripts["OnClick"](pop.reqBtn)
        assert(not pop:IsShown() and OS.Rider.active ~= nil and OS.Rider.active.isQuickRide == true and OS.MainWindow.riderHud:IsShown(), "Request Summon must book Quick Ride and show RiderHud")
        OS.Rider.Cancel()

        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Norm Pin Lock", dest = "Orgrimmar", mapID = 1454, x = 0.5, y = 0.4, price = 30000, state = "open", seats = 2, queue = 0, quickRide = false, faction = "H" })
        OS.WorldMapPins.Refresh()
        qp1._scripts["OnClick"](qp1)
        assert(pop:IsShown() and pop.offer.isQuick == false and pop.reqBtn.text:GetText() == "Request Summon")
        assert(pop._osChrome._accent == "purple" and pop.reqBtn._osAccent == "purple", "Normal pin must switch popover chrome and summon button to purple accent")
        pop.reqBtn._scripts["OnClick"](pop.reqBtn)
        assert(not pop:IsShown() and OS.Rider.active ~= nil and OS.Rider.active.isQuickRide == false and OS.MainWindow.riderHud:IsShown())
        OS.Rider.Cancel()
        OS.WorldMapPins.HideAll()
        WorldMapFrame = nil

        -- 8. Native Classic WoW StepBar, continent tag removal & WildSummonsRiderHud flow
        -- Zero [Kal]/[EK]/[WF] continent tags in QuickBook list rows & map strip
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Org Tag", dest = "Orgrimmar", price = 50000, state = "open", seats = 2, faction = "H" })
        OS.MainWindow.SetRideMode("qb_list")
        local r1Txt = QBM.rows[1].nameTxt:GetText() or ""
        assert(not r1Txt:find("%[Kal%]") and not r1Txt:find("%[EK%]") and not r1Txt:find("%[WF%]"), "QuickBook row must NOT contain [Kal]/[EK]/[WF], got " .. r1Txt)
        OS.MainWindow.selectedLocationKey = "orgrimmar"
        OS.MainWindow.SetRideMode("qb_map")
        local s1Txt = QBM.strip.line1:GetText() or ""
        assert(not s1Txt:find("%[Kal%]") and not s1Txt:find("%[EK%]") and not s1Txt:find("%[WF%]"), "Map strip must NOT contain [Kal]/[EK]/[WF], got " .. s1Txt)

        -- Booking while MainWindow is open hides MainWindow and shows WildSummonsRiderHud
        OS.MainWindow.ShowTab("ride")
        assert(OS.MainWindow.frame:IsShown() and not OS.MainWindow.riderHud:IsShown())
        MockState.zone = "Mulgore"
        assert(OS.Rider.BookDriver({ name = "Org Tag", dest = "Orgrimmar", price = 50000, state = "open", adapterId = "native" }) == true)
        local rh = OS.MainWindow.riderHud
        assert(rh ~= nil and rh:IsShown() and not OS.MainWindow.frame:IsShown(), "Booking must hide MainWindow and show WildSummonsRiderHud")
        assert(rh:GetWidth() == 420 and rh:GetHeight() == 168 and rh.actionBtn:GetWidth() == 400 and rh.actionBtn:GetHeight() == 62, "RiderHud must be 420x168 with 400x62 CTA")
        assert(rh.actionBtn ~= nil and rh.actionBtn._osAttention == false, "Waiting RiderHud CTA must NOT pulse attention")
        assert(rh.stepBar.classicTrackBg ~= nil and rh.stepBar.trackMid ~= nil and rh.stepBar.trackTip ~= nil)
        assert(rh.stepBar.currentStep == 1 and rh.cancelBtn:IsShown() and rh.stepBar.nodes[1].label:GetText() == "Requested")
        assert(rh.stepBar.nodes[1]:GetWidth() == 34 and rh.stepBar.nodes[2]:GetWidth() == 28, "Active node must be pillSize+6 (34/28)")
        assert(rh.stepBar.nodes[1].ring ~= nil and rh.stepBar.nodes[1].ring._texture == OS.UITheme.WOW.goldRing, "Classic StepBar nodes must use GoldRing")

        rh.stepBar:SetState(3, OS.StepBar.RIDER_LABELS, "purple", nil)
        assert(rh.stepBar.trackTip:IsShown(), "trackTip spark must show while 0 < progress < 1")

        -- Re-open MainWindow hides RiderHud; closing restores RiderHud
        OS.MainWindow.ShowTab("ride")
        assert(OS.MainWindow.frame:IsShown() and not rh:IsShown(), "Opening MainWindow must hide RiderHud")
        OS.MainWindow.Toggle()
        assert(not OS.MainWindow.frame:IsShown() and rh:IsShown(), "Closing MainWindow must restore RiderHud")

        -- Step progression: 1 -> 2 (invite) -> 3 (summon) -> 4 (arrived, cancel hidden) -> 5 (paid) -> click Finish hides HUD
        MockState.popups["PARTY_INVITE"] = {}
        OS.FireWowEvent("PARTY_INVITE_REQUEST", "Org Tag")
        assert(rh.stepBar.currentStep == 2, "Auto-accepted invite must advance RiderHud to step 2")
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Org Tag", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        OS.FireWowEvent("CONFIRM_SUMMON")
        assert(rh.stepBar.currentStep == 3 and rh.actionBtn._osAttention == true, "Summon popup must advance to step 3 and enable attention cue")
        rh.actionBtn._scripts["OnClick"](rh.actionBtn)
        MockState.zone = "Orgrimmar"
        OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
        assert(rh.stepBar.currentStep == 4 and not rh.cancelBtn:IsShown(), "Arrival must advance to step 4 and hide cancel X")
        MockState.npcName = "Org Tag"
        OS.FireWowEvent("TRADE_SHOW")
        MockState.playerTradeMoney = 50000
        OS.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")
        assert(rh.stepBar.currentStep == 5 and not rh.stepBar.trackTip:IsShown(), "Paid ride must reach step 5 and hide trackTip")
        rh.actionBtn._scripts["OnClick"](rh.actionBtn)
        assert(OS.Rider.active == nil and not rh:IsShown() and rh.actionBtn._osAttention == false, "Clicking Finish on RiderHud must clear ride, attention & hide HUD")

        -- 9. Native Classic WoW Choice cards & Ride/QuickBook scrollbars
        local ccBtns = { rp.chooseWrap.btns.list, rp.chooseWrap.btns.map, rp.chooseWrap.btns.quick }
        local ccSizes = { { 396, 90 }, { 396, 90 }, { 464, 126 } }
        for i = 1, #ccBtns do
          local cb = ccBtns[i]
          assert(cb:GetWidth() == ccSizes[i][1] and cb:GetHeight() == ccSizes[i][2] and cb._osClassicCard ~= nil, "Classic choice card #" .. i .. " size/frame mismatch")
          assert(cb._osGlowReady == true and cb._scripts["OnEnter"] ~= nil and cb._hooks["OnEnter"] ~= nil and cb._hooks["OnMouseDown"] ~= nil and cb._hooks["OnMouseUp"] ~= nil and cb._hooks["OnLeave"] ~= nil,
            "Classic choice card #" .. i .. " must keep AttachTip and button hooks")
        end
        assert(rp.chooseWrap.btns.quick:GetWidth() > rp.chooseWrap.btns.list:GetWidth() and rp.chooseWrap.btns.quick:GetHeight() > rp.chooseWrap.btns.list:GetHeight(),
          "Quick Ride hero card must be bigger than List and Map")
        rp.chooseWrap.btns.quick._scripts["OnClick"](rp.chooseWrap.btns.quick)
        assert(OS.MainWindow.rideMode == "qb_list", "Clicking Quick Ride card must switch to qb_list")

        assert(rp.pingBtn._osPressReady == true and rp.pingBtn._hooks["OnMouseDown"] ~= nil, "Regular buttons must have click press feedback")
        local castBtn = MockState.frames["WildSummonsCastButton"]
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        assert(castBtn._osAttention == false, "Idle CastButton must NOT pulse attention")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~AttnRd~Orgrimmar~50000~0~0~0.2.0", "WHISPER", "Attn Rider")
        assert(castBtn._osAttention == true, "Queued/invited rider must trigger CastButton attention cue")
        MockState.combat = true
        OS.FireWowEvent("PLAYER_REGEN_DISABLED")
        assert(castBtn._osAttention == false, "Combat lock must stop CastButton attention cue")
        MockState.combat = false
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        OS.Driver.Close()
        assert(castBtn._osAttention == false, "Closing shift must clear CastButton attention cue")

        local ctas = { rp.rideActionBtn, OS.MainWindow.panels.drive.startServiceBtn, castBtn, rh.actionBtn }
        for i = 1, #ctas do
          local b = ctas[i]
          assert(b._osGlowReady == true and b._scripts["OnEnter"] ~= nil and b._hooks["OnEnter"] ~= nil and b._hooks["OnMouseDown"] ~= nil and b._hooks["OnMouseUp"] ~= nil and b._hooks["OnLeave"] ~= nil,
            "CTA #" .. i .. " must keep both AttachTip and button hooks")
        end

        -- Ride Driver List scrollbar: hidden <=10 drivers (464px), shown >10 (452px) + scroll wheel
        OS.AdapterHost.ClearSightings()
        local hubs = { "Orgrimmar", "Undercity", "Thunder Bluff", "Everlook", "Gadgetzan", "Kargath", "Booty Bay", "Crossroads", "Ratchet", "Light's Hope Chapel", "Stratholme", "Scholomance", "Blackrock Spire", "Nighthaven" }
        for i = 1, 5 do
          OS.AdapterHost.ReportDriver("native", { name = "Few Lock" .. i, dest = hubs[i], price = 20000, state = "open", seats = 2, faction = "H" })
        end
        OS.MainWindow.SetRideMode("drivers")
        assert(rp.driverScroll ~= nil and not rp.driverScroll:IsShown(), "Driver scrollbar must hide at <=10 drivers")
        assert(rp.rows[1]:GetWidth() == 464, "Rows must be 464px wide without scrollbar")
        for i = 6, 14 do
          OS.AdapterHost.ReportDriver("native", { name = "Many Lock" .. i, dest = hubs[i], price = 20000, state = "open", seats = 2, faction = "H" })
        end
        OS.MainWindow.RefreshRide()
        assert(rp.driverScroll:IsShown() and rp.driverScroll.maxOffset == 4, "Driver scrollbar must show with maxOffset=4 for 14 drivers")
        assert(rp.rows[1]:GetWidth() == 452, "Rows must narrow to 452px when scrollbar is visible")
        assert(rp.moreLabel:GetText() == "Showing 1-10 of 14", "Expected Showing 1-10 of 14, got " .. tostring(rp.moreLabel:GetText()))
        rp.driverScroll._scripts["OnMouseWheel"](rp.driverScroll, -1)
        assert(OS.MainWindow.driverScrollOffset == 1 and rp.moreLabel:GetText() == "Showing 2-11 of 14", "Scrollbar wheel must shift offset to 1")

        -- Quick Ride Locations List scrollbar: shown when >7 hubs (14 hubs seeded above)
        OS.MainWindow.SetRideMode("qb_list")
        assert(QBM.listScroll ~= nil and QBM.listScroll:IsShown(), "QuickBook list scrollbar must show for >7 hubs")
        assert(QBM.rows[1]:GetWidth() == 452, "QuickBook rows must narrow to 452px when scrollbar is visible")

        -- 10. Gold-only UI rule & <20ms click perf regression gates (0 SetBackdrop on click, hovering=true click/scroll, projection & GetDrivers cache)
        assert(QBM.reqSubmitBtn._osVariant == "primary", "Bounty Request a Ride button must use primary (not gold)")

        -- Rider Quick Ride StepBar stays purple (never gold) in both RiderHud and MainWindow banner
        OS.AdapterHost.ReportDriver("native", { name = "QrPurp Lock", dest = "Orgrimmar", mapID = 1454, x = 0.45, y = 0.64, price = 20000, state = "open", seats = 3, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
        assert(OS.Rider.QuickRideLocation("orgrimmar", 20000) == true)
        assert(rh:IsShown() and rh.stepBar.accent == "purple", "RiderHud StepBar must stay purple during active Quick Ride")
        OS.MainWindow.ShowTab("ride")
        assert(rp.banner:IsShown() and rp.banner.stepBar.accent == "purple", "MainWindow Ride banner StepBar must stay purple during active Quick Ride")
        OS.Rider.Cancel()

        -- QBM.hovering == true must NOT block user row click or mousewheel scroll, and SetBackdrop calls MUST stay 0!
        OS.MainWindow.SetRideMode("qb_list")
        assert(QBM.rows[1].loc ~= nil and QBM.rows[2].loc ~= nil and QBM.rows[3].loc ~= nil)
        QBM.hovering = true
        MockState.setBackdropCalls = 0
        QBM.rows[2]._scripts["OnClick"](QBM.rows[2], "LeftButton")
        assert(OS.MainWindow.selectedLocationKey == QBM.rows[2].loc.key, "QBM.hovering==true must still update selection immediately on row click")
        assert(MockState.setBackdropCalls == 0, "Repeated qb_list row click must make 0 SetBackdrop calls, got " .. MockState.setBackdropCalls)
        QBM.rows[3]._scripts["OnClick"](QBM.rows[3], "LeftButton")
        assert(OS.MainWindow.selectedLocationKey == QBM.rows[3].loc.key and MockState.setBackdropCalls == 0, "Second qb_list row click must update immediately with 0 SetBackdrop calls")
        QBM.listWrap._scripts["OnMouseWheel"](QBM.listWrap, -1)
        assert(OS.MainWindow.qbScrollOffset == 1 and MockState.setBackdropCalls == 0, "QBM.hovering==true must still scroll immediately on MouseWheel with 0 SetBackdrop calls")
        QBM.hovering = false

        -- qb_map pin clicks: 0 SetBackdrop calls + ProjectToCroppedAzeroth caches C_Map calls
        OS.MainWindow.SetRideMode("qb_map")
        assert(QBM.pins[1]:IsShown() and QBM.pins[2]:IsShown())
        MockState.setBackdropCalls = 0
        QBM.pins[1]._scripts["OnClick"](QBM.pins[1], "LeftButton")
        QBM.pins[2]._scripts["OnClick"](QBM.pins[2], "LeftButton")
        assert(OS.MainWindow.selectedLocationKey == QBM.pins[2].cluster.primary.key, "qb_map pin click must update selectedLocationKey")
        assert(MockState.setBackdropCalls == 0, "Repeated qb_map pin click must make 0 SetBackdrop calls, got " .. MockState.setBackdropCalls)

        assert(QBM.InvalidateCache == nil, "Deleted UI-m7b QBM.InvalidateCache must stay nil")
        local wposCalls = 0
        MockState.worldPosFn = function() wposCalls = wposCalls + 1; return 1, { x = 100, y = 200 } end
        local px1, py1 = QBM.ProjectToCroppedAzeroth(1454, 0.511, 0.722)
        local px2, py2 = QBM.ProjectToCroppedAzeroth(1454, 0.511, 0.722)
        assert(px1 == px2 and py1 == py2 and wposCalls == 1, "ProjectToCroppedAzeroth must cache repeated lookups, got wposCalls=" .. wposCalls)

        -- Drivers list row clicks: 0 SetBackdrop calls
        OS.MainWindow.SetRideMode("drivers")
        assert(rp.rows[1].driverKey ~= nil and rp.rows[2].driverKey ~= nil)
        MockState.setBackdropCalls = 0
        rp.rows[1]._scripts["OnClick"](rp.rows[1])
        rp.rows[2]._scripts["OnClick"](rp.rows[2])
        assert(OS.MainWindow.selectedDriverKey == rp.rows[2].driverKey and MockState.setBackdropCalls == 0, "Drivers row click must update selection with 0 SetBackdrop calls")

        -- AdapterHost.GetDrivers versioned cache: 0 redundant FairSort.Merge on repeated calls, fresh after ReportDriver
        local origMerge = OS.FairSort.Merge
        local mergeCalls = 0
        OS.FairSort.Merge = function(...) mergeCalls = mergeCalls + 1; return origMerge(...) end
        local v0 = OS.AdapterHost.GetDriversVersion()
        local l1 = OS.AdapterHost.GetDrivers("", false, 0)
        local l2 = OS.AdapterHost.GetDrivers("", false, 0)
        assert(l1 == l2 and mergeCalls == 0, "Repeated base GetDrivers with same version must hit cache with 0 Merge calls, got " .. mergeCalls)
        OS.AdapterHost.ReportDriver("native", { name = "Cache Bust Lock", dest = "Orgrimmar", price = 15000, state = "open", seats = 2, faction = "H" })
        assert(OS.AdapterHost.GetDriversVersion() > v0, "ReportDriver must bump GetDriversVersion")
        local l3 = OS.AdapterHost.GetDrivers("", false, 0)
        assert(mergeCalls == 1 and #l3 == #l1 + 1, "Cache must refresh cleanly after ReportDriver, got mergeCalls=" .. mergeCalls)
        OS.FairSort.Merge = origMerge

        QBM.HideAll()
        assert(not QBM.listScroll:IsShown(), "QBM.HideAll must hide listScroll")

        -- 11. Stage 3 regressions: BUG-CREW6-01 (combat dims Ride CTA), PROTO-01 (WuberBridge channel allowlist + WuberNet), PROTO-05 ("1e999"/math.huge rejected)
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "CombatRide Lock", dest = "Orgrimmar", mapID = 1454, x = 0.45, y = 0.64, price = 20000, state = "open", seats = 3, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
        OS.MainWindow.ShowTab("ride")
        OS.MainWindow.selectedLocationKey = "orgrimmar"
        OS.MainWindow.SetRideMode("qb_list")
        assert(rp.rideActionBtn._osDimmed == false, "BUG-CREW6-01: Ride CTA must be undimmed out of combat")
        MockState.combat = true
        OS.FireWowEvent("PLAYER_REGEN_DISABLED")
        assert(rp.rideActionBtn._osDimmed == true, "BUG-CREW6-01: PLAYER_REGEN_DISABLED must dim open Ride CTA")
        MockState.combat = false
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        assert(rp.rideActionBtn._osDimmed == false, "BUG-CREW6-01: PLAYER_REGEN_ENABLED must un-dim open Ride CTA")
        OS.MainWindow.frame:Hide()

        -- PROTO-01: Foreign channel dropped on WuberBridge, WuberNet kept without locking
        OS.AdapterHost.ClearSightings()
        local wbAd = OS.AdapterHost.Get("wuber")
        local dropBefore = wbAd:Stats().dropped
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~Orgrimmar~1454~452~638~50000~summon~open~1~3~H~2.9.31~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Foreign Wub", nil, nil, nil, "4. Services")
        assert(#OS.AdapterHost.GetDrivers("Orgrimmar", true, 0) == 0 and wbAd:Stats().dropped == dropBefore + 1,
          "PROTO-01: WuberBridge must drop CHANNEL beacons from foreign channels")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~Orgrimmar~1454~452~638~50000~summon~open~1~3~H~2.9.31~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Legacy Wub", nil, nil, nil, "9. WuberNet")
        assert(#OS.AdapterHost.GetDrivers("Orgrimmar", true, 0) == 1 and wbAd.ActiveChannelName():lower() ~= "wubernet",
          "PROTO-01: WuberBridge must still accept WuberNet beacons without locking WuberNet")

        -- PROTO-05: Non-finite "1e999"/math.huge/NaN and uncapped bounties rejected
        assert(OS.OptNum("1e999") == nil and OS.OptNum("-1e999") == nil and OS.OptNum(math.huge) == nil and OS.OptNum(0 / 0) == nil,
          "PROTO-05: OS.OptNum must reject non-finite values")
        assert(OS.Num("1e999", 7) == 7 and OS.ParseMoney("1e999") == 0 and OS.ParseMoney("inf") == 0,
          "PROTO-05: OS.Num and OS.ParseMoney must reject infinity")
        OS.AdapterHost.ClearSightings()
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "D~1~Orgrimmar~~~~10000~open~1e999~0~H~0.2.6~~~EU-PvE~~", "CHANNEL", "Inf Seats", nil, nil, nil, "OpenSummonH")
        local infList = OS.AdapterHost.GetDrivers("Orgrimmar", true, 0)
        assert(#infList == 1 and infList[1].seats == nil, "PROTO-05: Wire seats='1e999' must parse as nil, not math.huge")
        local natAd = OS.AdapterHost.Get("native")
        local natDrop0 = natAd:Stats().dropped
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "W~1~Nighthaven~1e999~H~30", "CHANNEL", "Inf Bounty", nil, nil, nil, "OpenSummonH")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "W~1~Nighthaven~99999999~H~30", "CHANNEL", "Cap Bounty", nil, nil, nil, "OpenSummonH")
        assert(natAd:Stats().dropped == natDrop0 + 2, "PROTO-05: Non-finite and >50g OPENSUM W bounties must be dropped")
        OS.AdapterHost.ClearSightings()
      `,
        "15c Ride Bounty, Official 947 Map, ConnectionHealth/RunFix, Test Mode & StepBar"
      );
      checkAndReleaseStates("15c");

      // 15d. Wave 2 Regressions (T-07: cross-faction known drivers, async JoinChan, Places.Current, QuickBookLocation, overcharge A, ConfirmSummon hook, portal interrupt, E11, E18, P4, P8, D2.2b, D7.2b, UI safety)
      const L4 = createLuaState();
      runLua(
        L4,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        OS.MainWindow.Create()
        local wb = OS.AdapterHost.Get("wuber")
        local na = OS.AdapterHost.Get("native")

        -- 1. Cross-faction wuberKnownDrivers isolation (B-39 / Pony #1)
        OS.db.stats.wuberKnownDrivers = {
          ["ally lock"] = { name = "Ally Lock", faction = "A", ts = OS.Epoch() },
          ["horde lock"] = { name = "Horde Lock", faction = "H", ts = OS.Epoch() },
        }
        MockState.sentAddon = {}
        wb:WhisperDiscoveryRound(true)
        MockState.time = MockState.time + 2
        OS.RunTickers()
        OS.ChannelOutbox.Drain()
        local sawHordeQ, sawAllyQ = false, false
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "WUBER" and m.chatType == "WHISPER" and m.msg:sub(1, 4) == "Q~1~" then
            if m.target == "Horde Lock" then sawHordeQ = true end
            if m.target == "Ally Lock" then sawAllyQ = true end
          end
        end
        assert(sawHordeQ and not sawAllyQ, "B-39: wuberKnownDrivers must whisper same-faction only")

        -- 2. Places.Current() unlisted subzone prefers zone over unlisted subzone (B-05 / Pony #3)
        local pz, ps = MockState.zone, MockState.subZone
        MockState.zone = "Silverpine Forest"; MockState.subZone = "Pyrewood Village"
        local curDisp = OS.Places.Current()
        assert(curDisp == "Silverpine Forest", "B-05: Unlisted subzone must prefer zone, got " .. tostring(curDisp))
        MockState.zone = ""; MockState.subZone = "Pyrewood Village"
        assert(OS.Places.Current() == "Pyrewood Village", "B-05: Empty zone must fall back to subZone")
        MockState.zone, MockState.subZone = pz, ps

        -- 3. QuickBookLocation queue==0 priority & maxAcceptedPrice Ask exclusion (B-28 / Pony #9,#10)
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Queued Cheap", dest = "Orgrimmar", price = 10000, queue = 2, seats = 2, state = "open", faction = "H" })
        OS.AdapterHost.ReportDriver("native", { name = "Free Queue", dest = "Orgrimmar", price = 20000, queue = 0, seats = 2, state = "open", faction = "H" })
        local okQbl = OS.Rider.QuickBookLocation("orgrimmar")
        assert(okQbl and OS.Rider.active and OS.Rider.active.driver == "Free Queue", "B-28: QuickBookLocation must prefer queue==0 over queue>0")
        OS.Rider.Cancel()

        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Paid Lock", dest = "Orgrimmar", price = 20000, queue = 0, seats = 2, state = "open", faction = "H" })
        OS.AdapterHost.ReportDriver("native", { name = "Ask Lock", dest = "Orgrimmar", price = 0, queue = 0, seats = 2, state = "open", faction = "H" })
        assert(OS.Rider.QuickBookLocation("orgrimmar") == true and OS.Rider.active.driver == "Paid Lock")
        local paidId = OS.Rider.active.id
        OS.Emit("RIDE_EVENT", { kind = "N", id = paidId, from = "Paid Lock", reason = "busy" })
        assert(OS.Rider.active == nil, "B-28: maxAcceptedPrice > 0 failover must NOT book price==0 Ask driver")

        -- 4. Overcharge A clears pending invite & hides PARTY_INVITE popup (B-28 / Pony #14)
        assert(OS.Rider.BookDriver({ name = "Overcharge Lock", dest = "Orgrimmar", price = 20000, state = "open", adapterId = "native" }) == true)
        local ovAId = OS.Rider.active.id
        OS.db.rider.autoAcceptInvite = false
        MockState.popups["PARTY_INVITE"] = {}
        MockState.hiddenPopups = {}
        OS.FireWowEvent("PARTY_INVITE_REQUEST", "Overcharge Lock")
        assert(OS.Rider.pendingInviteFrom == "Overcharge Lock")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. ovAId .. "~50000~10", "WHISPER", "Overcharge Lock")
        local hidInv = false
        for i = 1, #MockState.hiddenPopups do if MockState.hiddenPopups[i] == "PARTY_INVITE" then hidInv = true end end
        assert(OS.Rider.active == nil and OS.Rider.pendingInviteFrom == nil and hidInv, "B-28: Overcharge A must clear pending state and hide PARTY_INVITE")
        OS.db.rider.autoAcceptInvite = true

        -- 5. Native C_SummonInfo.ConfirmSummon hook triggers summon_accepted + Y + arrival (B-24 / RID-H1)
        MockState.zone = "Mulgore"; MockState.subZone = ""
        assert(OS.Rider.BookDriver({ name = "Hook Lock", dest = "Orgrimmar", price = 20000, state = "open", adapterId = "native" }) == true)
        local hkId = OS.Rider.active.id
        OS.FireWowEvent("CONFIRM_SUMMON")
        assert(OS.Rider.pendingSummon == true)
        MockState.sentAddon = {}
        C_SummonInfo.ConfirmSummon()
        local sawHookY = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].msg == ("Y~1~" .. hkId) then sawHookY = true end
        end
        assert(OS.Rider.pendingSummon == false and OS.Rider.active.stage == "summon_accepted" and sawHookY, "B-24: Native ConfirmSummon hook must advance to summon_accepted and send Y")
        MockState.zone = "Orgrimmar"
        OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
        assert(OS.Rider.active.stage == "arrived", "B-24: Arrival after native ConfirmSummon hook must reach arrived")
        OS.Rider.Cancel()

        -- 6. UNIT_SPELLCAST_INTERRUPTED reverts portal->joined while CHANNEL_STOP preserves portal & re-castable plan (B-13 / DRV-H2)
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~PrtInt~Orgrimmar~50000~~0.2.6~", "WHISPER", "Port Rider")
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Port Rider", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        OS.Driver.OnSummonClicked("PrtInt")
        OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "Ritual of Summoning", 698)
        OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "portal")
        assert(OS.Driver.NextButtonPlan(OS.MainWindow.BuildSummonMacro).mode == "summon", "B-13: Portal stage must remain re-castable")
        OS.FireWowEvent("UNIT_SPELLCAST_INTERRUPTED", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "joined", "B-13: UNIT_SPELLCAST_INTERRUPTED must revert portal to joined")
        MockState.time = MockState.time + 1
        OS.Driver.OnSummonClicked("PrtInt")
        OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "Ritual of Summoning", 698)
        OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "portal")
        OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_STOP", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "portal", "DRV-H2 guardrail: CHANNEL_STOP must NOT revert portal")
        MockState.inGroup = false; MockState.groupMembers = {}
        OS.Driver.Close()

        -- 7. E11: Combat CloseShift emits exactly 1 WUBER X and 0 D on combat exit (B-09)
        OS.ChannelOutbox.Reset()
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        OS.ChannelOutbox.Reset()
        MockState.sentAddon = {}
        MockState.combat = true
        OS.Driver.Close()
        assert(#MockState.sentAddon == 0, "E11: Combat Close must hold all sends while restricted")
        MockState.combat = false
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        MockState.time = MockState.time + 2
        OS.RunTickers()
        local wubX, wyfX, wubD = 0, 0, 0
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "WUBER" and m.msg:sub(1, 4) == "X~1~" then
            if m.target == MockState.channels["WuberRideH"] then wubX = wubX + 1
            elseif m.target == MockState.channels["WyftRideH"] then wyfX = wyfX + 1 end
          end
          if m.prefix == "WUBER" and m.msg:sub(1, 4) == "D~1~" then wubD = wubD + 1 end
        end
        assert(wubX == 1 and wyfX == 1 and wubD == 0, "E11: Combat close must emit 1 Wuber X, 1 Wyft X, and 0 D, got wubX=" .. wubX .. " wyfX=" .. wyfX .. " D=" .. wubD)

        -- 8. E18: Mid-pool dropout promotes 6th candidate so all 5 live drivers are tried (B-28)
        OS.AdapterHost.ClearSightings()
        for i = 1, 6 do
          na.HandleMessage("D~1~Orgrimmar~1454~452~638~30000~open~3~0~H~0.2.6~~~EU-PvE~1~WL:60", "CHANNEL", "E18Lock" .. i, "OpenSummonH")
        end
        assert(OS.Rider.QuickRideLocation("orgrimmar", 10000) == true)
        local seenE18 = { [OS.Rider.active.driverKey] = true }
        local countE18 = 1
        local dropName = (OS.Rider.active.driver == "E18Lock1") and "E18Lock2" or "E18Lock1"
        OS.AdapterHost.RemoveDriver("native", dropName)
        for _ = 1, 6 do
          if not OS.Rider.active then break end
          local curId, curDrv = OS.Rider.active.id, OS.Rider.active.driver
          OS.Emit("RIDE_EVENT", { kind = "N", id = curId, from = curDrv, reason = "busy" })
          if OS.Rider.active and not seenE18[OS.Rider.active.driverKey] then
            seenE18[OS.Rider.active.driverKey] = true
            countE18 = countE18 + 1
          end
        end
        assert(countE18 == 5 and OS.Rider.active == nil, "E18: Mid-pool dropout must still attempt all 5 live drivers, got " .. countE18)

        -- 9. P8: Channel Q must NOT bump Driver.lastRiderAskAt; Whisper Q MUST (B-41)
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        assert(OS.Driver.lastRiderAskAt == 0)
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Chan Rider", nil, nil, nil, "WuberRideH")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~", "CHANNEL", "Chan Rider2", nil, nil, nil, "OpenSummonH")
        assert(OS.Driver.lastRiderAskAt == 0, "P8: CHANNEL Q must NEVER bump lastRiderAskAt")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~", "WHISPER", "Whisp Rider")
        assert(OS.Driver.lastRiderAskAt > 0, "P8: WHISPER Q must bump lastRiderAskAt")

        -- 10. D2.2b: Combat-restricted automatic decline deferred and flushed on PLAYER_REGEN_ENABLED (B-21)
        OS.db.driver.holdInCombat = true
        OS.Driver.SetAcceptQuickRides(true)
        MockState.sentAddon = {}
        MockState.combat = true
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~DropCb~Orgrimmar~20000~~0.2.6~qr", "WHISPER", "Combat Rider")
        assert(#OS.Driver.queue == 0 and #MockState.sentAddon == 0, "D2.2b: Must not send addon whisper during restricted combat")
        MockState.combat = false
        OS.FireWowEvent("PLAYER_REGEN_ENABLED")
        local sawDeferredN = false
        for i = 1, #MockState.sentAddon do
          if MockState.sentAddon[i].prefix == "OPENSUM" and MockState.sentAddon[i].msg == "N~1~DropCb~busy" then sawDeferredN = true end
        end
        assert(sawDeferredN, "D2.2b: Deferred combat decline must flush on PLAYER_REGEN_ENABLED")
        OS.db.driver.holdInCombat = false
        OS.Driver.Close()

        -- 11. UnitAffectingCombat (B-01), AddOnMessageLockdown (B-03), MinimapButton strata/clamp (B-60), SaveWindowPos & PositionQueueDrawer (B-49), _osAnimDriver (B-52), cascading OnHide (T-03/B-55)
        MockState.combat = false; MockState.affectingCombat = true
        assert(OS.InCombat() == true, "B-01: OS.InCombat must check UnitAffectingCombat")
        MockState.affectingCombat = nil

        MockState.sendAddonResult = 11
        local ok11, err11 = OS.SendAddonMsg("OPENSUM", "Q~1~", "CHANNEL", 7)
        assert(not ok11 and err11 == "restricted", "B-03: SendAddonMessageResult 11 must map to restricted")
        MockState.sendAddonResult = 0

        local mmBtn = MockState.frames["WildSummonsMinimapButton"]
        assert(mmBtn and mmBtn:GetFrameStrata() == "FULLSCREEN" and mmBtn._clamped == true, "B-60: MinimapButton must be FULLSCREEN and clamped")

        local mf = OS.MainWindow.frame
        mf:ClearAllPoints()
        mf:SetPoint("TOPLEFT", UIParent, "TOPLEFT", 120, -80)
        mf._scripts["OnDragStart"](mf)
        mf._scripts["OnDragStop"](mf)
        assert(OS.db.ui.point == "TOPLEFT" and OS.db.ui.x == 120 and OS.db.ui.y == -80, "B-49/T-03: SaveWindowPos must persist GetPoint(1)")

        local castBtn4 = MockState.frames["WildSummonsCastButton"]
        assert(castBtn4:GetScript("OnUpdate") == nil, "B-52: Protected CastButton must never mount OnUpdate")

        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~PosDrw~Orgrimmar~50000~~0.2.6~", "WHISPER", "Drawer Rider")
        local mh4 = OS.MainWindow.miniHud
        local dr4 = mh4.queueDrawer
        assert(dr4._clamped == true and mh4._clampInsets ~= nil, "B-49: QueueDrawer must be clamped and MiniHud must set clamp insets")
        mh4:ClearAllPoints()
        mh4:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 200, 10)
        mh4.grip._scripts["OnDragStart"](mh4.grip)
        mh4.grip._scripts["OnDragStop"](mh4.grip)
        assert(dr4:GetPoint(1) == "TOPLEFT", "B-49: PositionQueueDrawer must NOT flip left when left < 420, got " .. tostring(dr4:GetPoint(1)))
        mh4:ClearAllPoints()
        mh4:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 580, 10)
        mh4.grip._scripts["OnDragStart"](mh4.grip)
        mh4.grip._scripts["OnDragStop"](mh4.grip)
        assert(dr4:GetPoint(1) == "TOPRIGHT", "B-49: PositionQueueDrawer must flip left when left >= 420 near right edge, got " .. tostring(dr4:GetPoint(1)))
        OS.Driver.Close()

        -- Cascading OnHide + IsVisible (T-03 / B-55)
        OS.MainWindow.ShowTab("ride")
        OS.MainWindow.SetRideMode("qb_list")
        assert(OS.QuickBookMenu.listWrap:IsVisible() == true)
        OS.QuickBookMenu.hovering = true
        OS.MainWindow.frame:Hide()
        assert(OS.QuickBookMenu.listWrap:IsVisible() == false and OS.QuickBookMenu.hovering == false, "T-03/B-55: Hiding parent MainWindow must cascade OnHide and clear QBM.hovering")
      `,
        "15d Wave 2 core/engine/UI regressions"
      );
      checkAndReleaseStates("15d");

      // 15e. P4 ActiveChannelId + D7.2b instant NETWORKS_CHANGED + async JoinChan==0 non-loop & oldChan leave
      const L5 = createLuaState(`
        MockState.channels["WuberRouteH"] = 11
        MockState.channelById[11] = "WuberRouteH"
        WuberHelperData = {
          servers = { [4454] = "EU-PvE" },
          channels = {
            ["EU-PvE"] = {
              Horde = {
                live = { channel = "WuberRideH", made = 1735500000 },
              },
            },
          },
        }
      `);
      runLua(
        L5,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local wb = OS.AdapterHost.Get("wuber")

        -- P4: ActiveChannelId checks joined activeChannelName FIRST even before channelLocked
        assert(wb.ActiveChannelName() == "WuberRideH", "P4: Fresher WuberHelperData must pick WuberRideH, got " .. tostring(wb.ActiveChannelName()))
        local p4Target = nil
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "WUBER" and m.chatType == "CHANNEL" and m.target ~= MockState.channels["WyftRideH"] and m.msg:sub(1, 4) == "Q~1~" then p4Target = m.target end
        end
        assert(p4Target == 8, "P4: WUBER Q must transmit on slot 1 WuberRideH (id=8), not higher-index WuberRouteH (11), got " .. tostring(p4Target))

        -- D7.2b: First own echo on Native emits NETWORKS_CHANGED immediately (B-42)
        local netChanged = 0
        OS.On("NETWORKS_CHANGED", function() netChanged = netChanged + 1 end)
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~", "CHANNEL", "Test Warlock", nil, nil, nil, "OpenSummonH")
        assert(netChanged >= 1, "D7.2b: First Native own echo must emit NETWORKS_CHANGED immediately")

        -- Async JoinChan == 0 non-looping & oldChan leave on YOU_JOINED (B-34 / Pony #2,#8)
        MockState.channels["WuberRouteH"] = nil
        MockState.channelById[11] = nil
        function JoinTemporaryChannel(name)
          MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name
        end
        function JoinChannelByName(name) JoinTemporaryChannel(name) end
        OS.AdapterHost.SetEnabled("wyft", false)
        MockState.joinedAttempts = {}
        local fHop = {}
        for i = 1, 35 do fHop[i] = "" end
        fHop[1] = "Orgrimmar"; fHop[5] = "50000"; fHop[7] = "open"; fHop[10] = "H"; fHop[11] = "2.9.31"; fHop[27] = "6"
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fHop, "~"), "WHISPER", "Voice Driver 1")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fHop, "~"), "WHISPER", "Voice Driver 2")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fHop, "~"), "WHISPER", "Voice Driver 3")
        assert(wb.NeedsManualJoin() == false, "B-34: Async cid==0 join must NOT immediately flag needsManualJoin")
        local att1 = #MockState.joinedAttempts
        assert(att1 >= 1, "B-34: f[27]=6 quorum must dispatch async join attempt for WuberRouteH")
        MockState.time = MockState.time + 2
        OS.RunTickers()
        assert(#MockState.joinedAttempts == att1, "B-34/Pony #2: Async cid==0 must NOT re-attempt join in tight loop")
        MockState.channels["WuberRouteH"] = 11
        MockState.channelById[11] = "WuberRouteH"
        OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "11. WuberRouteH", "", "", 0, 11, "WuberRouteH")
        assert(MockState.channels["WuberRideH"] == nil, "B-34/Pony #8: YOU_JOINED on new slot must leave previous WuberRideH")

        -- r3-pony-gate #8: separate no-YOU_JOINED async-timeout sub-check advancing +5s twice
        MockState.time = MockState.time + 5
        OS.RunTickers()
        local att2Before = #MockState.joinedAttempts
        fHop[27] = "7"
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fHop, "~"), "WHISPER", "Voice Driver 1")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fHop, "~"), "WHISPER", "Voice Driver 2")
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fHop, "~"), "WHISPER", "Voice Driver 3")
        local att2 = #MockState.joinedAttempts
        assert(att2 == att2Before + 1, "r3-pony-gate #8: f[27]=7 quorum must dispatch 1 async join attempt for WuberWheelH")
        MockState.time = MockState.time + 5
        OS.RunTickers()
        assert(#MockState.joinedAttempts == att2, "r3-pony-gate #8: First +5s past JOIN_GAP without YOU_JOINED must NOT re-attempt join")
        MockState.time = MockState.time + 5
        OS.RunTickers()
        assert(#MockState.joinedAttempts == att2, "r3-pony-gate #8: Second +5s without YOU_JOINED must NOT re-attempt join")
      `,
        "15e P4 ActiveChannelId, D7.2b NETWORKS_CHANGED & async JoinChan"
      );
      checkAndReleaseStates("15e");

      // 15f. Wave 3 & v0.3.2 Regressions (v0.3.2, default ruleset "", ERR_DECLINE_GROUP_S N~declined, manual leave C~, disabled GetChannelIdBySubstr, WuberBridge HandleSystemMessage with wuber disabled, RIDER_CHANGED QBM._cache clear via CheckArrival, UNIT_SPELLCAST_FAILED non-abort, WorldMapPopover backdrop/surface + ApplyWindowChrome fallback, GetChannelSlotStats, HideAddonChannel, CHANNEL_PASSWORD_REQUEST/CHAT_CHANNEL_PASSWORD, /w WTB summon -> R~ upgrade)
      const L6 = createLuaState();
      runLua(
        L6,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        OS.MainWindow.Create()

        -- 1. Version bump & default ruleset == ""
        assert(OS.VERSION == "0.6.0", "v0.6.0 OS.VERSION must be 0.6.0, got " .. tostring(OS.VERSION))
        assert(OS.DEFAULTS.driver.ruleset == "", "OS.DEFAULTS.driver.ruleset must default to empty string, got " .. tostring(OS.DEFAULTS.driver.ruleset))

        -- 2. ERR_DECLINE_GROUP_S sends N~declined and removes queue entry
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~DecGrp~Orgrimmar~50000~~0.3.0~", "WHISPER", "Decline Rider")
        assert(OS.Driver.OnInviteClicked("DecGrp") == true and OS.Driver.queue[1].stage == "invited")
        MockState.sentAddon = {}
        OS.FireWowEvent("CHAT_MSG_SYSTEM", "Decline Rider declines your group invitation.")
        local sawDeclinedN = false
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "OPENSUM" and m.chatType == "WHISPER" and m.target == "Decline Rider" and m.msg == "N~1~DecGrp~declined" then
            sawDeclinedN = true
          end
        end
        assert(#OS.Driver.queue == 0 and sawDeclinedN, "ERR_DECLINE_GROUP_S must dequeue rider and send N~1~DecGrp~declined")
        OS.Driver.Close()

        -- 3. Manual party leave sends C~ to driver
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Leave Lock", dest = "Orgrimmar", price = 20000, state = "open", seats = 3, faction = "H" })
        assert(OS.Rider.BookDriver(OS.AdapterHost.GetDrivers("Orgrimmar")[1]) == true)
        local lvId = OS.Rider.active.id
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Leave Lock", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        assert(OS.Rider.active and OS.Rider.active.stage == "ingroup")
        MockState.sentAddon = {}
        MockState.inGroup = false
        MockState.groupMembers = {}
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        local sawLeaveC = false
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "OPENSUM" and m.chatType == "WHISPER" and m.target == "Leave Lock" and m.msg == ("C~1~" .. lvId) then
            sawLeaveC = true
          end
        end
        assert(OS.Rider.active == nil and sawLeaveC, "Manual party leave must clear active ride and send C~1~" .. tostring(lvId))

        -- 4. GetChannelIdBySubstr skips disabled channel across all lookup branches
        assert(OS.GetChannelIdBySubstr("services") == 4, "Enabled Services channel must resolve to id 4")
        MockState.disabledChannels["Services"] = true
        assert(OS.GetChannelIdBySubstr("services") == 0 and OS.GetChannelIdBySubstr("Services") == 0,
          "GetChannelIdBySubstr must skip disabled Services channel")
        MockState.disabledChannels["Services"] = nil

        -- 5. WuberBridge HandleSystemMessage removes native driver & emits DRIVER_UNREACHABLE when Wuber disabled
        OS.AdapterHost.SetEnabled("wuber", false)
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "Ghost Lock", dest = "Orgrimmar", price = 20000, state = "open", seats = 3, faction = "H" })
        assert(#OS.AdapterHost.GetDrivers("Orgrimmar", true, 0) == 1)
        local unreachWho = nil
        OS.On("DRIVER_UNREACHABLE", function(who) unreachWho = who end)
        OS.FireWowEvent("CHAT_MSG_SYSTEM", "No player named 'Ghost Lock' is currently playing.")
        assert(#OS.AdapterHost.GetDrivers("Orgrimmar", true, 0) == 0,
          "HandleSystemMessage must remove native driver when Wuber adapter is disabled")
        assert(unreachWho == "Ghost Lock",
          "HandleSystemMessage must emit DRIVER_UNREACHABLE when Wuber adapter is disabled, got " .. tostring(unreachWho))
        OS.AdapterHost.SetEnabled("wuber", true)

        -- 6. RIDER_CHANGED clears QBM._cache before RefreshRide (via client-verified CheckArrival, NOT untrusted S~done)
        MockState.zone = "Durotar"
        MockState.mapID = 1411
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "FreeCache Lock", dest = "Orgrimmar", mapID = 1454, x = 0.45, y = 0.64, price = 0, state = "open", seats = 3, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
        assert(OS.Rider.QuickRideLocation("orgrimmar", 0) == true)
        local fcId = OS.Rider.active.id
        OS.db.rider.freeCooldown["freecache lock"] = OS.Epoch() + 600
        OS.Emit("DRIVERS_CHANGED")
        OS.MainWindow.ShowTab("ride")
        OS.MainWindow.SetRideMode("qb_list")
        local QBM = OS.QuickBookMenu
        assert(QBM._cache ~= nil and QBM.rows[1].loc ~= nil and QBM.rows[1].loc.key == "orgrimmar" and QBM.rows[1].loc.qrIsFree == false,
          "Initial cooldown Free QR cache must mark qrIsFree=false")
        assert(not QBM.rows[1].priceTxt:GetText():find("Free", 1, true),
          "Initial cooldown Free QR row must not display Free")
        -- Untrusted wire S~done / S~arrived MUST NOT clear freeCooldown or flip qrIsFree
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "S~1~" .. fcId .. "~done", "WHISPER", "FreeCache Lock")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. fcId .. "~0~10", "WHISPER", "FreeCache Lock")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "S~1~" .. fcId .. "~arrived", "WHISPER", "FreeCache Lock")
        assert(OS.db.rider.freeCooldown["freecache lock"] ~= nil and QBM.rows[1].loc.qrIsFree == false,
          "Untrusted wire S~done/S~arrived must NOT clear freeCooldown or flip qrIsFree")
        -- Client-verified CheckArrival clears freeCooldown and emits RIDER_CHANGED -> clears QBM._cache immediately
        OS.FireWowEvent("CONFIRM_SUMMON")
        OS.Rider.AcceptPendingSummon()
        MockState.zone = "Orgrimmar"
        MockState.mapID = 1454
        OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
        assert(OS.db.rider.freeCooldown["freecache lock"] == nil, "Client-verified CheckArrival must clear freeCooldown")
        assert(QBM.rows[1].loc ~= nil and QBM.rows[1].loc.key == "orgrimmar" and QBM.rows[1].loc.qrIsFree == true,
          "RIDER_CHANGED must clear QBM._cache before RefreshRide so ClearFreeCd updates row immediately")
        assert(QBM.rows[1].priceTxt:GetText():find("Free", 1, true),
          "RIDER_CHANGED refresh must restore Free price label after ClearFreeCd")
        OS.Rider.EndRide()
        OS.MainWindow.frame:Hide()

        -- 7. UNIT_SPELLCAST_FAILED does not abort active summoning/portal; UNIT_SPELLCAST_INTERRUPTED still reverts
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~FailSp~Orgrimmar~50000~~0.3.0~", "WHISPER", "Fail Rider")
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Fail Rider", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        OS.Driver.OnSummonClicked("FailSp")
        OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "summoning" and OS.Driver.castingReqId == "FailSp")
        OS.FireWowEvent("UNIT_SPELLCAST_FAILED", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "summoning" and OS.Driver.castingReqId == "FailSp",
          "UNIT_SPELLCAST_FAILED must NOT abort active summoning")
        OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "portal" and OS.Driver.castingReqId == "FailSp")
        OS.FireWowEvent("UNIT_SPELLCAST_FAILED", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "portal" and OS.Driver.castingReqId == "FailSp",
          "UNIT_SPELLCAST_FAILED must NOT abort active portal")
        OS.FireWowEvent("UNIT_SPELLCAST_INTERRUPTED", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "joined" and OS.Driver.castingReqId == nil,
          "UNIT_SPELLCAST_INTERRUPTED must still revert active portal to joined")
        MockState.inGroup = false
        MockState.groupMembers = {}
        OS.Driver.Close()

        -- 8. WorldMapPopover uses BackdropTemplate, opaque backdrop, and stone surface
        local fakeChild6 = CreateFrame("Frame", nil, UIParent)
        fakeChild6:SetSize(1000, 500)
        WorldMapFrame = CreateFrame("Frame", "WorldMapFrame", UIParent)
        WorldMapFrame.ScrollContainer = { Child = fakeChild6 }
        WorldMapFrame.GetMapID = function() return 1454 end
        WorldMapFrame:Show()
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native", { name = "PopBg Lock", dest = "Orgrimmar", mapID = 1454, x = 0.5, y = 0.4, price = 30000, state = "open", seats = 2, faction = "H" })
        OS.WorldMapPins.Refresh()
        local popPin = OS.WorldMapPins.pins[1]
        assert(popPin ~= nil and popPin:IsShown(), "WorldMapPin 1 must show for popover test")
        OS.WorldMapPins.ShowPopover(popPin)
        local pop = MockState.frames["WildSummonsMapPopover"]
        assert(pop ~= nil and pop == OS.WorldMapPins.popover and pop:IsShown(), "ShowPopover must create and show WildSummonsMapPopover")
        assert(pop._template == "BackdropTemplate", "WildSummonsMapPopover must use BackdropTemplate, got " .. tostring(pop._template))
        assert(pop._backdrop ~= nil, "WildSummonsMapPopover must apply a backdrop spec")
        assert(pop._bgColor ~= nil and (pop._bgColor[4] or 0) >= 0.9, "WildSummonsMapPopover must set opaque backdrop color (alpha >= 0.9)")
        assert(pop._osChrome ~= nil and pop._backdrop.bgFile == OS.UITheme.WOW.chatBg, "WildSummonsMapPopover must use Classic WoW opaque backdrop")
        OS.WorldMapPins.HidePopover()
        OS.WorldMapPins.HideAll()
        WorldMapFrame:Hide()
        WorldMapFrame = nil
        OS.AdapterHost.ClearSightings()

        -- 9. ApplyWindowChrome without SetBackdrop creates opaque _osBgFill fallback texture
        local plainFrame = CreateFrame("Frame", nil, UIParent)
        plainFrame:SetSize(240, 160)
        plainFrame.SetBackdrop = nil
        OS.UITheme.ApplyWindowChrome(plainFrame, { compact = true })
        assert(plainFrame._osBgFill ~= nil and plainFrame._osBgFill:IsShown(), "ApplyWindowChrome without SetBackdrop must create visible _osBgFill texture")
        assert(plainFrame._osBgFill._color ~= nil and (plainFrame._osBgFill._color[4] or 0) >= 0.9, "ApplyWindowChrome _osBgFill fallback must be opaque (alpha >= 0.9)")
        plainFrame:Hide()

        -- 10. v0.3.2: OS.GetChannelSlotStats / NoteChannelCapHit, OS.HideAddonChannel, CHANNEL_PASSWORD_REQUEST -> CHAT_CHANNEL_PASSWORD, /w WTB summon -> R~ upgrade
        MockState.disabledChannels["Services"] = true
        local stCap = OS.GetChannelSlotStats()
        local baseCnt = stCap.count
        assert(baseCnt >= 6 and stCap.disabled == 1 and stCap.cap == 20 and stCap.full == false,
          "GetChannelSlotStats must count all channels incl. disabled (got count=" .. tostring(stCap.count) .. " dis=" .. tostring(stCap.disabled) .. ")")
        assert(OS.NoteChannelCapHit() == baseCnt and OS.GetChannelSlotStats().full == true,
          "NoteChannelCapHit must lower OS.channelCap to current slot count and mark full")
        local jid, jerr = OS.JoinChan("WuberLiftH")
        assert(jid == 0 and jerr == "channel_cap", "JoinChan at channel cap must return 0, channel_cap")
        OS.channelCap = 20
        MockState.disabledChannels["Services"] = nil

        MockState.removedChannels = {}
        assert(OS.HideAddonChannel("OpenSummonH") == true, "HideAddonChannel must succeed for OpenSummonH")
        assert(#MockState.removedChannels == 2 and MockState.removedChannels[1].channel == "OpenSummonH",
          "HideAddonChannel must remove addon channel from ChatFrame1..N")
        assert(OS.HideAddonChannel("Trade") == false, "HideAddonChannel must refuse non-addon channels like Trade")

        MockState.hiddenPopups = {}
        MockState.popups["CHAT_CHANNEL_PASSWORD"] = { which = "CHAT_CHANNEL_PASSWORD" }
        OS.FireWowEvent("CHANNEL_PASSWORD_REQUEST", "WuberRideH")
        local hidPw = false
        for i = 1, #MockState.hiddenPopups do
          if MockState.hiddenPopups[i] == "CHAT_CHANNEL_PASSWORD" then hidPw = true; break end
        end
        assert(hidPw, "Top-level CHANNEL_PASSWORD_REQUEST must call StaticPopup_Hide('CHAT_CHANNEL_PASSWORD')")
        assert(MockState.channels["WuberRideH"] == nil, "CHANNEL_PASSWORD_REQUEST on WuberRideH must leave & advance walk")

        -- /w WTB summon -> WUBER R~ in-place upgrade (wwire B1)
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        MockState.sentAddon = {}
        OS.FireWowEvent("CHAT_MSG_WHISPER", "WTB summon to Orgrimmar for 5g", "Wub Rider")
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].adapterId == "whisper",
          "Whisper WTB summon must create initial whisper queue entry")
        MockState.sentAddon = {}
        OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "R~1~WubUpg~Orgrimmar~50000~0~0~3.0.1", "WHISPER", "Wub Rider")
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].id == "WubUpg" and OS.Driver.queue[1].adapterId == "wyft",
          "WUBER R~ after /w WTB summon must upgrade whisper entry in-place (not reject busy)")
        local sawUpgA, sawUpgBusy = false, false
        for i = 1, #MockState.sentAddon do
          local m = MockState.sentAddon[i]
          if m.prefix == "WUBER" and m.target == "Wub Rider" then
            if m.msg:sub(1, 11) == "A~1~WubUpg~" then sawUpgA = true end
            if m.msg == "N~1~WubUpg~busy" then sawUpgBusy = true end
          end
        end
        assert(sawUpgA and not sawUpgBusy, "Upgraded R~ must reply A~1~WubUpg~ and NEVER N~1~WubUpg~busy")
        OS.Driver.Close()
      `,
        "15f Wave 3 & v0.3.2 regressions"
      );
    },
  },
  {
    name: "16. SUMUNION Adapter, Merge Priority, Driver/Rider Flows, Init Identity & Blocklist",
    run() {
      // 16a. FairSort 3-adapter tie-break (native > wuber > sumunion > chat), sources order, PreserveSparse guards & AdapterHost TTL/shadowing
      {
        const L1 = createLuaState();
      runLua(
        L1,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        local FS = OS.FairSort

        -- All pairwise exact-ts tie-breaks & 4-way sources order (native > wuber > sumunion > chat)
        local m4 = FS.Merge({
          chat     = { a = { adapterId = "chat",     key = "d4", name = "D4", dest = "Orgrimmar", price = 90000, ts = 1000, readOnly = true } },
          sumunion = { a = { adapterId = "sumunion", key = "d4", name = "D4", dest = "Orgrimmar", price = 70000, ts = 1000, readOnly = false } },
          wuber    = { a = { adapterId = "wuber",    key = "d4", name = "D4", dest = "Orgrimmar", price = 60000, ts = 1000, readOnly = false } },
          native   = { a = { adapterId = "native",   key = "d4", name = "D4", dest = "Orgrimmar", price = 50000, ts = 1000, readOnly = false } },
        })
        assert(#m4 == 1 and m4[1].adapterId == "native" and m4[1].price == 50000, "4-way exact tie must pick native")
        assert(#m4[1].sources == 4 and m4[1].sources[1] == "native" and m4[1].sources[2] == "wuber" and m4[1].sources[3] == "sumunion" and m4[1].sources[4] == "chat",
          "Merged sources must sort native > wuber > sumunion > chat")

        local mNW = FS.Merge({
          wuber  = { a = { adapterId = "wuber",  key = "nw", name = "NW", dest = "Orgrimmar", price = 60000, ts = 1000, readOnly = false } },
          native = { a = { adapterId = "native", key = "nw", name = "NW", dest = "Orgrimmar", price = 50000, ts = 1000, readOnly = false } },
        })
        assert(mNW[1].adapterId == "native" and mNW[1].sources[1] == "native" and mNW[1].sources[2] == "wuber", "native must beat wuber on exact tie")

        local mNS = FS.Merge({
          sumunion = { a = { adapterId = "sumunion", key = "ns", name = "NS", dest = "Orgrimmar", price = 70000, ts = 1000, readOnly = false } },
          native   = { a = { adapterId = "native",   key = "ns", name = "NS", dest = "Orgrimmar", price = 50000, ts = 1000, readOnly = false } },
        })
        assert(mNS[1].adapterId == "native" and mNS[1].sources[1] == "native" and mNS[1].sources[2] == "sumunion", "native must beat sumunion on exact tie")

        local mWS = FS.Merge({
          sumunion = { a = { adapterId = "sumunion", key = "ws", name = "WS", dest = "Orgrimmar", price = 70000, ts = 1000, readOnly = false } },
          wuber    = { a = { adapterId = "wuber",    key = "ws", name = "WS", dest = "Orgrimmar", price = 60000, ts = 1000, readOnly = false } },
        })
        assert(mWS[1].adapterId == "wuber" and mWS[1].sources[1] == "wuber" and mWS[1].sources[2] == "sumunion", "wuber must beat sumunion on exact tie")

        local mSC = FS.Merge({
          chat     = { a = { adapterId = "chat",     key = "sc", name = "SC", dest = "Orgrimmar", price = 90000, ts = 2000, readOnly = true } },
          sumunion = { a = { adapterId = "sumunion", key = "sc", name = "SC", dest = "Orgrimmar", price = 70000, ts = 1000, readOnly = false } },
        })
        assert(mSC[1].adapterId == "sumunion" and mSC[1].sources[1] == "sumunion" and mSC[1].sources[2] == "chat", "Structured sumunion must beat readOnly chat even with older ts")

        -- Newer ts wins across structured adapters, and explicit 0c is preserved
        local mNewSu = FS.Merge({
          native   = { a = { adapterId = "native",   key = "nt", name = "NT", dest = "Orgrimmar", price = 50000, ts = 1000, readOnly = false } },
          sumunion = { a = { adapterId = "sumunion", key = "nt", name = "NT", dest = "Orgrimmar", price = 0,     ts = 1100, readOnly = false } },
        })
        assert(mNewSu[1].adapterId == "sumunion" and mNewSu[1].price == 0, "Newer sumunion ts must win and preserve explicit 0c")

        -- PreserveSparse dest-match guard: different destinations must NOT copy seats, note, mapID, or quickRide
        local psDiff = FS.Merge({
          native   = { a = { adapterId = "native",   key = "pd", name = "PD", dest = "Orgrimmar", mapID = 1454, x = 0.45, y = 0.64, price = 50000, seats = 3, queue = 0, note = "Org", quickRide = true, driverLevel = 60, ts = 1000, readOnly = false } },
          sumunion = { a = { adapterId = "sumunion", key = "pd", name = "PD", dest = "Gadgetzan", mapID = 0,    x = 0,    y = 0,    price = 40000, seats = nil, queue = 0, note = "", quickRide = false, ts = 1100, readOnly = false } },
        })
        assert(psDiff[1].dest == "Gadgetzan" and psDiff[1].seats == nil and psDiff[1].mapID == 0 and psDiff[1].note == "" and psDiff[1].quickRide == false,
          "PreserveSparse must NOT copy fields across mismatched destinations")

        -- PreserveSparse same-dest enrichment (aliases normalize to same destKey)
        local psSame = FS.Merge({
          native   = { a = { adapterId = "native",   key = "ps", name = "PS", dest = "Orgrimmar", mapID = 1454, x = 0.45, y = 0.64, price = 50000, seats = 3, queue = 0, note = "Valley", quickRide = true, driverLevel = 60, ts = 1000, readOnly = false } },
          sumunion = { a = { adapterId = "sumunion", key = "ps", name = "PS", dest = "org",       mapID = 0,    x = 0,    y = 0,    price = 40000, seats = nil, queue = 0, note = "", quickRide = false, ts = 1100, readOnly = false } },
        })
        assert(psSame[1].seats == 3 and psSame[1].note == "Valley" and psSame[1].mapID == 1454 and psSame[1].x == 0.45 and psSame[1].quickRide == true and psSame[1].driverLevel == 60,
          "PreserveSparse must enrich same-dest fields")

        -- PreserveSparse readOnly guard: readOnly dst must never inherit quickRide
        local psRo = FS.Merge({
          chat  = { a = { adapterId = "chat",  key = "pr", name = "PR", dest = "Orgrimmar", price = 50000, queue = 0, quickRide = false, driverLevel = 60, ts = 1100, readOnly = true } },
          other = { a = { adapterId = "other", key = "pr", name = "PR", dest = "Orgrimmar", price = 50000, queue = 0, quickRide = true,  driverLevel = 60, ts = 1000, readOnly = true } },
        })
        assert(psRo[1].quickRide == false, "PreserveSparse must NEVER mark readOnly destination as quickRide")

        -- PreserveSparse queue==0 guard: non-zero queue on either src or dst blocks quickRide propagation
        local psSrcQ = FS.Merge({
          native   = { a = { adapterId = "native",   key = "sq", name = "SQ", dest = "Orgrimmar", price = 50000, seats = 3, queue = 1, quickRide = true,  driverLevel = 60, ts = 1000, readOnly = false } },
          sumunion = { a = { adapterId = "sumunion", key = "sq", name = "SQ", dest = "Orgrimmar", price = 40000, seats = nil, queue = 0, quickRide = false, ts = 1100, readOnly = false } },
        })
        assert(psSrcQ[1].seats == 3 and psSrcQ[1].quickRide == false, "PreserveSparse must NOT copy quickRide when src.queue > 0")
        local psDstQ = FS.Merge({
          native = { a = { adapterId = "native", key = "dq", name = "DQ", dest = "Orgrimmar", price = 50000, seats = 3, queue = 0, quickRide = true,  driverLevel = 60, ts = 1000, readOnly = false } },
          wuber  = { a = { adapterId = "wuber",  key = "dq", name = "DQ", dest = "Orgrimmar", price = 40000, seats = 3, queue = 1, quickRide = false, ts = 1100, readOnly = false } },
        })
        assert(psDstQ[1].quickRide == false, "PreserveSparse must NOT copy quickRide when dst.queue > 0")

        -- PreserveSparse (0,0) coordinate guard: mapID>0 with (0,0) coords must NOT overwrite (0,0,0)
        local psZero = FS.Merge({
          native   = { a = { adapterId = "native",   key = "pz", name = "PZ", dest = "Orgrimmar", mapID = 1454, x = 0, y = 0, price = 50000, seats = 3, queue = 0, ts = 1000, readOnly = false } },
          sumunion = { a = { adapterId = "sumunion", key = "pz", name = "PZ", dest = "Orgrimmar", mapID = 0,    x = 0, y = 0, price = 40000, seats = nil, queue = 0, ts = 1100, readOnly = false } },
        })
        assert(psZero[1].mapID == 0 and psZero[1].x == 0 and psZero[1].y == 0, "PreserveSparse must reject (0,0) coords even when mapID > 0")

        -- AdapterHost SUMUNION_TTL = 720 & HasOpenDriverFor shadowing
        OS.AdapterHost.ClearSightings()
        local baseT = MockState.time
        OS.AdapterHost.ReportDriver("sumunion", { name = "Ttl Su", dest = "Everlook", price = 50000, state = "open", seats = nil, faction = "H", driverLevel = 60, ts = baseT })
        MockState.time = baseT + 719
        OS.AdapterHost.Prune()
        assert(#OS.AdapterHost.GetDrivers("Everlook") == 1 and OS.AdapterHost.HasStructuredDriver("Ttl Su") == true and OS.AdapterHost.HasOpenDriverFor("Everlook") == true,
          "SUMUNION sighting must stay alive at +719s (< 720s TTL)")
        MockState.time = baseT + 721
        OS.AdapterHost.Prune()
        assert(#OS.AdapterHost.GetDrivers("Everlook") == 0 and OS.AdapterHost.HasStructuredDriver("Ttl Su") == false and OS.AdapterHost.HasOpenDriverFor("Everlook") == false,
          "SUMUNION sighting must prune at +721s (> 720s TTL)")

        -- HasOpenDriverFor shadowing: native seats==0 shadows sumunion seats==nil on same dest even when sumunion ts is newer
        local tNow = MockState.time
        OS.AdapterHost.ReportDriver("native",   { name = "Full Both", dest = "Orgrimmar", price = 50000, state = "open", seats = 0, faction = "H", ts = tNow })
        MockState.time = tNow + 5
        OS.AdapterHost.ReportDriver("sumunion", { name = "Full Both", dest = "Orgrimmar", price = 50000, state = "open", seats = nil, faction = "H", driverLevel = 60, ts = tNow + 5 })
        assert(OS.AdapterHost.HasOpenDriverFor("Orgrimmar") == false, "native seats==0 must shadow sumunion seats==nil on same dest")
      `,
          "16a FairSort 3-adapter merge & PreserveSparse"
        );
      }
      checkAndReleaseStates("16a");

      // 16b. Init defaults/migration, IsAddCh exact match, ChannelOutbox multi-scope coalescing, OS.IsSelf & Blocklist realmless identity
      {
        const L2a = createLuaState(`
        WildSummonsDB = {
          schemaVersion = 2,
          adapters = { native = true, wuber = true, chat = true, sumunion = false },
        }
      `);
      runLua(
        L2a,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        assert(OS.DEFAULTS.adapters.sumunion == true, "DEFAULTS.adapters.sumunion must be true")
        assert(OS.db.schemaVersion == 2, "schemaVersion must remain 2")
        assert(OS.AdapterHost.IsEnabled("sumunion") == false, "User explicit adapters.sumunion=false must be preserved across EnsureDB")
      `,
          "16b DB explicit sumunion=false preservation"
        );
      }
      checkAndReleaseStates("16b-1");

      {
        const L2aMig = createLuaState(`
        WildSummonsDB = {
          adapters = { native = true, wuber = true, chat = true },
        }
      `);
      runLua(
        L2aMig,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        assert(OS.db.schemaVersion == 2, "MigrateDB + EnsureDB must keep schemaVersion 2")
        assert(OS.db.adapters.sumunion == true and OS.AdapterHost.IsEnabled("sumunion") == true,
          "Missing adapters.sumunion must default to true on upgrade")
      `,
          "16b DB missing sumunion->true upgrade"
        );
      }
      checkAndReleaseStates("16b-2");

      {
        const L2b = createLuaState(`
        MockState.realm = ""
        MockState.playerName = "Nine"
      `);
      runLua(
        L2b,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        -- IsAddCh exact match: SummonersUnion true, SummonersUnion Officers / SummonersUnion2 false
        MockState.channels["SummonersUnion Officers"] = 12
        MockState.channelById[12] = "SummonersUnion Officers"
        MockState.channels["SummonersUnion2"] = 13
        MockState.channelById[13] = "SummonersUnion2"
        assert(OS.HideAddonChannel("SummonersUnion") == true, "HideAddonChannel must match SummonersUnion")
        assert(OS.HideAddonChannel("6. SummonersUnion") == true, "HideAddonChannel must match numbered SummonersUnion")
        assert(OS.HideAddonChannel("SummonersUnion Officers") == false, "HideAddonChannel must reject SummonersUnion Officers")
        assert(OS.HideAddonChannel("SummonersUnion2") == false, "HideAddonChannel must reject SummonersUnion2")
        assert(OS.LeaveChan("SummonersUnion Officers") == false and MockState.channels["SummonersUnion Officers"] == 12,
          "LeaveChan must NEVER leave SummonersUnion Officers")
        local noticeFlt = MockState.chatFilters["CHAT_MSG_CHANNEL_NOTICE"] and MockState.chatFilters["CHAT_MSG_CHANNEL_NOTICE"][1]
        assert(noticeFlt ~= nil, "CHAT_MSG_CHANNEL_NOTICE filter must be registered")
        assert(noticeFlt(ChatFrame1, "CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "6. SummonersUnion", "", "", 0, 6, "SummonersUnion") == true,
          "Channel notice filter must suppress SummonersUnion")
        assert(noticeFlt(ChatFrame1, "CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "12. SummonersUnion Officers", "", "", 0, 12, "SummonersUnion Officers") == false,
          "Channel notice filter must NOT suppress SummonersUnion Officers")

        -- ChannelOutbox multi-scope coalescing, coalesceKey, DropShiftBeacons (D~ only, #1096) & PurgeAdapter
        MockState.combat = true
        OS.ChannelOutbox.Reset()
        assert(OS.ChannelOutbox.Enqueue("OPENSUM", "D", "D~1~Orgrimmar~open", "CHANNEL", 7, "OpenSummonH", { adapterId = "native" }))
        assert(OS.ChannelOutbox.Enqueue("WUBER", "on", "D~1~Orgrimmar~open", "CHANNEL", 8, "WuberRideH", { adapterId = "wuber" }))
        assert(OS.ChannelOutbox.Enqueue("OPENSUM", "D", "D~1~Orgrimmar~whisp", "WHISPER", "Rider One", nil, { adapterId = "native" }))
        assert(OS.ChannelOutbox.Size() == 3, "Different scopes (CHANNEL vs WHISPER) must not overwrite in ChannelOutbox")
        assert(OS.ChannelOutbox.Enqueue("SUMUNION", "ok", "1~S~ok", "whisper", "Rider One", nil, { adapterId = "sumunion", coalesceKey = "ok:rider one" }))
        assert(OS.ChannelOutbox.Enqueue("SUMUNION", "ok", "1~S~ok", "WHISPER", "Rider Two", nil, { adapterId = "sumunion", coalesceKey = "ok:rider two" }))
        assert(OS.ChannelOutbox.Size() == 5, "Distinct coalesceKey items must stay separate")
        assert(OS.ChannelOutbox.Enqueue("SUMUNION", "ok", "1~S~ok", "WHISPER", "Rider One", nil, { adapterId = "sumunion", coalesceKey = "ok:rider one" }))
        assert(OS.ChannelOutbox.Size() == 5, "Duplicate coalesceKey across normalized dist must coalesce in place")
        assert(OS.ChannelOutbox.Enqueue("OPENSUM", "Q", "Q~1~", "CHANNEL", 7, "OpenSummonH", { adapterId = "native" }))
        assert(OS.ChannelOutbox.DropShiftBeacons() == 3, "DropShiftBeacons must drop all 3 D~ / kind=='D' beacons")
        assert(OS.ChannelOutbox.Size() == 3)
        assert(OS.ChannelOutbox.PurgeAdapter("sumunion") == 2 and OS.ChannelOutbox.Size() == 1,
          "PurgeAdapter('sumunion') must remove remaining sumunion items only")
        OS.ChannelOutbox.Reset()
        MockState.combat = false

        -- OS.IsSelf realmless single-word "Nine" vs "Nine-Spirits" false-positive fix & trailing "-"
        assert(OS.PlayerRealm() == "", "Mock realm must be empty")
        assert(OS.IsSelf("Nine") == true)
        assert(OS.IsSelf("Nine-") == true, "Trailing '-' must strip and match self")
        assert(OS.IsSelf("Nine - ") == true, "Spaced trailing '-' must strip and match self")
        assert(OS.IsSelf("Nine-CamWow") == true, "CamWow tag must strip and match self")
        assert(OS.IsSelf("Nine-Realm1") == true, "RealmN suffix must strip and match self")
        assert(OS.IsSelf("Nine-Spirits") == false, "Single-word Nine must NOT false-match Nine-Spirits")
        assert(OS.IsSelf("Nine-Spirits-EU1") == false, "Nine must NOT match Nine-Spirits-EU1")
        assert(OS.IsSelf("Nine-Spirits-Realm") == false, "Nine must NOT match Nine-Spirits-Realm")

        -- Blocklist realmless space/hyphen lookup (incl. 'Unknown' realm), merge, removal (both keys), self & crew protection
        local okB1 = OS.Block.Add("Dark Moon", "driver", "grief")
        assert(okB1 == true)
        assert(OS.Block.IsBlocked("Dark-Moon", "driver") == true, "Realmless Blocklist must match Dark-Moon for Dark Moon")
        assert(OS.Block.Get("Dark-Moon").name == "Dark Moon")
        assert(OS.Block.Add("Dark-Moon", "rider", "", "queue_row") == true)
        assert(OS.Block.Count() == 1 and OS.Block.Get("Dark Moon").role == "both", "Space/hyphen block must merge on single entry")
        assert(OS.Block.Remove("Dark-Moon") == true and OS.Block.Count() == 0, "Remove('Dark-Moon') must remove Dark Moon")
        assert(OS.Block.Add("Shadow-Lock", "rider") == true and OS.Block.IsBlocked("Shadow Lock", "rider") == true, "Reverse hyphen->space lookup must work")
        OS.Block.Remove("Shadow Lock")
        OS.db.blocklist["dup guy"] = { name = "Dup Guy", role = "driver", note = "", ts = 100 }
        OS.db.blocklist["dup-guy"] = { name = "Dup-Guy", role = "rider", note = "", ts = 100 }
        assert(OS.Block.Remove("Dup Guy") == true and OS.db.blocklist["dup guy"] == nil and OS.db.blocklist["dup-guy"] == nil,
          "Block.Remove must clear both key and alt realmless keys")
        MockState.realm = "Unknown"
        assert(OS.Block.Add("Unknown Realm", "driver") == true and OS.Block.IsBlocked("Unknown-Realm", "driver") == true,
          "AltRealmlessKey must treat 'Unknown' realm as realmless")
        OS.Block.Remove("Unknown Realm")
        MockState.realm = ""
        local okSelfB, errSelfB = OS.Block.Add("Nine-", "driver")
        assert(not okSelfB and errSelfB == "self", "Block.Add('Nine-') must reject self")
        assert(OS.Driver.AddCrew("Click Helper") == true)
        local okCrewB, errCrewB = OS.Block.Add("Click-Helper", "rider")
        assert(not okCrewB and errCrewB == "crew", "Block.Add('Click-Helper') must protect crew 'Click Helper'")
      `,
          "16b Init IsAddCh, ChannelOutbox, OS.IsSelf & Blocklist realmless"
        );
      }
      checkAndReleaseStates("16b-3");

      {
        const L2c = createLuaState(`
        MockState.realm = ""
        MockState.playerName = "Nine Spirits"
      `);
      runLua(
        L2c,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        assert(OS.IsSelf("Nine Spirits") == true)
        assert(OS.IsSelf("Nine-Spirits") == true, "Two-word realmless Nine Spirits must match Nine-Spirits")
        assert(OS.IsSelf("Nine Spirits-") == true, "Trailing '-' on two-word realmless name must match self")
        assert(OS.IsSelf("Nine-Spirits-") == true, "Trailing '-' on hyphenated two-word name must match self")
        assert(OS.IsSelf("Nine Spirits-CamWow") == true)
        assert(OS.IsSelf("Nine-Spirits-Realm1") == true)
        assert(OS.IsSelf("Nine-Spirits-Realm") == true, "StripOwnRealm must strip realmless -Realm suffix on hyphenated two-word name")
        assert(OS.IsSelf("Nine") == false and OS.IsSelf("Nine Spirits Two") == false)
        local okSelf2, errSelf2 = OS.Block.Add("Nine-Spirits", "driver")
        assert(not okSelf2 and errSelf2 == "self", "Block.Add('Nine-Spirits') must reject self 'Nine Spirits'")
      `,
          "16b two-word realmless OS.IsSelf"
        );
      }
      checkAndReleaseStates("16b");

      // 16c. SummonersUnion wire whitelist, Ping()=0 TX, noops, 30s advert gap / 300s heartbeat / 1.2s pacer / 20/min breaker, SendOffOnce atomic flip & IsTSULoaded(), IsQuickRide rejected
      {
        const L3 = createLuaState();
      runLua(
        L3,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local su = OS.AdapterHost.Get("sumunion")
        assert(su ~= nil and su.prefix == "SUMUNION" and su.readOnly == false and su.supportsQuickRide == false)
        assert(su.ActiveChannelName() == "SummonersUnion")

        -- Ping() = 0 TX, BroadcastBounty = unsupported, unsupported verbs = true, "noop" (0 TX), IsQuickRide rejected
        MockState.sentAddon = {}
        local okP, errP = su:Ping()
        assert(not okP and errP == "passive" and #MockState.sentAddon == 0, "SummonersUnion:Ping must emit 0 TX and return false, passive")
        local okBty, errBty = su:BroadcastBounty("Orgrimmar", 10000, 30)
        assert(not okBty and errBty == "unsupported" and #MockState.sentAddon == 0)
        local noopMethods = {
          { "SendDecline", { "Rider One", "Id1234", "busy" } },
          { "SendCancel", { "Rider One", "Id1234" } },
          { "SendQueuePos", { "Rider One", "Id1234", 1, 45 } },
          { "SendStage", { "Rider One", "Id1234", "portal" } },
          { "SendLanded", { "Rider One", "Id1234" } },
          { "SendSummonAccepted", { "Rider One", "Id1234" } },
        }
        for i = 1, #noopMethods do
          local m = noopMethods[i]
          local okN, msgN = su[m[1]](su, (table.unpack or unpack)(m[2]))
          assert(okN == true and msgN == "noop", m[1] .. " must return true, 'noop'")
        end
        assert(#MockState.sentAddon == 0, "Unsupported SUMUNION verbs must emit 0 TX")

        local okQrReq, errQrReq = su:SendRequest("Su Driver", { id = "QrTest", dest = "Orgrimmar", price = 20000, isQuickRide = true })
        assert(not okQrReq and errQrReq == "no_quickride" and #MockState.sentAddon == 0, "SendRequest must reject Quick Ride")
        local okHostQr, _, errHostQr = OS.AdapterHost.SendRequest({ name = "Su Driver", dest = "Orgrimmar", price = 20000, state = "open", adapterId = "sumunion" }, { id = "QrTest", dest = "Orgrimmar", price = 20000, isQuickRide = true })
        assert(not okHostQr and errHostQr == "no_adapter" and #MockState.sentAddon == 0,
          "AdapterHost.SendRequest must reject Quick Ride on sumunion with no_adapter")

        -- Inbound wire validation, scope isolation, silent flag ignore, self-echo & blocklist
        OS.AdapterHost.ClearSightings()
        local d0 = su:Stats().dropped
        su.HandleMessage("1~S~on~50000~60~Blackrock Mountain~Fast lock", "CHANNEL", "Su Valid", "SummonersUnion")
        su.HandleMessage("1~S~on~0~20~Orgrimmar~Free ride", "GUILD", "Su Free", "")
        su.HandleMessage("1~S~on~0~20~Orgrimmar~Free ride", "PARTY", "Su Free", "")
        su.HandleMessage("1~S~on~0~20~Orgrimmar~Free ride", "RAID", "Su Free", "")
        assert(#OS.AdapterHost.GetDrivers("", true) == 1, "GUILD/PARTY/RAID 1~S~on must be ignored")
        su.HandleMessage("1~S~on~0~20~Orgrimmar~Free ride", "CHANNEL", "Su Free", "SummonersUnion")
        local suList = OS.AdapterHost.GetDrivers("", true)
        assert(#suList == 2, "Valid CHANNEL 1~S~on must register both drivers")
        for i = 1, #suList do
          if suList[i].name == "Su Valid" then
            assert(suList[i].dest == "Blackrock Spire" and suList[i].destWire == "Blackrock Mountain" and suList[i].seats == nil and suList[i].mapID == 0 and suList[i].quickRide == false)
          elseif suList[i].name == "Su Free" then
            assert(suList[i].price == 0 and suList[i].seats == nil and suList[i].quickRide == false)
          end
        end

        -- Invalid level/price/scope/channel & TSU flags
        su.HandleMessage("1~S~on~50000~19~Orgrimmar~", "CHANNEL", "Low Lvl", "SummonersUnion")
        su.HandleMessage("1~S~on~50000~101~Orgrimmar~", "CHANNEL", "High Lvl", "SummonersUnion")
        su.HandleMessage("1~S~on~50000~20.5~Orgrimmar~", "CHANNEL", "Dec Lvl", "SummonersUnion")
        su.HandleMessage("1~S~on~-1~60~Orgrimmar~", "CHANNEL", "Neg Price", "SummonersUnion")
        su.HandleMessage("1~S~on~99990001~60~Orgrimmar~", "CHANNEL", "Big Price", "SummonersUnion")
        su.HandleMessage("1~S~on~1e5~60~Orgrimmar~", "CHANNEL", "Sci Price", "SummonersUnion")
        su.HandleMessage("1~S~on~50000~60~Orgrimmar~", "WHISPER", "Whisp Ad", "")
        su.HandleMessage("1~S~on~50000~60~Orgrimmar~", "INSTANCE_CHAT", "Inst Ad", "")
        su.HandleMessage("1~S~on~50000~60~Orgrimmar~", "CHANNEL", "Wrong Ch", "SummonersUnion Officers")
        su.HandleMessage("1~S~req~Tanaris", "CHANNEL", "Chan Req", "SummonersUnion")
        su.HandleMessage("1~S~ok", "CHANNEL", "Chan Ok", "SummonersUnion")
        assert(#OS.AdapterHost.GetDrivers("", true) == 2 and su:Stats().dropped > d0, "Invalid wire adverts/scopes must be dropped")

        MockState.sentAddon = {}
        su.HandleMessage("1~Q~", "CHANNEL", "Flag Peer", "SummonersUnion")
        su.HandleMessage("1~B~1~S~on~50000~60~Orgrimmar~", "CHANNEL", "Flag Peer", "SummonersUnion")
        su.HandleMessage("1~F~BadGuy~1", "CHANNEL", "Flag Peer", "SummonersUnion")
        su.HandleMessage("1~R~BadGuy~1", "CHANNEL", "Flag Peer", "SummonersUnion")
        su.HandleMessage("1~X~BadGuy~1", "CHANNEL", "Flag Peer", "SummonersUnion")
        su.HandleMessage("1~Y~BadGuy~1", "CHANNEL", "Flag Peer", "SummonersUnion")
        assert(OS.Block.Count() == 0 and #MockState.sentAddon == 0 and #OS.AdapterHost.GetDrivers("", true) == 2,
          "TSU flag/Q/B messages must be silently ignored with 0 blocklist writes and 0 TX")

        -- Pre-HitRaw non-1~S~ drop: 75x 1~B~ packets/60s must NOT false-mute peer's 1~S~on
        for i = 1, 75 do
          su.HandleMessage("1~B~bad~data~" .. i, "CHANNEL", "Stream Peer", "SummonersUnion")
        end
        su.HandleMessage("1~S~on~50000~60~Orgrimmar~Clean stream", "CHANNEL", "Stream Peer", "SummonersUnion")
        local sawStream = false
        for _, d in ipairs(OS.AdapterHost.GetDrivers("Orgrimmar", true)) do
          if d.name == "Stream Peer" then sawStream = true end
        end
        assert(sawStream == true, "75 non-1~S~ packets must not false-mute valid 1~S~on")
        su.HandleMessage("1~S~off", "CHANNEL", "Stream Peer", "SummonersUnion")

        -- Self-echo updates lastOwnEchoAt without self-listing; 1~S~off removes driver
        su.HandleMessage("1~S~on~50000~60~Orgrimmar~", "CHANNEL", "Test Warlock", "SummonersUnion")
        assert(su.ReachFacts().lastOwnEchoAt > 0 and #OS.AdapterHost.GetDrivers("", true) == 2, "Self echo must update reach proof without self-listing")
        su.HandleMessage("1~S~off", "CHANNEL", "Su Valid", "SummonersUnion")
        assert(#OS.AdapterHost.GetDrivers("Blackrock Spire", true) == 0, "1~S~off must remove sender driver")

        -- 30s advert gap & 300s heartbeat & wire whitelist on outbound TX
        MockState.time = 2000
        OS.AdapterHost.SetEnabled("native", false)
        OS.AdapterHost.SetEnabled("wuber", false)
        OS.AdapterHost.SetEnabled("wyft", false)
        MockState.sentAddon = {}
        OS.Driver.Open("Orgrimmar", 50000, 3, "Note 1")
        assert(#MockState.sentAddon == 1 and MockState.sentAddon[1].prefix == "SUMUNION" and MockState.sentAddon[1].chatType == "CHANNEL" and MockState.sentAddon[1].msg == "1~S~on~50000~60~Orgrimmar~Note 1")

        MockState.time = 2005
        OS.Driver.UpdateShiftFields("Orgrimmar", 60000, "Note 2")
        assert(#MockState.sentAddon == 1, "Shift edit inside 30s gap must defer")
        MockState.time = 2029
        OS.RunTickers()
        assert(#MockState.sentAddon == 1, "Deferred edit must NOT emit before 30s gap")
        MockState.time = 2030.5
        OS.RunTickers()
        assert(#MockState.sentAddon == 2 and MockState.sentAddon[2].msg == "1~S~on~60000~60~Orgrimmar~Note 2", "Deferred edit must emit at >=30s")

        -- 300s heartbeat (align OS.Every(30) ticks cleanly: 2300 -> 2329.5 < 300 -> 2331 >= 300 & >= 30s tick)
        MockState.time = 2300
        OS.RunTickers()
        assert(#MockState.sentAddon == 2, "Heartbeat must NOT emit at +269.5s")
        MockState.time = 2329.5
        OS.RunTickers()
        assert(#MockState.sentAddon == 2, "Heartbeat must NOT emit before 300s")
        MockState.time = 2331
        OS.RunTickers()
        assert(#MockState.sentAddon == 3 and MockState.sentAddon[3].msg == "1~S~on~60000~60~Orgrimmar~Note 2", "Heartbeat must emit at >=300s")
        OS.Driver.Close()
        MockState.time = 2333
        OS.RunTickers()

        -- 1.2s pacer across multiple whispers + Su.CancelPendingOk
        MockState.time = 2400
        MockState.sentAddon = {}
        assert(su:SendAccept("Rider A", "OkAA01"))
        assert(su:SendAccept("Rider B", "OkBB02"))
        assert(su:SendAccept("Rider C", "OkCC03"))
        assert(su:SendAccept("Rider Cancel", "OkCN04"))
        assert(su.CancelPendingOk("Rider Cancel") == true, "CancelPendingOk must cancel queued 1~S~ok")
        assert(#MockState.sentAddon == 1 and MockState.sentAddon[1].target == "Rider A" and MockState.sentAddon[1].msg == "1~S~ok")
        MockState.time = 2400.9
        OS.RunTickers()
        assert(#MockState.sentAddon == 1, "1.2s pacer must hold Rider B at +0.9s")
        MockState.time = 2401.3
        OS.RunTickers()
        assert(#MockState.sentAddon == 2 and MockState.sentAddon[2].target == "Rider B", "1.2s pacer must send Rider B at +1.3s")
        MockState.time = 2402.6
        OS.RunTickers()
        assert(#MockState.sentAddon == 3 and MockState.sentAddon[3].target == "Rider C", "1.2s pacer must send Rider C at +2.6s")
        MockState.time = 2404.0
        OS.RunTickers()
        assert(#MockState.sentAddon == 3, "Cancelled Rider Cancel 1~S~ok must never send")

        -- 19/min standalone rolling circuit breaker (TxLim() = 19, < 20 TX/60s)
        MockState.time = 2470
        MockState.sentAddon = {}
        for i = 1, 19 do
          assert(su:SendAccept("Cap Rider " .. i, "Cap" .. string.format("%03d", i)))
          MockState.time = MockState.time + 1.3
        end
        assert(#MockState.sentAddon == 19, "First 19 paced TX inside 60s window must send, got " .. #MockState.sentAddon)
        assert(su:SendAccept("Cap Rider 20", "Cap020"))
        assert(#MockState.sentAddon == 19, "20th TX inside 60s window must be held by TxLim()=19 breaker")
        MockState.time = 2529
        OS.RunTickers()
        assert(#MockState.sentAddon == 19, "20th TX must remain held at +59s")
        MockState.time = 2530.5
        OS.RunTickers()
        assert(#MockState.sentAddon == 20 and MockState.sentAddon[20].target == "Cap Rider 20", "20th TX must drain once oldest TX exits 60s window")

        -- SendOffOnce atomic flip & deferred leave on <1.2s close, plus zero duplicate 1~S~off across Close/Disable/Logout
        MockState.time = 2600
        OS.Driver.Close()
        MockState.time = 2635
        MockState.sentAddon = {}
        OS.Driver.Open("Orgrimmar", 50000, 3, "Atomic")
        assert(#MockState.sentAddon == 1 and MockState.sentAddon[1].msg:sub(1, 7) == "1~S~on~")
        MockState.time = 2635.2
        OS.AdapterHost.SetEnabled("sumunion", false)
        assert(#MockState.sentAddon == 1, "Immediate SetEnabled(false) inside 1.2s must pace 1~S~off")
        assert(MockState.channels["SummonersUnion"] ~= nil, "Must NOT leave SummonersUnion before paced 1~S~off transmits")
        MockState.time = 2636.6
        OS.RunTickers()
        assert(#MockState.sentAddon == 2 and MockState.sentAddon[2].msg == "1~S~off", "Paced 1~S~off must drain once at +1.2s")
        assert(MockState.channels["SummonersUnion"] == nil, "Must leave SummonersUnion after 1~S~off drains when TSU is NOT loaded")
        OS.Driver.Close()
        OS.FireWowEvent("PLAYER_LOGOUT")
        assert(#MockState.sentAddon == 2, "Close + PLAYER_LOGOUT after SendOffOnce must send ZERO duplicate 1~S~off")

        -- Synchronous SendOffOnce atomic flip: Close + SetEnabled(false) + PLAYER_LOGOUT emits strictly 1 1~S~off
        OS.AdapterHost.SetEnabled("sumunion", true)
        MockState.time = 2670
        OS.Driver.Open("Orgrimmar", 50000, 3, "SyncOff")
        MockState.time = 2672
        MockState.sentAddon = {}
        OS.Driver.Close()
        OS.AdapterHost.SetEnabled("sumunion", false)
        OS.FireWowEvent("PLAYER_LOGOUT")
        assert(#MockState.sentAddon == 1 and MockState.sentAddon[1].msg == "1~S~off",
          "Sync Close + SetEnabled(false) + PLAYER_LOGOUT must emit strictly 1 1~S~off, got " .. #MockState.sentAddon)

        -- IsTSULoaded() co-residency: never leaves channel, tsuConflict resets lst & re-syncs on 1~S~off, TxLim() = 8 / 1.5s gap
        C_AddOns = { IsAddOnLoaded = function(n) return n == "TheSummonersUnion" end }
        OS.AdapterHost.SetEnabled("sumunion", true)
        assert(su.ReachFacts().tsuLoaded == true and MockState.channels["SummonersUnion"] ~= nil)
        MockState.time = 2705
        OS.Driver.Open("Orgrimmar", 50000, 3, "CoRes")
        MockState.sentAddon = {}
        su.HandleMessage("1~S~on~40000~60~Orgrimmar~TSU active", "CHANNEL", "Test Warlock", "SummonersUnion")
        assert(su.ReachFacts().tsuConflict == true, "Self 1~S~on conflict must set tsuConflict=true and clear lst")
        local okCfl, errCfl = su:SendAccept("Rider Z", "Cfl001")
        assert(not okCfl and errCfl == "tsu_conflict", "tsuConflict must block OS SUMUNION accept TX")
        MockState.time = 2740
        su.HandleMessage("1~S~off", "CHANNEL", "Test Warlock", "SummonersUnion")
        assert(su.ReachFacts().tsuConflict == false, "Self 1~S~off must clear tsuConflict")
        assert(#MockState.sentAddon == 1 and MockState.sentAddon[1].msg == "1~S~on~50000~60~Orgrimmar~CoRes",
          "Clearing tsuConflict while OS Driver open must SyncAdv() OS shift")
        -- Second conflict -> Driver.Close() while tsuConflict==true must emit 0 1~S~off (never clobber TSU)
        su.HandleMessage("1~S~on~40000~60~Orgrimmar~TSU active", "CHANNEL", "Test Warlock", "SummonersUnion")
        MockState.sentAddon = {}
        OS.Driver.Close()
        assert(#MockState.sentAddon == 0, "Driver.Close while tsuConflict==true must emit 0 1~S~off")
        OS.AdapterHost.SetEnabled("sumunion", false)
        assert(MockState.channels["SummonersUnion"] ~= nil, "IsTSULoaded()==true must NEVER call LeaveChannelByName('SummonersUnion')")

        -- Co-resident TxLim() = 8/60s & 1.5s pacer
        OS.AdapterHost.SetEnabled("sumunion", true)
        MockState.time = 2900
        MockState.sentAddon = {}
        assert(su:SendAccept("Tsu Gap 1", "Tg0001"))
        assert(su:SendAccept("Tsu Gap 2", "Tg0002"))
        assert(#MockState.sentAddon == 1)
        MockState.time = 2901.3
        OS.RunTickers()
        assert(#MockState.sentAddon == 1, "Co-resident 1.5s pacer must hold at +1.3s")
        MockState.time = 2901.6
        OS.RunTickers()
        assert(#MockState.sentAddon == 2, "Co-resident 1.5s pacer must send at +1.6s")
        MockState.time = 2903.2
        for i = 3, 8 do
          assert(su:SendAccept("Tsu Cap " .. i, "Tc" .. string.format("%04d", i)))
          MockState.time = MockState.time + 1.6
        end
        assert(#MockState.sentAddon == 8, "Co-resident TxLim()=8 must allow 8 TX")
        assert(su:SendAccept("Tsu Cap 9", "Tc0009"))
        assert(#MockState.sentAddon == 8, "9th co-resident TX inside 60s must be held")
        MockState.time = 2959
        OS.RunTickers()
        assert(#MockState.sentAddon == 8, "9th co-resident TX must stay held at +59s")
        MockState.time = 2960.5
        OS.RunTickers()
        assert(#MockState.sentAddon == 9 and MockState.sentAddon[9].target == "Tsu Cap 9", "9th co-resident TX must drain after 60s")
        C_AddOns = nil

        -- Non-warlock / lvl < 20 guard on TX & ReportDriver
        OS.AdapterHost.SetEnabled("sumunion", true)
        MockState.time = 3040
        MockState.sentAddon = {}
        MockState.playerLevel = 19
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        assert(#MockState.sentAddon == 0, "Level 19 Warlock must emit 0 SUMUNION 1~S~on packets")
        OS.Driver.Close()
        MockState.playerLevel = 60
        assert(OS.AdapterHost.ReportDriver("sumunion", { name = "Lowbie Su", dest = "Orgrimmar", price = 50000, state = "open", faction = "H", driverLevel = 19 }) == false,
          "AdapterHost must reject sumunion driverLevel < 20")
      `,
          "16c SummonersUnion wire, pacer, breaker & co-residency"
        );
      }
      checkAndReleaseStates("16c");

      // /2 Trade login settle gate: missing Trade channel defers TryJoin even when /1 General exists
      {
        const L3b = createLuaState(`
        MockState.channels["SummonersUnion"] = nil
        MockState.channelById[6] = nil
        MockState.channels["Trade"] = nil
        MockState.channelById[2] = nil
      `);
      runLua(
        L3b,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local su = OS.AdapterHost.Get("sumunion")
        assert(su.ReachFacts().loginDeferred == true and su.ReachFacts().joined == false,
          "Missing /2 Trade must defer SummonersUnion join even when /1 General is present")
      `,
          "16c-2 /2 Trade login settle gate"
        );
      }
      checkAndReleaseStates("16c-2");

      // 16d. Driver HasFullWire, SendSuOk strictly after InviteUnitSafe, bypass Places.GoesTo, ERR_PLAYER_WRONG_FACTION eviction
      {
        const L4 = createLuaState();
      runLua(
        L4,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        local function CountSu(fn)
          local n = 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "SUMUNION" and (not fn or fn(m)) then n = n + 1 end
          end
          return n
        end

        -- 1. Bypass Places.GoesTo, HasFullWire==false, SendSuOk strictly AFTER InviteUnitSafe succeeds
        OS.db.driver.autoInvite = false
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        MockState.time = MockState.time + 2
        MockState.sentAddon = {}
        MockState.invited = {}
        -- Driver shift is Orgrimmar; rider sends origin zone Tanaris (GoesTo('Orgrimmar','Tanaris') == false)
        assert(OS.Places.GoesTo("Orgrimmar", "Tanaris") == false)
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Tan Rider")
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].adapterId == "sumunion" and OS.Driver.queue[1].dest == "Orgrimmar" and OS.Driver.queue[1].price == 50000,
          "Driver must accept SUMUNION 1~S~req~Tanaris bypassing Places.GoesTo and keep shift dest/price")
        assert(CountSu() == 0, "Pending SUMUNION entry with HasFullWire==false must emit 0 P~/A~/S~ packets")

        local suReqId = OS.Driver.queue[1].id
        -- Fail InviteUnitSafe -> OnInviteClicked must fail and emit ZERO 1~S~ok
        local origCInvite, origGInvite = C_PartyInfo.InviteUnit, InviteUnit
        C_PartyInfo.InviteUnit, InviteUnit = nil, nil
        local okFailInv, errFailInv = OS.Driver.OnInviteClicked(suReqId)
        assert(not okFailInv and errFailInv == "invite_failed", "Expected invite_failed when InviteUnit unavailable")
        assert(CountSu(function(m) return m.msg == "1~S~ok" end) == 0, "SendSuOk MUST NOT fire when InviteUnitSafe fails")
        C_PartyInfo.InviteUnit, InviteUnit = origCInvite, origGInvite

        -- Succeed InviteUnitSafe -> SendSuOk fires strictly after invite, once only
        local okInv = OS.Driver.OnInviteClicked(suReqId)
        assert(okInv == true and MockState.invited[#MockState.invited] == "Tan Rider" and OS.Driver.queue[1].stage == "invited")
        assert(CountSu(function(m) return m.msg == "1~S~ok" end) == 1, "SendSuOk must emit 1~S~ok once InviteUnitSafe succeeds")
        OS.Driver.OnInviteClicked(suReqId)
        assert(CountSu(function(m) return m.msg == "1~S~ok" end) == 1, "Repeat OnInviteClicked must NOT duplicate 1~S~ok")

        -- Summon progression + MarkDone with HasFullWire==false emits 0 S~/N~/C~ packets on SUMUNION
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Tan Rider", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        assert(OS.Driver.OnSummonClicked(suReqId) == true)
        OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "Ritual of Summoning", 698)
        OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", 698)
        assert(OS.Driver.queue[1].stage == "portal", "HasFullWire==false must advance SUMUNION summon stages cleanly")
        OS.Driver.MarkPaid(suReqId)
        OS.Driver.MarkDone(suReqId)
        assert(#OS.Driver.queue == 0 and CountSu(function(m) return m.msg ~= "1~S~ok" end) == 0,
          "Driver summon/done must emit 0 S~/N~/C~ packets on SUMUNION")
        MockState.inGroup = false
        MockState.groupMembers = {}

        -- 2. ERR_PLAYER_WRONG_FACTION & ERR_WRONG_FACTION eviction
        OS.db.driver.autoInvite = true
        MockState.time = MockState.time + 2
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Ally Spoofer")
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].stage == "invited" and OS.Driver.pendingInvites["ally spoofer"] ~= nil)
        OS.FireWowEvent("CHAT_MSG_SYSTEM", "Target is unfriendly.")
        assert(#OS.Driver.queue == 0 and OS.Driver.pendingInvites["ally spoofer"] == nil,
          "ERR_PLAYER_WRONG_FACTION must evict sumunion rider and clear pendingInvites")

        MockState.time = MockState.time + 2
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Ally Spoofer2")
        assert(#OS.Driver.queue == 1)
        OS.FireWowEvent("CHAT_MSG_SYSTEM", "You cannot invite players from the opposing faction.")
        assert(#OS.Driver.queue == 0 and OS.Driver.pendingInvites["ally spoofer2"] == nil,
          "ERR_WRONG_FACTION must evict sumunion rider and clear pendingInvites")
        OS.Driver.Close()

        -- 3. Paced 1~S~ok cancelled on immediate ERR_PLAYER_WRONG_FACTION (#1085 5A)
        MockState.time = MockState.time + 35
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        MockState.sentAddon = {}
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Paced Ally")
        OS.FireWowEvent("CHAT_MSG_SYSTEM", "Target is unfriendly.")
        MockState.time = MockState.time + 2
        OS.RunTickers()
        assert(CountSu(function(m) return m.msg == "1~S~ok" end) == 0,
          "CancelSuOk must cancel queued 1~S~ok before 1.2s pacer drains")
        OS.Driver.Close()
      `,
          "16d Driver SUMUNION HasFullWire, SendSuOk & wrong-faction eviction"
        );
      }
      checkAndReleaseStates("16d");

      // Realmless Forever space-vs-hyphen Driver roster matching & manual 5-cap (#1104)
      {
        const L4b = createLuaState(`
        MockState.realm = ""
        MockState.playerName = "Host Lock"
      `);
      runLua(
        L4b,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        OS.Driver.Open("Orgrimmar", 50000, 3, "")
        MockState.time = MockState.time + 2
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Nine-Spirits")
        assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].stage == "invited")
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Nine", realm = "Spirits", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        assert(OS.Driver.queue[1].stage == "joined", "Realmless Nine-Spirits must match party1 ('Nine','Spirits') in ScanRoster")
        assert(OS.Driver.FindUnitToken("Nine-Spirits") == "party1", "FindUnitToken('Nine-Spirits') must resolve party1")

        OS.Driver.SetSeatsMode("manual")
        OS.Driver.SetSeats(3)
        MockState.groupMembers = {
          { unit = "party1", name = "Nine", realm = "Spirits", connected = true },
          { unit = "party2", name = "Two", connected = true },
          { unit = "party3", name = "Three", connected = true },
          { unit = "party4", name = "Four", connected = true },
        }
        assert(OS.Driver.ComputeSeats() == 0, "5-member party must clamp manual seats to 0")
        MockState.inGroup = false
        MockState.groupMembers = {}
        OS.Driver.Close()
      `,
          "16d-2 Driver realmless space/hyphen roster & manual 5-cap"
        );
      }
      checkAndReleaseStates("16d-2");

      // 16e. Rider fromZone, suppressed 8s resend, reload id-less 1~S~ok price lock (paid & 0c), Rule 5A deferred ClearTimers + PARTY_INVITE_CANCEL failover
      let savedActivePaid;
      {
        const L5a = createLuaState(`
        MockState.zone = "Tanaris"
        MockState.subZone = "Gadgetzan"
      `);
      runLua(
        L5a,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        OS.AdapterHost.SetEnabled("wyft", false)

        OS.AdapterHost.ReportDriver("sumunion", { name = "Su Paid", dest = "Orgrimmar", price = 50000, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        MockState.sentAddon = {}
        local okBk, act = OS.Rider.BookDriver(OS.AdapterHost.GetDrivers("Orgrimmar")[1])
        assert(okBk and act.adapterId == "sumunion" and act.fromZone == "Tanaris")
        assert(#MockState.sentAddon == 1 and MockState.sentAddon[1].prefix == "SUMUNION" and MockState.sentAddon[1].chatType == "WHISPER"
          and MockState.sentAddon[1].target == "Su Paid" and MockState.sentAddon[1].msg == "1~S~req~Tanaris",
          "Rider BookDriver must send 1~S~req~<fromZone>")

        -- 8s resend suppressed for sumunion
        MockState.time = MockState.time + 9.5
        OS.RunTickers()
        assert(OS.Rider.active and OS.Rider.active.status == "requested" and OS.Rider.active.resent == false and #MockState.sentAddon == 1,
          "SUMUNION rider must suppress 8s resend")
      `,
        "16e-1 Rider fromZone & suppressed 8s resend"
      );

      // Reload simulation: extract activeByChar for paid 50000c ride into fresh Lua state (empty pendReq)
        savedActivePaid = evalLuaJson(L5a, "WildSummonsDB.rider.activeByChar", "read saved paid activeByChar");
      }
      checkAndReleaseStates("16e-1");
      const toLuaLit = (v) => {
        if (v === null || v === undefined) return "nil";
        if (typeof v === "boolean" || typeof v === "number") return String(v);
        if (typeof v === "string") {
          return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "") + '"';
        }
        if (Array.isArray(v)) return "{" + v.map(toLuaLit).join(",") + "}";
        const parts = [];
        for (const [k, val] of Object.entries(v)) {
          parts.push(`[${toLuaLit(k)}]=${toLuaLit(val)}`);
        }
        return "{" + parts.join(",") + "}";
      };

      let savedActiveFree;
      {
        const L5b = createLuaState(`
        MockState.zone = "Tanaris"
        WildSummonsDB = {
          schemaVersion = 2,
          rider = {
            activeByChar = ${toLuaLit(savedActivePaid)},
          },
        }
      `);
        runLua(
          L5b,
          `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        assert(OS.Rider.active ~= nil and OS.Rider.active.adapterId == "sumunion" and OS.Rider.active.status == "requested" and OS.Rider.active.price == 50000,
          "Reload must restore active SUMUNION ride at 50000c")
        -- Unrelated sender 1~S~ok ignored; real driver id-less 1~S~ok accepts & locks 50000c
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~ok", "WHISPER", "Wrong Driver")
        assert(OS.Rider.active.status == "requested")
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~ok", "WHISPER", "Su Paid")
        assert(OS.Rider.active.status == "accepted" and OS.Rider.active.priceVerified == true and OS.Rider.active.price == 50000,
          "Post-reload id-less 1~S~ok must accept and lock paid price 50000c")
        OS.Rider.Cancel()

        -- Free 0c SUMUNION reload id-less 1~S~ok lock
        OS.AdapterHost.ReportDriver("sumunion", { name = "Su Free", dest = "Orgrimmar", price = 0, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        assert(OS.Rider.BookDriver(OS.AdapterHost.GetDrivers("Orgrimmar")[1]) == true)
        assert(OS.Rider.active.price == 0)
      `,
          "16e-2 Rider post-reload paid 1~S~ok price lock & 0c book"
        );

        savedActiveFree = evalLuaJson(L5b, "WildSummonsDB.rider.activeByChar", "read saved free activeByChar");
      }
      checkAndReleaseStates("16e-2");
      {
        const L5c = createLuaState(`
        MockState.zone = "Tanaris"
        WildSummonsDB = {
          schemaVersion = 2,
          rider = {
            activeByChar = ${toLuaLit(savedActiveFree)},
          },
        }
      `);
      runLua(
        L5c,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")

        assert(OS.Rider.active ~= nil and OS.Rider.active.adapterId == "sumunion" and OS.Rider.active.price == 0)
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~ok", "WHISPER", "Su Free")
        assert(OS.Rider.active.status == "accepted" and OS.Rider.active.priceVerified == true and OS.Rider.active.price == 0,
          "Post-reload id-less 1~S~ok must lock 0c free ride")
        OS.Rider.Cancel()

        -- Overcharge guard on 0c sumunion ride (any >0c price must cancel)
        OS.AdapterHost.ReportDriver("sumunion", { name = "Su Free Guard", dest = "Orgrimmar", price = 0, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        assert(OS.Rider.BookDriver({ name = "Su Free Guard", dest = "Orgrimmar", price = 0, state = "open", adapterId = "sumunion" }) == true)
        OS.AdapterHost.OnRideEvent("sumunion", { kind = "A", id = nil, from = "Su Free Guard", price = 10000, eta = 0 })
        assert(OS.Rider.active == nil, "Overcharge A (>0c) on 0c sumunion ride must reject and cancel")

        -- Negative guard: id-less A event must NOT accept native booking
        OS.AdapterHost.ReportDriver("native", { name = "Nat Guard", dest = "Orgrimmar", price = 50000, state = "open", seats = 2, faction = "H" })
        assert(OS.Rider.BookDriver({ name = "Nat Guard", dest = "Orgrimmar", price = 50000, state = "open", adapterId = "native" }) == true)
        OS.AdapterHost.OnRideEvent("native", { kind = "A", id = nil, from = "Nat Guard", price = 50000, eta = 0 })
        assert(OS.Rider.active.status == "requested", "Id-less A event must NOT accept non-sumunion booking")
        OS.Rider.Cancel()
        OS.AdapterHost.ClearSightings()

        -- Rule 5A: deferred ClearTimers on PARTY_INVITE_REQUEST + PARTY_INVITE_CANCEL failover + GROUP_ROSTER_UPDATE fallback
        OS.AdapterHost.ReportDriver("sumunion", { name = "Su Cand1", dest = "Orgrimmar", price = 30000, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        OS.AdapterHost.ReportDriver("sumunion", { name = "Su Cand2", dest = "Orgrimmar", price = 30000, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        OS.db.rider.autoAcceptInvite = true
        MockState.time = MockState.time + 2
        assert(OS.Rider.QuickBookLocation("orgrimmar") == true)
        local firstDrv = OS.Rider.active.driver
        local secondDrv = (firstDrv == "Su Cand1") and "Su Cand2" or "Su Cand1"
        MockState.sentAddon = {}

        -- Advance +30s -> flagged-requester invite without 1~S~ok -> Rule 5A keeps status='requested' & extends timeout to +65s
        MockState.time = MockState.time + 30
        MockState.popups["PARTY_INVITE"] = {}
        OS.FireWowEvent("PARTY_INVITE_REQUEST", firstDrv)
        assert(OS.Rider.active.status == "requested" and OS.Rider.active.stage == "invited",
          "Rule 5A: PARTY_INVITE_REQUEST without 1~S~ok must keep status='requested' and stage='invited'")

        -- Advance +15s (past initial 40s timeout!): ride must still be alive
        MockState.time = MockState.time + 15
        OS.RunTickers()
        assert(OS.Rider.active ~= nil and OS.Rider.active.driver == firstDrv and OS.Rider.active.status == "requested",
          "Rule 5A: 65s invite timeout must keep ride alive past 40s")

        -- Driver cancels invite before group join -> PARTY_INVITE_CANCEL immediately fails over to 2nd driver with 0 C~ sent
        OS.FireWowEvent("PARTY_INVITE_CANCEL")
        assert(OS.Rider.active ~= nil and OS.Rider.active.driver == secondDrv and OS.Rider.active.status == "requested",
          "PARTY_INVITE_CANCEL must fail over to next sumunion candidate")
        for i = 1, #MockState.sentAddon do
          assert(MockState.sentAddon[i].msg ~= "C~1~" and MockState.sentAddon[i].msg:sub(1, 2) ~= "C~", "SUMUNION cancel must send 0 C~")
        end

        -- 2nd candidate sends PARTY_INVITE_REQUEST (autoAcceptInvite=false), never joins/cancels -> expires after 65s
        OS.db.rider.autoAcceptInvite = false
        MockState.time = MockState.time + 10
        OS.FireWowEvent("PARTY_INVITE_REQUEST", secondDrv)
        assert(OS.Rider.pendingInviteFrom == secondDrv and OS.Rider.active.status == "requested")
        MockState.time = MockState.time + 35
        OS.RunTickers()
        assert(OS.Rider.active ~= nil and OS.Rider.active.driver == secondDrv, "65s invite timeout must still hold at +35s")
        MockState.time = MockState.time + 32
        OS.RunTickers()
        assert(OS.Rider.active == nil, "65s invite timeout must expire if rider never joins group")

        -- GROUP_ROSTER_UPDATE fallback promotes status='accepted', priceVerified=true, stage='ingroup' without 1~S~ok
        OS.db.rider.autoAcceptInvite = true
        OS.AdapterHost.ReportDriver("sumunion", { name = "Su Roster", dest = "Orgrimmar", price = 40000, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        assert(OS.Rider.BookDriver({ name = "Su Roster", dest = "Orgrimmar", price = 40000, state = "open", adapterId = "sumunion" }) == true)
        MockState.popups["PARTY_INVITE"] = {}
        OS.FireWowEvent("PARTY_INVITE_REQUEST", "Su Roster")
        MockState.inGroup = true
        MockState.groupMembers = { { unit = "party1", name = "Su Roster", connected = true } }
        OS.FireWowEvent("GROUP_ROSTER_UPDATE")
        assert(OS.Rider.active.status == "accepted" and OS.Rider.active.priceVerified == true and OS.Rider.active.stage == "ingroup",
          "GROUP_ROSTER_UPDATE must promote sumunion ride to accepted/ingroup without 1~S~ok")
        MockState.time = MockState.time + 70
        OS.RunTickers()
        assert(OS.Rider.active ~= nil and OS.Rider.active.stage == "ingroup", "GROUP_ROSTER_UPDATE must disarm Rule 5A timeout")
        MockState.inGroup = false
        MockState.groupMembers = {}
        OS.Rider.Cancel()

        -- #1103: CanQr dual-network (native+sumunion), 1~S~ok + DeclineGroup() QuickBook failover, & 65s post-1~S~ok timeout
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("native",   { name = "Dual Qr", dest = "Orgrimmar", price = 20000, state = "open", seats = 3, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H", ts = MockState.time })
        MockState.time = MockState.time + 1
        OS.AdapterHost.ReportDriver("sumunion", { name = "Dual Qr", dest = "Orgrimmar", price = 20000, state = "open", seats = nil, queue = 0, faction = "H", driverLevel = 60, ts = MockState.time })
        local locsDual = OS.Rider.GetQuickBookLocations({})
        assert(#locsDual == 1 and locsDual[1].qrAvailable == true and locsDual[1].qrCount == 1,
          "CanQr must keep dual-network native+sumunion driver in Quick Ride pool")

        OS.AdapterHost.ClearSightings()
        MockState.time = MockState.time + 610
        OS.AdapterHost.ReportDriver("sumunion", { name = "Su D1", dest = "Orgrimmar", price = 30000, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        OS.AdapterHost.ReportDriver("sumunion", { name = "Su D2", dest = "Orgrimmar", price = 30000, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        OS.db.rider.autoAcceptInvite = false
        MockState.time = MockState.time + 2
        assert(OS.Rider.QuickBookLocation("orgrimmar") == true)
        local dec1 = OS.Rider.active.driver
        local dec2 = (dec1 == "Su D1") and "Su D2" or "Su D1"
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~ok", "WHISPER", dec1)
        assert(OS.Rider.active.status == "accepted" and OS.Rider.active.priceVerified == true)
        OS.FireWowEvent("PARTY_INVITE_REQUEST", dec1)
        assert(OS.Rider.pendingInviteFrom == dec1)
        DeclineGroup()
        assert(OS.Rider.active ~= nil and OS.Rider.active.driver == dec2 and OS.Rider.active.status == "requested",
          "DeclineGroup() hook after 1~S~ok must preserve qb and fail over to next sumunion candidate")
        MockState.time = MockState.time + 2
        OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~ok", "WHISPER", dec2)
        assert(OS.Rider.active.status == "accepted" and OS.Rider.active.priceVerified == true)
        MockState.time = MockState.time + 66
        OS.RunTickers()
        assert(OS.Rider.active == nil, "65s Rule 5A timeout must still expire after 1~S~ok when PeerInGroup never completes")
      `,
          "16e-3 Rider 0c reload lock & Rule 5A invite failover"
        );
      }
      checkAndReleaseStates("16e-3");

      // #1103: Unverified stage="invited" sumunion ride keeps status='requested' & timeout across /reload
      {
        const L5d = createLuaState(`
        MockState.zone = "Tanaris"
        WildSummonsDB = {
          schemaVersion = 2,
          rider = {
            activeByChar = {
              ["test warlock@eu-pve"] = {
                id = "InvRld", driver = "Su Inv", rawDriver = "Su Inv", driverKey = "su inv",
                adapterId = "sumunion", dest = "Orgrimmar", price = 50000, requestedPrice = 50000,
                priceVerified = false, status = "requested", stage = "invited",
                epochTs = 1735500000, expiresAt = 1735500600, crewKeys = {},
              },
            },
          },
        }
      `);
      runLua(
        L5d,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        assert(OS.Rider.active ~= nil and OS.Rider.active.status == "requested" and OS.Rider.active.stage == "invited",
          "Unverified stage='invited' reload must remain status='requested'")
        MockState.time = MockState.time + 42
        OS.RunTickers()
        assert(OS.Rider.active == nil, "Unverified stage='invited' reload must time out instead of hanging 600s")
      `,
          "16e-4 Rider unverified stage='invited' reload timeout"
        );
      }
      checkAndReleaseStates("16e-4");

      // 16f. UI MAX_NET_ROWS=7, MAX_CONN_ROWS=14, [U] badge, peerLive, TestMode Testunion Ember & Places normalization
      {
        const L6 = createLuaState();
      runLua(
        L6,
        `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        OS.MainWindow.Create()

        -- MAX_NET_ROWS == 8 & MAX_CONN_ROWS == 15
        local np = OS.MainWindow.panels.networks
        assert(#np.rows == 8, "MAX_NET_ROWS must be 8, got " .. #np.rows)
        OS.MainWindow.ShowTab("networks")
        for i = 1, 8 do assert(np.rows[i]:IsShown(), "Network row #" .. i .. " must render") end
        assert(np.rows[3].title:GetText():find("Wyft Bridge", 1, true), "Row 3 must render Wyft Bridge")
        assert(np.rows[4].title:GetText():find("Summoners Union", 1, true), "Row 4 must render Summoners Union")
        assert(np.rows[4].meta:GetText():find("Passive; ignores flag sync", 1, true), "Row 4 meta must mention Passive; ignores flag sync")

        OS.MainWindow.ToggleReachModal()
        local modal = OS.MainWindow.reachModal
        assert(#modal.rows == 15, "MAX_CONN_ROWS must be 15, got " .. #modal.rows)
        modal:Hide()

        -- 3-network peerLive: native not joined while sumunion IS joined keeps level='loading' ('..')
        MockState.channels["OpenSummonH"] = nil
        MockState.channelById[7] = nil
        local hLive = OS.AdapterHost.ConnectionHealth()
        assert(hLive.level == "loading", "sumunion live must keep peerLive=='loading' when native is unjoined, got " .. tostring(hLive.level))
        MockState.channels["SummonersUnion"] = nil
        MockState.channelById[6] = nil
        local hDead = OS.AdapterHost.ConnectionHealth()
        assert(hDead.level == "error", "When all enabled nets are unjoined, level must drop to 'error'")
        MockState.channels["OpenSummonH"] = 7; MockState.channelById[7] = "OpenSummonH"
        MockState.channels["SummonersUnion"] = 6; MockState.channelById[6] = "SummonersUnion"

        -- Drivers list [U] badge & 3-source merged badge + seats==nil + 0c Ask
        OS.AdapterHost.ClearSightings()
        OS.AdapterHost.ReportDriver("sumunion", { name = "Union Only", dest = "Orgrimmar", price = 0, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        OS.AdapterHost.ReportDriver("native",   { name = "Triple Net", dest = "Orgrimmar", price = 30000, state = "open", seats = 2, faction = "H" })
        OS.AdapterHost.ReportDriver("wuber",    { name = "Triple Net", dest = "Orgrimmar", price = 30000, state = "open", seats = 2, faction = "H" })
        OS.AdapterHost.ReportDriver("sumunion", { name = "Triple Net", dest = "Orgrimmar", price = 30000, state = "open", seats = nil, faction = "H", driverLevel = 60 })
        OS.MainWindow.ShowTab("ride")
        OS.MainWindow.SetRideMode("drivers")
        local rp = OS.MainWindow.panels.ride
        local sawU, sawTriple = false, false
        for i = 1, 2 do
          local txt = rp.rows[i].text:GetText() or ""
          if txt:find("Union Only", 1, true) and txt:find("|cff34d399U|r", 1, true) and txt:find("Ask", 1, true) then sawU = true end
          if txt:find("Triple Net", 1, true) and txt:find("|cff38bdf8OS|r+|cffa855f7W|r+|cff34d399U|r", 1, true) then sawTriple = true end
        end
        assert(sawU and sawTriple, "Drivers list must render [U] badge (Ask) and [OS+W+U] merged badge")

        -- Active 0c sumunion ride renders 'Free' (not 'Ask') on RiderHud & Ride banner
        assert(OS.Rider.BookDriver({ name = "Union Only", dest = "Orgrimmar", price = 0, state = "open", adapterId = "sumunion" }) == true)
        OS.MainWindow.ShowTab("ride")
        assert(rp.banner.text:GetText():find("(Free)", 1, true), "Active 0c sumunion banner must show (Free), got " .. tostring(rp.banner.text:GetText()))
        OS.MainWindow.Toggle()
        assert(OS.MainWindow.riderHud:IsShown() and OS.MainWindow.riderHud.infoText:GetText():find("(Free)", 1, true),
          "Active 0c sumunion RiderHud must show (Free), got " .. tostring(OS.MainWindow.riderHud.infoText:GetText()))
        OS.Rider.Cancel()

        -- TestMode Testunion Ember, YOU_LEFT manual-join skip on disable & Places catalog additions
        MockState.channels["SummonersUnion"] = nil
        MockState.channelById[6] = nil
        OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", "6. SummonersUnion", "", "", 0, 6, "SummonersUnion")
        local su6 = OS.AdapterHost.Get("sumunion")
        assert(su6.NeedsManualJoin() == true)

        OS.AdapterHost.ClearSightings()
        MockState.sentAddon = {}
        OS.TestMode.SetEnabled(true)
        local tmList = OS.AdapterHost.GetDrivers("", true)
        assert(#tmList == 8, "Expected 8 synthetic drivers incl. Testunion Ember, got " .. #tmList)
        local foundTu = false
        for i = 1, #tmList do
          if tmList[i].name == "Testunion Ember" then
            foundTu = true
            assert(tmList[i].adapterId == "sumunion" and tmList[i].dest == "Gadgetzan" and tmList[i].seats == nil and tmList[i].mapID == 0 and tmList[i].quickRide == false)
          end
        end
        assert(foundTu, "TestMode must seed Testunion Ember")
        assert(#MockState.sentAddon == 0)
        OS.TestMode.SetEnabled(false)
        assert(MockState.channels["SummonersUnion"] == nil and su6.NeedsManualJoin() == true,
          "TestMode.SetEnabled(false) must NOT auto-rejoin SummonersUnion when needsManualJoin==true")
        assert(OS.Places.Normalize("Blackrock Mountain") == "Blackrock Spire")
        assert(OS.Places.Match("Deadwind Pass").key == "deadwind pass" and OS.Places.Match("Deeprun Tram").key == "deeprun tram")

        -- Settings tab must not carry removed Listen Union Guild toggle
        OS.MainWindow.ShowTab("settings")
        assert(OS.DEFAULTS.rider.sumunionGuild == nil and OS.MainWindow.panels.settings.suGuildBtn == nil,
          "Listen Union Guild setting/toggle must be removed")
      `,
          "16f MainWindow 7/14 rows, [U] badge, peerLive, TestMode & Places"
        );
      }
      checkAndReleaseStates("16f");
    },
  },
  {
    name: "17. Wave-C Hardening Regressions (Wuber Co-Residency, Combat Disable->Enable, TestMode, Spoof/Identity, SU Races, Driver Cast/Seats, Rider HUD/Reload, Faction/Cap/Restricted)",
    run() {
      const subErrs = [];
      const runSub = (label, fn) => {
        try {
          fn();
          checkAndReleaseStates(label);
        } catch (err) {
          for (const st of activeStates) { if (typeof lua.lua_close === "function") lua.lua_close(st); }
          activeStates = [];
          subErrs.push(`${label}: ${err && err.message ? err.message : err}`);
        }
      };
      // 17a. Wuber co-residency (IsWuberLoaded()==true) fail-closed
      runSub("17a", () => {
        const L1 = createLuaState(`
          C_AddOns = { IsAddOnLoaded = function(n) return n == "Wuber" end }
          function IsAddOnLoaded(n) return n == "Wuber" end
          MockState.channels["WuberRideH"] = nil
          MockState.channelById[8] = nil
        `);
        runLua(
          L1,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          local wb = OS.AdapterHost.Get("wuber")
          assert(wb.ReachFacts().wuberConflict == true, "IsWuberLoaded()==true must set wuberConflict=true")
          for i = 1, #MockState.joinedAttempts do
            assert(not MockState.joinedAttempts[i]:lower():find("^wuber"),
              "IsWuberLoaded()==true must emit 0 Wuber overflow joins, got " .. MockState.joinedAttempts[i])
          end

          -- Incoming R~ while OS Driver closed and open must emit 0 N~closed and 0 queue entries
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "R~1~WubCoA~Orgrimmar~50000~0~0~3.0.1", "WHISPER", "Wub Rider")
          assert(#OS.Driver.queue == 0 and #MockState.sentAddon == 0, "Closed driver must emit 0 N~closed on Wuber R~ when Wuber loaded")

          OS.Driver.Open("Orgrimmar", 50000, 3, "CoRes")
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "R~1~WubCoB~Orgrimmar~50000~0~0~3.0.1", "WHISPER", "Wub Rider2")
          assert(#OS.Driver.queue == 0, "Open driver must drop Wuber R~ when Wuber loaded")
          local okWbc, errWbc = wb:BroadcastShift(OS.Driver.GetShift())
          assert(not okWbc and errWbc == "wuber_conflict", "BroadcastShift must fail closed with wuber_conflict")
          local okWacc, errWacc = wb:SendAccept("Wub Rider2", "WubCoB", 50000, 30)
          assert(not okWacc and errWacc == "wuber_conflict", "SendAccept must fail closed with wuber_conflict")

          -- Self X~ must emit 0 D~ re-broadcast when Wuber loaded
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "X~1~Orgrimmar~~~~~~~~~~~~~~~~~~~~~~~~~99", "CHANNEL", "Test Warlock", nil, nil, 8, "WuberRideH")
          for i = 1, #MockState.sentAddon do
            assert(MockState.sentAddon[i].prefix ~= "WUBER", "Wuber co-residency must emit 0 WUBER TX, got " .. MockState.sentAddon[i].msg)
          end

          -- ResetWalk / SetEnabled(true) / YOU_JOINED must preserve wuberConflict==true and 0 overflow joins
          MockState.joinedAttempts = {}
          wb.ResetWalk(true)
          wb.ResetWalk(false)
          OS.AdapterHost.SetEnabled("wuber", true)
          MockState.channels["WuberRideH"] = 8; MockState.channelById[8] = "WuberRideH"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "8. WuberRideH", "", "", 0, 8, "WuberRideH")
          assert(wb.ReachFacts().wuberConflict == true, "ResetWalk/SetEnabled/YOU_JOINED must preserve wuberConflict=true")
          assert(#MockState.joinedAttempts == 0, "Must emit 0 Wuber joins on ResetWalk/SetEnabled while Wuber loaded")
          OS.Driver.Close()
        `,
          "17a Wuber co-residency fail-closed"
        );
      });

      // 17b. Combat Disable->Enable (pLeaves cancel) + rapid out-of-combat delayed YOU_LEFT (WasRecentOwnLeave)
      runSub("17b", () => {
        const L2 = createLuaState();
        runLua(
          L2,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          local na = OS.AdapterHost.Get("native")
          local wb = OS.AdapterHost.Get("wuber")
          local su = OS.AdapterHost.Get("sumunion")

          -- Combat Disable->Enable across all 3 adapters -> exit combat keeps all 3 joined (no man=true, no 1800s skip)
          MockState.combat = true; MockState.restricted[0] = true
          OS.AdapterHost.SetEnabled("native", false)
          OS.AdapterHost.SetEnabled("wuber", false)
          OS.AdapterHost.SetEnabled("sumunion", false)
          OS.AdapterHost.SetEnabled("native", true)
          OS.AdapterHost.SetEnabled("wuber", true)
          OS.AdapterHost.SetEnabled("sumunion", true)
          MockState.combat = false; MockState.restricted = {}
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")
          MockState.time = MockState.time + 1.5
          OS.RunTickers()
          assert(MockState.channels["OpenSummonH"] ~= nil and MockState.channels["WuberRideH"] ~= nil and MockState.channels["SummonersUnion"] ~= nil,
            "Combat Disable->Enable must cancel pending pLeaves so all 3 channels stay joined on combat exit")
          assert(na.ReachFacts().joined == true and wb.ReachFacts().joined == true and su.ReachFacts().joined == true)
          assert(wb.NeedsManualJoin() == false and su.NeedsManualJoin() == false)

          -- Rapid out-of-combat Disable->Enable + delayed YOU_LEFT within <=2s (WasRecentOwnLeave)
          MockState.time = MockState.time + 10
          OS.AdapterHost.SetEnabled("native", false)
          OS.AdapterHost.SetEnabled("wuber", false)
          OS.AdapterHost.SetEnabled("sumunion", false)
          OS.AdapterHost.SetEnabled("native", true)
          OS.AdapterHost.SetEnabled("wuber", true)
          OS.AdapterHost.SetEnabled("sumunion", true)
          MockState.time = MockState.time + 0.5
          MockState.channels["OpenSummonH"] = nil; MockState.channelById[7] = nil
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
          MockState.channels["SummonersUnion"] = nil; MockState.channelById[6] = nil
          for id, nm in pairs(MockState.channelById) do
            if nm == "OpenSummonH" or nm == "WuberRideH" or nm == "SummonersUnion" then MockState.channelById[id] = nil end
          end
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", "7. OpenSummonH", "", "", 0, 7, "OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", "8. WuberRideH", "", "", 0, 8, "WuberRideH")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", "6. SummonersUnion", "", "", 0, 6, "SummonersUnion")
          assert(su.NeedsManualJoin() == false, "Delayed YOU_LEFT <=2s after own leave must NOT set sumunion man=true")
          assert(wb.NeedsManualJoin() == false, "Delayed YOU_LEFT <=2s after own leave must NOT hard-skip wuber")
          assert(MockState.channels["OpenSummonH"] ~= nil and MockState.channels["WuberRideH"] ~= nil and MockState.channels["SummonersUnion"] ~= nil,
            "All 3 adapters must rejoin on delayed YOU_LEFT within WasRecentOwnLeave(2s)")

          -- Genuine manual YOU_LEFT >2s later DOES set sumunion man=true
          MockState.time = MockState.time + 3
          local suId = MockState.channels["SummonersUnion"]
          MockState.channels["SummonersUnion"] = nil; if suId then MockState.channelById[suId] = nil end
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", tostring(suId or 6) .. ". SummonersUnion", "", "", 0, suId or 6, "SummonersUnion")
          assert(su.NeedsManualJoin() == true, "Manual YOU_LEFT >2s after own leave must set sumunion man=true")
        `,
          "17b Combat Disable->Enable pLeaves & WasRecentOwnLeave"
        );
      });

      // 17c. TestMode.SetEnabled(false): non-nil tradeState, ClearCombatDeferred, synthetic DB purge, live bounty preserved, combat-deferred rejoin
      runSub("17c", () => {
        const L3 = createLuaState();
        runLua(
          L3,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")

          -- Live bounty + live user prefs before TestMode
          assert(OS.Rider.RequestRideBounty("Everlook", 25000) == true)
          OS.db.rider.favs["real lock"] = true
          OS.db.rider.letDown["real lock"] = OS.Epoch()
          OS.db.rider.freeCooldown["real lock"] = OS.Epoch() + 600
          OS.Block.Add("Real Blocked", "driver", "keep")

          -- Arm combat-deferred dirtyBroadcast before entering TestMode
          MockState.combat = true; MockState.restricted[0] = true
          OS.AdapterHost.BroadcastShift({ dest = "Orgrimmar", price = 50000, state = "open", seats = 3 })
          assert(OS.AdapterHost.HasCombatDeferred() == true)
          MockState.combat = false; MockState.restricted = {}

          OS.TestMode.SetEnabled(true)
          OS.Driver.Open("Orgrimmar", 15000, 3, "")
          -- While in TestMode + combat, BroadcastShift/CloseShift must NOT arm live combat deferred state
          OS.db.rider.favs["testlock alpha"] = true
          OS.db.rider.letDown["testlock alpha"] = OS.Epoch()
          OS.db.rider.freeCooldown["testlock alpha"] = OS.Epoch() + 600
          OS.Block.Add("Testlock Alpha", "driver", "syn")
          OS.Block.Add("Test Rider", "rider", "syn")

          -- Disable TestMode while in combat and OpenSummonH unjoined
          MockState.channels["OpenSummonH"] = nil; MockState.channelById[7] = nil
          MockState.combat = true; MockState.restricted[0] = true
          OS.TestMode.SetEnabled(false)

          assert(type(OS.Driver.tradeState) == "table" and OS.Driver.tradeState.open == false and OS.Driver.tradeState.reqId == nil,
            "TestMode.SetEnabled(false) must keep OS.Driver.tradeState as non-nil shape")
          OS.FireWowEvent("TRADE_MONEY_CHANGED")
          OS.FireWowEvent("TRADE_CLOSED")
          OS.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")

          assert(OS.AdapterHost.HasCombatDeferred() == false, "TestMode.SetEnabled(false) must clear combat-deferred broadcast/close flags")
          assert(OS.db.rider.favs["testlock alpha"] == nil and OS.db.rider.favs["real lock"] == true, "Must purge synthetic favs and preserve real favs")
          assert(OS.db.rider.letDown["testlock alpha"] == nil and OS.db.rider.letDown["real lock"] ~= nil, "Must purge synthetic letDown and preserve real")
          assert(OS.db.rider.freeCooldown["testlock alpha"] == nil and OS.db.rider.freeCooldown["real lock"] ~= nil, "Must purge synthetic freeCooldown and preserve real")
          assert(OS.Block.Get("Testlock Alpha") == nil and OS.Block.Get("Test Rider") == nil and OS.Block.Get("Real Blocked") ~= nil,
            "Must purge synthetic blocklist entries and preserve real blocklist")
          assert(OS.Rider.GetRideBounty() ~= nil and OS.Rider.GetRideBounty().place == "Everlook",
            "TestMode.SetEnabled(false) must preserve live non-testMode bounty")
          assert(OS.TestMode.HasPendingRejoin() == true, "Combat disable of TestMode must arm pending rejoin")

          -- Exit combat -> FlushPendingRejoin rejoins OpenSummonH cleanly
          MockState.combat = false; MockState.restricted = {}
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")
          assert(OS.TestMode.HasPendingRejoin() == false and MockState.channels["OpenSummonH"] ~= nil,
            "Combat exit after TestMode.SetEnabled(false) must rejoin live channels")
        `,
          "17c TestMode.SetEnabled(false) invariants & combat-deferred rejoin"
        );
      });

      // 17d. Price bait-and-switch, late A~, malformed A~, role-mismatch blocklist, -Unknown realm, Nine Spirits/Nine-Spirits Merge & cross-realm unblock
      runSub("17d", () => {
        const L4 = createLuaState();
        runLua(
          L4,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()

          -- 1) 0c QR driver booked normally sets freePromised=true and rejects A~50g bait-and-switch
          OS.AdapterHost.ReportDriver("native", { name = "Bait Lock", dest = "Orgrimmar", price = 0, state = "open", seats = 3, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
          local baitDrv = OS.AdapterHost.GetDrivers("Orgrimmar")[1]
          assert(OS.Rider.BookDriver(baitDrv) == true and OS.Rider.active.freePromised == true)
          local baitId = OS.Rider.active.id
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. baitId .. "~500000~10", "WHISPER", "Bait Lock")
          assert(OS.Rider.active == nil, "0c QR booked normally must reject A~50g bait-and-switch")

          -- 2) Late A~ after ingroup must be rejected (price unchanged, ride intact)
          OS.AdapterHost.ClearSightings()
          OS.AdapterHost.ReportDriver("native", { name = "Late Lock", dest = "Orgrimmar", price = 20000, state = "open", seats = 3, faction = "H" })
          assert(OS.Rider.BookDriver(OS.AdapterHost.GetDrivers("Orgrimmar")[1]) == true)
          local lateId = OS.Rider.active.id
          MockState.inGroup = true
          MockState.groupMembers = { { unit = "party1", name = "Late Lock", connected = true } }
          OS.FireWowEvent("GROUP_ROSTER_UPDATE")
          assert(OS.Rider.active and OS.Rider.active.stage == "ingroup" and OS.Rider.active.priceVerified == false)
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. lateId .. "~10000~5", "WHISPER", "Late Lock")
          assert(OS.Rider.active ~= nil and OS.Rider.active.price == 20000 and OS.Rider.active.priceVerified == false,
            "Late A~ after stage>=ingroup must be ignored")
          MockState.inGroup = false; MockState.groupMembers = {}
          OS.Rider.Cancel()

          -- 3) Malformed A~"" / A~-1 preserves Paid QR (still requested, price unchanged)
          OS.AdapterHost.ClearSightings()
          OS.AdapterHost.ReportDriver("native", { name = "PaidQr Lock", dest = "Orgrimmar", price = 20000, state = "open", seats = 3, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
          assert(OS.Rider.QuickRideLocation("orgrimmar", 20000) == true)
          local pqrId = OS.Rider.active.id
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. pqrId .. "~~10", "WHISPER", "PaidQr Lock")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. pqrId .. "~-1~10", "WHISPER", "PaidQr Lock")
          assert(OS.Rider.active ~= nil and OS.Rider.active.status == "requested" and OS.Rider.active.price == 20000 and OS.Rider.active.priceVerified == false,
            "Malformed A~'' and A~-1 must preserve Paid QR without accepting or wiping price")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. pqrId .. "~20000~10", "WHISPER", "PaidQr Lock")
          assert(OS.Rider.active.status == "accepted" and OS.Rider.active.priceVerified == true and OS.Rider.active.price == 20000)
          OS.Rider.Cancel()

          -- 4) Role-mismatch blocklist: "rider"-blocked player is still bookable as driver and accepts A~ & invite
          OS.AdapterHost.ClearSightings()
          assert(OS.Block.Add("DualRole Lock", "rider", "bad rider") == true)
          OS.AdapterHost.ReportDriver("native", { name = "DualRole Lock", dest = "Orgrimmar", price = 20000, state = "open", seats = 2, faction = "H" })
          local drList = OS.AdapterHost.GetDrivers("Orgrimmar")
          assert(#drList == 1 and drList[1].name == "DualRole Lock", "rider-blocked player must still appear as driver")
          assert(OS.Rider.BookDriver(drList[1]) == true, "rider-blocked player must still be bookable as driver")
          local drId = OS.Rider.active.id
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "A~1~" .. drId .. "~20000~10", "WHISPER", "DualRole Lock")
          assert(OS.Rider.active.status == "accepted", "A~ from rider-blocked driver must be accepted")
          OS.db.rider.autoAcceptInvite = false
          OS.FireWowEvent("PARTY_INVITE_REQUEST", "DualRole Lock")
          assert(OS.Rider.pendingInviteFrom == "DualRole Lock", "PARTY_INVITE_REQUEST from rider-blocked driver must not be dropped")
          OS.db.rider.autoAcceptInvite = true
          OS.Rider.Cancel()

          -- 5) -Unknown realm strip + Nine Spirits / Nine-Spirits Merge dedupe + cross-realm unblock on target realm
          assert(OS.CleanName("BadGuy-Unknown") == "BadGuy" and OS.Key("BadGuy-Unknown") == "badguy",
            "StripOwnRealm must strip -Unknown suffix, got " .. tostring(OS.Key("BadGuy-Unknown")))

          MockState.realm = "EU-PvE"
          assert(OS.Block.Add("CrossGuy-US-PvP", "driver", "xrealm") == true)
          assert(OS.db.blocklist["crossguy-uspvp"] ~= nil)
          MockState.realm = "US-PvP"
          OS.MainWindow.ShowTab("blocklist")
          local bp = OS.MainWindow.panels.blocklist
          local xBtn = nil
          for i = 1, #bp.rows do
            if bp.rows[i]:IsShown() and bp.rows[i].unblockBtn.entryKey == "crossguy-uspvp" then xBtn = bp.rows[i].unblockBtn; break end
          end
          assert(xBtn ~= nil, "Blocklist row must preserve entryKey for cross-realm unblock")
          xBtn._scripts["OnClick"](xBtn)
          assert(OS.db.blocklist["crossguy-uspvp"] == nil, "Cross-realm unblock must succeed on target realm")

          MockState.realm = ""
          local mRealmless = OS.FairSort.Merge({
            native   = { ["nine spirits"] = { adapterId = "native",   key = "nine spirits", name = "Nine Spirits", dest = "Orgrimmar", price = 20000, ts = 1000, faction = "H", readOnly = false } },
            sumunion = { ["nine-spirits"] = { adapterId = "sumunion", key = "nine-spirits", name = "Nine-Spirits", dest = "Orgrimmar", price = 20000, ts = 1000, faction = "H", readOnly = false } },
          }, "H")
          assert(#mRealmless == 1 and #mRealmless[1].sources == 2,
            "Nine Spirits and Nine-Spirits must dedupe to 1 merged entry, got " .. #mRealmless)
        `,
          "17d Price spoof, role-mismatch blocklist & identity"
        );
      });

      // 17e. SummonersUnion TSU/pacer races: rapid Open->Close self-echo, GUILD 1~S~off ArmAdv(4), CancelPendingReq, CancelPendingOk on Close/Decline/Logout
      runSub("17e", () => {
        const L5 = createLuaState(`
          C_AddOns = { IsAddOnLoaded = function(n) return n == "TheSummonersUnion" end }
          function IsAddOnLoaded(n) return n == "TheSummonersUnion" end
        `);
        runLua(
          L5,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("native", false)
          OS.AdapterHost.SetEnabled("wuber", false)
          OS.AdapterHost.SetEnabled("wyft", false)
          local su = OS.AdapterHost.Get("sumunion")

          local function CountSu(fn)
            local n = 0
            for i = 1, #MockState.sentAddon do
              local m = MockState.sentAddon[i]
              if m.prefix == "SUMUNION" and (not fn or fn(m)) then n = n + 1 end
            end
            return n
          end

          -- 1) Rapid Open->Close self-echo preserves 1~S~off and tsuConflict==false
          MockState.time = 2000
          MockState.sentAddon = {}
          OS.Driver.Open("Orgrimmar", 50000, 3, "FastClose")
          assert(CountSu(function(m) return m.msg == "1~S~on~50000~60~Orgrimmar~FastClose" end) == 1)
          MockState.time = 2000.2
          OS.Driver.Close()
          MockState.time = 2000.4
          su.HandleMessage("1~S~on~50000~60~Orgrimmar~FastClose", "CHANNEL", "Test Warlock", "SummonersUnion")
          assert(su.ReachFacts().tsuConflict == false, "Own recent 1~S~on~ echo after Close must NOT set tsuConflict=true")
          MockState.time = 2001.8
          OS.RunTickers()
          assert(CountSu(function(m) return m.msg == "1~S~off" end) == 1,
            "Own 1~S~on~ echo after Close must preserve queued 1~S~off until pacer drains")

          -- 2) TSU GUILD 1~S~off defers ArmAdv(4) instead of immediate SyncAdv()
          MockState.time = 2040
          OS.Driver.Open("Orgrimmar", 50000, 3, "GuildOff")
          su.HandleMessage("1~S~on~40000~60~Orgrimmar~TSU", "CHANNEL", "Test Warlock", "SummonersUnion")
          assert(su.ReachFacts().tsuConflict == true)
          MockState.time = 2075
          MockState.sentAddon = {}
          su.HandleMessage("1~S~off", "GUILD", "Test Warlock")
          assert(su.ReachFacts().tsuConflict == false, "TSU GUILD 1~S~off must clear tsuConflict")
          assert(CountSu(function(m) return m.msg:sub(1, 7) == "1~S~on~" end) == 0, "GUILD 1~S~off must NOT emit immediate 1~S~on~")
          MockState.time = 2078
          OS.RunTickers()
          assert(CountSu(function(m) return m.msg:sub(1, 7) == "1~S~on~" end) == 0, "ArmAdv(4) must still defer at +3s")
          MockState.time = 2079.5
          OS.RunTickers()
          assert(CountSu(function(m) return m.msg:sub(1, 7) == "1~S~on~" end) == 1, "ArmAdv(4) must emit 1~S~on~ after 4s")
          OS.Driver.Close()
          MockState.time = 2082; OS.RunTickers()

          -- 3) CancelPendingReq drops queued req: on cancel and allows immediate re-book
          C_AddOns = nil; IsAddOnLoaded = nil
          MockState.time = 2120
          MockState.sentAddon = {}
          assert(su:SendAccept("BurnPacer", "Brn001") == true)
          assert(CountSu() == 1)
          MockState.time = 2120.2
          assert(OS.Rider.BookDriver({ name = "Su QueuedA", dest = "Orgrimmar", price = 20000, state = "open", adapterId = "sumunion" }) == true)
          assert(CountSu(function(m) return m.msg:sub(1, 8) == "1~S~req~" end) == 0, "req: must be queued in wQ inside 1.2s pacer")
          OS.Rider.Cancel()
          MockState.time = 2122
          OS.RunTickers()
          assert(CountSu(function(m) return m.msg:sub(1, 8) == "1~S~req~" end) == 0, "CancelPendingReq must drop queued req: before drain")
          assert(OS.Rider.BookDriver({ name = "Su QueuedA", dest = "Orgrimmar", price = 20000, state = "open", adapterId = "sumunion" }) == true,
            "CancelPendingReq must clear lastReq so immediate re-book succeeds")
          assert(CountSu(function(m) return m.msg:sub(1, 8) == "1~S~req~" end) == 1)
          OS.Rider.Cancel()

          -- 4) Decline / Close / PLAYER_LOGOUT cancel queued 1~S~ok
          MockState.time = 2200
          OS.db.driver.autoInvite = true
          OS.Driver.Open("Orgrimmar", 50000, 3, "OkCancel")
          MockState.sentAddon = {}
          -- Burn pacer with Open (already sent at 2200) -> incoming requests queue 1~S~ok in wQ!
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Su OkDec")
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Su OkCls")
          assert(#OS.Driver.queue == 2 and CountSu(function(m) return m.msg == "1~S~ok" end) == 0)
          OS.Driver.Decline(OS.Driver.queue[1].id, "busy")
          OS.Driver.Close()
          MockState.time = 2205
          OS.RunTickers()
          assert(CountSu(function(m) return m.msg == "1~S~ok" end) == 0, "Decline & Close must cancel queued 1~S~ok whispers")

          MockState.time = 2240
          OS.Driver.Open("Orgrimmar", 50000, 3, "OkLogout")
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Su OkLog")
          assert(#OS.Driver.queue == 1 and CountSu(function(m) return m.msg == "1~S~ok" end) == 0)
          OS.FireWowEvent("PLAYER_LOGOUT")
          MockState.time = 2245
          OS.RunTickers()
          assert(CountSu(function(m) return m.msg == "1~S~ok" end) == 0, "PLAYER_LOGOUT must cancel queued 1~S~ok whispers")
        `,
          "17e SummonersUnion TSU/pacer races & CancelPendingReq/Ok"
        );
      });

      // 17f. Driver direct CHANNEL_START portal, PreClick/PostClick & queue switch, seatsMode=="manual" prune/clamp
      runSub("17f", () => {
        const L6 = createLuaState();
        runLua(
          L6,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()

          -- 1) Direct CHANNEL_START before OnSummonClicked preserves "portal" across CHANNEL_STOP
          OS.Driver.Open("Orgrimmar", 50000, 3, "")
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Tanaris", "WHISPER", "Portal Rider")
          local prId = OS.Driver.queue[1].id
          MockState.inGroup = true
          MockState.groupMembers = { { unit = "party1", name = "Portal Rider", connected = true } }
          OS.FireWowEvent("GROUP_ROSTER_UPDATE")
          assert(OS.Driver.queue[1].stage == "joined")
          OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", 698)
          assert(OS.Driver.OnSummonClicked(prId) == true)
          assert(OS.Driver.queue[1].stage == "portal", "Direct CHANNEL_START must set stage='portal', got " .. tostring(OS.Driver.queue[1].stage))
          OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_STOP", "player", "Ritual of Summoning", 698)
          assert(OS.Driver.queue[1].stage == "portal", "CHANNEL_STOP after direct CHANNEL_START must NOT revert portal to joined")
          OS.Driver.MarkDone(prId)

          -- 2) PreClick + queue switch clears stale pendingSummonReqId & PostClick does not re-arm
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~PreRaA~Orgrimmar~50000~~0.3.4~", "WHISPER", "Rider One")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~PreRbB~Orgrimmar~50000~~0.3.4~", "WHISPER", "Rider Two")
          MockState.groupMembers = {
            { unit = "party1", name = "Rider One", connected = true },
            { unit = "party2", name = "Rider Two", connected = true },
          }
          OS.FireWowEvent("GROUP_ROSTER_UPDATE")
          OS.Driver.OnSummonClicked("PreRaA")
          assert(OS.Driver.pendingSummonReqId == "PreRaA")

          -- Click Rider Two row in QueueDrawer -> clears stale pendingSummonReqId & binds CastButton to PreRbB
          local dr = OS.MainWindow.miniHud.queueDrawer
          local r2Row = (dr.rows[1].reqId == "PreRbB") and dr.rows[1] or dr.rows[2]
          assert(r2Row and r2Row.reqId == "PreRbB")
          r2Row._scripts["OnClick"](r2Row)
          assert(OS.Driver.pendingSummonReqId == nil, "Selecting another queue row must clear stale pendingSummonReqId")
          local cb = OS.MainWindow.castBtn
          assert(cb.boundReqId == "PreRbB" and cb.actionMode == "summon")

          -- PreClick arms PreRbB -> UNIT_SPELLCAST_START consumes it -> PostClick sees castingReqId==PreRbB & does NOT re-arm
          cb._scripts["PreClick"](cb, "LeftButton", false)
          assert(OS.Driver.pendingSummonReqId == "PreRbB")
          OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "Ritual of Summoning", 698)
          assert(OS.Driver.castingReqId == "PreRbB" and OS.Driver.pendingSummonReqId == nil)
          assert(OS.Driver.queue[1].stage == "joined" and OS.Driver.queue[2].stage == "summoning",
            "PreClick must attribute cast to Rider Two (not stale Rider One)")
          cb._scripts["PostClick"](cb, "LeftButton", false)
          assert(OS.Driver.pendingSummonReqId == nil, "PostClick after PreClick+OnSpellcastBegin must NOT re-arm pendingSummonReqId")

          -- 3) seatsMode=="manual" prunes expired invites & clamps to party/raid cap
          OS.Driver.SetSeatsMode("manual")
          OS.Driver.SetSeats(4)
          -- Party 3/5 (player + 2 party members) -> clamp manual=4 to 2
          assert(OS.Driver.ComputeSeats() == 2, "3/5 party must clamp manual=4 to 2, got " .. tostring(OS.Driver.ComputeSeats()))
          -- Expired pending invite pruned during ComputeSeats() in manual mode
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~ExpInv~Orgrimmar~50000~~0.3.4~", "WHISPER", "Expired Invitee")
          assert(OS.Driver.pendingInvites["expired invitee"] ~= nil)
          MockState.time = MockState.time + 65
          assert(OS.Driver.ComputeSeats() == 2)
          assert(OS.Driver.pendingInvites["expired invitee"] == nil, "manual seatsMode must still prune expired pendingInvites")
          local expE = nil
          for i = 1, #OS.Driver.queue do if OS.Driver.queue[i].id == "ExpInv" then expE = OS.Driver.queue[i] end end
          assert(expE and expE.stage == "accepted", "Pruned expired invite must revert invited -> accepted")

          -- 40/40 raid -> manual=5 clamps to 0
          MockState.inGroup = false; MockState.inRaid = true
          MockState.groupMembers = {}
          for i = 1, 40 do MockState.groupMembers[i] = { unit = "raid" .. i, name = "Raider" .. i, connected = true } end
          OS.Driver.SetSeats(5)
          assert(OS.Driver.ComputeSeats() == 0, "40/40 raid must clamp manual seats to 0, got " .. tostring(OS.Driver.ComputeSeats()))
          MockState.inRaid = false; MockState.groupMembers = {}
          OS.Driver.Close()
        `,
          "17f Driver CHANNEL_START portal, PreClick/PostClick & manual seats"
        );
      });

      // 17g. Rider rh.dismissBtn (keeping rh.cancelBtn hidden!), S~gift, pre-paid re-summon, PARTY_INVITE_CANCEL <=2s defer vs +15s sync, /reload Free QR 90s & acceptedAt
      runSub("17g-1", () => {
        const L7a = createLuaState(`MockState.zone = "Mulgore"`);
        runLua(
          L7a,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()

          -- 1) Paid arrived: rh.cancelBtn stays hidden, rh.dismissBtn shows & calls EndRide(); banner actionBtn says Dismiss
          OS.AdapterHost.ReportDriver("native", { name = "PaidArr Lock", dest = "Orgrimmar", price = 50000, state = "open", seats = 2, faction = "H" })
          assert(OS.Rider.BookDriver(OS.AdapterHost.GetDrivers("Orgrimmar")[1]) == true)
          local rh = OS.MainWindow.riderHud
          OS.FireWowEvent("CONFIRM_SUMMON")
          OS.Rider.AcceptPendingSummon()
          MockState.zone = "Orgrimmar"
          OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
          assert(OS.Rider.active and OS.Rider.active.stage == "arrived")
          assert(not rh.cancelBtn:IsShown() and rh.dismissBtn:IsShown(),
            "Paid arrived RiderHud must keep cancelBtn hidden and show dismissBtn")
          OS.MainWindow.ShowTab("ride")
          local ba = OS.MainWindow.panels.ride.banner.actionBtn
          assert(ba:IsShown() and ba.text:GetText() == "Dismiss", "Ride banner actionBtn must show Dismiss at arrived")
          OS.MainWindow.Toggle()
          rh.dismissBtn._scripts["OnClick"](rh.dismissBtn)
          assert(OS.Rider.active == nil and not rh:IsShown(), "Clicking rh.dismissBtn must call EndRide() and clear ride")

          -- 2) S~gift sets gifted=true & PriceZeroLabel=="Free"
          MockState.zone = "Mulgore"
          assert(OS.Rider.BookDriver(OS.AdapterHost.GetDrivers("Orgrimmar")[1]) == true)
          local giftId = OS.Rider.active.id
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "S~1~" .. giftId .. "~gift", "WHISPER", "PaidArr Lock")
          assert(OS.Rider.active.price == 0 and OS.Rider.active.gifted == true and OS.Rider.PriceZeroLabel(OS.Rider.active) == "Free",
            "S~gift must set price=0, gifted=true and PriceZeroLabel=='Free'")
          assert(rh.infoText:GetText():find("(Free)", 1, true), "Gifted RiderHud must display (Free)")
          OS.Rider.Cancel()

          -- 3) Pre-paid stage=="paid" before arrivalSent unlocks S~failed + CONFIRM_SUMMON re-summon
          MockState.zone = "Mulgore"
          assert(OS.Rider.BookDriver(OS.AdapterHost.GetDrivers("Orgrimmar")[1]) == true)
          local preId = OS.Rider.active.id
          MockState.inGroup = true
          MockState.groupMembers = { { unit = "party1", name = "PaidArr Lock", connected = true } }
          OS.FireWowEvent("GROUP_ROSTER_UPDATE")
          MockState.npcName = "PaidArr Lock"
          OS.FireWowEvent("TRADE_SHOW")
          MockState.playerTradeMoney = 50000
          OS.FireWowEvent("UI_INFO_MESSAGE", 1, "Trade complete.")
          OS.FireWowEvent("TRADE_CLOSED")
          assert(OS.Rider.active.paid == true and OS.Rider.active.arrivalSent == false)
          -- First summon attempt promotes pre-paid ride to stage=="paid" (B-26) while still in Mulgore (arrivalSent==false)
          OS.FireWowEvent("CONFIRM_SUMMON")
          OS.Rider.AcceptPendingSummon()
          assert(OS.Rider.active.stage == "paid" and OS.Rider.active.paid == true and OS.Rider.active.arrivalSent == false)
          -- Now summon fails or needs re-summon before arrivalSent -> S~failed + CONFIRM_SUMMON must be unlocked!
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "S~1~" .. preId .. "~failed", "WHISPER", "PaidArr Lock")
          assert(OS.Rider.active.stage == "failed", "Pre-paid ride before arrivalSent must handle S~failed")
          OS.FireWowEvent("CONFIRM_SUMMON")
          assert(OS.Rider.pendingSummon == true, "Pre-paid ride before arrivalSent must accept CONFIRM_SUMMON")
          OS.Rider.AcceptPendingSummon()
          assert(OS.Rider.active.stage == "paid", "B-26: AcceptPendingSummon on pre-paid ride must keep stage='paid'")
          -- Also verify CONFIRM_SUMMON directly while stage=="paid" and not arrivalSent works without S~failed
          OS.FireWowEvent("CONFIRM_SUMMON")
          assert(OS.Rider.pendingSummon == true, "Pre-paid stage=='paid' before arrivalSent must accept direct re-summon CONFIRM_SUMMON")
          OS.Rider.AcceptPendingSummon()
          MockState.zone = "Orgrimmar"
          OS.FireWowEvent("ZONE_CHANGED_NEW_AREA")
          assert(OS.Rider.active.arrivalSent == true and OS.Rider.active.stage == "paid")
          OS.Rider.EndRide()
          MockState.inGroup = false; MockState.groupMembers = {}; MockState.npcName = nil; MockState.playerTradeMoney = 0

          -- 4) PARTY_INVITE_CANCEL <=2s defer after AcceptGroup vs +15s sync failover
          OS.AdapterHost.ClearSightings()
          MockState.zone = "Mulgore"
          OS.AdapterHost.ReportDriver("sumunion", { name = "Su Inv1", dest = "Orgrimmar", price = 30000, state = "open", faction = "H", driverLevel = 60 })
          OS.AdapterHost.ReportDriver("sumunion", { name = "Su Inv2", dest = "Orgrimmar", price = 30000, state = "open", faction = "H", driverLevel = 60 })
          OS.db.rider.autoAcceptInvite = false
          assert(OS.Rider.QuickBookLocation("orgrimmar") == true)
          local d1 = OS.Rider.active.driver
          local d2 = (d1 == "Su Inv1") and "Su Inv2" or "Su Inv1"
          OS.FireWowEvent("PARTY_INVITE_REQUEST", d1)
          AcceptGroup()
          MockState.time = MockState.time + 0.5
          OS.FireWowEvent("PARTY_INVITE_CANCEL")
          assert(OS.Rider.active ~= nil and OS.Rider.active.driver == d1,
            "PARTY_INVITE_CANCEL <=2s after AcceptGroup must defer 1s instead of failing over synchronously")
          MockState.time = MockState.time + 1.2
          OS.RunTickers()
          assert(OS.Rider.active ~= nil and OS.Rider.active.driver == d2,
            "Deferred PARTY_INVITE_CANCEL must fail over to next candidate after 1s if not in group")

          -- Verify +15s (outside 2s window) still fails over synchronously
          OS.AdapterHost.ReportDriver("sumunion", { name = "Su Inv3", dest = "Orgrimmar", price = 30000, state = "open", faction = "H", driverLevel = 60 })
          OS.Rider.Cancel()
          MockState.time = MockState.time + 130
          assert(OS.Rider.QuickBookLocation("orgrimmar") == true)
          local s1 = OS.Rider.active.driver
          OS.FireWowEvent("PARTY_INVITE_REQUEST", s1)
          AcceptGroup()
          MockState.time = MockState.time + 15
          OS.FireWowEvent("PARTY_INVITE_CANCEL")
          assert(OS.Rider.active ~= nil and OS.Rider.active.driver ~= s1,
            "PARTY_INVITE_CANCEL at +15s (>2s after AcceptGroup) must fail over synchronously")
          OS.Rider.Cancel()
        `,
          "17g-1 Rider HUD dismissBtn, S~gift, pre-paid re-summon & PARTY_INVITE_CANCEL defer"
        );
      });

      // 17g-2: /reload restores Free QR 90s timer & SUMUNION acceptedAt remaining window
      runSub("17g-2", () => {
        const L7b = createLuaState(`
          MockState.zone = "Mulgore"
          MockState.summonTimeLeft = 0
          WildSummonsDB = {
            schemaVersion = 2,
            rider = {
              activeByChar = {
                ["test warlock@eu-pve"] = {
                  id = "FqrRld", driver = "FreeQr Lock", rawDriver = "FreeQr Lock", driverKey = "freeqr lock",
                  adapterId = "native", dest = "Orgrimmar", price = 0, requestedPrice = 0,
                  priceVerified = true, isQuickRide = true, freePromised = true,
                  status = "accepted", stage = "ingroup",
                  epochTs = 1735499940, acceptedAt = 1735499950, expiresAt = 1735500600, crewKeys = {},
                },
              },
            },
          }
        `);
        runLua(
          L7b,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.Rider.active ~= nil and OS.Rider.active.id == "FqrRld")
          MockState.time = MockState.time + 35
          OS.RunTickers()
          assert(OS.Rider.active ~= nil, "Reloaded Free QR 90s timer (40s left) must stay alive at +35s")
          MockState.time = MockState.time + 7
          OS.RunTickers()
          assert(OS.Rider.active == nil, "Reloaded Free QR 90s timer must expire after remaining 40s")
        `,
          "17g-2 /reload Free QR 90s timer"
        );
      });

      runSub("17g-3", () => {
        const L7c = createLuaState(`
          MockState.zone = "Mulgore"
          MockState.summonTimeLeft = 0
          WildSummonsDB = {
            schemaVersion = 2,
            rider = {
              activeByChar = {
                ["test warlock@eu-pve"] = {
                  id = "SuAccR", driver = "Su AccLock", rawDriver = "Su AccLock", driverKey = "su acclock",
                  adapterId = "sumunion", dest = "Orgrimmar", price = 30000, requestedPrice = 30000,
                  priceVerified = true, isQuickRide = false,
                  status = "accepted", stage = "accepted",
                  epochTs = 1735499965, acceptedAt = 1735499990, expiresAt = 1735500600, crewKeys = {},
                },
              },
            },
          }
        `);
        runLua(
          L7c,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.Rider.active ~= nil and OS.Rider.active.id == "SuAccR")
          -- acceptedAt was 10s ago -> 55s remaining (NOT 65-35=30s from epochTs!)
          MockState.time = MockState.time + 35
          OS.RunTickers()
          assert(OS.Rider.active ~= nil, "Reloaded SUMUNION acceptedAt window (55s left) must stay alive at +35s")
          MockState.time = MockState.time + 22
          OS.RunTickers()
          assert(OS.Rider.active == nil, "Reloaded SUMUNION acceptedAt window must expire after 55s")
        `,
          "17g-3 /reload SUMUNION acceptedAt window"
        );
      });

      // 17h. Faction flip H->A (clears all 3 buckets + refreshes WMP/MinimapButton), CHANNEL_FULL 12/20 vs ERR_TOO_MANY_CHAT_CHANNELS 10/10, MainWindow non-combat IsRestricted macrotext clear
      runSub("17h", () => {
        const L8 = createLuaState(`
          ERR_TOO_MANY_CHAT_CHANNELS = "You have reached the maximum number of channels."
        `);
        runLua(
          L8,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()

          -- 1) Faction flip H->A clears all 3 buckets and refreshes WorldMapPins & MinimapButton
          local fakeChild = CreateFrame("Frame", nil, UIParent)
          fakeChild:SetSize(1000, 500)
          WorldMapFrame = CreateFrame("Frame", "WorldMapFrame", UIParent)
          WorldMapFrame.ScrollContainer = { Child = fakeChild }
          WorldMapFrame.GetMapID = function() return 1454 end
          WorldMapFrame:Show()

          OS.AdapterHost.ReportDriver("native",   { name = "Horde Nat", dest = "Orgrimmar", mapID = 1454, x = 0.5, y = 0.4, price = 20000, state = "open", seats = 2, faction = "H" })
          OS.AdapterHost.ReportDriver("wuber",    { name = "Horde Wub", dest = "Orgrimmar", mapID = 1454, x = 0.5, y = 0.4, price = 20000, state = "open", seats = 2, faction = "H" })
          OS.AdapterHost.ReportDriver("sumunion", { name = "Horde Su",  dest = "Orgrimmar", mapID = 0,    x = 0,   y = 0,   price = 20000, state = "open", faction = "H", driverLevel = 60 })
          OS.WorldMapPins.Refresh()
          OS.MinimapButton.Refresh()
          assert(OS.WorldMapPins.pins[1]:IsShown() and OS.MinimapButton.button.badge:IsShown() and OS.MinimapButton.button.badgeText:GetText() == "3")

          MockState.faction = "Alliance"
          OS.FireWowEvent("PLAYER_ENTERING_WORLD")
          MockState.time = MockState.time + 1.2
          OS.RunTickers()
          assert(OS.AdapterHost.GetSightingCount("native") == 0 and OS.AdapterHost.GetSightingCount("wuber") == 0 and OS.AdapterHost.GetSightingCount("sumunion") == 0,
            "Faction flip H->A must clear all 3 adapter buckets")
          assert(not OS.WorldMapPins.pins[1]:IsShown(), "Faction flip H->A must refresh WorldMapPins and hide stale Horde pins")
          assert(not OS.MinimapButton.button.badge:IsShown(), "Faction flip H->A must refresh MinimapButton badge")
          WorldMapFrame:Hide(); WorldMapFrame = nil
          MockState.faction = "Horde"
          OS.FireWowEvent("PLAYER_ENTERING_WORLD")

          -- 2) CHANNEL_FULL at 12/20 leaves OS.channelCap==20; ERR_TOO_MANY_CHAT_CHANNELS at 10/10 clamps to 10
          local na, su = OS.AdapterHost.Get("native"), OS.AdapterHost.Get("sumunion")
          MockState.channels = {}; MockState.channelById = {}
          for i = 1, 12 do
            local nm = (i == 1) and "General" or ((i == 2) and "Trade" or ("FillCh" .. i))
            MockState.channels[nm] = i; MockState.channelById[i] = nm
          end
          assert(OS.GetChannelSlotStats().count == 12 and OS.channelCap == 20)
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "CHANNEL_FULL", "", "", "OpenSummonH", "", "", 0, 0, "OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "CHANNEL_FULL", "", "", "SummonersUnion", "", "", 0, 0, "SummonersUnion")
          assert(OS.channelCap == 20 and na.ReachFacts().channelCapHit == false and su.ReachFacts().channelCapHit == false,
            "CHANNEL_FULL at 12/20 must leave OS.channelCap==20, got " .. tostring(OS.channelCap))
          assert(na.ReachFacts().refusedReason == "CHANNEL_FULL" and su.ReachFacts().refusedReason == "CHANNEL_FULL")

          na.ClearRefusal(); su.ClearRefusal()
          MockState.channels["FillCh11"] = nil; MockState.channelById[11] = nil
          MockState.channels["FillCh12"] = nil; MockState.channelById[12] = nil
          assert(OS.GetChannelSlotStats().count == 10)
          OS.FireWowEvent("CHAT_MSG_SYSTEM", ERR_TOO_MANY_CHAT_CHANNELS)
          assert(OS.channelCap == 10 and na.ReachFacts().channelCapHit == true and su.ReachFacts().channelCapHit == true,
            "ERR_TOO_MANY_CHAT_CHANNELS at 10/10 must clamp OS.channelCap to 10, got " .. tostring(OS.channelCap))
          OS.channelCap = 20; na.ClearRefusal(); su.ClearRefusal()

          -- 3) MainWindow non-combat IsRestricted clears CastButton macrotext & shows Paused (restricted)
          MockState.channels["OpenSummonH"] = 7; MockState.channelById[7] = "OpenSummonH"
          OS.Driver.Open("Orgrimmar", 50000, 3, "")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~ResMac~Orgrimmar~50000~~0.3.4~", "WHISPER", "Res Rider")
          MockState.inGroup = true
          MockState.groupMembers = { { unit = "party1", name = "Res Rider", connected = true } }
          OS.FireWowEvent("GROUP_ROSTER_UPDATE")
          local cb = OS.MainWindow.castBtn
          assert(cb:GetAttribute("macrotext"):find("Ritual of Summoning", 1, true) and cb.actionMode == "summon")

          MockState.combat = false; MockState.restricted[3] = true
          OS.FireWowEvent("ADDON_RESTRICTION_STATE_CHANGED")
          assert(cb:GetAttribute("macrotext") == "", "Non-combat IsRestricted must clear CastButton macrotext")
          assert(cb.boundReqId == nil and cb.actionMode == "idle" and cb.text:GetText() == "Paused (restricted)",
            "Non-combat IsRestricted must clear boundReqId/actionMode and set Paused (restricted)")
          assert(cb.combatLabel:IsShown() and cb.combatText:GetText():find("Paused (restricted)", 1, true))

          MockState.restricted = {}
          OS.FireWowEvent("ADDON_RESTRICTION_STATE_CHANGED")
          assert(cb:GetAttribute("macrotext"):find("Ritual of Summoning", 1, true) and cb.actionMode == "summon",
            "Clearing non-combat restriction must restore CastButton macrotext")
          MockState.inGroup = false; MockState.groupMembers = {}
          OS.Driver.Close()
        `,
          "17h Faction flip H->A, CHANNEL_FULL vs ERR_TOO_MANY_CHAT_CHANNELS & non-combat IsRestricted macrotext clear"
        );
      });

      // 17i. Hotfix #1169: lowercase summonersunion detection/HideAddonChannel/CHANNEL_UI_UPDATE, RefreshNetworks failure visibility, RunFix password/cap diagnostics & disabled ghost-slot auto-clear
      runSub("17i", () => {
        const L9 = createLuaState(`
          ERR_TOO_MANY_CHAT_CHANNELS = "You have reached the maximum number of channels."
        `);
        runLua(
          L9,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()
          OS.MainWindow.ShowTab("networks")
          local su = OS.AdapterHost.Get("sumunion")
          local suRow = OS.MainWindow.panels.networks.rows[4]

          -- 1) Lowercase "summonersunion" in GetChannelList() while GetChannelName("SummonersUnion") == 0
          MockState.time = MockState.time + 5
          MockState.channels["SummonersUnion"] = nil; MockState.channelById[6] = nil
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", "6. SummonersUnion", "", "", 0, 6, "SummonersUnion")
          assert(su.NeedsManualJoin() == true and suRow.fixBtn:IsShown(), "Manual YOU_LEFT must set needsManualJoin and show Fix")

          MockState.channels["summonersunion"] = 6
          MockState.channelById[6] = "summonersunion"
          assert(GetChannelName("SummonersUnion") == 0, "Mock GetChannelName('SummonersUnion') must be 0 for lowercase slot")
          assert(OS.GetChannelIdByName("SummonersUnion") == 6, "OS.GetChannelIdByName must find lowercase 'summonersunion' in GetChannelList()")
          MockState.joinedAttempts = {}
          assert(OS.JoinChan("SummonersUnion") == 6 and #MockState.joinedAttempts == 0,
            "OS.JoinChan must return existing lowercase channel id 6 without re-joining")
          MockState.removedChannels = {}
          assert(OS.HideAddonChannel("SummonersUnion") == true)
          local hidLower = false
          for i = 1, #MockState.removedChannels do
            if MockState.removedChannels[i].channel == "summonersunion" then hidLower = true; break end
          end
          assert(hidLower, "OS.HideAddonChannel must remove resolved lowercase 'summonersunion' from ChatFrames")

          OS.FireWowEvent("CHANNEL_UI_UPDATE")
          assert(su.NeedsManualJoin() == false and su.ReachFacts().refusedReason == nil,
            "CHANNEL_UI_UPDATE must clear needsManualJoin and refusal once channel is joined")
          assert(not suRow.fixBtn:IsShown(), "CHANNEL_UI_UPDATE must hide Fix button once joined")
          assert(suRow.meta:GetText():find("Ch: SummonersUnion", 1, true),
            "RefreshNetworks must show Ch: SummonersUnion after CHANNEL_UI_UPDATE, got " .. tostring(suRow.meta:GetText()))

          -- 2) RefreshNetworks failure visibility: plain-English Password locked, Blocked by server & Channels full (never blank)
          MockState.channels["summonersunion"] = nil; MockState.channelById[6] = nil
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "SummonersUnion", "", "", 0, 0, "SummonersUnion")
          OS.MainWindow.RefreshNetworks()
          assert(suRow.meta:GetText():find("Password locked", 1, true),
            "RefreshNetworks must display Password locked, got " .. tostring(suRow.meta:GetText()))
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "NOT_ALLOWED_IN_CHANNEL", "", "", "SummonersUnion", "", "", 0, 0, "SummonersUnion")
          OS.MainWindow.RefreshNetworks()
          assert(suRow.meta:GetText():find("Blocked by server (busy/full)", 1, true) and not suRow.meta:GetText():find("NOT_ALLOWED_IN_CHANNEL", 1, true),
            "RefreshNetworks must display plain-English Blocked by server (busy/full), got " .. tostring(suRow.meta:GetText()))
          local chHealth = OS.AdapterHost.ConnectionHealth()
          local foundSuRow = false
          for i = 1, #chHealth.rows do
            if chHealth.rows[i].adapterId == "sumunion" then
              foundSuRow = true
              assert(chHealth.rows[i].value == "Blocked by server (busy/full)", "ConnectionHealth sumunion value mismatch: " .. tostring(chHealth.rows[i].value))
            end
          end
          assert(foundSuRow, "Expected sumunion row in ConnectionHealth")

          su.ClearRefusal()
          MockState.channels = {}; MockState.channelById = {}
          for i = 1, 10 do
            local nm = (i == 1) and "General" or ((i == 2) and "Trade" or ("CapCh" .. i))
            MockState.channels[nm] = i; MockState.channelById[i] = nm
          end
          OS.FireWowEvent("CHAT_MSG_SYSTEM", ERR_TOO_MANY_CHAT_CHANNELS)
          OS.MainWindow.RefreshNetworks()
          assert(suRow.meta:GetText():find("Channels full", 1, true),
            "RefreshNetworks must display Channels full, got " .. tostring(suRow.meta:GetText()))

          -- 3) Host.RunFix join: password & cap errors report diagnostics WITHOUT opening /join chat
          local function HasPrint(sub)
            for i = 1, #MockState.prints do if MockState.prints[i]:find(sub, 1, true) then return true end end
            return false
          end
          -- Sync cap-full rejection
          MockState.chatOpened = {}; MockState.prints = {}
          local okCap1, errCap1 = OS.AdapterHost.RunFix({ kind = "join", target = "SummonersUnion" })
          assert(not okCap1 and errCap1 == "channel_cap" and #MockState.chatOpened == 0 and HasPrint("Chat channel slots are full"),
            "RunFix at channel cap must fail with channel_cap and never open /join chat")

          -- Async CheckJoinDiag cap hit without opening /join chat
          OS.channelCap = 20; su.ClearRefusal()
          MockState.refusedChannels["SummonersUnion"] = true
          MockState.chatOpened = {}; MockState.prints = {}
          local okCap2, errCap2 = OS.AdapterHost.RunFix({ kind = "join", target = "SummonersUnion" })
          assert(not okCap2 and errCap2 == "manual_join")
          OS.FireWowEvent("CHAT_MSG_SYSTEM", ERR_TOO_MANY_CHAT_CHANNELS)
          MockState.time = MockState.time + 1.6
          OS.RunTickers()
          assert(HasPrint("chat channel limit reached") and #MockState.chatOpened == 0,
            "CheckJoinDiag cap hit must print limit reached and NEVER open /join chat")

          -- Async CheckJoinDiag WRONG_PASSWORD without opening /join chat
          OS.channelCap = 20; su.ClearRefusal()
          MockState.chatOpened = {}; MockState.prints = {}
          OS.AdapterHost.RunFix({ kind = "join", target = "SummonersUnion" })
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "SummonersUnion", "", "", 0, 0, "SummonersUnion")
          MockState.time = MockState.time + 1.6
          OS.RunTickers()
          assert(HasPrint("password-protected") and #MockState.chatOpened == 0,
            "CheckJoinDiag WRONG_PASSWORD must print password-protected and NEVER open /join chat")

          -- 4) Disabled ghost slot: LeaveChannelByName immediately, then retry join after 0.6s
          OS.channelCap = 20; su.ClearRefusal()
          MockState.refusedChannels["SummonersUnion"] = nil
          MockState.channels["SummonersUnion"] = 11
          MockState.channelById[11] = "SummonersUnion"
          MockState.disabledChannels["SummonersUnion"] = true
          OS.FireWowEvent("CHANNEL_UI_UPDATE")
          assert(OS.IsChannelDisabled("SummonersUnion") == true and OS.GetChannelIdByName("SummonersUnion") == 0,
            "Disabled ghost slot must report IsChannelDisabled==true and GetChannelIdByName==0")
          local origLeave, leftGhost = LeaveChannelByName, {}
          LeaveChannelByName = function(name)
            leftGhost[#leftGhost + 1] = name
            MockState.disabledChannels[name] = nil
            return origLeave(name)
          end
          MockState.joinedAttempts = {}; MockState.chatOpened = {}; MockState.prints = {}
          local okDis, errDis = OS.AdapterHost.RunFix({ kind = "join", target = "SummonersUnion" })
          assert(not okDis and errDis == "manual_join")
          assert(#leftGhost == 1 and leftGhost[1] == "SummonersUnion", "Disabled ghost slot RunFix must call LeaveChannelByName('SummonersUnion')")
          assert(#MockState.joinedAttempts == 0, "Disabled ghost slot must wait 0.6s before retrying join")
          MockState.time = MockState.time + 0.7
          OS.RunTickers()
          assert(#MockState.joinedAttempts == 1 and MockState.joinedAttempts[1] == "SummonersUnion" and OS.GetChannelIdByName("SummonersUnion") > 0,
            "Disabled ghost slot RunFix must retry JoinChan after 0.6s")
          MockState.time = MockState.time + 1.6
          OS.RunTickers()
          assert(HasPrint("Joined channel SummonersUnion.") and #MockState.chatOpened == 0,
            "Disabled ghost slot 2.1s CheckJoinDiag must confirm joined without opening /join")
          LeaveChannelByName = origLeave
        `,
          "17i Hotfix #1169 lowercase channel, CHANNEL_UI_UPDATE, RefreshNetworks & disabled ghost slot RunFix"
        );
      });

      // 17j. Drive queue drawer & incoming chat notice network badges ([NORM][W], [NORM][OS], [NORM][U], [NORM][Whisp], [QUICK][OS])
      runSub("17j", () => {
        const L10 = createLuaState();
        runLua(
          L10,
          `
          local OS = WildSummons
          local function Strip(s) return (tostring(s or ""):gsub("|c%x%x%x%x%x%x%x%x", ""):gsub("|r", "")) end
          local function HasPrintRaw(needle)
            for i = 1, #MockState.prints do
              if Strip(MockState.prints[i]):find(needle, 1, true) then return true end
            end
            return false
          end
          OS.db.driver.autoInvite = false
          OS.db.driver.acceptQuickRides = true
          OS.db.driver.whisperKeyword = "summon"
          OS.db.driver.price = 20000
          OS.Driver.Open("Orgrimmar", 20000, 3, "BadgeTest")
          OS.MainWindow.Create()
          OS.MainWindow.SyncCastButton()
          local dr = OS.MainWindow.miniHud and OS.MainWindow.miniHud.queueDrawer
          assert(dr ~= nil and dr.rows ~= nil, "Queue drawer must be created")

          -- 1) Incoming requests from native, wuber, sumunion, whisper
          MockState.prints = {}
          OS.Emit("RIDE_REQUEST", { id = "BdOs01", rider = "OsRider", adapterId = "native", dest = "Orgrimmar", price = 20000 })
          assert(HasPrintRaw("New [NORM][OS] from OsRider"), "native chat notice must show [NORM][OS]")
          OS.Emit("RIDE_REQUEST", { id = "BdWb01", rider = "WbRider", adapterId = "wuber", dest = "Orgrimmar", price = 20000 })
          assert(HasPrintRaw("New [NORM][W] from WbRider"), "wuber chat notice must show [NORM][W]")
          OS.Emit("RIDE_REQUEST", { id = "BdSu01", rider = "SuRider", adapterId = "sumunion", dest = "Orgrimmar", price = 20000 })
          assert(HasPrintRaw("New [NORM][U] from SuRider"), "sumunion chat notice must show [NORM][U]")
          OS.Emit("RIDE_REQUEST", { id = "BdWh01", rider = "WhRider", adapterId = "whisper", dest = "Orgrimmar", price = 20000 })
          assert(HasPrintRaw("New [NORM][Whisp] from WhRider"), "whisper chat notice must show [NORM][Whisp]")

          OS.MainWindow.SyncCastButton()
          local r1, r2, r3 = Strip(dr.rows[1].text:GetText()), Strip(dr.rows[2].text:GetText()), Strip(dr.rows[3].text:GetText())
          assert(r1:find("[NORM][OS] OsRider", 1, true), "row 1 mismatch: " .. r1)
          assert(r2:find("[NORM][W] WbRider", 1, true), "row 2 mismatch: " .. r2)
          assert(r3:find("[NORM][U] SuRider", 1, true), "row 3 mismatch: " .. r3)
          OS.MainWindow.queueScrollOffset = 1
          OS.MainWindow.SyncCastButton()
          local r4 = Strip(dr.rows[3].text:GetText())
          assert(r4:find("[NORM][Whisp] WhRider", 1, true), "scrolled row 3 mismatch: " .. r4)

          -- 2) Whisper -> Wuber upgrade updates queue row from [NORM][Whisp] to [NORM][W]
          OS.Emit("RIDE_REQUEST", { id = "BdWh02", rider = "WhRider", adapterId = "wuber", dest = "Orgrimmar", price = 20000 })
          OS.MainWindow.SyncCastButton()
          local r4u = Strip(dr.rows[3].text:GetText())
          assert(r4u:find("[NORM][W] WhRider", 1, true), "upgraded row 3 must show [NORM][W]: " .. r4u)
          OS.MainWindow.queueScrollOffset = 0

          -- 3) Quick Ride notice and drawer row show [QUICK][OS]
          OS.Driver.Close()
          MockState.time = MockState.time + 5
          MockState.prints = {}
          OS.db.driver.autoInvite = true
          OS.db.driver.acceptQuickRides = true
          OS.Driver.Open("Orgrimmar", 10000, 3, "BadgeQr")
          OS.Emit("RIDE_REQUEST", { id = "BdQr01", rider = "QrRider", adapterId = "native", dest = "Orgrimmar", price = 10000, isQuickRide = true })
          assert(HasPrintRaw("New [QUICK][OS] from QrRider"), "quick ride chat notice must show [QUICK][OS]")
          OS.MainWindow.SyncCastButton()
          local rq = Strip(dr.rows[1].text:GetText())
          assert(rq:find("[QUICK][OS] QrRider", 1, true), "quick ride row mismatch: " .. rq)
        `,
          "17j Drive queue drawer & incoming notice source badges"
        );
      });

      // 17k. OpenMap smooth-zoom pin scaling (lazy HookMap -> OnCanvasScaleChanged, continuous [0.85, 1.25] screen scale, zero anchor drift)
      runSub("17k", () => {
        const L11 = createLuaState();
        runLua(
          L11,
          `
          local OS = WildSummons
          local WMP = OS.WorldMapPins
          local curZoom, curScale = 1, 0.08
          local fakeChild = CreateFrame("Frame", nil, UIParent)
          fakeChild:SetSize(1000, 500)
          fakeChild:SetScale(curScale)
          WorldMapFrame = CreateFrame("Frame", "WorldMapFrame", UIParent)
          WorldMapFrame.ScrollContainer = {
            Child = fakeChild,
            GetCanvasScale = function() return curScale end,
          }
          WorldMapFrame.GetMapID = function() return 947 end
          WorldMapFrame.OnCanvasScaleChanged = function() end
          WorldMapFrame:Show()
          OpenMapAPI = {
            IsStitched = function() return true end,
            GetView = function() return 0.5, 0.5, curZoom end,
            WorldFromMap = function(_, x, y) return x, y end,
            MapFromWorld = function(_, u, v) return u, v end,
            ArtTopLevel = function() return 2800 end,
          }
          WMP._hooked = false
          OS.AdapterHost.ClearSightings()
          OS.AdapterHost.ReportDriver("native", { name = "Om Lock", dest = "Orgrimmar", mapID = 947, x = 0.42, y = 0.55, price = 25000, state = "open", faction = "H" })
          WMP.Refresh()
          assert(WMP._hooked == true, "Lazy HookMap must attach when WorldMapFrame appears after PLAYER_LOGIN")
          local p1 = WMP.pins[1]
          assert(p1 ~= nil and p1:IsShown(), "Pin 1 must show under OpenMap")

          local prevEff = 0
          local steps = { { 1, 0.08 }, { 8, 1.2 }, { 24, 20.0 } }
          for i = 1, #steps do
            curZoom, curScale = steps[i][1], steps[i][2]
            fakeChild:SetScale(curScale)
            WorldMapFrame:OnCanvasScaleChanged()
            local ps = p1:GetScale()
            local eff = curScale * ps
            assert(eff >= 0.849 and eff <= 1.251,
              "OpenMap zoom=" .. curZoom .. " scale=" .. curScale .. " effective screen scale out of [0.85,1.25]: " .. tostring(eff))
            assert(eff > prevEff, "Effective screen scale must grow monotonically as zoom increases: " .. tostring(eff) .. " vs " .. tostring(prevEff))
            prevEff = eff
            local anchorX = p1._lastPoint[4] * ps
            assert(math.abs(anchorX - 420) < 0.01, "Pin X anchor drifted at scale=" .. curScale .. ": " .. tostring(anchorX))
          end

          WMP.HideAll()
          OpenMapAPI = nil
          WorldMapFrame = nil
        `,
          "17k OpenMap smooth-zoom pin scaling & OnCanvasScaleChanged hook"
        );
      });

      // 17l. Wyft Bridge separate adapter, WyftRideH channel, [Y]/[W+Y]/[NORM][Y], 0c free rides, shared WUBER whisper routing & Wyft conflict isolation
      runSub("17l", () => {
        const L12 = createLuaState();
        runLua(
          L12,
          `
          local OS = WildSummons
          local Host = OS.AdapterHost
          local function Strip(s) return (tostring(s or ""):gsub("|c%x%x%x%x%x%x%x%x", ""):gsub("|r", "")) end
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()
          OS.MainWindow.ShowTab("networks")

          -- 1) Registered separately as "wyft" in row #3
          local wb, wy = Host.Get("wuber"), Host.Get("wyft")
          assert(wy ~= nil and wy.id == "wyft" and wy.label == "Wyft Bridge (WYFT)", "WyftBridge must register separately as 'wyft'")
          assert(OS.MainWindow.panels.networks.rows[3].title:GetText():find("Wyft Bridge", 1, true), "Row #3 must show Wyft Bridge")
          assert(Host.IsEnabled("wyft") == true, "Wyft Bridge must be enabled by default")

          -- 2) Auto-joins WyftRideH, handles WUBER-prefix D~ on WyftRideH with 0 false drops on WuberBridge, and merges [W+Y]
          assert(MockState.channels["WyftRideH"] ~= nil, "WyftBridge must join WyftRideH")
          local wbDropBefore = wb:Stats().dropped
          local yId = MockState.channels["WyftRideH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~Orgrimmar~1454~452~638~25000~summon~open~1~3~H~1.0.10~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Wyft Peer", "", "", yId, yId .. ". WyftRideH")
          assert(wb:Stats().dropped == wbDropBefore, "WuberBridge must silently ignore WyftRideH messages (0 false drops)")
          local listY = Host.GetDrivers("", false)
          assert(#listY == 1 and listY[1].adapterId == "wyft" and listY[1].sources[1] == "wyft", "Wyft beacon must list driver on 'wyft'")

          -- Same driver also broadcasts on WuberRideH -> merges into single row with [wuber, wyft]
          local wId = MockState.channels["WuberRideH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~Orgrimmar~1454~452~638~25000~summon~open~1~3~H~1.0.10~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Wyft Peer", "", "", wId, wId .. ". WuberRideH")
          local listM = Host.GetDrivers("", false)
          assert(#listM == 1 and #listM[1].sources == 2 and listM[1].sources[1] == "wuber" and listM[1].sources[2] == "wyft", "Same driver on Wuber+Wyft must merge sources")
          OS.MainWindow.ShowTab("ride")
          OS.MainWindow.SetRideMode("drivers")
          local rTxt = Strip(OS.MainWindow.panels.ride.rows[1].text:GetText())
          assert(rTxt:find("[W+WY]", 1, true), "Merged Wuber+Wyft row must show [W+WY]: " .. rTxt)

          -- 3) 0c Free shift allowed on Wyft while Wuber skips <1g
          MockState.sentAddon = {}
          OS.db.driver.autoInvite = false
          OS.Driver.Open("Orgrimmar", 0, 3, "FreeWyft")
          local sentY, sentW = false, false
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.chatType == "CHANNEL" and m.msg:sub(1, 2) == "D~" then
              if m.target == yId then sentY = true elseif m.target == wId then sentW = true end
            end
          end
          assert(sentY == true and sentW == false, "0c Free shift must broadcast on WyftRideH and NOT on WuberRideH (sentY=" .. tostring(sentY) .. " sentW=" .. tostring(sentW) .. ")")

          -- 4) Shared WUBER-prefix WHISPER R~ produces ZERO duplicates and renders [NORM][Y] when Wyft wins
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "R~1~WyReqA~Orgrimmar~0~0~1.0.10", "WHISPER", "Wyft Rider")
          assert(#OS.Driver.queue == 1, "Shared WUBER whisper R~ must NOT duplicate queue entries, got " .. #OS.Driver.queue)
          local declines = 0
          for i = 1, #MockState.sentAddon do
            if MockState.sentAddon[i].prefix == "WUBER" and MockState.sentAddon[i].msg:sub(1, 2) == "N~" then declines = declines + 1 end
          end
          assert(declines == 0, "Shared WUBER whisper R~ must emit 0 stray N~ declines, got " .. declines)
          assert(OS.Driver.queue[1].adapterId == "wyft", "0c shift WUBER whisper R~ must route naturally to 'wyft', got " .. tostring(OS.Driver.queue[1].adapterId))
          OS.MainWindow.SyncCastButton()
          local qTxt = Strip(OS.MainWindow.miniHud.queueDrawer.rows[1].text:GetText())
          assert(qTxt:find("[NORM][WY] Wyft Rider", 1, true), "Wyft queue row must show [NORM][WY]: " .. qTxt)
          OS.Driver.Close()

          -- 5) Rider booking a Wyft-only driver routes A~ to 'wyft' (never dropped)
          Host.ClearSightings()
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~Orgrimmar~1454~452~638~0~summon~open~1~3~H~1.0.10~~0~1~EU-PvE~1~~~~~20~~~~~~~~~~~1~~~~~", "CHANNEL", "Free Wyft", "", "", yId, yId .. ". WyftRideH")
          local fDrv = Host.GetDrivers("", false)[1]
          assert(fDrv ~= nil and fDrv.adapterId == "wyft")
          assert(OS.Rider.BookDriver(fDrv) == true and OS.Rider.active.adapterId == "wyft")
          local rid = OS.Rider.active.id
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "A~1~" .. rid .. "~0~30", "WHISPER", "Free Wyft")
          assert(OS.Rider.active.status == "accepted", "Shared WUBER whisper A~ must route to active 'wyft' ride")
          OS.Rider.Cancel()

          -- 6) IsAddOnLoaded("Wyft") sets wyftConflict WITHOUT blocking WuberBridge
          C_AddOns = { IsAddOnLoaded = function(n) return n == "Wyft" end }
          local yf, wf = wy.ReachFacts(), wb.ReachFacts()
          assert(yf.wyftConflict == true and wf.wuberConflict == false, "Wyft conflict must NOT block WuberBridge")
          local okWyTx, errWyTx = wy:BroadcastShift(OS.Driver.GetShift())
          assert(not okWyTx and errWyTx == "wyft_conflict", "Wyft conflict must return wyft_conflict, got " .. tostring(errWyTx))
          C_AddOns = nil
        `,
          "17l WyftBridge separate adapter, [Y]/[W+Y]/[NORM][Y], 0c free, whisper routing & conflict isolation"
        );
      });

      // 17m. WoW Forever auto-ruleset detection (UnitGUID serverId), 3-peer majority learning, OPENSUM ruleset tag & cross-network eviction
      runSub("17m", () => {
        const L13 = createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
        `);
        runLua(
          L13,
          `
          local OS = WildSummons
          local Host = OS.AdapterHost
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()

          -- 1) Built-in WoW Forever UnitGUID server ID table on Auto (empty realm name)
          local cases = {
            { 6939, "EU-PvE" }, { 6940, "EU-PvP" }, { 6921, "US-PvE" },
            { 6922, "US-PvP" }, { 6943, "EU-RP-PvP" }, { 6928, "US-RP" }, { 6927, "US-RP-PvP" },
          }
          for i = 1, #cases do
            MockState.guid = "Player-" .. cases[i][1] .. "-00001234"
            assert(OS.DetectRuleset() == cases[i][2], "ServerId " .. cases[i][1] .. " must detect " .. cases[i][2] .. ", got " .. tostring(OS.DetectRuleset()))
          end
          MockState.guid = "Player-6939-00001234"
          OS.MainWindow.ShowTab("settings")
          assert(OS.MainWindow.panels.settings.rulesetBtn.text:GetText() == "Auto (EU-PvE)",
            "Settings rulesetBtn must show Auto (EU-PvE), got " .. tostring(OS.MainWindow.panels.settings.rulesetBtn.text:GetText()))
          OS.db.driver.ruleset = "US-PvP"
          assert(OS.DetectRuleset() == "US-PvP", "Manual ruleset override must beat auto-detection")
          OS.db.driver.ruleset = ""

          -- 2) 3-peer majority learning on unknown server ID 9999
          MockState.guid = "Player-9999-00001234"
          assert(OS.DetectRuleset() == "", "Unknown serverId 9999 must start empty")
          assert(OS.NoteServerClaim("peer1", "B9999") == false and OS.DetectRuleset() == "")
          assert(OS.NoteServerClaim("peer2", "B9999") == false and OS.DetectRuleset() == "")
          assert(OS.NoteServerClaim("peer3", "B9999") == true and OS.DetectRuleset() == "EU-PvP",
            "3 unique peers sending B9999 must learn EU-PvP")
          MockState.guid = "Player-6939-00001234"
          assert(OS.DetectRuleset() == "EU-PvE")

          -- 3) OPENSUM D~ broadcasts detected ruleset (p[15]) & server claim (p[18]), drops other rulesets, keeps same-server & legacy empty
          local na = Host.Get("native")
          MockState.sentAddon = {}
          OS.Driver.Open("Orgrimmar", 50000, 3, "RsTest")
          local natD = nil
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "OPENSUM" and m.msg:sub(1, 4) == "D~1~" then natD = m.msg end
          end
          assert(natD ~= nil, "Expected OPENSUM D~ beacon")
          local np = OS.Split(natD, "~")
          assert(np[15] == "EU-PvE" and np[18] == "A6939",
            "OPENSUM D~ must send EU-PvE in p[15] and A6939 in p[18], got p15=" .. tostring(np[15]) .. " p18=" .. tostring(np[18]))
          OS.Driver.Close()

          Host.ClearSightings()
          OS.ClearOtherRuleset()
          na.HandleMessage("D~1~Orgrimmar~1454~452~638~30000~open~3~0~H~0.4.1~~~US-PvP~~WL:60~G6922", "CHANNEL", "Wrong Rs", "OpenSummonH")
          assert(#Host.GetDrivers("", false) == 0, "OPENSUM D~ from US-PvP/G6922 must be dropped on EU-PvE/6939")
          na.HandleMessage("D~1~Orgrimmar~1454~452~638~30000~open~3~0~H~0.4.1~~~EU-PvP~~WL:60~B6939", "CHANNEL", "Same Srv", "OpenSummonH")
          assert(#Host.GetDrivers("", false) == 1, "OPENSUM D~ with matching serverId B6939 must be accepted")
          na.HandleMessage("D~1~Orgrimmar~1454~452~638~30000~open~3~0~H~0.4.0~~~~~~", "CHANNEL", "Legacy Empty", "OpenSummonH")
          assert(#Host.GetDrivers("", false) == 2, "Legacy v0.4.0 OPENSUM D~ with empty realm must still be accepted")

          -- 4) Cross-network eviction (Vam Porobleno): legacy OS + Union + Wuber D~ with f[29]="B" (EU-PvP) evicts across ALL adapters
          Host.ClearSightings()
          OS.ClearOtherRuleset()
          local wId = MockState.channels["WuberRideH"]
          local sId = MockState.channels["SummonersUnion"]
          na.HandleMessage("D~1~Gadgetzan~1446~515~280~15000~open~3~0~H~0.4.0~~~~~~", "CHANNEL", "Vam Porobleno", "OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~on~15000~60~Gadgetzan~Fast", "CHANNEL", "Vam Porobleno", "", "", sId, sId .. ". SummonersUnion")
          assert(#Host.GetDrivers("", false) == 1, "Expected Vam Porobleno initially listed via legacy OS+Union")
          local fw = {}
          for i = 1, 35 do fw[i] = "" end
          fw[1], fw[2], fw[3], fw[4], fw[5], fw[6], fw[7], fw[8], fw[9], fw[10], fw[11], fw[13], fw[14], fw[16], fw[29], fw[32] =
            "Gadgetzan", "1446", "515", "280", "15000", "summon", "open", "1", "3", "H", "2.9.31", "0", "1", "1", "B", "B6940"
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fw, "~"), "CHANNEL", "Vam Porobleno", "", "", wId, wId .. ". WuberRideH")
          assert(#Host.GetDrivers("", false) == 0, "Cross-ruleset WUBER D~ must evict Vam Porobleno across ALL adapters")
          na.HandleMessage("D~1~Gadgetzan~1446~515~280~15000~open~3~0~H~0.4.0~~~~~~", "CHANNEL", "Vam Porobleno", "OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~on~15000~60~Gadgetzan~Fast", "CHANNEL", "Vam Porobleno", "", "", sId, sId .. ". SummonersUnion")
          assert(#Host.GetDrivers("", false) == 0, "IsOtherRuleset must block re-listing Vam Porobleno on OS/Union until cleared")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~H~0.4.1", "WHISPER", "Vam Porobleno")
          na.HandleMessage("D~1~Gadgetzan~1446~515~280~15000~open~3~0~H~0.4.0~~~~~~", "CHANNEL", "Vam Porobleno", "OpenSummonH")
          assert(#Host.GetDrivers("", false) == 1, "Inbound WHISPER must prove reachability and clear otherRs")
        `,
          "17m Forever auto-ruleset detection, 3-peer learning, OPENSUM ruleset tag & cross-network eviction"
        );
      });

      // 17n. v0.4.3: Option A WildSummons* 12-word rotation, voice jump, Networks short codes, WildSummons plural, [WY] & /wsum scanwuber 60s scanner
      runSub("17n", () => {
        const L14 = createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
        `);
        runLua(
          L14,
          `
          local OS = WildSummons
          local Host = OS.AdapterHost
          local function Strip(s) return (tostring(s or ""):gsub("|c%x%x%x%x%x%x%x%x", ""):gsub("|r", "")) end
          local function HasPrint(sub)
            for i = 1, #MockState.prints do if Strip(MockState.prints[i]):find(sub, 1, true) then return true end end
            return false
          end
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()
          OS.MainWindow.ShowTab("networks")

          -- 1) Option A 12-word Horde & Alliance names, lengths (R1: 11..16, R34: 13..18 <= 31), round-trip & reject H1
          local na = Host.Get("native")
          local words = { "", "Amber", "Azure", "Coral", "Gold", "Jade", "Onyx", "Opal", "Pearl", "Ruby", "Sage", "Teal" }
          for _, fac in ipairs({ "H", "A" }) do
            for i = 1, 12 do
              local r1 = na.SlotName(i, fac)
              local exp1 = "OpenSummon" .. words[i] .. fac
              assert(r1 == exp1 and #r1 >= 11 and #r1 <= 16, "Slot " .. i .. " R1 mismatch: " .. tostring(r1))
              assert(na.FindSlot(r1, fac) == i, "FindSlot R1 round-trip failed for " .. r1)
              local idx34 = 33 * 12 + i
              if idx34 <= 400 then
                local r34 = na.SlotName(idx34, fac)
                assert(#r34 >= 13 and #r34 <= 18 and #r34 <= 31, "Slot " .. idx34 .. " R34 len invalid: " .. r34)
                assert(na.FindSlot(r34, fac) == idx34, "FindSlot R34 round-trip failed for " .. r34)
              end
            end
          end
          assert(na.FindSlot("OpenSummonH1", "H") == nil, "OpenSummonH1 must be rejected")

          -- 2) Networks tab short codes, WildSummons plural & Ch: on row 1, ConnectionHealth WildSummons ch, Rider WildSummons.
          local np = OS.MainWindow.panels.networks
          assert(Strip(np.rows[1].title:GetText()):find("WildSummons (OPENSUM) [OS]", 1, true), "Row 1 title mismatch: " .. np.rows[1].title:GetText())
          assert(Strip(np.rows[2].title:GetText()):find("Wuber Bridge (WUBER) [W]", 1, true), "Row 2 title mismatch: " .. np.rows[2].title:GetText())
          assert(Strip(np.rows[3].title:GetText()):find("Wyft Bridge (WYFT) [WY]", 1, true), "Row 3 title mismatch: " .. np.rows[3].title:GetText())
          assert(Strip(np.rows[4].title:GetText()):find("Summoners Union (SUMUNION) [U]", 1, true), "Row 4 title mismatch: " .. np.rows[4].title:GetText())
          assert(Strip(np.rows[5].title:GetText()):find("Public Chat (/Services) [Chat]", 1, true), "Row 5 title mismatch: " .. np.rows[5].title:GetText())
          assert(Strip(np.rows[1].meta:GetText()):find("Ch: OpenSummonH", 1, true), "Row 1 meta must show Ch: OpenSummonH, got: " .. np.rows[1].meta:GetText())
          local ch0 = Host.ConnectionHealth()
          local foundNa = false
          for i = 1, #ch0.rows do if ch0.rows[i].adapterId == "native" then foundNa = ch0.rows[i].label end end
          assert(foundNa == "WildSummons ch", "ConnectionHealth native label must be 'WildSummons ch', got " .. tostring(foundNa))
          OS.db.rider.autoAcceptInvite = false
          OS.Rider.active = { id = "PlrInv", driver = "InvLock", driverKey = "invlock", adapterId = "native", stage = "invited", status = "accepted", dest = "Orgrimmar", price = 10000 }
          MockState.prints = {}
          OS.FireWowEvent("PARTY_INVITE_REQUEST", "InvLock")
          assert(HasPrint("Click Accept Invite in WildSummons."), "Rider invite prompt must say WildSummons.")
          OS.Rider.active = nil; OS.db.rider.autoAcceptInvite = true

          -- 3) Native rotation: WRONG_PASSWORD -> leaves OpenSummonH -> joins OpenSummonAmberH after 4s -> D~ locks & persists -> p[19]=="2"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "7. OpenSummonH", "", "", 0, 7, "OpenSummonH")
          assert(MockState.channels["OpenSummonH"] == nil and na.ReachFacts().refusedReason == "WRONG_PASSWORD",
            "WRONG_PASSWORD must leave OpenSummonH and set refusedReason")
          MockState.time = MockState.time + 4.2
          OS.RunTickers()
          assert(MockState.channels["OpenSummonAmberH"] ~= nil and na.ActiveChannelName() == "OpenSummonAmberH" and na.ReachFacts().refusedReason == nil,
            "Native must rotate to OpenSummonAmberH after 4s and clear refusal, got " .. tostring(na.ActiveChannelName()))
          local ambId = MockState.channels["OpenSummonAmberH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "D~1~Orgrimmar~1454~452~638~20000~open~3~0~H~0.4.2~~~EU-PvE~~WL:60~A6939~2", "CHANNEL", "Amber Lock", "", "", ambId, ambId .. ". OpenSummonAmberH")
          assert(na.ReachFacts().locked == true and OS.db.stats.nativeLiveChannel["EU-PvE|H"].name == "OpenSummonAmberH",
            "D~ on OpenSummonAmberH must lock and persist nativeLiveChannel")
          MockState.sentAddon = {}
          OS.Driver.Open("Orgrimmar", 20000, 3, "VoiceTest")
          local natD = nil
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "OPENSUM" and m.msg:sub(1, 4) == "D~1~" then natD = m.msg end
          end
          assert(natD ~= nil and OS.Split(natD, "~")[19] == "2", "OPENSUM D~ must emit slot voice '2' in p[19], got " .. tostring(natD))
          OS.Driver.Close()

          -- 4) Fresh-slot 10s silence walk + channel voice jump
          Host.SetEnabled("native", false); Host.SetEnabled("native", true)
          MockState.channels["OpenSummonAmberH"] = nil; MockState.channels["OpenSummonAzureH"] = 12; MockState.channelById[12] = "OpenSummonAzureH"
          MockState.time = MockState.time + 15
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "12. OpenSummonAzureH", "", "", 0, 12, "OpenSummonAzureH")
          assert(na.ActiveChannelName() == "OpenSummonAzureH" and not na.ReachFacts().locked)
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "D~1~Orgrimmar~1454~452~638~20000~open~3~0~H~0.4.2~~~EU-PvE~~WL:60~A6939~5", "CHANNEL", "Gold Lock", "", "", 12, "12. OpenSummonAzureH")
          assert(na.ActiveChannelName() == "OpenSummonGoldH", "Channel voice p[19]==5 must jump to OpenSummonGoldH, got " .. tostring(na.ActiveChannelName()))
          MockState.time = MockState.time + 10.5
          OS.RunTickers()
          MockState.time = MockState.time + 4.5
          OS.RunTickers()
          assert(na.ActiveChannelName() == "OpenSummonJadeH", "10s silence walk must advance slot 5 -> slot 6 (OpenSummonJadeH), got " .. tostring(na.ActiveChannelName()))

          -- 5) /wsum scanwuber guards, simultaneous join, ruleset filter, 60s report & safe cleanup preserving locked WuberLaneH
          local wb = Host.Get("wuber")
          OS.db.ui.testMode = true
          local okT, errT = OS.StartWuberScan()
          assert(not okT and errT == "test_mode", "scanwuber must refuse in Test Mode")
          OS.db.ui.testMode = false
          MockState.combat = true
          local okC, errC = OS.StartWuberScan()
          assert(not okC and errC == "restricted", "scanwuber must refuse in combat")
          MockState.combat = false

          MockState.channels = { General = 1, Trade = 2, WuberLaneH = 8 }
          MockState.channelById = { [1] = "General", [2] = "Trade", [8] = "WuberLaneH" }
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "8. WuberLaneH", "", "", 0, 8, "WuberLaneH")
          local fwb = {}
          for i = 1, 35 do fwb[i] = "" end
          fwb[1], fwb[2], fwb[3], fwb[4], fwb[5], fwb[6], fwb[7], fwb[8], fwb[9], fwb[10], fwb[11], fwb[13], fwb[16], fwb[29], fwb[32] =
            "Orgrimmar", "1454", "452", "638", "20000", "summon", "open", "1", "3", "H", "2.9.31", "0", "1", "A", "A6939"
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fwb, "~"), "CHANNEL", "Active Lane", "", "", 8, "8. WuberLaneH")
          assert(wb.ReachFacts().channel == "WuberLaneH" and wb.ReachFacts().locked == true)

          MockState.prints = {}
          SlashCmdList["WILDSUMMONS"]("scanwuber")
          assert(OS._wuberScan.a == false, "scanwuber slash command must be removed")
          OS.StartWuberScan()
          assert(OS._wuberScan.a == true, "scanwuber must activate scanner")
          MockState.time = MockState.time + 4
          OS.RunTickers()
          assert(MockState.channels["WuberLiftH"] ~= nil and MockState.channels["WuberWayH"] ~= nil, "scanwuber must join remaining Round-1 Wuber slots")
          assert(wb.ReachFacts().channel == "WuberLaneH" and wb.ReachFacts().locked == true, "scanwuber must NOT disturb locked WuberLaneH")

          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "WuberRideH", "", "", 0, 0, "WuberRideH")
          local liftId = MockState.channels["WuberLiftH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fwb, "~"), "CHANNEL", "Lift Match", "", "", liftId, liftId .. ". WuberLiftH")
          fwb[29], fwb[32] = "B", "B6940"
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(fwb, "~"), "CHANNEL", "Lift Other", "", "", liftId, liftId .. ". WuberLiftH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Lift Peer", "", "", liftId, liftId .. ". WuberLiftH")

          MockState.time = MockState.time + 57
          OS.RunTickers()
          assert(OS._wuberScan.a == false, "scanwuber must finish & stop at 60s")
          assert(HasPrint("Wuber 12-slot scan complete (60s)"), "Missing scanwuber header")
          assert(HasPrint("#1 WuberRideH: Password locked"), "Missing plain-English refusal in scanwuber report")
          assert(HasPrint("#2 WuberLiftH: OK - 1 EU-PvE drv (Lift Match), 1 other-rs, 1 peers"), "Mismatch on WuberLiftH report line")
          assert(HasPrint("Summary:"), "Missing scanwuber summary line")
          assert(MockState.channels["WuberLiftH"] == nil and MockState.channels["WuberWayH"] == nil, "scanwuber must leave temp channels")
          assert(MockState.channels["WuberLaneH"] ~= nil and wb.ReachFacts().channel == "WuberLaneH" and wb.ReachFacts().locked == true,
            "scanwuber must preserve pre-joined locked WuberLaneH")

          -- Early abort via OS.StopWuberScan
          MockState.prints = {}
          OS.StartWuberScan()
          assert(OS._wuberScan.a == true)
          OS.StopWuberScan("stopped early")
          assert(OS._wuberScan.a == false and HasPrint("stopped early") and MockState.channels["WuberLaneH"] ~= nil)
        `,
          "17n v0.4.3 Option A rotation, [WY], Networks codes, WildSummons brand & /wsum scanwuber 60s scanner"
        );
        // Permanent WoW Lua 5.1 compiler limit gate: MAXUPVALUES=60, MAXVARS=200 across all TOC .lua files
        const Lchk = lauxlib.luaL_newstate();
        try {
          lualib.luaL_openlibs(Lchk);
          const uName = (u) => {
            if (!u || !u.name) return "";
            if (typeof u.name === "string") return u.name;
            if (u.name instanceof Uint8Array) return to_jsstring(u.name);
            if (typeof u.name.getstr === "function") return to_jsstring(u.name.getstr());
            return String(u.name);
          };
          const tocPaths = readTocFiles();
          const overErrs = [];
          for (const fullPath of tocPaths) {
            const rel = path.relative(ADDON_DIR, fullPath);
            const src = fs.readFileSync(fullPath, "utf8");
            const st = lauxlib.luaL_loadbuffer(Lchk, to_luastring(src), null, to_luastring("@" + rel));
            if (st !== lua.LUA_OK) {
              overErrs.push(`${rel}: compile error: ${lua.lua_tojsstring(Lchk, -1)}`);
              lua.lua_pop(Lchk, 1);
              continue;
            }
            const cl = Lchk.stack[Lchk.top - 1].value;
            const walk = (p) => {
              let nups51 = 0;
              for (const u of (p.upvalues || [])) {
                if (uName(u) !== "_ENV") nups51++;
              }
              const nlocs = p.locvars ? p.locvars.length : 0;
              if (nups51 > 60) overErrs.push(`${rel}@${p.linedefined}: ${nups51} Lua 5.1 upvalues (>60)`);
              if (nlocs > 200) overErrs.push(`${rel}@${p.linedefined}: ${nlocs} Lua 5.1 locals (>200)`);
              if (p.p) for (const sub of p.p) walk(sub);
            };
            walk(cl.p);
            lua.lua_pop(Lchk, 1);
          }
          if (overErrs.length > 0) {
            throw new Error("Lua 5.1 compiler limit exceeded:\n" + overErrs.join("\n"));
          }
        } finally {
          lua.lua_close(Lchk);
        }
      });

      // 17o. Wuber 2.9.31 channel sync: LIVE+NEXT dual-slot, disabled skip, refused leave, look-down, echo watch, dynamic voice, cold-Q, f[35] packed relay & guards
      runSub("17o", () => {
        const makeState = (pre = "") => createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2, Services = 4, OpenSummonH = 7, SummonersUnion = 6 }
          MockState.channelById = { [1] = "General", [2] = "Trade", [4] = "Services", [6] = "SummonersUnion", [7] = "OpenSummonH" }
          ${pre}
        `);
        const helper = `
          local function MkD(dest, price, st, slot, f35, rs, tag)
            local f = {}
            for i = 1, 35 do f[i] = "" end
            f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10], f[11], f[13], f[16] =
              dest or "Orgrimmar", "1454", "452", "638", tostring(price or 20000), "summon", st or "open", "1", "3", "H", "2.9.31", "0", "1"
            f[27] = slot and tostring(slot) or ""
            f[29] = rs or "A"
            f[32] = tag or "A6939"
            f[35] = f35 or ""
            return "D~1~" .. table.concat(f, "~")
          end
          local function CntSent(pfx, ct, chanSub, kindPfx)
            local n, last = 0, nil
            for i = 1, #MockState.sentAddon do
              local m = MockState.sentAddon[i]
              local chOk = true
              if chanSub then
                local nm = type(m.target) == "number" and MockState.channelById[m.target] or tostring(m.target or "")
                chOk = nm:lower() == chanSub:lower()
              end
              if m.prefix == pfx and (not ct or m.chatType == ct) and chOk and (not kindPfx or m.msg:sub(1, #kindPfx) == kindPfx) then
                n = n + 1; last = m
              end
            end
            return n, last
          end
        `;

        // 1) LIVE+NEXT dual-slot, disabled slot skip (#5), refused slot leave (#6 -> #7), cap-2 spare slot, X on both & leave NEXT on Close
        const L1 = makeState(`
          MockState.channels["WuberTripH"] = 8
          MockState.channelById[8] = "WuberTripH"
          MockState.channels["WuberRideH"] = 15
          MockState.channelById[15] = "WuberRideH"
          MockState.disabledChannels["WuberRideH"] = true
          MockState.channels["WuberLiftH"] = 16
          MockState.channelById[16] = "WuberLiftH"
          MockState.disabledChannels["WuberLiftH"] = true
          MockState.channels["WuberRoadH"] = 17
          MockState.channelById[17] = "WuberRoadH"
          MockState.disabledChannels["WuberRoadH"] = true
          MockState.channels["WuberFareH"] = 9
          MockState.channelById[9] = "WuberFareH"
          MockState.disabledChannels["WuberFareH"] = true
          MockState.refusedChannels["WuberRouteH"] = true
        `);
        runLua(L1, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(wb.ActiveChannelName() == "WuberTripH", "Expected WuberTripH start, got " .. tostring(wb.ActiveChannelName()))
          OS.Driver.Open("Orgrimmar", 25000, 3, "Sync1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", ""), "CHANNEL", "Test Warlock", "", "", 8, "8. WuberTripH")
          MockState.time = MockState.time + 4.5
          OS.RunTickers()
          -- NEXT skips disabled #5 WuberFareH, attempts #6 WuberRouteH (refused)
          assert(MockState.channels["WuberRouteH"] == nil, "Refused #6 WuberRouteH must not remain joined")
          MockState.time = MockState.time + 4.5
          OS.RunTickers()
          MockState.time = MockState.time + 4.5
          OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberWheelH", "NEXT must skip disabled #5 & refused #6 to land on #7 WuberWheelH, got " .. tostring(wb.ReachFacts().nextChannel))
          -- Refused notice on NEXT leaves slot and moves to next usable slot (#8 WuberLaneH)
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "NOT_ALLOWED_IN_CHANNEL", "", "", "WuberWheelH", "", "", 0, 0, "WuberWheelH")
          assert(MockState.channels["WuberWheelH"] == nil, "Refused NEXT slot must be left immediately")
          MockState.time = MockState.time + 4.5
          OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLaneH", "NEXT must walk to WuberLaneH after WuberWheelH refusal, got " .. tostring(wb.ReachFacts().nextChannel))

          -- 2) Dual-channel broadcasting ("Both names"): peer D/Q on NEXT does NOT lock LIVE onto NEXT, triggers copy D with f[27]=="4"
          MockState.sentAddon = {}
          local nxId = MockState.channels["WuberLaneH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 8), "CHANNEL", "Lane Peer", "", "", nxId, nxId .. ". WuberLaneH")
          assert(wb.ReachFacts().channel == "WuberTripH" and wb.ReachFacts().locked == false, "Peer D on NEXT must NOT lock or switch LIVE")
          MockState.time = MockState.time + 2.5
          OS.RunTickers()
          local cpN, cpM = CntSent("WUBER", "CHANNEL", "WuberLaneH", "D~1~")
          assert(cpN >= 1 and OS.Split(cpM.msg, "~")[29] == "4", "Copy D on NEXT must carry f[27]=='4' (LIVE slot), got n=" .. cpN .. " msg=" .. tostring(cpM and cpM.msg))
          -- Close sends X on BOTH LIVE and NEXT (since nxBcast==true) and leaves NEXT
          MockState.sentAddon = {}
          local liveId = MockState.channels["WuberTripH"]
          OS.Driver.Close()
          local xLive, xNext = 0, 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.chatType == "CHANNEL" and m.msg:sub(1, 4) == "X~1~" then
              if m.target == liveId then xLive = xLive + 1
              elseif m.target == nxId then xNext = xNext + 1 end
            end
          end
          assert(xLive >= 1 and xNext >= 1, "CloseShift must send X on both LIVE (" .. xLive .. ") and NEXT (" .. xNext .. ")")
          assert(MockState.channels["WuberLaneH"] == nil, "CloseShift must leave NEXT")

          -- Verify cap - 2 spare slot guard (18/20 channels -> must NOT join NEXT or set channelCapHit)
          for i = 1, 8 do local nm = "Custom" .. i; MockState.channels[nm] = 30 + i; MockState.channelById[30 + i] = nm end
          OS.Driver.Open("Orgrimmar", 25000, 3, "CapTest")
          MockState.time = MockState.time + 5
          OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "" and wb.ReachFacts().channelCapHit == false, "NEXT must respect cap-2 spare slots without marking channelCapHit")
          OS.Driver.Close()
        `, "17o-1/2 LIVE+NEXT dual-slot, disabled skip, refused leave, Both names & cap-2");

        // 3) Driver look-down: #8 WuberLaneH -> leaves sticky disabled zombie #1 WuberRideH (WRONG_PASSWORD -> lock), probes #2 WuberLiftH (WRONG_PASSWORD -> lock), echoes on #3 WuberRoadH
        const L2 = makeState(`
          MockState.channels["WuberLaneH"] = 12
          MockState.channelById[12] = "WuberLaneH"
          MockState.channels["WuberRideH"] = 13
          MockState.channelById[13] = "WuberRideH"
          MockState.disabledChannels["WuberRideH"] = true
          for i, nm in ipairs({"WuberLiftH","WuberRoadH","WuberTripH","WuberFareH","WuberRouteH","WuberWheelH"}) do
            MockState.channels[nm] = 13 + i
            MockState.channelById[13 + i] = nm
            MockState.disabledChannels[nm] = true
          end
          MockState.refusedChannels["WuberRideH"] = true
          MockState.refusedChannels["WuberLiftH"] = true
        `);
        runLua(L2, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(wb.ActiveChannelName() == "WuberLaneH")
          OS.Driver.Open("Orgrimmar", 25000, 3, "LookTest")
          -- Un-disable #2..#7 after shift opened on #8 so regular look-downs can test #1 (sticky disabled), #2 (locked), #3 (open)
          for _, nm in ipairs({"WuberLiftH","WuberRoadH","WuberTripH","WuberFareH","WuberRouteH","WuberWheelH"}) do
            local id = MockState.channels[nm]; MockState.channels[nm] = nil; if id then MockState.channelById[id] = nil end
            MockState.disabledChannels[nm] = nil
          end
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", ""), "CHANNEL", "Test Warlock", "", "", 12, "12. WuberLaneH")
          -- 1st regular look-down (~90s +-10%): leaves sticky disabled zombie #1 WuberRideH + waits 1s + rejoins (#1 refused -> WRONG_PASSWORD locks #1)
          MockState.time = MockState.time + 102
          OS.RunTickers()
          MockState.time = MockState.time + 2
          OS.RunTickers()
          MockState.time = MockState.time + 2
          OS.RunTickers()
          assert(MockState.channels["WuberRideH"] == nil, "Look-down must leave sticky disabled #1 zombie before probing it")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "WuberRideH", "", "", 0, 0, "WuberRideH")
          assert(wb.ActiveChannelName() == "WuberLaneH", "Failed #1 look-down must keep LIVE on WuberLaneH")
          -- 2nd regular look-down (~180s +-10%, driven by S.tLook without waiting for BroadcastShift): probes #2 WuberLiftH (WRONG_PASSWORD -> lock)
          MockState.time = MockState.time + 205
          OS.RunTickers()
          MockState.time = MockState.time + 2
          OS.RunTickers()
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "WuberLiftH", "", "", 0, 0, "WuberLiftH")
          assert(wb.ActiveChannelName() == "WuberLaneH", "Failed #2 look-down must keep LIVE on WuberLaneH")
          -- 3rd regular look-down (~300s +-10%): skips locked #1/#2 and probes #3 WuberRoadH
          MockState.time = MockState.time + 335
          OS.RunTickers()
          MockState.time = MockState.time + 2
          OS.RunTickers()
          local rdId = MockState.channels["WuberRoadH"]
          assert(rdId ~= nil, "Look-down must skip locked #1/#2 and probe #3 WuberRoadH")
          -- Self D echo on #3 promotes WuberRoadH to LIVE, leaves WuberLaneH, persists wuberLiveChannel, broadcasts f[27]=="3"
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", ""), "CHANNEL", "Test Warlock", "", "", rdId, rdId .. ". WuberRoadH")
          assert(wb.ActiveChannelName() == "WuberRoadH" and wb.ReachFacts().locked == true, "Self D echo on #3 must promote WuberRoadH to LIVE")
          assert(MockState.channels["WuberLaneH"] == nil, "Look-down promotion must leave old LIVE WuberLaneH")
          assert(OS.db.stats.wuberLiveChannel["EU-PvE|H"].name == "WuberRoadH", "Must persist promoted WuberRoadH")
          local prN, prM = CntSent("WUBER", "CHANNEL", "WuberRoadH", "D~1~")
          assert(prN >= 1 and OS.Split(prM.msg, "~")[29] == "3", "Promoted LIVE must broadcast fresh D with f[27]=='3'")
          OS.Driver.Close()
        `, "17o-3 driver look-down");

        // 4) Continuous echo health watch on locked LIVE (2 missed echoes -> control test NEXT; outage enters 120s rest with f[27]=="", after rest echo promotes + re-beacons)
        const L3 = makeState(`
          MockState.channels["WuberTripH"] = 8
          MockState.channelById[8] = "WuberTripH"
          MockState.channels["WuberRideH"] = 15
          MockState.channelById[15] = "WuberRideH"
          MockState.disabledChannels["WuberRideH"] = true
          MockState.channels["WuberLiftH"] = 16
          MockState.channelById[16] = "WuberLiftH"
          MockState.disabledChannels["WuberLiftH"] = true
          MockState.channels["WuberRoadH"] = 17
          MockState.channelById[17] = "WuberRoadH"
          MockState.disabledChannels["WuberRoadH"] = true
        `);
        runLua(L3, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 4), "CHANNEL", "Peer One", "", "", 8, "8. WuberTripH")
          assert(wb.ReachFacts().locked == true and wb.ActiveChannelName() == "WuberTripH")
          OS.Driver.Open("Orgrimmar", 25000, 3, "EchoTest")
          MockState.time = MockState.time + 5
          OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberFareH", "Expected NEXT=WuberFareH, got " .. tostring(wb.ReachFacts().nextChannel))
          -- Miss #1 (10s after open D) -> still on WuberTripH
          MockState.time = MockState.time + 7
          OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberTripH", "Single missed echo must keep LIVE")
          -- Miss #2 -> control-tests NEXT (WuberFareH); let control test time out (outage) -> stays on WuberTripH and enters 120s outage rest with f[27]==""
          wb:BroadcastShift(OS.Driver.GetShift())
          MockState.time = MockState.time + 11
          OS.RunTickers()
          assert(CntSent("WUBER", "CHANNEL", "WuberFareH", "D~1~") >= 1, "2nd missed echo must control-test NEXT")
          MockState.time = MockState.time + 11
          OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberTripH", "Outage on NEXT control test must keep LIVE intact")
          assert(wb.BuildBeaconFields(OS.Driver.GetShift())[27] == "", "During 120s outage rest f[27] must be empty")
          -- Advance past 120s outage rest (and let any ~90s look-down settle & rejoin NEXT WuberFareH) -> trigger control-test NEXT -> echo self D on WuberFareH promotes NEXT to LIVE, leaves WuberTripH & immediately re-beacons f[27]=="5"
          MockState.time = MockState.time + 125
          OS.RunTickers()
          for _ = 1, 5 do MockState.time = MockState.time + 5; OS.RunTickers() end
          assert(wb.ReachFacts().nextChannel == "WuberFareH", "NEXT WuberFareH must be restored after outage rest, got " .. tostring(wb.ReachFacts().nextChannel))
          MockState.sentAddon = {}
          for _ = 1, 2 do
            if CntSent("WUBER", "CHANNEL", "WuberFareH", "D~1~") >= 1 then break end
            wb:BroadcastShift(OS.Driver.GetShift())
            MockState.time = MockState.time + 11
            OS.RunTickers()
          end
          assert(CntSent("WUBER", "CHANNEL", "WuberFareH", "D~1~") >= 1, "Post-rest missed echoes must control-test NEXT WuberFareH")
          MockState.sentAddon = {}
          local nxId = MockState.channels["WuberFareH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", 4), "CHANNEL", "Test Warlock", "", "", nxId, nxId .. ". WuberFareH")
          assert(wb.ActiveChannelName() == "WuberFareH" and MockState.channels["WuberTripH"] == nil, "NEXT echo must promote WuberFareH & leave dead WuberTripH")
          assert(OS.db.stats.wuberLiveChannel["EU-PvE|H"].name == "WuberFareH")
          local neN, neM = CntSent("WUBER", "CHANNEL", "WuberFareH", "D~1~")
          assert(neN >= 1 and OS.Split(neM.msg, "~")[29] == "5", "Promoted NEXT must immediately broadcast fresh D with f[27]=='5'")
          OS.Driver.Close()
        `, "17o-4 continuous echo health watch");

        // 5) Dynamic rider voice sync (locked non-driving rider switches on 3+ voices >2x; driving client starts at lowest usable #1 and puts voice cluster on Slot #2)
        const L4 = makeState(`
          MockState.channels["WuberTripH"] = 8
          MockState.channelById[8] = "WuberTripH"
        `);
        runLua(L4, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 4), "CHANNEL", "Stay One", "", "", 8, "8. WuberTripH")
          assert(wb.ReachFacts().locked == true and wb.ActiveChannelName() == "WuberTripH")
          -- 2 voices for slot 11 must NOT switch locked rider
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 11), "WHISPER", "Hop V1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 11), "WHISPER", "Hop V2")
          assert(wb.ActiveChannelName() == "WuberTripH", "2 voices must NOT switch locked rider")
          -- 3rd voice (3 > 1*2) switches locked rider to WuberHopH (#11)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 11), "WHISPER", "Hop V3")
          assert(wb.ActiveChannelName() == "WuberHopH", "3 voices (>2x majority) must switch locked rider to WuberHopH, got " .. tostring(wb.ActiveChannelName()))
          -- Opening driver shift starts at lowest usable #1 WuberRideH (respecting JOIN_GAP=4s after Hop V3 join); let Slot #2 join #11, then advance >60s past Slot #2 hysteresis so 4 voices for #12 keep LIVE on #1 while migrating Slot #2 to #12
          OS.Driver.Open("Orgrimmar", 25000, 3, "DriveIgnores")
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH", "Driver shift open must start at lowest usable #1 WuberRideH, got " .. tostring(wb.ActiveChannelName()))
          MockState.time = MockState.time + 5; OS.RunTickers()
          MockState.time = MockState.time + 65
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 12), "WHISPER", "Way V1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 12), "WHISPER", "Way V2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 12), "WHISPER", "Way V3")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 12), "WHISPER", "Way V4")
          assert(wb.ActiveChannelName() == "WuberRideH", "Driving client must keep LIVE Slot #1 on WuberRideH (never voice-switch LIVE)")
          assert(wb.ReachFacts().nextChannel == "WuberWayH" and wb.ReachFacts().nextVoice == true, "Driving client must join most-active #12 WuberWayH in Slot #2")
          OS.Driver.Close()
        `, "17o-5 dynamic rider voice sync");

        // 6) Cold-ask Q instant whisper reply inside 15s Q_QUIET (1/30s/rider, 6/60s total), retry & plain Q respect Q_QUIET
        const L5 = makeState(`
          MockState.channels["WuberTripH"] = 8
          MockState.channelById[8] = "WuberTripH"
        `);
        runLua(L5, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.Driver.Open("Orgrimmar", 25000, 3, "ColdQ")
          local aCh = wb.ActiveChannelName()
          local aId = MockState.channels[aCh]
          MockState.sentAddon = {}
          -- Cold-ask Q with f[8]=="Ab12" answers by WHISPER immediately inside 15s Q_QUIET
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31~Ab12", "CHANNEL", "Cold One", "", "", aId, aId .. ". " .. aCh)
          local w1 = CntSent("WUBER", "WHISPER", "Cold One", "D~1~")
          assert(w1 == 1, "Cold-ask Q must reply immediately by whisper, got " .. w1)
          -- Same rider within 30s is rate-limited
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31~Cd34", "CHANNEL", "Cold One", "", "", aId, aId .. ". " .. aCh)
          assert(CntSent("WUBER", "WHISPER", "Cold One", "D~1~") == 1, "Same rider within 30s must be rate-limited")
          -- Retry f[8]=="Ef562" must NOT trigger instant whisper reply
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31~Ef562", "CHANNEL", "Cold Retry", "", "", aId, aId .. ". " .. aCh)
          assert(CntSent("WUBER", "WHISPER", "Cold Retry", "D~1~") == 0, "Retry cold-ask Q must not whisper-reply")
          -- 5 more unique riders reach 6/60s budget; 7th is blocked
          for i = 2, 7 do
            OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31~Ax0" .. i, "CHANNEL", "Cold R" .. i, "", "", aId, aId .. ". " .. aCh)
          end
          assert(CntSent("WUBER", "WHISPER", "Cold R6", "D~1~") == 1, "6th cold-Q within 60s must reply")
          assert(CntSent("WUBER", "WHISPER", "Cold R7", "D~1~") == 0, "7th cold-Q within 60s must be capped")
          -- Plain Q inside 15s Q_QUIET must not channel-reply
          MockState.time = MockState.time + 4
          OS.RunTickers()
          assert(CntSent("WUBER", "CHANNEL", aCh, "D~1~") == 0, "Plain Q inside 15s Q_QUIET must not broadcast D")
          OS.Driver.Close()
        `, "17o-6 cold-ask Q whisper reply");

        // 7) Wuber 2.9.31 f[35] packed driver relay (open row decoded, gone 'g' skipped, legacy Name| still works)
        const L6 = makeState(`
          MockState.channels["WuberTripH"] = 8
          MockState.channelById[8] = "WuberTripH"
        `);
        runLua(L6, helper + `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          MockState.sentAddon = {}
          -- Open row: nd=3 (50000='D0S'), st=0 (o), mark=1 -> head=25 ('P'); idx='1', age='0A' -> "P10AD0SEmi Lthxwtg@Orgrimmar"
          -- Gone row: nd=0, st=3 (g), mark=1 -> head=7 ('7'); idx='1', age='05' -> "7105Gone Lock@Orgrimmar"
          -- Legacy row: "Leg Lock|d|100"
          local f35 = "P10AD0SEmi Lthxwtg@Orgrimmar;7105Gone Lock@Orgrimmar;Leg Lock|d|100"
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 4, f35), "CHANNEL", "Relay Src", "", "", 8, "8. WuberTripH")
          MockState.time = MockState.time + 5
          OS.RunTickers()
          assert(CntSent("WUBER", "WHISPER", "Emi Lthxwtg", "Q~1~") == 1, "Must decode packed open f[35] row and whisper Q to Emi Lthxwtg")
          assert(CntSent("WUBER", "WHISPER", "Leg Lock", "Q~1~") == 1, "Legacy Name| f[35] format must still work")
          assert(CntSent("WUBER", "WHISPER", "Gone Lock", "Q~1~") == 0, "Packed 'g' gone row must be skipped")
        `, "17o-7 f[35] packed relay decode");

        // 8) Co-residency (IsWuberLoaded) & Test Mode emit 0 NEXT joins, 0 look-down probes, 0 cold-Q replies
        const L7 = makeState(`
          MockState.channels["WuberTripH"] = 8
          MockState.channelById[8] = "WuberTripH"
        `);
        runLua(L7, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          -- Test Mode
          OS.db.ui.testMode = true
          MockState.joinedAttempts = {}; MockState.sentAddon = {}
          OS.Driver.Open("Orgrimmar", 25000, 3, "TM")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31~Tm01", "CHANNEL", "Tm Rider", "", "", 8, "8. WuberTripH")
          MockState.time = MockState.time + 15
          OS.RunTickers()
          assert(#MockState.joinedAttempts == 0 and #MockState.sentAddon == 0 and wb.ReachFacts().nextChannel == "", "Test Mode must emit 0 NEXT/look-down/cold-Q")
          OS.Driver.Close()
          OS.db.ui.testMode = false
          -- Co-residency (Wuber loaded)
          C_AddOns = { IsAddOnLoaded = function(n) return n == "Wuber" end }
          IsAddOnLoaded = C_AddOns.IsAddOnLoaded
          MockState.joinedAttempts = {}; MockState.sentAddon = {}
          OS.Driver.Open("Orgrimmar", 25000, 3, "CoRes")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31~Cr01", "CHANNEL", "Cr Rider", "", "", 8, "8. WuberTripH")
          MockState.time = MockState.time + 15
          OS.RunTickers()
          local wubJoins = 0
          for i = 1, #MockState.joinedAttempts do
            if tostring(MockState.joinedAttempts[i]):sub(1, 5):lower() == "wuber" then wubJoins = wubJoins + 1 end
          end
          assert(wubJoins == 0 and CntSent("WUBER", "WHISPER", "Cr Rider", "D~1~") == 0 and wb.ReachFacts().nextChannel == "", "Co-resident Wuber must emit 0 NEXT/look-down/cold-Q")
          OS.Driver.Close()
        `, "17o-8 co-residency and Test Mode guards");
      });

      // 17p. Wuber 2.9.31 walk startup parity: no 24h saved slot, drivers start lowest usable, 6h persisted refusals, 3s START_LOOK & 30m->2h->8h skip ladder
      runSub("17p", () => {
        const makeState = (pre = "") => createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2, Services = 4, OpenSummonH = 7, SummonersUnion = 6 }
          MockState.channelById = { [1] = "General", [2] = "Trade", [4] = "Services", [6] = "SummonersUnion", [7] = "OpenSummonH" }
          ${pre}
        `);

        // 1) No 24h stuck saved slot: 2h-old wuberLiveChannel ignored -> #1 WuberRideH; fresh 10m used for rider
        const L1 = makeState(`
          WildSummonsDB = { schemaVersion = 2, stats = { wuberLiveChannel = { ["EU-PvE|H"] = { name = "WuberLaneH", slot = 8, ts = 1735500000 - 7200 } } } }
        `);
        runLua(L1, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.AdapterHost.Get("wuber").ActiveChannelName() == "WuberRideH", "2h-old saved wuberLiveChannel must be ignored")
        `, "17p-1a stale 2h saved ignored");

        const L1b = makeState(`
          WildSummonsDB = { schemaVersion = 2, stats = { wuberLiveChannel = { ["EU-PvE|H"] = { name = "WuberTripH", slot = 4, ts = 1735500000 - 600 } } } }
        `);
        runLua(L1b, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.AdapterHost.Get("wuber").ActiveChannelName() == "WuberTripH", "Fresh 10m saved wuberLiveChannel must still be used for non-driving rider")
        `, "17p-1b fresh 10m saved used for rider");

        // 2) Drivers never start on saved wuberLiveChannel (even 5m fresh)
        const L2 = makeState(`
          WildSummonsDB = { schemaVersion = 2, stats = { wuberLiveChannel = { ["EU-PvE|H"] = { name = "WuberLaneH", slot = 8, ts = 1735500000 - 300 } } } }
        `);
        runLua(L2, `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          local H = OS.AdapterHost
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(wb.ActiveChannelName() == "WuberLaneH", "Rider starts on fresh 5m saved WuberLaneH")
          OS.Driver.Open("Orgrimmar", 25000, 3, "DrvStart")
          H.SetEnabled("wuber", false)
          H.SetEnabled("wuber", true)
          assert(wb.ActiveChannelName() == "WuberRideH", "Driver must ignore saved wuberLiveChannel and start at #1 WuberRideH, got " .. tostring(wb.ActiveChannelName()))
          OS.Driver.Close()
        `, "17p-2 driver ignores saved channel");

        // 3) 6h persisted refusal: pending until later slot echoes, rider retries #1 fresh across /reload, driver recalls capped at 30m & expires after 21601s
        const L3 = makeState();
        runLua(L3, `
          local OS = WildSummons
          local H = OS.AdapterHost
          local wb = H.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(wb.ActiveChannelName() == "WuberRideH")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "NOT_ALLOWED_IN_CHANNEL", "", "", "WuberRideH", "", "", 0, 0, "WuberRideH")
          local rf0 = OS.db.stats.wuberRefusedChannels and OS.db.stats.wuberRefusedChannels["EU-PvE|H"]
          assert(not rf0 or rf0["wuberrideh"] == nil, "Refusal must stay pending until a later slot echoes")
          -- Walk to #2 WuberLiftH and receive echo -> commits refusal to wuberRefusedChannels
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberLiftH")
          local liftId = MockState.channels["WuberLiftH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Test Warlock", "", "", liftId, liftId .. ". WuberLiftH")
          assert(OS.db.stats.wuberRefusedChannels["EU-PvE|H"]["wuberrideh"] ~= nil, "Refusal must persist once later slot echoes")
          -- Non-driving rider /reload ignores prior-session #1 refusal (retries #1 fresh)
          H.SetEnabled("wuber", false)
          MockState.time = MockState.time + 5
          H.SetEnabled("wuber", true)
          assert(wb.ActiveChannelName() == "WuberRideH", "Non-driving rider must retry #1 WuberRideH fresh across sessions, got " .. tostring(wb.ActiveChannelName()))
          -- Driver /reload recalls persisted refusal (capped 30m) and skips #1 to #2 WuberLiftH
          OS.Driver.Open("Orgrimmar", 25000, 3, "RefDrv")
          H.SetEnabled("wuber", false)
          MockState.time = MockState.time + 5
          H.SetEnabled("wuber", true)
          assert(wb.ActiveChannelName() == "WuberLiftH", "Driver must recall persisted 6h refusal and skip #1 to #2 WuberLiftH, got " .. tostring(wb.ActiveChannelName()))
          -- Advance past 6h (21601s) -> refusal expires and driver tries #1 again
          MockState.epoch = MockState.epoch + 21601
          H.SetEnabled("wuber", false)
          MockState.time = MockState.time + 5
          H.SetEnabled("wuber", true)
          assert(wb.ActiveChannelName() == "WuberRideH", "Expired 6h refusal must allow #1 WuberRideH again, got " .. tostring(wb.ActiveChannelName()))
          OS.Driver.Close()
        `, "17p-3 6h persisted refusal");

        // 4) New shift START_LOOK = 3s waits for LIVE echo, re-checks persisted refused slot & clears refusal on echo
        const L4 = makeState(`
          MockState.channels["WuberTripH"] = 8
          MockState.channelById[8] = "WuberTripH"
          WildSummonsDB = { schemaVersion = 2, stats = { wuberRefusedChannels = { ["EU-PvE|H"] = { wuberrideh = 1735500000 - 120 } } } }
        `);
        runLua(L4, `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(wb.ActiveChannelName() == "WuberTripH")
          OS.Driver.Open("Orgrimmar", 25000, 3, "StartLook3s")
          assert(wb.ActiveChannelName() == "WuberLiftH", "Driver shift open with #1 refused must start at lowest usable #2 WuberLiftH, got " .. tostring(wb.ActiveChannelName()))
          -- Without LIVE echo yet, 3s probe waits (does not probe #1 prematurely)
          MockState.time = MockState.time + 3.5
          OS.RunTickers()
          assert(MockState.channels["WuberRideH"] == nil, "START_LOOK=3s must wait for LIVE echo before probing #1")
          -- Deliver LIVE echo on #2 WuberLiftH -> next 3s tick probes #1 WuberRideH
          local f = {}; for i = 1, 35 do f[i] = "" end
          f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10], f[11], f[13], f[16], f[29], f[32] =
            "Orgrimmar", "1454", "452", "638", "25000", "summon", "open", "1", "3", "H", "2.9.31", "0", "1", "A", "A6939"
          local lId = MockState.channels["WuberLiftH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(f, "~"), "CHANNEL", "Test Warlock", "", "", lId, lId .. ". WuberLiftH")
          MockState.time = MockState.time + 3.5
          OS.RunTickers()
          MockState.time = MockState.time + 4.5
          OS.RunTickers()
          local rId = MockState.channels["WuberRideH"]
          assert(rId ~= nil, "START_LOOK=3s must probe persisted refused #1 WuberRideH after LIVE echo")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "D~1~" .. table.concat(f, "~"), "CHANNEL", "Test Warlock", "", "", rId, rId .. ". WuberRideH")
          assert(wb.ActiveChannelName() == "WuberRideH", "Echo on #1 must promote to WuberRideH")
          assert(OS.db.stats.wuberRefusedChannels["EU-PvE|H"]["wuberrideh"] == nil, "Echo on #1 must clear persisted refusal")
          OS.Driver.Close()
        `, "17p-4 3s START_LOOK clears refusal");

        // 5) Session skip ladder: #2 goes 30m -> 2h -> 8h; #1 stays capped at 30m
        const L5 = makeState();
        runLua(L5, `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          local function LockCur(ch)
            OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", ch, "", "", 0, 0, ch)
            MockState.time = MockState.time + 5; OS.RunTickers()
          end
          assert(wb.ActiveChannelName() == "WuberRideH")
          LockCur("WuberRideH") -- #1 lock 1 -> 1800s
          assert(wb.ActiveChannelName() == "WuberLiftH")
          LockCur("WuberLiftH") -- #2 lock 1 -> 1800s
          assert(wb.ActiveChannelName() == "WuberRoadH")
          -- At +1700s, #1 and #2 still skipped
          MockState.time = MockState.time + 1700; OS.RunTickers()
          wb.ResetWalk(true); MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRoadH", "At +1700s #1/#2 must remain skipped, got " .. tostring(wb.ActiveChannelName()))
          -- At +1805s, both expired -> back to #1
          MockState.time = MockState.time + 105; OS.RunTickers()
          wb.ResetWalk(true); MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH", "At +1805s #1 must clear, got " .. tostring(wb.ActiveChannelName()))
          LockCur("WuberRideH") -- #1 lock 2 -> STILL 1800s (capped!)
          assert(wb.ActiveChannelName() == "WuberLiftH")
          LockCur("WuberLiftH") -- #2 lock 2 -> 7200s (2h!)
          assert(wb.ActiveChannelName() == "WuberRoadH")
          -- After 1805s: #1 clears (capped 30m), #2 STILL skipped (2h)
          MockState.time = MockState.time + 1805; OS.RunTickers()
          wb.ResetWalk(true); MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH", "#1 2nd lock must stay capped at 30m")
          LockCur("WuberRideH") -- #1 lock 3 -> skips to #3 because #2 is locked 2h
          assert(wb.ActiveChannelName() == "WuberRoadH", "#2 2nd lock must still be skipped at 30m, got " .. tostring(wb.ActiveChannelName()))
          -- After 7100s total since #2 lock 2: #2 still skipped
          MockState.time = MockState.time + 5295; OS.RunTickers()
          wb.ResetWalk(true); MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH")
          LockCur("WuberRideH")
          assert(wb.ActiveChannelName() == "WuberRoadH", "#2 2nd lock must still be skipped at +7100s")
          -- After 7205s total: #2 clears (#1 still skipped from 110s ago -> ResetWalk lands straight on #2!)
          MockState.time = MockState.time + 110; OS.RunTickers()
          wb.ResetWalk(true); MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberLiftH", "#2 2nd lock must clear at +7205s, got " .. tostring(wb.ActiveChannelName()))
          LockCur("WuberLiftH") -- #2 lock 3 -> 28800s (8h!)
          assert(wb.ActiveChannelName() == "WuberRoadH")
          -- After 28700s: #2 still skipped
          MockState.time = MockState.time + 28700; OS.RunTickers()
          wb.ResetWalk(true); MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH")
          LockCur("WuberRideH")
          assert(wb.ActiveChannelName() == "WuberRoadH", "#2 3rd lock must still be skipped at +28700s")
          -- After 28805s: #2 clears (#1 still skipped from 110s ago -> ResetWalk lands straight on #2!)
          MockState.time = MockState.time + 110; OS.RunTickers()
          wb.ResetWalk(true); MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberLiftH", "#2 3rd lock must clear at +28805s, got " .. tostring(wb.ActiveChannelName()))
        `, "17p-5 session skip ladder 30m->2h->8h");
      });

      // 17q. Phase 2: Slot #2 Most Active Channel (Wuber + Wyft), hysteresis, M.lx outbox deferral, Wyft->Wuber OwnN isolation & Slot #1 walk-parity fixes
      runSub("17q", () => {
        const makeState = (pre = "") => createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2, Services = 4, OpenSummonH = 7, SummonersUnion = 6, WuberRideH = 8, WyftRideH = 9 }
          MockState.channelById = { [1] = "General", [2] = "Trade", [4] = "Services", [6] = "SummonersUnion", [7] = "OpenSummonH", [8] = "WuberRideH", [9] = "WyftRideH" }
          ${pre}
        `);
        const helper = `
          local function MkD(dest, price, st, slot, rs, tag)
            local f = {}
            for i = 1, 35 do f[i] = "" end
            f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10], f[11], f[13], f[16] =
              dest or "Orgrimmar", "1454", "452", "638", tostring(price ~= nil and price or 20000), "summon", st or "open", "1", "3", "H", "2.9.31", "0", "1"
            f[27] = slot and tostring(slot) or ""
            f[29] = rs or "A"
            f[32] = tag or "A6939"
            return "D~1~" .. table.concat(f, "~")
          end
          local function CntSent(pfx, ct, chanSub, kindPfx)
            local n, last = 0, nil
            for i = 1, #MockState.sentAddon do
              local m = MockState.sentAddon[i]
              local chOk = true
              if chanSub then
                local nm = type(m.target) == "number" and MockState.channelById[m.target] or tostring(m.target or "")
                chOk = nm:lower() == chanSub:lower()
              end
              if m.prefix == pfx and (not ct or m.chatType == ct) and chOk and (not kindPfx or m.msg:sub(1, #kindPfx) == kindPfx) then
                n = n + 1; last = m
              end
            end
            return n, last
          end
        `;

        // 1) Slot #2 Most Active Channel (Wuber >=10000 + Wyft 0c), 1-account spoof rejected, hysteresis (tie & <60s hold; >60s + 4v3 migrates w/ X & fresh LIVE D), price < MP teardown
        const L1 = makeState();
        runLua(L1, helper + `
          local OS = WildSummons
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.Driver.Open("Orgrimmar", 25000, 3, "Slot2Test")
          assert(wb.ActiveChannelName() == "WuberRideH" and wy.ActiveChannelName() == "WyftRideH")
          -- 1-account whisper & channel spoof for #6 must NOT qualify for Slot #2 -> falls back to NEXT #2 WuberLiftH
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "Spoof One")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "CHANNEL", "Spoof Two", "", "", 8, "8. WuberRideH")
          -- Wait: 2 distinct accounts (1 channel + 1 whisper) = c==2 with chOk==true -> test 1-account alone first on Wyft (shared WUBER prefix on WyftRideH)!
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 0, "open", 6), "CHANNEL", "Single Wyft", "", "", 9, "9. WyftRideH")
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wy.ReachFacts().nextChannel == "WyftLiftH" and wy.ReachFacts().nextVoice == false, "1-account channel spoof must be rejected; Wyft must fall back to NEXT #2 WyftLiftH, got " .. tostring(wy.ReachFacts().nextChannel))
          -- 2nd distinct channel voice on Wyft qualifies #6 WyftRouteH immediately + sends copy D (f[27]=="1")
          MockState.sentAddon = {}
          MockState.time = MockState.time + 5
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 0, "open", 6), "CHANNEL", "Second Wyft", "", "", 9, "9. WyftRideH")
          assert(wy.ReachFacts().nextChannel == "WyftRouteH" and wy.ReachFacts().nextVoice == true, "2 channel voices must join #6 WyftRouteH in Slot #2")
          local wyCN, wyCM = CntSent("WUBER", "CHANNEL", "WyftRouteH", "D~1~")
          assert(wyCN >= 1 and OS.Split(wyCM.msg, "~")[29] == "1", "Voice-chosen Wyft Slot #2 must immediately send copy D with f[27]=='1'")

          -- Wuber: 1 whisper spoof alone on #7 rejected; 3 whispers on #6 already beaten by 2 channel-backed voices above -> add 3rd voice for #6 WuberRouteH
          assert(wb.ReachFacts().nextChannel == "WuberRouteH" and wb.ReachFacts().nextVoice == true, "2 channel-backed voices must join #6 WuberRouteH in Slot #2, got " .. tostring(wb.ReachFacts().nextChannel))
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "Wub V3")
          -- 3 voices for #7 (3-vs-3 tie) within <60s -> must hold incumbent #6
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 7), "WHISPER", "Whl V1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 7), "WHISPER", "Whl V2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 7), "WHISPER", "Whl V3")
          assert(wb.ReachFacts().nextChannel == "WuberRouteH", "3-vs-3 tie must hold incumbent #6 WuberRouteH")
          -- 4th voice for #7 while <60s cooldown active -> STILL holds incumbent #6
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 7), "WHISPER", "Whl V4")
          assert(wb.ReachFacts().nextChannel == "WuberRouteH", "<60s cooldown must hold incumbent #6 WuberRouteH even on 4-vs-3")
          -- Advance >60s -> strict 4-vs-3 win migrates Slot #2 to #7 WuberWheelH, sends X on old #6, fresh D on LIVE #1, copy D on new #7
          local oldRtId = MockState.channels["WuberRouteH"]
          MockState.time = MockState.time + 65
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 7), "WHISPER", "Whl V4")
          assert(wb.ReachFacts().nextChannel == "WuberWheelH" and wb.ReachFacts().nextVoice == true, ">60s + 4-vs-3 must migrate Slot #2 to WuberWheelH, got " .. tostring(wb.ReachFacts().nextChannel))
          assert(MockState.channels["WuberRouteH"] == nil, "Migrating Slot #2 must leave old #6 WuberRouteH")
          local xOld = 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.chatType == "CHANNEL" and m.target == oldRtId and m.msg:sub(1, 4) == "X~1~" then xOld = xOld + 1 end
          end
          local dLive = CntSent("WUBER", "CHANNEL", "WuberRideH", "D~1~")
          local dNewN, dNewM = CntSent("WUBER", "CHANNEL", "WuberWheelH", "D~1~")
          assert(xOld >= 1 and dLive >= 1 and dNewN >= 1 and OS.Split(dNewM.msg, "~")[29] == "1", "Migration must send X on old #6 (" .. xOld .. "), fresh D on LIVE #1 (" .. dLive .. "), and copy D (f[27]=='1') on new #7 (" .. dNewN .. ")")

          -- Lowering shift price to 0 (< MP=10000): Wuber tears down Slot #2 with X + leaves it and sends X on LIVE; Wyft stays broadcasting at 0c
          MockState.time = MockState.time + 2
          MockState.sentAddon = {}
          local whId = MockState.channels["WuberWheelH"]
          OS.Driver.SetPrice(0)
          local xWubLive, xWubNx = 0, 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.chatType == "CHANNEL" and m.msg:sub(1, 4) == "X~1~" then
              if m.target == 8 then xWubLive = xWubLive + 1 elseif m.target == whId then xWubNx = xWubNx + 1 end
            end
          end
          assert(xWubLive >= 1 and xWubNx >= 1 and MockState.channels["WuberWheelH"] == nil, "Lowering price < MP must send X on both Wuber LIVE & Slot #2 and leave Slot #2")
          assert(wy.ReachFacts().nextChannel == "WyftRouteH", "Wyft (minPrice=0) must keep Slot #2 active on 0c shift")
          -- CloseShift on 0c shift (after +5s to refill ChannelOutbox burst tokens spent by SetPrice) sends X on both Wyft LIVE and Wyft Slot #2 and leaves Wyft Slot #2
          MockState.time = MockState.time + 5; OS.RunTickers()
          MockState.sentAddon = {}
          local wyNxId = MockState.channels["WyftRouteH"]
          OS.Driver.Close()
          local xWyLive, xWyNx = 0, 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.chatType == "CHANNEL" and m.msg:sub(1, 4) == "X~1~" then
              if m.target == 9 then xWyLive = xWyLive + 1 elseif m.target == wyNxId then xWyNx = xWyNx + 1 end
            end
          end
          assert(xWyLive >= 1 and xWyNx >= 1 and MockState.channels["WyftRouteH"] == nil, "CloseShift must send X on both Wyft LIVE & Slot #2 and leave Slot #2")
        `, "17q-1 Slot #2 Most Active Channel, hysteresis, Wyft 0c & price<MP teardown");

        // 2) obTok==0 CloseShift defers LeaveChan so Outbox.FlushCloseNow / Drain delivers X on Slot #2
        const L2 = makeState();
        runLua(L2, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.Driver.Open("Orgrimmar", 25000, 3, "OutboxDefer")
          MockState.time = MockState.time + 5
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "Ob V1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "Ob V2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "Ob V3")
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberRouteH", "Expected Slot #2 WuberRouteH, got " .. tostring(wb.ReachFacts().nextChannel))
          -- Drain all 6 ChannelOutbox burst tokens right before CloseShift
          for i = 1, 7 do
            OS.ChannelOutbox.Enqueue("OPENSUM", "W", "W~1~Loc" .. i .. "~10000~H~30", "CHANNEL", 7, "OpenSummonH", { adapterId = "native", coalesceKey = "W" .. i })
          end
          MockState.sentAddon = {}
          local rtId = MockState.channels["WuberRouteH"]
          OS.Driver.Close()
          assert(MockState.channels["WuberRouteH"] == rtId, "When obTok==0 queues X (sn==0), M.lx must defer LeaveChan so X is not dropped")
          local flushed = OS.ChannelOutbox.FlushCloseNow()
          assert(flushed >= 1, "FlushCloseNow must deliver queued X while Slot #2 is still joined")
          local xSent = 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.target == rtId and m.msg:sub(1, 4) == "X~1~" then xSent = xSent + 1 end
          end
          assert(xSent >= 1, "Queued X on Slot #2 must be delivered on FlushCloseNow")
          MockState.time = MockState.time + 3.5; OS.RunTickers()
          assert(MockState.channels["WuberRouteH"] == nil, "Deferred LeaveChan must leave Slot #2 after 3s")
        `, "17q-2 obTok==0 deferred CloseShift leave");

        // 3) Wyft->Wuber OwnN cross-bridge isolation & <1g whisper voice filter + async YOU_JOINED copy D + chanIndex==0 guard + OnIC refusal mark
        const L3 = makeState();
        runLua(L3, helper + `
          local OS = WildSummons
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          -- Seed Wyft known driver and run Wyft WhisperDiscoveryRound -> only wyft has wdDrv["wyftonly*"]
          OS.db.stats.wyftKnownDrivers = {
            wyftonly1 = { name = "Wyft Only1", rawName = "Wyft Only1", ts = MockState.epoch, ruleset = "EU-PvE", faction = "H" },
            wyftonly2 = { name = "Wyft Only2", rawName = "Wyft Only2", ts = MockState.epoch, ruleset = "EU-PvE", faction = "H" },
            wyftonly3 = { name = "Wyft Only3", rawName = "Wyft Only3", ts = MockState.epoch, ruleset = "EU-PvE", faction = "H" },
          }
          wy:WhisperDiscoveryRound(true)
          for i = 1, 4 do MockState.time = MockState.time + 1.2; OS.RunTickers() end
          OS.Driver.Open("Orgrimmar", 25000, 3, "IsoTest")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", ""), "CHANNEL", "Test Warlock", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", ""), "CHANNEL", "Test Warlock", "", "", 9, "9. WyftRideH")
          MockState.time = MockState.time + 5
          -- Whispered D replies from Wyft-queried drivers (even with price 25000) must go ONLY to Wyft, NOT leak into Wuber S.vcs
          for i = 1, 3 do
            OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 25000, "open", 6), "WHISPER", "Wyft Only" .. i)
          end
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wy.ReachFacts().nextChannel == "WyftRouteH" and wy.ReachFacts().nextVoice == true, "Wyft must receive its own whisper discovery replies and pick #6 WyftRouteH, got " .. tostring(wy.ReachFacts().nextChannel))
          assert(wb.ReachFacts().nextChannel ~= "WuberRouteH", "Wuber must NOT leak Wyft whisper discovery voices into Wuber Slot #2, got " .. tostring(wb.ReachFacts().nextChannel))
          -- Unsolicited <1g (0c) whispered D from 3 drivers must NOT pollute Wuber S.vcs
          for i = 1, 3 do
            OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 0, "open", 7), "WHISPER", "Free Drv" .. i)
          end
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel ~= "WuberWheelH", "<1g whispered Ds must not pollute Wuber Slot #2 voices")
          OS.Driver.Close()

          -- Async YOU_JOINED on voice-chosen S.nP sends copy D once; YOU_CHANGED does not double-send; chanIndex==0 ignored
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.Driver.Open("Orgrimmar", 25000, 3, "AsyncSlot2")
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH", "Pre-voice NEXT fallback should be WuberLiftH")
          MockState.time = MockState.time + 5
          function JoinTemporaryChannel(name) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name end
          function JoinChannelByName(name) JoinTemporaryChannel(name) end
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 25000, "open", 8), "WHISPER", "As V1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 25000, "open", 8), "WHISPER", "As V2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 25000, "open", 8), "WHISPER", "As V3")
          MockState.sentAddon = {}
          -- chanIndex==0 YOU_CHANGED must be ignored
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_CHANGED", "", "", "WuberLaneH", "", "", 0, 0, "WuberLaneH")
          assert(wb.ReachFacts().nextChannel == "", "YOU_CHANGED with chanIndex==0 must be ignored")
          -- Real async YOU_JOINED (chanIndex==14) sends exactly 1 copy D (f[27]=="1")
          MockState.channels["WuberLaneH"] = 14; MockState.channelById[14] = "WuberLaneH"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "14. WuberLaneH", "", "", 0, 14, "WuberLaneH")
          assert(wb.ReachFacts().nextChannel == "WuberLaneH" and wb.ReachFacts().nextVoice == true)
          local c1, m1 = CntSent("WUBER", "CHANNEL", "WuberLaneH", "D~1~")
          assert(c1 == 1 and OS.Split(m1.msg, "~")[29] == "1", "Async YOU_JOINED on voice Slot #2 must send exactly 1 copy D with f[27]=='1', got " .. c1)
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_CHANGED", "", "", "14. WuberLaneH", "", "", 0, 14, "WuberLaneH")
          assert(CntSent("WUBER", "CHANNEL", "WuberLaneH", "D~1~") == 1, "YOU_CHANGED on same Slot #2 must not double-send copy D")
          OS.Driver.Close()
        `, "17q-3 Wyft->Wuber OwnN isolation, <1g filter & async Slot #2 YOU_JOINED");

        // 4) #1186 Slot #1 parity: co-residency IsWL() guards, FnJS lowest slot, LOAD_QUIET=30s, outage rest when S.nx==nil (18/20), minPrice=10000 active-driver gate & NEXT copy ping-pong guard
        const L4 = makeState(`
          MockState.channels["WuberLiftH"] = 11
          MockState.channelById[11] = "WuberLiftH"
        `);
        runLua(L4, helper + `
          local OS = WildSummons
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          -- FnJS prefers lowest joined usable slot (#1 WuberRideH over #2 WuberLiftH)
          assert(wb.ActiveChannelName() == "WuberRideH", "FnJS must pick lowest joined slot #1 WuberRideH over #2 WuberLiftH, got " .. tostring(wb.ActiveChannelName()))

          -- Unlocked free shift (price=0 < MP=10000): unlocked Wuber does NOT join NEXT via BroadcastShift or suppress rider RecV; Wyft (MP=0) joins NEXT normally
          MockState.channels["WuberLiftH"] = nil; MockState.channelById[11] = nil
          OS.Driver.Open("Orgrimmar", 0, 3, "FreeGate")
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "", "Unlocked <10000c shift must NOT join NEXT via BroadcastShift")
          assert(wy.ReachFacts().nextChannel == "WyftLiftH", "Wyft (minPrice=0) must join NEXT on 0c shift")
          OS.Driver.Close()

          -- NEXT copy ping-pong guard: peer D on NEXT #2 with f[27]=="1" (another Slot #1 driver's copy) must NOT trigger M.sc()
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.Driver.Open("Orgrimmar", 25000, 3, "PingPong")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", ""), "CHANNEL", "Test Warlock", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH", "Expected NEXT WuberLiftH, got " .. tostring(wb.ReachFacts().nextChannel))
          MockState.sentAddon = {}
          local lId = MockState.channels["WuberLiftH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 25000, "open", 1), "CHANNEL", "Other S1 Drv", "", "", lId, lId .. ". WuberLiftH")
          MockState.time = MockState.time + 3; OS.RunTickers()
          assert(CntSent("WUBER", "CHANNEL", "WuberLiftH", "D~1~") == 0, "Copy D with f[27]=='1' on NEXT #2 must NOT trigger ping-pong M.sc()")
          OS.Driver.Close()

          -- Outage rest when S.nx==nil (18/20 cap): 2 missed echoes must NOT blindly AdvS-skip LIVE
          for i = 1, 12 do local nm = "Fill" .. i; MockState.channels[nm] = 30 + i; MockState.channelById[30 + i] = nm end
          OS.Driver.Open("Orgrimmar", 25000, 3, "CapRest")
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "", "18/20 cap must leave S.nx nil")
          -- Miss #1 + Miss #2 with S.nx==nil -> enters 120s outage rest, keeps LIVE WuberRideH intact, sets f[27]==""
          MockState.time = MockState.time + 11; OS.RunTickers()
          wb:BroadcastShift(OS.Driver.GetShift())
          MockState.time = MockState.time + 11; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH" and MockState.channels["WuberRideH"] ~= nil, "Echo miss with S.nx==nil must NOT blindly AdvS-skip LIVE")
          assert(wb.BuildBeaconFields(OS.Driver.GetShift())[27] == "", "Outage rest with S.nx==nil must clear f[27]")
          OS.Driver.Close()
          for i = 1, 12 do local nm = "Fill" .. i; MockState.channels[nm] = nil; MockState.channelById[30 + i] = nil end

          -- LOAD_QUIET = 30s: YOU_LEFT & ArmE silence inside 30s after LOADING_SCREEN_DISABLED must NOT leave/skip LIVE
          OS.AdapterHost.SetEnabled("wuber", false)
          MockState.channels["WuberRideH"] = 8; MockState.channelById[8] = "WuberRideH"
          OS.AdapterHost.SetEnabled("wuber", true)
          OS.FireWowEvent("LOADING_SCREEN_ENABLED")
          OS.FireWowEvent("LOADING_SCREEN_DISABLED")
          MockState.time = MockState.time + 12; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH" and MockState.channels["WuberRideH"] ~= nil, "LOAD_QUIET=30s must suppress ArmE silence skip")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", "8. WuberRideH", "", "", 0, 8, "WuberRideH")
          assert(wb.ActiveChannelName() == "WuberRideH", "LOAD_QUIET=30s must suppress YOU_LEFT failover")

          -- Co-residency IsWL() guard: OnCN/OnPw/OnCU must NOT leave Wuber's channel or write refusals, and LkLv must NOT mask conflict via S.lock=true
          MockState.time = MockState.time + 35
          C_AddOns = { IsAddOnLoaded = function(n) return n == "Wuber" end }
          IsAddOnLoaded = C_AddOns.IsAddOnLoaded
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 25000, "open", 1), "CHANNEL", "CoRes Peer", "", "", 8, "8. WuberRideH")
          assert(wb.ReachFacts().locked == false and wb.ReachFacts().wuberConflict == true, "Co-resident LkLv must NOT set S.lock=true and mask wuberConflict")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "8. WuberRideH", "", "", 0, 8, "WuberRideH")
          OS.FireWowEvent("CHANNEL_PASSWORD_REQUEST", "WuberRideH")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE_USER", "PASSWORD_CHANGED", "", "", "8. WuberRideH", "", "", 0, 8, "WuberRideH")
          assert(MockState.channels["WuberRideH"] == 8, "Co-resident OnCN/OnPw/OnCU must NEVER call LeaveChan on Wuber's channel")
        `, "17q-4 #1186 Slot #1 parity: FnJS, free-shift gate, ping-pong, S.nx==nil outage rest, LOAD_QUIET & co-residency");

        // 5) Reviewer regressions: THROTTLED/MUTED/YOU_LEFT do not persist 6h refusal, combat/loading does not wedge S.lC/S.nP, LkLv preserves START_LOOK=3s, async shift-open emits 0 ghost D on old rider slot
        const L5 = makeState();
        runLua(L5, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          -- THROTTLED on #1 WuberRideH walks to #2, echo on #2 must NOT persist 6h refusal for #1
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "THROTTLED", "", "", "WuberRideH", "", "", 0, 0, "WuberRideH")
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberLiftH")
          local id2 = MockState.channels["WuberLiftH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "Test Warlock", "", "", id2, id2 .. ". WuberLiftH")
          local rft = OS.db.stats.wuberRefusedChannels and OS.db.stats.wuberRefusedChannels["EU-PvE|H"]
          assert(not rft or rft["wuberrideh"] == nil, "THROTTLED must NEVER persist 6h refusal in wuberRefusedChannels")

          -- Async shift-open from rider slot #4 WuberTripH emits 0 ghost D on #4
          OS.AdapterHost.SetEnabled("wuber", false)
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
          MockState.channels["WuberLiftH"] = nil; MockState.channelById[id2] = nil
          MockState.channels["WuberTripH"] = 12; MockState.channelById[12] = "WuberTripH"
          MockState.time = MockState.time + 5
          OS.AdapterHost.SetEnabled("wuber", true)
          assert(wb.ActiveChannelName() == "WuberTripH")
          local origJoin = JoinTemporaryChannel
          function JoinTemporaryChannel(name) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name end
          function JoinChannelByName(name) JoinTemporaryChannel(name) end
          MockState.sentAddon = {}
          OS.Driver.Open("Orgrimmar", 25000, 3, "NoGhost")
          local gD = 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.target == 12 and m.msg:sub(1, 4) == "D~1~" then gD = gD + 1 end
          end
          assert(gD == 0 and MockState.channels["WuberTripH"] == nil, "Async shift-open must leave old rider slot #4 and emit 0 ghost D on it, got gD=" .. gD)
          OS.Driver.Close()
          JoinTemporaryChannel = origJoin; JoinChannelByName = origJoin

          -- LkLv preserves START_LOOK=3s & LOADING_SCREEN_ENABLED/DISABLED mid-probe does not wedge S.lC/Slot #2
          OS.db.stats.wuberRefusedChannels = { ["EU-PvE|H"] = { wuberrideh = MockState.epoch - 60 } }
          OS.AdapterHost.SetEnabled("wuber", false)
          MockState.time = MockState.time + 5
          OS.AdapterHost.SetEnabled("wuber", true)
          MockState.time = MockState.time + 5
          OS.Driver.Open("Orgrimmar", 25000, 3, "LkPreserve")
          assert(wb.ActiveChannelName() == "WuberLiftH")
          local lid = MockState.channels["WuberLiftH"]
          assert(lid ~= nil, "WuberLiftH must be joined synchronously on shift open")
          -- Peer D triggers LkLv on #2 right after open -> must NOT kill START_LOOK=3s timer
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 25000, "open", 2), "CHANNEL", "Peer Two", "", "", lid, lid .. ". WuberLiftH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", ""), "CHANNEL", "Test Warlock", "", "", lid, lid .. ". WuberLiftH")
          assert(wb.ReachFacts().locked == true)
          MockState.time = MockState.time + 3.5; OS.RunTickers()
          MockState.time = MockState.time + 1.0; OS.RunTickers()
          -- Now WuberRideH is being probed (S.lC active); trigger LOADING_SCREEN_ENABLED/DISABLED mid-probe -> must unwedge S.lC & restore Slot #2
          assert(MockState.channels["WuberRideH"] ~= nil, "LkLv must preserve START_LOOK=3s so #1 WuberRideH is probed")
          OS.FireWowEvent("LOADING_SCREEN_ENABLED")
          OS.FireWowEvent("LOADING_SCREEN_DISABLED")
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberRoadH", "Post-loading unwedge must restore NEXT Slot #2 (WuberRoadH), got " .. tostring(wb.ReachFacts().nextChannel))
          OS.Driver.Close()
        `, "17q-5 reviewer regressions: FlSl non-persist, async shift-open 0 ghost D, LkLv preserves START_LOOK & loading unwedge");
      });

      // 17r. CH Channels modal, past-60s channel activity, external addon cross-check & already-joined Fix button regression
      runSub("17r", () => {
        const makeState = (pre = "") => createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2, Services = 4, SummonersUnion = 6, OpenSummonH = 7, WuberRideH = 8, WyftRideH = 9 }
          MockState.channelById = { [1] = "General", [2] = "Trade", [4] = "Services", [6] = "SummonersUnion", [7] = "OpenSummonH", [8] = "WuberRideH", [9] = "WyftRideH" }
          ${pre}
        `);
        const helper = `
          local function MkD(dest, price, st, slot, rs, tag)
            local f = {}
            for i = 1, 35 do f[i] = "" end
            f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10], f[11], f[13], f[16] =
              dest or "Orgrimmar", "1454", "452", "638", tostring(price ~= nil and price or 20000), "summon", st or "open", "1", "3", "H", "2.9.31", "0", "1"
            f[27] = slot and tostring(slot) or ""
            f[29] = rs or "A"
            f[32] = tag or "A6939"
            return "D~1~" .. table.concat(f, "~")
          end
          local function RightInsetOf(fs)
            for i = 1, fs:GetNumPoints() do
              local pt, _, relPt, x = fs:GetPoint(i)
              if pt == "TOPRIGHT" and relPt == "TOPRIGHT" then return x end
            end
            return nil
          end
          local function RowsByAid(UI)
            local map = {}
            local rows = UI.panels and UI.panels.networks and UI.panels.networks.rows or {}
            for i = 1, #rows do
              if rows[i].aid then map[rows[i].aid] = rows[i] end
            end
            return map
          end
        `;

        // 1) row.chBtn visibility & anchoring on non-stub vs stub rows; dynamic right insets (-188 / -128 / -88)
        const L1 = makeState();
        runLua(L1, helper + `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()
          UI.ShowTab("networks")
          UI.RefreshNetworks()

          local byId = RowsByAid(UI)
          for _, aid in ipairs({"native", "wuber", "wyft", "sumunion", "chat"}) do
            local r = byId[aid]
            assert(r ~= nil and r:IsShown(), "Missing shown Networks row for " .. aid)
            assert(r.chBtn:IsShown(), "row.chBtn must be visible on non-stub row " .. aid)
            assert(r.chBtn.adapterId == aid, "row.chBtn.adapterId mismatch on " .. aid)
            assert(r.chBtn.text:GetText() == "CH", "row.chBtn label must be CH on " .. aid)
            local pt, rel, relPt, x, y = r.chBtn:GetPoint(1)
            assert(pt == "RIGHT" and rel == r.toggleBtn and relPt == "LEFT" and x == -6 and y == 0,
              "row.chBtn must anchor RIGHT->toggleBtn.LEFT (-6,0) on " .. aid)
            local fpt, frel, frelPt, fx, fy = r.fixBtn:GetPoint(1)
            assert(fpt == "RIGHT" and frel == r.chBtn and frelPt == "LEFT" and fx == -6 and fy == 0,
              "row.fixBtn must anchor RIGHT->chBtn.LEFT (-6,0) on " .. aid)
            assert(not r.fixBtn:IsShown(), "Joined/enabled non-stub row " .. aid .. " should have fixBtn hidden")
            assert(r._lastRI == -128 and RightInsetOf(r.title) == -128 and RightInsetOf(r.meta) == -128,
              "Non-stub row without Fix (" .. aid .. ") must use right inset -128, got " .. tostring(r._lastRI) .. "/" .. tostring(RightInsetOf(r.title)))
          end

          for _, sid in ipairs({"demondash", "oddjobs", "muber"}) do
            local r = byId[sid]
            assert(r ~= nil and r:IsShown(), "Missing shown stub row for " .. sid)
            assert(not r.chBtn:IsShown() and r.chBtn.adapterId == nil, "row.chBtn must be hidden on stub row " .. sid)
            assert(not r.fixBtn:IsShown(), "row.fixBtn must be hidden on stub row " .. sid)
            assert(r._lastRI == -88 and RightInsetOf(r.title) == -88 and RightInsetOf(r.meta) == -88,
              "Stub row (" .. sid .. ") must use right inset -88, got " .. tostring(r._lastRI) .. "/" .. tostring(RightInsetOf(r.title)))
          end

          -- Disabling sumunion surfaces Fix button -> right inset switches to -188; re-enabling restores -128
          OS.AdapterHost.SetEnabled("sumunion", false)
          UI.RefreshNetworks()
          local suRow = byId["sumunion"]
          assert(suRow.fixBtn:IsShown() and suRow.chBtn:IsShown(), "Disabled sumunion row must show both fixBtn and chBtn")
          assert(suRow._lastRI == -188 and RightInsetOf(suRow.title) == -188 and RightInsetOf(suRow.meta) == -188,
            "Non-stub row with Fix must use right inset -188, got " .. tostring(suRow._lastRI) .. "/" .. tostring(RightInsetOf(suRow.title)))
          OS.AdapterHost.SetEnabled("sumunion", true)
          UI.RefreshNetworks()
          assert(not suRow.fixBtn:IsShown() and suRow._lastRI == -128 and RightInsetOf(suRow.meta) == -128,
            "Re-enabled sumunion row must hide fixBtn and restore right inset -128")

          -- Clicking row.chBtn opens WildSummonsChannelsModal for that adapter and second click toggles it closed
          local wubRow = byId["wuber"]
          wubRow.chBtn:GetScript("OnClick")(wubRow.chBtn)
          assert(_G.WildSummonsChannelsModal ~= nil and UI.channelsModal == _G.WildSummonsChannelsModal, "WildSummonsChannelsModal must be created")
          assert(UI.channelsModal:IsShown() and UI.channelsModal.adapterId == "wuber", "Clicking wuber chBtn must show modal for wuber")
          wubRow.chBtn:GetScript("OnClick")(wubRow.chBtn)
          assert(not UI.channelsModal:IsShown(), "Clicking same row chBtn again must hide modal")
        `, "17r-1 row.chBtn visibility, anchoring & dynamic right insets (-188/-128/-88)");

        // 2) WildSummonsChannelsModal: headers, refresh age, WoW slots + disabled count, Wuber/Wyft [LIVE]+[NEXT]/[Most Active], native/sumunion/chat [Active]
        const L2 = makeState();
        runLua(L2, helper + `
          local OS = WildSummons
          local UI = OS.MainWindow
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()

          -- Open driver shift so Wuber/Wyft get LIVE + NEXT fallback first
          OS.Driver.Open("Orgrimmar", 25000, 3, "ModalTest")
          -- Lock Wuber LIVE on WuberRideH via peer D
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 1), "CHANNEL", "Peer Live", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 4.5
          OS.RunTickers()
          assert(wb.ReachFacts().locked == true and wb.ReachFacts().nextChannel == "WuberLiftH" and wb.ReachFacts().nextVoice == false,
            "Expected Wuber LIVE locked + fallback NEXT WuberLiftH, got " .. tostring(wb.ReachFacts().nextChannel))
          assert(wy.ReachFacts().nextChannel == "WyftLiftH" and wy.ReachFacts().nextVoice == false,
            "Expected Wyft fallback NEXT WyftLiftH, got " .. tostring(wy.ReachFacts().nextChannel))

          UI.ToggleChannelsModal("wuber")
          local m = UI.channelsModal
          assert(m:IsShown() and m.titleText:GetText():find("Wuber Bridge (WUBER) - Channels", 1, true),
            "Wuber modal header mismatch: " .. tostring(m.titleText:GetText()))
          local sub0 = m.subText:GetText()
          assert(sub0:find("Updated just now", 1, true), "Expected 'Updated just now', got " .. sub0)
          local stats0 = OS.GetChannelSlotStats()
          assert(sub0:find("WoW slots:", 1, true) and sub0:find(stats0.count .. "/" .. stats0.cap, 1, true) and not sub0:find("disabled", 1, true),
            "Expected WoW slots " .. stats0.count .. "/" .. stats0.cap .. " without disabled count, got " .. sub0)

          -- Refresh age advances when RefreshChannelsModal(true) keeps lastRefreshAt; Refresh button resets age
          MockState.time = MockState.time + 15
          UI.RefreshChannelsModal(true)
          assert(m.subText:GetText():find("Updated 15s ago", 1, true),
            "Expected 'Updated 15s ago', got " .. tostring(m.subText:GetText()))
          m.refreshBtn:GetScript("OnClick")(m.refreshBtn)
          assert(m.subText:GetText():find("Updated just now", 1, true),
            "Refresh button must reset age to 'Updated just now', got " .. tostring(m.subText:GetText()))

          -- Disabled WoW slot appears in subtitle when > 0
          MockState.channels["DisabledDummy"] = 19
          MockState.channelById[19] = "DisabledDummy"
          MockState.disabledChannels["DisabledDummy"] = true
          UI.RefreshChannelsModal()
          local statsDis = OS.GetChannelSlotStats()
          local subDis = m.subText:GetText()
          assert(subDis:find(statsDis.count .. "/" .. statsDis.cap, 1, true) and subDis:find("(1 disabled)", 1, true),
            "Subtitle must show slot count and '(1 disabled)', got " .. subDis)
          MockState.channels["DisabledDummy"] = nil; MockState.channelById[19] = nil; MockState.disabledChannels["DisabledDummy"] = nil

          -- Wuber [LIVE] + [NEXT] cards + Wuber Ch button
          assert(m.cards[1]:IsShown() and m.cards[1].role == "LIVE" and m.cards[1].head:GetText():find("[LIVE]", 1, true) and m.cards[1].head:GetText():find("WuberRideH", 1, true),
            "Wuber card 1 must be [LIVE] WuberRideH, got " .. tostring(m.cards[1].head:GetText()))
          assert(m.cards[1].slot:GetText():find("/8", 1, true) and m.cards[1].status:GetText():find("Live (locked)", 1, true),
            "Wuber card 1 slot/status mismatch: " .. tostring(m.cards[1].slot:GetText()) .. " / " .. tostring(m.cards[1].status:GetText()))
          assert(m.cards[2]:IsShown() and m.cards[2].role == "NEXT" and m.cards[2].head:GetText():find("[NEXT]", 1, true) and m.cards[2].head:GetText():find("WuberLiftH", 1, true),
            "Wuber card 2 must be [NEXT] WuberLiftH, got " .. tostring(m.cards[2].head:GetText()))
          assert(m.cards[2].status:GetText():find("Joined", 1, true), "Wuber [NEXT] card must show Joined")
          assert(not m.cards[3]:IsShown(), "Wuber card 3 must be hidden when only LIVE+NEXT")
          assert(m.extCard:IsShown() and m.extBtn:IsShown() and m.extBtn.text:GetText() == "Wuber Ch",
            "Wuber modal must show extCard and 'Wuber Ch' button")

          -- Voice-chosen Slot #2 upgrades card 2 to [Most Active] with 'Joined (voice)' on Wuber and Wyft
          MockState.time = MockState.time + 5
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "Voice One")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "Voice Two")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "Voice Three")
          assert(wb.ReachFacts().nextChannel == "WuberRouteH" and wb.ReachFacts().nextVoice == true)
          UI.RefreshChannelsModal()
          assert(m.cards[2]:IsShown() and m.cards[2].role == "Most Active" and m.cards[2].head:GetText():find("[Most Active]", 1, true) and m.cards[2].head:GetText():find("WuberRouteH", 1, true),
            "Voice Slot #2 must show [Most Active] WuberRouteH, got " .. tostring(m.cards[2].head:GetText()))
          assert(m.cards[2].status:GetText():find("Joined (voice)", 1, true),
            "Voice Slot #2 status must show 'Joined (voice)', got " .. tostring(m.cards[2].status:GetText()))

          -- Wyft modal: header, [LIVE] + [Most Active] + 'Wyft Ch'
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 0, "open", 6), "CHANNEL", "Wyft V1", "", "", 9, "9. WyftRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 0, "open", 6), "CHANNEL", "Wyft V2", "", "", 9, "9. WyftRideH")
          assert(wy.ReachFacts().nextChannel == "WyftRouteH" and wy.ReachFacts().nextVoice == true)
          UI.ToggleChannelsModal("wyft")
          assert(m:IsShown() and m.titleText:GetText():find("Wyft Bridge (WYFT) - Channels", 1, true))
          assert(m.cards[1].role == "LIVE" and m.cards[1].head:GetText():find("WyftRideH", 1, true))
          assert(m.cards[2].role == "Most Active" and m.cards[2].head:GetText():find("[Most Active]", 1, true) and m.cards[2].head:GetText():find("WyftRouteH", 1, true))
          assert(m.extCard:IsShown() and m.extBtn:IsShown() and m.extBtn.text:GetText() == "Wyft Ch",
            "Wyft modal must show 'Wyft Ch' button")

          -- native / sumunion / chat single [Active] card (extCard/extBtn hidden)
          UI.ToggleChannelsModal("native")
          assert(m:IsShown() and m.titleText:GetText():find("WildSummons (OPENSUM) - Channels", 1, true))
          assert(m.cards[1]:IsShown() and m.cards[1].role == "Active" and m.cards[1].head:GetText():find("[Active]", 1, true) and m.cards[1].head:GetText():find("OpenSummonH", 1, true))
          assert(m.cards[1].slot:GetText():find("/7", 1, true) and m.cards[1].status:GetText():find("Joined", 1, true))
          assert(not m.cards[2]:IsShown() and not m.cards[3]:IsShown() and not m.extCard:IsShown() and not m.extBtn:IsShown(),
            "native modal must show 1 [Active] card and hide extCard/extBtn")

          UI.ToggleChannelsModal("sumunion")
          assert(m:IsShown() and m.titleText:GetText():find("Summoners Union (SUMUNION) - Channels", 1, true))
          assert(m.cards[1]:IsShown() and m.cards[1].role == "Active" and m.cards[1].head:GetText():find("[Active]", 1, true) and m.cards[1].head:GetText():find("SummonersUnion", 1, true))
          assert(m.cards[1].slot:GetText():find("/6", 1, true) and not m.cards[2]:IsShown() and not m.extCard:IsShown())

          UI.ToggleChannelsModal("chat")
          assert(m:IsShown() and m.titleText:GetText():find("Public Chat (/Services) - Channels", 1, true))
          assert(m.cards[1]:IsShown() and m.cards[1].role == "Active" and m.cards[1].head:GetText():find("[Active]", 1, true) and m.cards[1].head:GetText():find("Services", 1, true))
          assert(m.cards[1].slot:GetText():find("/4", 1, true) and m.cards[1].act:GetText():find("0 WTS", 1, true) and m.cards[1].act:GetText():find("0 WTB", 1, true))
          assert(not m.cards[2]:IsShown() and not m.extCard:IsShown())

          -- Close button hides modal
          m.closeBtn:GetScript("OnClick")(m.closeBtn)
          assert(not m:IsShown(), "closeBtn must hide WildSummonsChannelsModal")
          OS.Driver.Close()
        `, "17r-2 WildSummonsChannelsModal headers, refresh age, slots/disabled, LIVE/NEXT/Most Active & Active cards");

        // 3) Past-60s activity (OS.NoteChanAct / OS.GetChanAct): drv/rdr, chat WTS/WTB, self-echo rejection, 60s expiry, 120-key oldest-entry eviction & secret guards
        const L3 = makeState();
        runLua(L3, helper + `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()

          -- Unseen channel returns zeroes and nil age
          local a0 = OS.GetChanAct("wuber", "WuberRideH", 60)
          assert(a0.drv == 0 and a0.rdr == 0 and a0.lastAt == 0 and a0.age == nil, "Unseen channel must have 0 activity")

          -- Channel prefix stripping, dedupe by key, drv/rdr counting, invalid role ignored
          OS.NoteChanAct("wuber", "8. WuberRideH", "d", "Alpha Lock")
          OS.NoteChanAct("wuber", "WuberRideH", "d", "Alpha Lock")
          OS.NoteChanAct("wuber", "WuberRideH", "d", "Beta Lock")
          OS.NoteChanAct("wuber", "WuberRideH", "r", "Rider One")
          OS.NoteChanAct("wuber", "WuberRideH", "x", "Invalid Role")
          -- Self-echo rejection (plain and realm-suffixed)
          OS.NoteChanAct("wuber", "WuberRideH", "d", "Test Warlock")
          OS.NoteChanAct("wuber", "WuberRideH", "r", "Test Warlock-EU-PvE")
          local a1 = OS.GetChanAct("wuber", "WuberRideH", 60)
          assert(a1.drv == 2 and a1.rdr == 1 and a1.age == 0,
            "Expected drv=2 rdr=1 age=0 after dedupe & self rejection, got drv=" .. a1.drv .. " rdr=" .. a1.rdr .. " age=" .. tostring(a1.age))

          -- Real adapter traffic paths: Native (D + Q), SumUnion (on + req), PublicChat (WTS + WTB) + self-echo rejected
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "D~1~Orgrimmar~1454~452~638~20000~open~3~0~H~0.4.3~~~EU-PvE~~WL:60~A6939~1", "CHANNEL", "Test Warlock", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "D~1~Orgrimmar~1454~452~638~20000~open~3~0~H~0.4.3~~~EU-PvE~~WL:60~A6939~1", "CHANNEL", "Native Drv", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~H~0.4.3", "CHANNEL", "Native Rdr", "", "", 7, "7. OpenSummonH")
          local naAct = OS.GetChanAct("native", "OpenSummonH", 60)
          assert(naAct.drv == 1 and naAct.rdr == 1, "Native channel activity must count 1 drv / 1 rdr and reject self, got " .. naAct.drv .. "/" .. naAct.rdr)

          OS.Driver.Open("Orgrimmar", 25000, 3, "SuAct")
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~on~20000~60~Orgrimmar~ready", "CHANNEL", "Test Warlock", "", "", 6, "6. SummonersUnion")
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~on~20000~60~Orgrimmar~ready", "CHANNEL", "Union Drv", "", "", 6, "6. SummonersUnion")
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~req~Durotar", "WHISPER", "Union Rdr")
          local suAct = OS.GetChanAct("sumunion", "SummonersUnion", 60)
          assert(suAct.drv == 1 and suAct.rdr == 1, "SumUnion activity must count 1 drv / 1 rdr and reject self, got " .. suAct.drv .. "/" .. suAct.rdr)
          OS.Driver.Close()

          -- PublicChat WTS/WTB counts & modal WTS/WTB formatting + self-echo rejected
          OS.FireWowEvent("CHAT_MSG_CHANNEL", "WTS summon to Kargath 1g", "Test Warlock", "", "4. Services")
          OS.FireWowEvent("CHAT_MSG_CHANNEL", "WTS summon to Kargath 1g", "Seller One", "", "4. Services")
          OS.FireWowEvent("CHAT_MSG_CHANNEL", "WTS summon to Orgrimmar 2g", "Seller Two", "", "4. Services")
          OS.FireWowEvent("CHAT_MSG_CHANNEL", "WTB summon to Kargath", "Buyer One", "", "4. Services")
          local chAct = OS.GetChanAct("chat", "Services", 60)
          assert(chAct.drv == 2 and chAct.rdr == 1, "Chat Services must count 2 WTS (drv) and 1 WTB (rdr), got " .. chAct.drv .. "/" .. chAct.rdr)
          UI.ToggleChannelsModal("chat")
          assert(UI.channelsModal.cards[1].act:GetText():find("2 WTS", 1, true) and UI.channelsModal.cards[1].act:GetText():find("1 WTB", 1, true),
            "Chat modal card must render '2 WTS' and '1 WTB', got " .. tostring(UI.channelsModal.cards[1].act:GetText()))
          UI.channelsModal:Hide()

          -- 60s window expiry: partial at +61s, full at +91s (preserving lastAt/age)
          MockState.time = 1500
          OS.NoteChanAct("wuber", "WuberTripH", "d", "Old Drv")
          MockState.time = 1530
          OS.NoteChanAct("wuber", "WuberTripH", "d", "New Drv")
          OS.NoteChanAct("wuber", "WuberTripH", "r", "New Rdr")
          MockState.time = 1550
          local wMid = OS.GetChanAct("wuber", "WuberTripH", 60)
          assert(wMid.drv == 2 and wMid.rdr == 1 and wMid.age == 20, "At +50s both entries must be inside 60s window")
          MockState.time = 1561
          local wPart = OS.GetChanAct("wuber", "WuberTripH", 60)
          assert(wPart.drv == 1 and wPart.rdr == 1 and wPart.age == 31, "At +61s Old Drv must expire leaving New Drv")
          MockState.time = 1591
          local wExp = OS.GetChanAct("wuber", "WuberTripH", 60)
          assert(wExp.drv == 0 and wExp.rdr == 0 and wExp.lastAt == 1530 and wExp.age == 61,
            "At +91s all entries must expire while preserving lastAt=1530 age=61, got drv=" .. wExp.drv .. " age=" .. tostring(wExp.age))

          -- 120-key oldest-entry eviction: 1 entry at t=2000 + 119 entries at t=2040 -> 30s window sees 119; 121st at t=2040 evicts t=2000 oldest -> 60s=120 and 30s=120
          MockState.time = 2000
          OS.NoteChanAct("wuber", "WuberEvictH", "d", "EvDrv1")
          MockState.time = 2040
          for i = 2, 120 do
            OS.NoteChanAct("wuber", "WuberEvictH", "d", "EvDrv" .. i)
          end
          assert(OS.GetChanAct("wuber", "WuberEvictH", 60).drv == 120, "Must retain 120 distinct keys")
          assert(OS.GetChanAct("wuber", "WuberEvictH", 30).drv == 119, "Before eviction, t=2000 entry must sit outside 30s window (119/120)")
          OS.NoteChanAct("wuber", "WuberEvictH", "d", "EvDrv121")
          assert(OS.GetChanAct("wuber", "WuberEvictH", 60).drv == 120, "121st key must keep bucket capped at 120")
          assert(OS.GetChanAct("wuber", "WuberEvictH", 30).drv == 120, "121st key must evict oldest t=2000 entry so all 120 remaining keys are at t=2040")

          -- Secret-value guards on NoteChanAct & GetChanAct
          local secA, secC, secR, secK, secU = "sec_aid", "sec_chan", "sec_role", "sec_key", "sec_win"
          MockState.secretSet[secA] = true
          MockState.secretSet[secC] = true
          MockState.secretSet[secR] = true
          MockState.secretSet[secK] = true
          MockState.secretSet[secU] = true
          OS.NoteChanAct(secA, "WuberSecH", "d", "Good Drv")
          OS.NoteChanAct("wuber", secC, "d", "Good Drv")
          OS.NoteChanAct("wuber", "WuberSecH", secR, "Good Drv")
          OS.NoteChanAct("wuber", "WuberSecH", "d", secK)
          local secRes0 = OS.GetChanAct("wuber", "WuberSecH", 60)
          assert(secRes0.drv == 0 and secRes0.rdr == 0, "Secret arguments must never record channel activity")
          local secRes1 = OS.GetChanAct(secA, "WuberEvictH", 60)
          local secRes2 = OS.GetChanAct("wuber", secC, 60)
          local secRes3 = OS.GetChanAct("wuber", "WuberEvictH", secU)
          assert(secRes1.drv == 0 and secRes2.drv == 0 and secRes3.drv == 120,
            "Secret adapter/channel must return empty activity and secret window must safely fall back to 60s")
        `, "17r-3 OS.NoteChanAct/GetChanAct counts, WTS/WTB, self rejection, 60s expiry, 120-key oldest eviction & secrets");

        // 4) Auto-refresh ONLY when modal :IsShown() (NETWORKS_CHANGED / DRIVERS_CHANGED), zero post-build SetBackdrop calls, zero OnUpdate loop
        const L4 = makeState();
        runLua(L4, helper + `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()

          UI.ToggleChannelsModal("wuber")
          local m = UI.channelsModal
          assert(m:IsShown())
          local bdAfterBuild = MockState.setBackdropCalls

          local refreshCalls = 0
          local origRefresh = UI.RefreshChannelsModal
          UI.RefreshChannelsModal = function(...)
            refreshCalls = refreshCalls + 1
            return origRefresh(...)
          end

          -- While shown: NETWORKS_CHANGED and DRIVERS_CHANGED both trigger auto-refresh
          OS.Emit("NETWORKS_CHANGED")
          assert(refreshCalls == 1, "Shown modal must auto-refresh on NETWORKS_CHANGED, got " .. refreshCalls)
          OS.NoteChanAct("wuber", "WuberRideH", "d", "Live Watcher")
          OS.Emit("DRIVERS_CHANGED")
          assert(refreshCalls == 2, "Shown modal must auto-refresh on DRIVERS_CHANGED, got " .. refreshCalls)
          assert(m.cards[1].act:GetText():find("1 drv", 1, true), "Auto-refresh on DRIVERS_CHANGED must update card activity text")

          -- 5s ticker refreshes while shown
          MockState.time = MockState.time + 6
          OS.RunTickers()
          assert(refreshCalls >= 3, "5s ticker must refresh shown modal")

          -- While hidden: NETWORKS_CHANGED, DRIVERS_CHANGED and tickers must NOT refresh modal
          m:Hide()
          refreshCalls = 0
          OS.Emit("NETWORKS_CHANGED")
          OS.Emit("DRIVERS_CHANGED")
          MockState.time = MockState.time + 12
          OS.RunTickers()
          assert(refreshCalls == 0, "Hidden modal must NEVER auto-refresh on events/tickers, got " .. refreshCalls)

          -- Switch across all 5 adapters, refresh, click extBtn, toggle show/hide: ZERO post-build SetBackdrop calls
          for _, aid in ipairs({"wuber", "wyft", "native", "sumunion", "chat", "wuber"}) do
            UI.ToggleChannelsModal(aid)
            UI.RefreshChannelsModal()
          end
          m.refreshBtn:GetScript("OnClick")(m.refreshBtn)
          m.extBtn:GetScript("OnClick")(m.extBtn)
          OS.Emit("NETWORKS_CHANGED")
          OS.Emit("DRIVERS_CHANGED")
          MockState.time = MockState.time + 6
          OS.RunTickers()
          assert(MockState.setBackdropCalls == bdAfterBuild,
            "WildSummonsChannelsModal must make 0 post-build SetBackdrop calls, delta=" .. tostring(MockState.setBackdropCalls - bdAfterBuild))

          -- Zero OnUpdate scripts anywhere inside WildSummonsChannelsModal subtree
          local function AssertNoOnUpdate(w, path)
            assert(w:GetScript("OnUpdate") == nil, "Found forbidden OnUpdate script on " .. path)
            for i = 1, #(w._children or {}) do
              AssertNoOnUpdate(w._children[i], path .. ".child" .. i)
            end
          end
          AssertNoOnUpdate(m, "WildSummonsChannelsModal")
          UI.RefreshChannelsModal = origRefresh
        `, "17r-4 auto-refresh only while :IsShown(), zero post-build SetBackdrop & zero OnUpdate");

        // 5) Wuber Ch / Wyft Ch cross-check (OS.ReadExternalAddonChannel): mocked ChannelStatus + string speaking, WuberHelperData hint, secrets & 1-line OS.Print
        const L5 = makeState(`
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
          MockState.channels["WyftRideH"] = nil; MockState.channelById[9] = nil
          MockState.channels["WuberRouteH"] = 11
          MockState.channelById[11] = "WuberRouteH"
          MockState.channels["WyftLiftH"] = 12
          MockState.channelById[12] = "WyftLiftH"
        `);
        runLua(L5, helper + `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()

          -- Unsupported adapter & unloaded defaults
          local rNat = OS.ReadExternalAddonChannel("native")
          assert(rNat.loaded == false and rNat.hint == "No cross-check")
          Wuber, Wyft, WuberHelperData = nil, nil, nil
          local rUnl = OS.ReadExternalAddonChannel("wuber")
          assert(rUnl.loaded == false and rUnl.name == "Wuber" and rUnl.hint == "Wuber not loaded")
          local rWyUnl = OS.ReadExternalAddonChannel("wyft")
          assert(rWyUnl.loaded == false and rWyUnl.name == "Wyft" and rWyUnl.hint == "Wyft not loaded")

          -- Unloaded + WuberHelperData hint + 1-line OS.Print via Wuber Ch button
          WuberHelperData = { channels = {} }
          local rHlp = OS.ReadExternalAddonChannel("wuber")
          assert(rHlp.loaded == false and rHlp.name == "Wuber" and rHlp.hint == "Wuber not loaded (WuberHelperData)",
            "Expected WuberHelperData hint, got " .. tostring(rHlp.hint))
          UI.ToggleChannelsModal("wuber")
          local m = UI.channelsModal
          MockState.prints = {}
          m.extBtn:GetScript("OnClick")(m.extBtn)
          assert(#MockState.prints == 1 and not MockState.prints[1]:find("\\n", 1, true) and MockState.prints[1]:find("Wuber not loaded (WuberHelperData).", 1, true),
            "Wuber Ch button must emit 1-line OS.Print summary for WuberHelperData hint, got " .. tostring(MockState.prints[1]))
          assert(m.extText:GetText():find("Wuber not loaded (WuberHelperData)", 1, true))

          -- Loaded via C_AddOns.IsAddOnLoaded with no global table
          C_AddOns = { IsAddOnLoaded = function(n) return n == "Wuber" end }
          local rNoApi = OS.ReadExternalAddonChannel("wuber")
          assert(rNoApi.loaded == true and rNoApi.hint == "Wuber loaded (no API)", "Expected 'Wuber loaded (no API)', got " .. tostring(rNoApi.hint))
          C_AddOns = nil

          -- Mocked Wuber.ChannelStatus() with upstream string speaking="WuberRouteH" (channel derived from speaking & speaking==true)
          Wuber = {
            ChannelStatus = function()
              return { speaking = "WuberRouteH", index = 6, joined = true }
            end
          }
          local rLive = OS.ReadExternalAddonChannel("wuber")
          assert(rLive.loaded == true and rLive.name == "Wuber" and rLive.channel == "WuberRouteH" and rLive.slot == 6 and rLive.chatNum == 11 and rLive.joined == true and rLive.speaking == true and rLive.hint == nil,
            "Upstream string speaking must resolve channel='WuberRouteH', chatNum=11, slot=6, speaking=true")
          MockState.prints = {}
          m.extBtn:GetScript("OnClick")(m.extBtn)
          assert(#MockState.prints == 1 and not MockState.prints[1]:find("\\n", 1, true), "Must print exactly 1 line")
          assert(MockState.prints[1]:find("Wuber channel: WuberRouteH (/11) #6 · speaking.", 1, true),
            "Unexpected Wuber Ch print line: " .. tostring(MockState.prints[1]))
          assert(m.extText:GetText():find("WuberRouteH (/11) #6 · speaking", 1, true),
            "Unexpected m.extText: " .. tostring(m.extText:GetText()))

          -- Mocked Wyft.ChannelStatus() + Wyft Ch button
          Wyft = {
            ChannelStatus = function()
              return { live = "WyftLiftH", slot = 2, chatNum = 12, joined = true, speaking = true, paused = true }
            end
          }
          local rWy = OS.ReadExternalAddonChannel("wyft")
          assert(rWy.loaded == true and rWy.name == "Wyft" and rWy.channel == "WyftLiftH" and rWy.slot == 2 and rWy.chatNum == 12 and rWy.joined == true and rWy.speaking == true and rWy.hint == "Paused")
          UI.ToggleChannelsModal("wyft")
          assert(m.extBtn.text:GetText() == "Wyft Ch")
          MockState.prints = {}
          m.extBtn:GetScript("OnClick")(m.extBtn)
          assert(#MockState.prints == 1 and not MockState.prints[1]:find("\\n", 1, true) and MockState.prints[1]:find("Wyft channel: WyftLiftH (/12) #2 · speaking · Paused.", 1, true),
            "Unexpected Wyft Ch print line: " .. tostring(MockState.prints[1]))

          -- Secret-value guards on ReadExternalAddonChannel & modal click
          local secId, secLive, secSpk, secIdx, secNum, secJnd, secPau = "sec_id", "sec_live", "sec_spk", "sec_idx", "sec_num", "sec_jnd", "sec_pau"
          for _, v in ipairs({secId, secLive, secSpk, secIdx, secNum, secJnd, secPau}) do MockState.secretSet[v] = true end
          local rSecId = OS.ReadExternalAddonChannel(secId)
          assert(rSecId.loaded == false and rSecId.hint == "No cross-check", "Secret id must fail closed")
          Wuber = {
            ChannelStatus = function()
              return { live = secLive, speaking = secSpk, index = secIdx, chatNum = secNum, joined = secJnd, paused = secPau }
            end
          }
          local rSecFields = OS.ReadExternalAddonChannel("wuber")
          assert(rSecFields.loaded == true and rSecFields.channel == nil and rSecFields.slot == nil and rSecFields.chatNum == nil and rSecFields.speaking == nil and rSecFields.hint == "Wuber loaded (no channel)",
            "Secret ChannelStatus fields must be safely ignored")
          UI.ToggleChannelsModal("wuber")
          MockState.prints = {}
          m.extBtn:GetScript("OnClick")(m.extBtn)
          assert(#MockState.prints == 1 and MockState.prints[1]:find("Wuber loaded (no channel).", 1, true),
            "Secret ChannelStatus click must emit clean 1-line summary, got " .. tostring(MockState.prints[1]))
          -- Secret global table itself
          local secTbl = { ChannelStatus = function() return { live = "WuberRideH" } end }
          MockState.secretSet[secTbl] = true
          Wuber = secTbl
          local rSecTbl = OS.ReadExternalAddonChannel("wuber")
          assert(rSecTbl.loaded == false, "Secret _G.Wuber table must be ignored safely")
          Wuber, Wyft, WuberHelperData = nil, nil, nil
        `, "17r-5 OS.ReadExternalAddonChannel, Wuber/Wyft Ch button, upstream string speaking, WuberHelperData & secrets");

        // 6) Already-joined / Wuber co-residency Fix button regression (Wuber loaded + player already in WuberRouteH, plus sumunion already-joined guard)
        const L6 = createLuaState(`
          C_AddOns = { IsAddOnLoaded = function(n) return n == "Wuber" end }
          function IsAddOnLoaded(n) return n == "Wuber" end
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2, Services = 4, SummonersUnion = 6, OpenSummonH = 7, WuberRouteH = 11, WyftRideH = 9 }
          MockState.channelById = { [1] = "General", [2] = "Trade", [4] = "Services", [6] = "SummonersUnion", [7] = "OpenSummonH", [11] = "WuberRouteH", [9] = "WyftRideH" }
        `);
        runLua(L6, helper + `
          local OS = WildSummons
          local UI = OS.MainWindow
          local wb = OS.AdapterHost.Get("wuber")
          local su = OS.AdapterHost.Get("sumunion")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()
          UI.ShowTab("networks")
          UI.RefreshNetworks()

          local rf = wb.ReachFacts()
          assert(rf.wuberConflict == true and rf.addonConflict == true, "Wuber loaded must set wuberConflict=true")
          assert(rf.channel == "WuberRouteH", "ActiveChannelName must detect already-joined WuberRouteH, got " .. tostring(rf.channel))
          assert(rf.joined == true, "ReachFacts().joined must be true when already in WuberRouteH")
          assert(wb.NeedsManualJoin() == false, "wb.NeedsManualJoin() must be false when Wuber loaded & joined WuberRouteH")
          assert(rf.needsManualJoin == false, "wb.ReachFacts().needsManualJoin must be false when Wuber loaded & joined WuberRouteH")

          local byId = RowsByAid(UI)
          local wubRow = byId["wuber"]
          local metaTxt = wubRow.meta:GetText()
          assert(metaTxt:find("Ch: WuberRouteH", 1, true), "Networks wuber row must show 'Ch: WuberRouteH', got " .. tostring(metaTxt))
          assert(not metaTxt:find("Fix: /join WuberRouteH", 1, true), "Networks wuber row must NOT show 'Fix: /join WuberRouteH', got " .. tostring(metaTxt))
          assert(wubRow.fixBtn:IsShown() == false, "Networks wuber row.fixBtn must be hidden when already in WuberRouteH")
          assert(wubRow.chBtn:IsShown() == true and wubRow._lastRI == -128, "Networks wuber row must keep chBtn shown and inset -128")

          -- Channels modal in co-residency shows [LIVE] WuberRouteH (/11) with Addon conflict (not Manual /join needed)
          UI.ToggleChannelsModal("wuber")
          local m = UI.channelsModal
          assert(m.cards[1].head:GetText():find("WuberRouteH", 1, true) and m.cards[1].slot:GetText():find("/11", 1, true))
          assert(m.cards[1].status:GetText():find("Addon conflict", 1, true) and not m.cards[1].status:GetText():find("Manual /join", 1, true),
            "Co-resident joined modal card must show Addon conflict, got " .. tostring(m.cards[1].status:GetText()))
          m:Hide()

          -- Non-conflict already-joined guard in UI.RefreshNetworks / bX: manual YOU_LEFT sets man=true, then channel present in MockState.channels suppresses Fix button & shows Ch: SummonersUnion
          MockState.channels["SummonersUnion"] = nil; MockState.channelById[6] = nil
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", "6. SummonersUnion", "", "", 0, 6, "SummonersUnion")
          UI.RefreshNetworks()
          local suRow = byId["sumunion"]
          assert(su.NeedsManualJoin() == true and suRow.fixBtn:IsShown() == true and suRow.meta:GetText():find("Fix: /join SummonersUnion", 1, true),
            "After manual YOU_LEFT while unjoined, sumunion must show Fix: /join SummonersUnion and fixBtn")
          MockState.channels["SummonersUnion"] = 6; MockState.channelById[6] = "SummonersUnion"
          UI.RefreshNetworks()
          assert(suRow.meta:GetText():find("Ch: SummonersUnion", 1, true) and not suRow.meta:GetText():find("Fix: /join", 1, true),
            "Already-joined SummonersUnion must show 'Ch: SummonersUnion' even before YOU_JOINED, got " .. tostring(suRow.meta:GetText()))
          assert(suRow.fixBtn:IsShown() == false and suRow._lastRI == -128,
            "Already-joined SummonersUnion must hide fixBtn and use inset -128")
        `, "17r-6 already-joined / Wuber co-residency Fix button regression");
      });

      // 17s. Track A: Z/M/I decode, 2.6.5 cold & rotating 45s table Q, PumpWD reschedule/caps/keepAlive, passive rider Slot #2, S.nx cold Q & Wyft parity
      runSub("17s", () => {
        const makeState = (pre = "") => createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2, Services = 4, SummonersUnion = 6, OpenSummonH = 7, WuberRideH = 8, WyftRideH = 9 }
          MockState.channelById = { [1] = "General", [2] = "Trade", [4] = "Services", [6] = "SummonersUnion", [7] = "OpenSummonH", [8] = "WuberRideH", [9] = "WyftRideH" }
          ${pre}
        `);
        const helper = `
          local function MkD(dest, price, st, slot, ver, f35)
            local f = {}
            for i = 1, 35 do f[i] = "" end
            f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10], f[11], f[13], f[16] =
              dest or "Orgrimmar", "1454", "452", "638", tostring(price ~= nil and price or 20000), "summon", st or "open", "1", "3", "H", ver or "2.9.31", "0", "1"
            f[27] = slot and tostring(slot) or ""
            f[29] = "A"
            f[32] = "A6939"
            if f35 then f[35] = f35 end
            return "D~1~" .. table.concat(f, "~")
          end
          local function CntSent(pfx, ct, tgtSub, kindPfx)
            local n, last = 0, nil
            for i = 1, #MockState.sentAddon do
              local m = MockState.sentAddon[i]
              local okT = true
              if tgtSub then
                local nm = type(m.target) == "number" and MockState.channelById[m.target] or tostring(m.target or "")
                okT = nm:lower() == tgtSub:lower()
              end
              if m.prefix == pfx and (not ct or m.chatType == ct) and okT and (not kindPfx or m.msg:sub(1, #kindPfx) == kindPfx) then
                n = n + 1; last = m
              end
            end
            return n, last
          end
          local function WhisperQTargets()
            local set, list = {}, {}
            for i = 1, #MockState.sentAddon do
              local m = MockState.sentAddon[i]
              if m.prefix == "WUBER" and m.chatType == "WHISPER" and m.msg:sub(1, 4) == "Q~1~" then
                local t = tostring(m.target or "")
                set[t:lower()] = (set[t:lower()] or 0) + 1
                list[#list + 1] = { target = t, msg = m.msg }
              end
            end
            return set, list
          end
        `;

        // 1) 17s-1: Z / M / I decoding
        const L1 = makeState();
        runLua(L1, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          assert(wb.ActiveChannelName() == "WuberRideH")

          -- M plain list (f[5..10]), g skipped, bad tail/overlength/self skipped, f[1] MUST NOT call M.rv!
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER",
            "M~1~6~f~Orgrimmar;Kargath~@abcd~MOpenOne:o:20000:5:1~MBusyTwo:b:30000:12:0:3~MPauseThree:p:10000:1:1:12~MGoneSkip:g:20000:2:0~MBadTail:o:20000:5:1:123~Test Warlock:o:20000:5:1",
            "WHISPER", "MPeer1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~6~c~Orgrimmar~~MExtraFour:o:15000:1:0", "WHISPER", "MPeer2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~6~s~#OG~#XX~MExtraFive:o:15000:1:1:2~" .. string.rep("Q", 92) .. ":o:20000:5:1", "WHISPER", "MPeer3")
          assert(wb.ActiveChannelName() == "WuberRideH", "M f[1] must NEVER feed M.rv or switch slot, got " .. tostring(wb.ActiveChannelName()))
          for i = 1, 8 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          local mSet = WhisperQTargets()
          for _, nm in ipairs({"mopenone", "mbusytwo", "mpausethree", "mextrafour", "mextrafive"}) do
            assert(mSet[nm] == 1, "M plain list must decode & whisper " .. nm)
          end
          for _, bad in ipairs({"mgoneskip", "mbadtail", "test warlock", string.rep("q", 92)}) do
            assert(mSet[bad] == nil, "M plain list must skip " .. bad)
          end

          -- M malformed drops: #f-4>6 (7 rows), invalid f[2], #f[3]>60
          local dm0 = wb:Stats().dropped
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~1~f~Orgrimmar~~A1:o:1:1:0~A2:o:1:1:0~A3:o:1:1:0~A4:o:1:1:0~A5:o:1:1:0~A6:o:1:1:0~A7:o:1:1:0", "WHISPER", "MBad1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~1~d~Orgrimmar~~A1:o:1:1:0", "WHISPER", "MBad2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~1~f~" .. string.rep("P", 61) .. "~~A1:o:1:1:0", "WHISPER", "MBad3")
          assert(wb:Stats().dropped == dm0 + 3, "Malformed M messages (#f-4>6, bad f[2], #f[3]>60) must increment dropped by 3, got " .. tostring(wb:Stats().dropped - dm0))

          -- Z packed base-62 rows (f[5..16]), st==3 gone skipped, f[1] numeric slot -> M.rv (0 / "" / 401 valid without vote)
          MockState.time = MockState.time + 65; OS.RunTickers()
          MockState.sentAddon = {}
          local rxZ0, drZ0 = wb:Stats().rx, wb:Stats().dropped
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~Orgrimmar~~01AAZZeroFlag", "WHISPER", "ZFlag0")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~~c~Orgrimmar~~01AAZEmptyFlag", "WHISPER", "ZFlagE")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~401~s~#OG~~01AAZOverFlag", "WHISPER", "ZFlag401")
          assert(wb:Stats().rx == rxZ0 + 3 and wb:Stats().dropped == drZ0, "Z with f[1]=0/' '/401 must be valid without drop")
          assert(wb.ActiveChannelName() == "WuberRideH", "Z f[1]=0/''/401 must not trigger M.rv")

          -- 12 packed rows (f[5..16]): 5 valid (nd=0/1/2/6, st=0/1/2) + 2 st==3 gone + 5 invalid/self
          local z12 = table.concat({
            "Z", "1", "6", "f", "Orgrimmar;Everlook", "@wxyz",
            "01AAZPackOpen",          -- hd=0 (nd=0, st=0)
            "G205abZPackPrice2",      -- hd=16 (nd=2, st=0)
            "A100XZPackBusy",         -- hd=10 (nd=1, st=1)
            "4301ZPackPause",         -- hd=4 (nd=0, st=2)
            "q9zz123456ZPackSixDig",  -- hd=52 (nd=6, st=2)
            "6100ZPackGone0",         -- hd=6 (nd=0, st=3 gone -> SKIP)
            "E100XZPackGone1",        -- hd=14 (nd=1, st=3 gone -> SKIP)
            "u100ZBadHead",           -- hd=56 > 55 -> SKIP
            "00AAZZeroIdx",           -- byte(2)=='0' -> SKIP
            "01!AZBadAge",            -- non-alnum -> SKIP
            "G205ab",                 -- #r < 5+nd -> SKIP
            "01AATest Warlock",       -- self -> SKIP
          }, "~")
          assert(#z12 <= 255, "Test Z payload must fit 255B wire limit, len=" .. #z12)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", z12, "WHISPER", "ZPeer1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~6~f~Orgrimmar~~01AAZVoteTwo", "WHISPER", "ZPeer2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~6~f~Orgrimmar~~01AAZVoteThree", "WHISPER", "ZPeer3")
          assert(wb.ActiveChannelName() == "WuberRouteH", "3 Z replies with f[1]='6' must feed M.rv and switch rider to #6 WuberRouteH, got " .. tostring(wb.ActiveChannelName()))
          for i = 1, 14 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          local zSet = WhisperQTargets()
          for _, nm in ipairs({"zzeroflag", "zemptyflag", "zoverflag", "zpackopen", "zpackprice2", "zpackbusy", "zpackpause", "zpacksixdig", "zvotetwo", "zvotethree"}) do
            assert(zSet[nm] == 1, "Z packed row must decode & whisper " .. nm)
          end
          for _, bad in ipairs({"zpackgone0", "zpackgone1", "zbadhead", "zzeroidx", "zbadage", "test warlock"}) do
            assert(zSet[bad] == nil, "Z packed row must skip " .. bad)
          end

          -- Z malformed / #f-4>12 / #f[3]>60 / blocked / self / secret drops
          OS.Block.Add("BlkZPeer", "driver")
          local secWhole = "Z~1~0~f~Orgrimmar~~01AAZSecWhole"
          MockState.secretSet[secWhole] = true
          MockState.secretSet["SECSLOT"] = true
          MockState.secretSet["SECPLACE"] = true
          MockState.secretSet["01AAZSecRow"] = true
          local dz0, rxDz0 = wb:Stats().dropped, wb:Stats().rx
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~OG~~01AAa~01AAb~01AAc~01AAd~01AAe~01AAf~01AAg~01AAh~01AAi~01AAj~01AAk~01AAl~01AAm", "WHISPER", "ZOver13")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~" .. string.rep("P", 61) .. "~~01AAZLongP", "WHISPER", "ZLongP")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~d~OG~~01AAZBadW", "WHISPER", "ZBadW")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~OG~~01AAZSelf", "WHISPER", "Test Warlock")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~OG~~01AAZBlk", "WHISPER", "BlkZPeer")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", secWhole, "WHISPER", "ZSec1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~SECSLOT~f~OG~~01AAZSecS", "WHISPER", "ZSec2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~SECPLACE~~01AAZSecP", "WHISPER", "ZSec3")
          assert(wb:Stats().dropped == dz0 + 8 and wb:Stats().rx == rxDz0,
            "Expected 8 Z drops (over-12, >60 f[3], bad f[2], self, blocked, secret msg/f[1]/f[3]), got d=" .. tostring(wb:Stats().dropped - dz0) .. " rx=" .. tostring(wb:Stats().rx - rxDz0))
          -- Secret row inside valid Z is skipped cleanly while sibling row still decodes
          MockState.time = MockState.time + 65; OS.RunTickers()
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~OG~~01AAZSecRow~01AAZAfterSec", "WHISPER", "ZSecRowPeer")
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          local srSet = WhisperQTargets()
          assert(srSet["zaftersec"] == 1 and srSet["zsecrow"] == nil, "Secret Z row must be skipped while valid sibling decodes")

          -- #1268-3: non-ASCII (Cyrillic) driver names pass M.iz & M.ig while digit-only names stay rejected
          MockState.time = MockState.time + 65; OS.RunTickers()
          MockState.sentAddon = {}
          local cyrZ = string.char(208,146,208,176,209,128,208,187,208,190,208,186)
          local cyrIg = string.char(208,161,209,131,208,188,208,188,208,190,208,189)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~OG~~01AA" .. cyrZ .. "~01AA12345", "WHISPER", "ZCyrPeer")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1, "2.9.31", cyrIg .. ",99999"), "WHISPER", "IgCyrPeer")
          for i = 1, 4 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          local cyrSet = WhisperQTargets()
          assert(cyrSet[cyrZ:lower()] == 1 and cyrSet[cyrIg:lower()] == 1 and cyrSet["12345"] == nil and cyrSet["99999"] == nil,
            "#1268-3 Cyrillic names in M.iz/M.ig must decode & whisper while digit-only tokens stay rejected")

          -- I silently ignored: 0 Drp(), 0 rx delta, 0 errors, 0 TX (peer, self & blocked)
          MockState.sentAddon = {}
          local dI0, rxI0, errI0 = wb:Stats().dropped, wb:Stats().rx, #__OS_TEST_ERRORS
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "I~1~sync~tok~data", "WHISPER", "IPeer")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "I~1~self~tok", "WHISPER", "Test Warlock")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "I~1~blk~tok", "WHISPER", "BlkZPeer")
          assert(wb:Stats().dropped == dI0 and wb:Stats().rx == rxI0 and #__OS_TEST_ERRORS == errI0 and #MockState.sentAddon == 0,
            "Inbound I must be silently ignored (0 drops, 0 rx, 0 errors, 0 TX)")
        `, "17s-1 Z/M/I decoding, st==3/g skip, Z vs M f[1] M.rv rule, malformed/secret drops & silent I");

        // 2) 17s-2: "2.6.5" cold Q & rotating 45s table Q (M.tq) + UI-closed / IsWL / IsCB / IsT guards
        const L2 = makeState();
        runLua(L2, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.MainWindow.Create()
          OS.MainWindow.frame:Hide()

          -- B:Ping() sends f[7]="2.6.5" + 4-char f[8]; D f[11] & R f[6] stay OS.VERSION ("0.6.0")
          OS.ChannelOutbox.Reset(); MockState.sentAddon = {}
          wb:Ping()
          local qn, qm = CntSent("WUBER", "CHANNEL", "WuberRideH", "Q~1~")
          assert(qn == 1, "B:Ping must send channel Q on WuberRideH")
          local qp = OS.Split(qm.msg, "~")
          assert(qp[9] == "2.6.5" and type(qp[10]) == "string" and qp[10]:match("^[A-Za-z][A-Za-z][A-Za-z][A-Za-z]$") ~= nil,
            "B:Ping channel Q must send f[7]='2.6.5' and 4-char f[8], got " .. tostring(qm.msg))

          MockState.sentAddon = {}
          OS.Driver.Open("Orgrimmar", 25000, 3, "VerCheck")
          local dn, dm = CntSent("WUBER", "CHANNEL", "WuberRideH", "D~1~")
          assert(dn >= 1 and OS.Split(dm.msg, "~")[13] == "0.6.0" and OS.Split(dm.msg, "~")[13] == OS.VERSION,
            "Outbound D f[11] must stay OS.VERSION ('0.6.0'), got " .. tostring(dm and OS.Split(dm.msg, "~")[13]))
          OS.Driver.Close()

          MockState.sentAddon = {}
          wb:SendRequest("SomeReqDrv", { id = "AbCdEf", dest = "Orgrimmar", price = 25000 })
          local rn, rm = CntSent("WUBER", "WHISPER", "SomeReqDrv", "R~1~")
          assert(rn == 1 and OS.Split(rm.msg, "~")[8] == "0.6.0" and OS.Split(rm.msg, "~")[8] == OS.VERSION,
            "Outbound R f[6] must stay OS.VERSION ('0.6.0')")

          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~PlainWhisTarget", "WHISPER", "KPeer")
          local wn, wm = CntSent("WUBER", "WHISPER", "PlainWhisTarget", "Q~1~")
          assert(wn == 1, "PumpWD must whisper PlainWhisTarget")
          local wp = OS.Split(wm.msg, "~")
          assert(wp[7] == "" and wp[9] == "2.6.5",
            "PumpWD plain whisper Q must keep f[5]='' and f[7]='2.6.5' (A-39), got " .. tostring(wm.msg))

          -- Seed open 2.6.5+ drivers (AlphaTq, BravoTq), busy 2.9.31 (CharlieBusy) & 2.6.4 fallback (DeltaOld)
          MockState.time = MockState.time + 5
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1, "2.6.5"), "CHANNEL", "Alpha Tq", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 1, "2.9.31"), "CHANNEL", "Bravo Tq", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Everlook", 20000, "busy", 1, "2.9.31"), "CHANNEL", "Charlie Busy", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Gadgetzan", 20000, "open", 1, "2.6.4"), "CHANNEL", "Delta Old", "", "", 8, "8. WuberRideH")
          -- Settle passive S.nx join triggered by lock before checking UI-closed TX
          MockState.time = MockState.time + 5; OS.RunTickers()

          -- UI closed: OS.Every(15) must emit 0 Wuber TX
          MockState.sentAddon = {}
          local txCl0 = wb:Stats().tx
          for i = 1, 3 do MockState.time = MockState.time + 15; OS.RunTickers() end
          assert(wb:Stats().tx == txCl0 and CntSent("WUBER", nil, nil, nil) == 0,
            "Closed UI must emit 0 Wuber TX from OS.Every(15) / M.tq(), got " .. tostring(wb:Stats().tx - txCl0))

          -- Open UI: 1st 15s tick sends rotating 45s table Q to Alpha Tq with f[5]="l", f[7]="2.6.5", f[10]="1" (S.dWire held)
          OS.db.stats.wuberKnownDrivers = {}
          OS.MainWindow.frame:Show()
          MockState.sentAddon = {}
          MockState.time = MockState.time + 15; OS.RunTickers()
          local tq1n, tq1m = CntSent("WUBER", "WHISPER", "Alpha Tq", "Q~1~")
          assert(tq1n == 1, "Open UI must send 1 table Q to Alpha Tq, got " .. tq1n)
          local tqp1 = OS.Split(tq1m.msg, "~")
          assert(tqp1[7] == "l" and tqp1[9] == "2.6.5" and tqp1[10] == "" and tqp1[11] == "" and tqp1[12] == "1",
            "Table Q must carry f[5]='l', f[7]='2.6.5', f[10]='1' when S.dWire held, got " .. tostring(tq1m.msg))

          -- <45s (at +15s and +30s): 0 table Q sent
          MockState.sentAddon = {}
          local tx45 = wb:Stats().tx
          MockState.time = MockState.time + 15; OS.RunTickers()
          MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb:Stats().tx == tx45 and CntSent("WUBER", nil, nil, nil) == 0,
            "M.tq() must respect 45s interval (0 Wuber TX at +15s/+30s), got " .. tostring(wb:Stats().tx - tx45))

          -- >=45s (+16s -> 46s total): rotates cursor to Bravo Tq (ignores Charlie Busy and 2.6.4 Delta Old)
          MockState.time = MockState.time + 16; OS.RunTickers()
          local tq2n, tq2m = CntSent("WUBER", "WHISPER", "Bravo Tq", "Q~1~")
          assert(tq2n == 1 and OS.Split(tq2m.msg, "~")[7] == "l" and OS.Split(tq2m.msg, "~")[9] == "2.6.5" and OS.Split(tq2m.msg, "~")[12] == "1",
            "After 45s M.tq() must rotate to Bravo Tq, got " .. tostring(tq2m and tq2m.msg))

          -- Wrap back to Alpha Tq after another 46s (92s since Alpha -> >60s wdDrv gap)
          MockState.sentAddon = {}
          MockState.time = MockState.time + 46; OS.RunTickers()
          assert(CntSent("WUBER", "WHISPER", "Alpha Tq", "Q~1~") == 1, "M.tq() must wrap cursor back to Alpha Tq")

          -- Guards: IsCB(), IsT(), IsWL() all emit 0 Wuber TX even with UI open & >=45s elapsed
          MockState.combat = true
          MockState.sentAddon = {}
          local txCb0 = wb:Stats().tx
          MockState.time = MockState.time + 46; OS.RunTickers()
          assert(wb:Stats().tx == txCb0 and CntSent("WUBER", nil, nil, nil) == 0,
            "M.tq() must emit 0 Wuber TX during IsCB() combat, got " .. tostring(wb:Stats().tx - txCb0))
          MockState.combat = false

          OS.TestMode.SetEnabled(true)
          MockState.sentAddon = {}
          local txTm0 = wb:Stats().tx
          MockState.time = MockState.time + 46; OS.RunTickers()
          assert(wb:Stats().tx == txTm0 and CntSent("WUBER", nil, nil, nil) == 0,
            "M.tq() must emit 0 Wuber TX during IsT() test mode, got " .. tostring(wb:Stats().tx - txTm0))
          OS.TestMode.SetEnabled(false)

          -- Confirm M.tq() resumes once combat/TestMode clear, then test IsWL()
          MockState.sentAddon = {}
          MockState.time = MockState.time + 46; OS.RunTickers()
          assert(CntSent("WUBER", "WHISPER", "Bravo Tq", "Q~1~") == 1, "M.tq() must resume after IsCB()/IsT() clear")

          C_AddOns = { IsAddOnLoaded = function(n) return n == "Wuber" end }
          IsAddOnLoaded = C_AddOns.IsAddOnLoaded
          MockState.sentAddon = {}
          local txWl0 = wb:Stats().tx
          MockState.time = MockState.time + 46; OS.RunTickers()
          assert(wb:Stats().tx == txWl0 and CntSent("WUBER", nil, nil, nil) == 0,
            "M.tq() must emit 0 Wuber TX during IsWL() co-residency, got " .. tostring(wb:Stats().tx - txWl0))
        `, "17s-2 2.6.5 cold Q, D/R/PumpWD OS.VERSION preservation & rotating 45s M.tq() guards");

        // 3) 17s-3: PumpWD 16/min reschedule (no wipe), caps (S.gsp 200, PrnK 120, ColP 120, S.wdQ 120), <15s M.dr() drain vs WhisperDiscoveryRound cooldown, OS.Every(15) keepAlive
        const L3a = makeState();
        runLua(L3a, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          MockState.sentAddon = {}

          -- Queue 20 gossip names at t0 -> hits 16/min cap without wiping S.wdQ; remaining 4 send after ~60.5s reschedule
          local t0 = MockState.time
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Gsp01~Gsp02~Gsp03~Gsp04~Gsp05~Gsp06~Gsp07~Gsp08", "WHISPER", "KP1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Gsp09~Gsp10~Gsp11~Gsp12~Gsp13~Gsp14~Gsp15~Gsp16", "WHISPER", "KP2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Gsp17~Gsp18~Gsp19~Gsp20", "WHISPER", "KP3")
          for i = 1, 20 do MockState.time = MockState.time + 1.05; OS.RunTickers() end
          local _, l16 = WhisperQTargets()
          assert(#l16 == 16, "20 queued names must stop at 16/min cap, got " .. #l16)
          -- At t0 + 59s: still 16 (held in S.wdQ, NOT wiped)
          MockState.time = t0 + 59; OS.RunTickers()
          local _, l59 = WhisperQTargets()
          assert(#l59 == 16, "At t0+59s remaining 4 must wait for 60.5s window, got " .. #l59)
          -- At t0 + 61s: reschedule fires #17, then 1s pacing drains #18..#20
          MockState.time = t0 + 61; OS.RunTickers()
          local _, l61 = WhisperQTargets()
          assert(#l61 == 17, "After ~60.5s reschedule PumpWD must send #17, got " .. #l61)
          for i = 1, 5 do MockState.time = MockState.time + 1.05; OS.RunTickers() end
          local s20, l20 = WhisperQTargets()
          assert(#l20 == 20, "All 20 queued gossip names must finish after reschedule (S.wdQ not wiped), got " .. #l20)
          for i = 1, 20 do
            local k = string.format("gsp%02d", i)
            assert(s20[k] == 1, "Missing rescheduled gossip whisper for " .. k)
          end

          -- PrnK cap 120
          local kn = {}
          for i = 1, 150 do
            local nm = string.format("PkDrv%03d", i)
            kn[nm:lower()] = { name = nm, rawName = nm, ts = MockState.epoch - 150 + i, ruleset = OS.DetectRuleset(), faction = "H" }
          end
          OS.db.stats.wuberKnownDrivers = kn
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "WHISPER", "PkFresh151")
          local kCnt = 0
          for _ in pairs(OS.db.stats.wuberKnownDrivers) do kCnt = kCnt + 1 end
          assert(kCnt == 120, "PrnK must cap wuberKnownDrivers at 120, got " .. kCnt)
          assert(OS.db.stats.wuberKnownDrivers["pkfresh151"] ~= nil and OS.db.stats.wuberKnownDrivers["pkdrv150"] ~= nil and OS.db.stats.wuberKnownDrivers["pkdrv001"] == nil,
            "PrnK must keep newest 120 and evict oldest")
        `, "17s-3a PumpWD 16/min reschedule without wipe & PrnK cap 120");

        const L3b = makeState();
        runLua(L3b, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)

          -- ColP cap 120 (WuberHelperData populated post-login so SdHl runs cleanly)
          local rs = OS.DetectRuleset()
          local hList = {}
          for i = 1, 150 do hList[i] = string.format("ColpDrv%03d|d|%d", i, 1000 + i) end
          WuberHelperData = { [rs] = { H = hList } }
          MockState.combat = true
          MockState.sentAddon = {}
          local adColP = wb:WhisperDiscoveryRound(true)
          assert(adColP == 120, "ColP must cap helper pipe import at 120, got " .. tostring(adColP))
          MockState.combat = false
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")
          -- Drain all 120 across 16/min cycles
          for cyc = 1, 10 do
            for s = 1, 18 do MockState.time = MockState.time + 1.05; OS.RunTickers() end
            MockState.time = MockState.time + 45; OS.RunTickers()
          end
          local cSet, cList = WhisperQTargets()
          assert(#cList == 120 and cSet["colpdrv150"] == 1 and cSet["colpdrv031"] == 1 and cSet["colpdrv030"] == nil,
            "ColP must drain newest 120 only (got " .. #cList .. ", 150=" .. tostring(cSet["colpdrv150"]) .. ", 030=" .. tostring(cSet["colpdrv030"]) .. ")")
          assert(wb:WhisperDiscoveryRound(true) == 0, "ColP must leave 0 overflow entries in S.gsp past 120")
          WuberHelperData = nil
        `, "17s-3b ColP cap 120");

        const L3c = makeState();
        runLua(L3c, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)

          -- Lock Wuber LIVE so echo-walk B:Ping() never triggers WhisperDiscoveryRound(false) mid-drain
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "Lock Cap", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 0.5; OS.RunTickers()
          OS.db.stats.wuberKnownDrivers = {}

          -- S.gsp cap 200 & S.wdQ cap 120: feed 230 names while combat pauses PumpWD, then drain S.wdQ (120) + remaining S.gsp (80) = 200
          MockState.combat = true
          local idx = 0
          for b = 1, 29 do
            local parts = { "K", "1" }
            for j = 1, 8 do
              idx = idx + 1
              if idx <= 230 then parts[#parts + 1] = string.format("Gcap%03d", idx) end
            end
            MockState.time = MockState.time + 0.01
            OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", table.concat(parts, "~"), "WHISPER", "CapPeer" .. b)
          end
          MockState.sentAddon = {}
          MockState.combat = false
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")
          for cyc = 1, 10 do
            for s = 1, 18 do MockState.time = MockState.time + 1.05; OS.RunTickers() end
            MockState.time = MockState.time + 45; OS.RunTickers()
          end
          local qSet, qList = WhisperQTargets()
          assert(#qList == 120, "S.wdQ must cap at 120 queued items, got " .. #qList)
          -- Remaining 80 live in S.gsp (200 - 120 = 80; oldest 30 evicted by S.gsp cap 200)
          local remGsp = wb:WhisperDiscoveryRound(true)
          assert(remGsp == 80, "S.gsp cap 200 minus 120 drained must leave 80 in S.gsp, got " .. tostring(remGsp))
          for cyc = 1, 7 do
            for s = 1, 18 do MockState.time = MockState.time + 1.05; OS.RunTickers() end
            MockState.time = MockState.time + 45; OS.RunTickers()
          end
          local allSet, allList = WhisperQTargets()
          assert(#allList == 200 and allSet["gcap230"] == 1 and allSet["gcap031"] == 1 and allSet["gcap030"] == nil and allSet["gcap001"] == nil,
            "Total S.gsp drained must be 200 newest (got " .. #allList .. ", gcap031=" .. tostring(allSet["gcap031"]) .. ", gcap030=" .. tostring(allSet["gcap030"]) .. ")")
        `, "17s-3c S.wdQ cap 120 & S.gsp cap 200");

        const L3d = makeState();
        runLua(L3d, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)

          -- f[35] / K / Z drain inside 15s via M.dr() while direct WhisperDiscoveryRound(false) still returns 0, "cooldown"
          OS.db.stats.wuberKnownDrivers = {
            seedknown = { name = "Seed Known", rawName = "Seed Known", ts = MockState.epoch, ruleset = OS.DetectRuleset(), faction = "H" },
          }
          assert(wb:WhisperDiscoveryRound(true) == 1)
          MockState.time = MockState.time + 2; OS.RunTickers()
          local nCd, eCd = wb:WhisperDiscoveryRound(false)
          assert(nCd == 0 and eCd == "cooldown", "Direct WhisperDiscoveryRound(false) inside 15s must return 0,'cooldown', got " .. tostring(nCd) .. "," .. tostring(eCd))

          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1, "2.9.31", "RelayF35"), "WHISPER", "SrcF35")
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~GossipKDrv", "WHISPER", "SrcK")
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~Orgrimmar~~01AAZDrnDrv", "WHISPER", "SrcZ")
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          local dSet = WhisperQTargets()
          assert(dSet["relayf35"] == 1 and dSet["gossipkdrv"] == 1 and dSet["zdrndrv"] == 1,
            "f[35]/K/Z must drain inside 15s via M.dr() without waiting for WhisperDiscoveryRound cooldown")
          local nCd2, eCd2 = wb:WhisperDiscoveryRound(false)
          assert(nCd2 == 0 and eCd2 == "cooldown", "Direct WhisperDiscoveryRound(false) must still return 0,'cooldown' inside 15s")
        `, "17s-3d f[35]/K/Z drain inside 15s via M.dr() vs WhisperDiscoveryRound cooldown");

        const L3e = makeState();
        runLua(L3e, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.MainWindow.Create()
          OS.MainWindow.frame:Show()

          -- OS.Every(15) keepAlive (M.ka): 540-600s whisper-only, max 2/tick, front of S.wdQ, skips channel-heard/<90s/S.off/blocked/X-closed
          local tBase = MockState.time
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "KaOld1")
          MockState.time = tBase + 1
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "KaOld2")
          MockState.time = tBase + 2
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "KaOld3")
          MockState.time = tBase + 3
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "CHANNEL", "KaChan", "", "", 8, "8. WuberRideH")
          MockState.time = tBase + 4
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "KaBlocked")
          OS.Block.Add("KaBlocked", "driver")
          MockState.time = tBase + 5
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "KaOff")
          OS.FireWowEvent("CHAT_MSG_SYSTEM", "No player named 'KaOff' is currently playing.")
          MockState.time = tBase + 6
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "KaClosed")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "X~1~Orgrimmar", "WHISPER", "KaClosed")
          -- Settle passive S.nx join triggered by KaChan lock
          MockState.time = tBase + 11; OS.RunTickers()

          -- Fresh whisper-only driver (<90s old at tBase+555)
          MockState.time = tBase + 520
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "KaFresh")
          OS.db.stats.wuberKnownDrivers = {}

          -- Put Backlog2 in S.wdQ right before OS.Every(15) fires at tBase+555
          MockState.time = tBase + 554.8
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Backlog1~Backlog2", "WHISPER", "KBack")
          MockState.sentAddon = {}
          -- Tick 1 at tBase+555.0: M.ka() prepends oldest 2 (KaOld1, KaOld2) at FRONT of S.wdQ ahead of Backlog2
          MockState.time = tBase + 555.0; OS.RunTickers()
          for i = 1, 4 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          local kSet1, kList1 = WhisperQTargets()
          assert(#kList1 == 3, "Tick 1 must send exactly 2 keepAlives + 1 backlog item, got " .. #kList1)
          assert(kList1[1].target == "KaOld1" and kList1[2].target == "KaOld2" and kList1[3].target == "Backlog2",
            "keepAlive must prepend oldest 2 at FRONT of S.wdQ ahead of backlog, got " ..
            tostring(kList1[1] and kList1[1].target) .. "," .. tostring(kList1[2] and kList1[2].target) .. "," .. tostring(kList1[3] and kList1[3].target))
          assert(kSet1["kaold3"] == nil, "keepAlive must cap at 2/tick (KaOld3 waits for next tick)")
          for _, skipNm in ipairs({"kachan", "kablocked", "kaoff", "kaclosed", "kafresh"}) do
            assert(kSet1[skipNm] == nil, "keepAlive must skip " .. skipNm)
          end

          -- Tick 2 (+15s -> tBase+570.5): KaOld3 now sent; skipped drivers remain un-pinged
          MockState.sentAddon = {}
          MockState.time = tBase + 570.5; OS.RunTickers()
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          local kSet2, kList2 = WhisperQTargets()
          assert(#kList2 == 1 and kList2[1].target == "KaOld3", "Tick 2 must keepAlive KaOld3 only, got " .. #kList2 .. "/" .. tostring(kList2[1] and kList2[1].target))
          for _, skipNm in ipairs({"kachan", "kablocked", "kaoff", "kaclosed", "kafresh"}) do
            assert(kSet2[skipNm] == nil, "keepAlive tick 2 must still skip " .. skipNm)
          end
        `, "17s-3e OS.Every(15) keepAlive 540-600s, max 2/tick, front of S.wdQ & skip rules");

        const L3f = makeState();
        runLua(L3f, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "CHANNEL", "Lock 3f", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 0.5; OS.RunTickers()

          -- #1267-1a: M.dr() evicts lowest-priority kL at tail, NOT newest gossip Q[1]
          local rs = OS.DetectRuleset()
          local h50 = {}
          for i = 1, 50 do h50[i] = string.format("GspDrv%02d|d|%d", i, 1000 + i) end
          WuberHelperData = { [rs] = { H = h50 } }
          local kn70 = {}
          for i = 1, 70 do
            local nm = string.format("KnDrv%02d", i)
            kn70[nm:lower()] = { name = nm, rawName = nm, ts = MockState.epoch - 70 + i, ruleset = rs, faction = "H" }
          end
          OS.db.stats.wuberKnownDrivers = kn70
          MockState.combat = true
          assert(wb:WhisperDiscoveryRound(true) == 120, "50 ColP + 70 PrnK must fill S.wdQ to 120")
          MockState.time = MockState.time + 1
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~UltraFresh", "WHISPER", "KUltra")
          MockState.sentAddon = {}
          MockState.combat = false
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          local _, fst = WhisperQTargets()
          assert(#fst >= 1 and fst[1].target == "GspDrv50", "#1267-1 M.dr() must keep newest gossip GspDrv50 at Q[1], got " .. tostring(fst[1] and fst[1].target))
          for cyc = 1, 10 do
            for s = 1, 18 do MockState.time = MockState.time + 1.05; OS.RunTickers() end
            MockState.time = MockState.time + 45; OS.RunTickers()
          end
          local mSet, mList = WhisperQTargets()
          assert(#mList == 120 and mSet["gspdrv50"] == 1 and mSet["ultrafresh"] == 1 and mSet["kndrv01"] == nil,
            "#1267-1 M.dr() must evict tail kL KnDrv01 and keep GspDrv50 + UltraFresh (got n=" .. #mList .. ", kn01=" .. tostring(mSet["kndrv01"]) .. ")")
          WuberHelperData = nil
        `, "17s-3f #1267-1 M.dr() evicts kL tail, preserving newest gossip Q[1]");

        const L3g = makeState();
        runLua(L3g, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "CHANNEL", "Lock 3g", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 0.5; OS.RunTickers()
          OS.db.stats.wuberKnownDrivers = {}
          OS.MainWindow.Create(); OS.MainWindow.frame:Show()

          -- #1267-1b: pure-gossip overflow (>120) evicts oldest gossip & does NOT thrash Q[1] across OS.Every(15)
          local rs = OS.DetectRuleset()
          local h120 = {}
          for i = 1, 120 do h120[i] = string.format("CgDrv%03d|d|%d", i, 1000 + i) end
          WuberHelperData = { [rs] = { H = h120 } }
          MockState.sentAddon = {}
          assert(wb:WhisperDiscoveryRound(true) == 120)
          for s = 1, 17 do MockState.time = MockState.time + 1.05; OS.RunTickers() end
          local _, c16 = WhisperQTargets()
          assert(#c16 == 16 and c16[1].target == "CgDrv120" and c16[16].target == "CgDrv105")
          -- Add 17 fresh K names (104 + 17 = 121 -> evicts oldest CgDrv001, keeps CgDrv104 at Q[1])
          MockState.time = MockState.time + 1
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Fr01~Fr02~Fr03~Fr04~Fr05~Fr06~Fr07~Fr08", "WHISPER", "KFr1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Fr09~Fr10~Fr11~Fr12~Fr13~Fr14~Fr15~Fr16", "WHISPER", "KFr2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Fr17", "WHISPER", "KFr3")
          -- Tick OS.Every(15) twice while rate-limited -> must NOT thrash CgDrv104 out of Q[1]
          MockState.time = MockState.time + 15; OS.RunTickers()
          MockState.time = MockState.time + 15; OS.RunTickers()
          MockState.sentAddon = {}
          MockState.time = MockState.time + 20; OS.RunTickers()
          local _, afterR = WhisperQTargets()
          assert(#afterR >= 1 and afterR[1].target == "CgDrv104",
            "#1267-1 pure-gossip overflow must not thrash Q[1] CgDrv104 across OS.Every(15), got " .. tostring(afterR[1] and afterR[1].target))
          WuberHelperData = nil
        `, "17s-3g #1267-1b pure-gossip no-thrash across OS.Every(15)");

        const L3h = makeState();
        runLua(L3h, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          local rs = OS.DetectRuleset()

          -- #1267-2: PrnK alias keys resolving to same Key(tn) deduplicate in WhisperDiscoveryRound
          OS.db.stats.wuberKnownDrivers = {
            bob = { name = "Bob", rawName = "Bob-Spineshatter", ts = MockState.epoch - 10, ruleset = rs, faction = "H" },
            ["bob-spineshatter"] = { name = "Bob", rawName = "Bob-Spineshatter", ts = MockState.epoch - 5, ruleset = rs, faction = "H" },
          }
          MockState.combat = true
          local adDup = wb:WhisperDiscoveryRound(true)
          assert(adDup == 1, "#1267-2 duplicate PrnK alias keys must deduplicate to 1 queued entry, got " .. tostring(adDup))
          MockState.combat = false

          -- #1267-3: backward clock jump must NOT stall PumpWD (S.lWd) or WhisperDiscoveryRound (S.lWR)
          OS.AdapterHost.SetEnabled("wuber", false)
          OS.AdapterHost.SetEnabled("wuber", true)
          MockState.time = 1000
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~ClkDrvA", "WHISPER", "KClk1")
          assert(CntSent("WUBER", "WHISPER", "ClkDrvA", "Q~1~") >= 1)
          OS.db.stats.wuberKnownDrivers = {
            clkkn = { name = "ClkKn", rawName = "ClkKn", ts = MockState.epoch, ruleset = rs, faction = "H" },
          }
          wb:WhisperDiscoveryRound(true)
          MockState.time = 1002; OS.RunTickers() -- drain ClkKn so S.tWd is idle while S.lWd=1002 & S.lWR=1000
          MockState.time = 500 -- backward clock jump (< S.lWd=1002 & < S.lWR=1000)
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~ClkDrvB", "WHISPER", "KClk2")
          MockState.time = 502; OS.RunTickers()
          assert(CntSent("WUBER", "WHISPER", "ClkDrvB", "Q~1~") == 1, "#1267-3 backward clock jump must NOT stall PumpWD on S.lWd")
          OS.db.stats.wuberKnownDrivers = {
            clkkn2 = { name = "ClkKnTwo", rawName = "ClkKnTwo", ts = MockState.epoch, ruleset = rs, faction = "H" },
          }
          local nBk, eBk = wb:WhisperDiscoveryRound(false)
          assert(nBk == 1 and eBk == nil, "#1267-3 backward clock jump must NOT stall WhisperDiscoveryRound on S.lWR, got " .. tostring(nBk) .. "," .. tostring(eBk))
        `, "17s-3h #1267-2 PrnK alias dedupe & #1267-3 backward clock jump");

        // 4) 17s-4: Rider passive Slot 2 + #4 M.cq() cold Q on S.nx join (sync & async, dedupe & guards)
        const L4a = makeState();
        runLua(L4a, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)

          -- Custom GetChannelSlotStats omitting 'free' -> M.fr() must fall back to cap - count
          local mockCount = 16 -- free = 4 (<5)
          OS.GetChannelSlotStats = function() return { count = mockCount, cap = 20 } end

          -- Locked rider stays 1-slot at free == 4 (2 voices on #1 keep LIVE anchored when 3 voices later nominate #6 for Slot #2)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "Lock Peer", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "Lock Peer2", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ReachFacts().locked == true and wb.ReachFacts().nextChannel == "", "Locked rider must stay 1-slot when free==4")

          -- Raise free to 5 (cap-count=5 >= 5): joins passive S.nx (WuberLiftH), 0 D/X, exactly 1 "2.6.5" cold Q (#4 sync join)
          mockCount = 15
          MockState.sentAddon = {}
          MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH" and wb.ReachFacts().nextVoice == false,
            "Locked rider must join passive WuberLiftH when free>=5 (omitted free fallback), got " .. tostring(wb.ReachFacts().nextChannel))
          assert(CntSent("WUBER", "CHANNEL", "WuberLiftH", "D~1~") == 0 and CntSent("WUBER", "CHANNEL", "WuberLiftH", "X~1~") == 0,
            "Passive rider S.nx join must emit 0 D and 0 X")
          local sqN, sqM = CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~")
          assert(sqN == 1, "Sync S.nx join must send exactly 1 cold Q via M.cq(), got " .. sqN)
          local sqP = OS.Split(sqM.msg, "~")
          assert(sqP[9] == "2.6.5" and type(sqP[10]) == "string" and sqP[10]:match("^[A-Za-z][A-Za-z][A-Za-z][A-Za-z]$") ~= nil,
            "S.nx cold Q must carry '2.6.5' in f[7] and 4-char f[8], got " .. tostring(sqM.msg))
          -- Duplicate YOU_CHANGED & 15s tick must NOT double-send cold Q
          local liftId = MockState.channels["WuberLiftH"]
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_CHANGED", "", "", liftId .. ". WuberLiftH", "", "", 0, liftId, "WuberLiftH")
          MockState.time = MockState.time + 15; OS.RunTickers()
          assert(CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~") == 1, "S.nx cold Q must be deduped once per join")

          -- CH modal shows [LIVE] + [NEXT] (Joined) for passive locked rider
          OS.MainWindow.Create()
          OS.MainWindow.ToggleChannelsModal("wuber")
          local cm = OS.MainWindow.channelsModal
          assert(cm.cards[1].role == "LIVE" and cm.cards[2]:IsShown() and cm.cards[2].role == "NEXT" and
            cm.cards[2].head:GetText():find("WuberLiftH", 1, true) and cm.cards[2].status:GetText():find("Joined", 1, true),
            "CH modal must display passive rider [NEXT] WuberLiftH (Joined)")
          cm:Hide(); OS.MainWindow.frame:Hide()

          -- Peer D/Q & self D on passive S.nx: ingests sightings + NoteChanAct, 0 D/X (M.sc no-op), S.ch not stolen (M.ne no-op)
          OS.AdapterHost.ClearSightings()
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 2), "CHANNEL", "PasNx Drv", "", "", liftId, liftId .. ". WuberLiftH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.6.5~aBcD", "CHANNEL", "PasNx Rdr", "", "", liftId, liftId .. ". WuberLiftH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 2), "CHANNEL", "Test Warlock", "", "", liftId, liftId .. ". WuberLiftH")
          MockState.time = MockState.time + 3; OS.RunTickers()
          assert(#OS.AdapterHost.GetDrivers("Orgrimmar", true, 0) == 1, "Passive S.nx must ingest peer D sightings")
          local nxAct = OS.GetChanAct("wuber", "WuberLiftH", 60)
          assert(nxAct.drv >= 1 and nxAct.rdr >= 1, "Passive S.nx must record NoteChanAct drv/rdr")
          assert(wb.ActiveChannelName() == "WuberRideH", "Self D on passive S.nx must NOT steal S.ch (M.ne no-op)")
          assert(CntSent("WUBER", "CHANNEL", "WuberLiftH", "D~1~") == 0 and CntSent("WUBER", "CHANNEL", "WuberLiftH", "X~1~") == 0,
            "Passive S.nx must emit 0 D/X (M.sc no-op)")

          -- Hysteresis: hold at free==4 and free==3, drop cleanly (0 X) at free==2 (<3), stay dropped at 4, rejoin at 5
          mockCount = 16; MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH", "Passive S.nx must hold at free==4")
          mockCount = 17; MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH", "Passive S.nx must hold at free==3")
          mockCount = 18; MockState.sentAddon = {}; MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "" and MockState.channels["WuberLiftH"] == nil, "Passive S.nx must drop at free==2 (<3)")
          assert(CntSent("WUBER", "CHANNEL", nil, "X~1~") == 0, "Passive S.nx drop at free==2 must send 0 X")
          mockCount = 16; MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "", "Passive S.nx must NOT rejoin at free==4")
          mockCount = 15; MockState.sentAddon = {}; MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH" and CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~") == 1,
            "Passive S.nx must rejoin at free==5 and send 1 fresh cold Q")

          -- 60s anti-churn switch cooldown (passive S.nx): holds <60s & holds at free==4, switches at >=60s & free>=5 (0 X, 0 D, 1 cold Q)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "PasV1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "PasV2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "WHISPER", "PasV3")
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH", "Passive S.nx must hold <60s anti-churn cooldown")
          mockCount = 16; MockState.time = MockState.time + 60; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH", "Passive S.nx must NOT switch while free==4")
          mockCount = 15; MockState.sentAddon = {}; MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberRouteH" and wb.ReachFacts().nextVoice == true,
            "Passive S.nx must switch to #6 WuberRouteH when >=60s and free>=5, got " .. tostring(wb.ReachFacts().nextChannel))
          assert(MockState.channels["WuberLiftH"] == nil and CntSent("WUBER", "CHANNEL", nil, "X~1~") == 0 and CntSent("WUBER", "CHANNEL", nil, "D~1~") == 0,
            "Passive switch must leave old slot with 0 X and 0 D")
          assert(CntSent("WUBER", "CHANNEL", "WuberRouteH", "Q~1~") == 1, "Passive switch to WuberRouteH must send 1 cold Q")

          -- Rider -> Driver (BroadcastShift): reuses passive S.nx (0 leave/rejoin churn, posts 1 copy D f[27]=="1", 0 duplicate Q)
          local routeCid = MockState.channels["WuberRouteH"]
          MockState.joinedAttempts = {}
          MockState.sentAddon = {}
          MockState.time = MockState.time + 2
          OS.Driver.Open("Orgrimmar", 25000, 3, "ReusePassive")
          assert(wb.ReachFacts().nextChannel == "WuberRouteH" and MockState.channels["WuberRouteH"] == routeCid,
            "Rider->Driver must reuse passive S.nx without leaving/rejoining")
          for i = 1, #MockState.joinedAttempts do
            assert(MockState.joinedAttempts[i] ~= "WuberRouteH", "Rider->Driver must NOT rejoin already-joined passive WuberRouteH")
          end
          local cpN, cpM = CntSent("WUBER", "CHANNEL", "WuberRouteH", "D~1~")
          assert(cpN == 1 and OS.Split(cpM.msg, "~")[29] == "1", "Rider->Driver reuse must post 1 copy D with f[27]=='1', got " .. cpN)
          assert(CntSent("WUBER", "CHANNEL", "WuberRouteH", "Q~1~") == 0, "Rider->Driver reuse must NOT duplicate cold Q")

          -- Driver -> Rider (CloseShift): sends X on S.nx & leaves it
          MockState.time = MockState.time + 5
          MockState.sentAddon = {}
          OS.Driver.Close()
          local xNx = 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.chatType == "CHANNEL" and m.target == routeCid and m.msg:sub(1, 4) == "X~1~" then xNx = xNx + 1 end
          end
          assert(xNx >= 1 and MockState.channels["WuberRouteH"] == nil and wb.ReachFacts().nextChannel == "",
            "Driver->Rider CloseShift must send X on S.nx and leave it")
        `, "17s-4a locked rider passive Slot #2, omitted-free fallback, hysteresis, 60s anti-churn, M.sc/M.ne no-op & Rider<->Driver transitions");

        const L4b = makeState(`
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
          MockState.channels["WuberLiftH"] = 8; MockState.channelById[8] = "WuberLiftH"
          WildSummonsDB = { schemaVersion = 2, stats = { wuberRefusedChannels = { ["EU-PvE|H"] = { wuberrideh = 1735500000 - 120 } } } }
        `);
        runLua(L4b, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          assert(wb.ActiveChannelName() == "WuberLiftH")

          -- Locked <1g driver joins passive S.nx (WuberRoadH), emits 0 D/X, and M.tl look-down stays no-op (does not probe #1)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 2), "CHANNEL", "Lock L2", "", "", 8, "8. WuberLiftH")
          MockState.time = MockState.time + 0.5; OS.RunTickers()
          assert(wb.ReachFacts().locked == true and wb.ReachFacts().nextChannel == "WuberRoadH")
          OS.Driver.Open("Orgrimmar", 5000, 3, "LowPrice")
          MockState.sentAddon = {}
          MockState.time = MockState.time + 4; OS.RunTickers()
          MockState.time = MockState.time + 15; OS.RunTickers()
          MockState.time = MockState.time + 100; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberRoadH", "Locked <1g driver must keep passive S.nx WuberRoadH")
          assert(MockState.channels["WuberRideH"] == nil, "M.tl look-down must no-op when not IsBc() (<1g driver)")
          assert(CntSent("WUBER", "CHANNEL", "WuberRoadH", "D~1~") == 0 and CntSent("WUBER", "CHANNEL", "WuberRoadH", "X~1~") == 0,
            "<1g passive driver must emit 0 D/X on S.nx")
          OS.Driver.Close()
        `, "17s-4b locked <1g driver passive Slot #2 & M.tl no-op");

        const L4c = makeState();
        runLua(L4c, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)

          -- Async S.nx YOU_JOINED sends exactly 1 "2.6.5" cold Q (deduped once per join)
          local origJoin = JoinTemporaryChannel
          function JoinTemporaryChannel(name) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name end
          function JoinChannelByName(name) JoinTemporaryChannel(name) end
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "Async Lock", "", "", 8, "8. WuberRideH")
          MockState.sentAddon = {}
          MockState.time = MockState.time + 0.5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "" and CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~") == 0,
            "Pending async S.nP must emit 0 cold Q before YOU_JOINED")
          MockState.channels["WuberLiftH"] = 14; MockState.channelById[14] = "WuberLiftH"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "14. WuberLiftH", "", "", 0, 14, "WuberLiftH")
          assert(wb.ReachFacts().nextChannel == "WuberLiftH")
          local aqN, aqM = CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~")
          assert(aqN == 1, "Async YOU_JOINED on S.nx must send exactly 1 cold Q, got " .. aqN)
          local aqP = OS.Split(aqM.msg, "~")
          assert(aqP[9] == "2.6.5" and type(aqP[10]) == "string" and aqP[10]:match("^[A-Za-z][A-Za-z][A-Za-z][A-Za-z]$") ~= nil,
            "Async S.nx cold Q must carry '2.6.5' + 4-char f[8], got " .. tostring(aqM.msg))
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_CHANGED", "", "", "14. WuberLiftH", "", "", 0, 14, "WuberLiftH")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "14. WuberLiftH", "", "", 0, 14, "WuberLiftH")
          assert(CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~") == 1, "Duplicate YOU_CHANGED/YOU_JOINED must not resend cold Q")

          -- M.cq() guard: IsCB() -> 0 cold Q even when async YOU_JOINED completes in combat
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "NOT_ALLOWED_IN_CHANNEL", "", "", "14. WuberLiftH", "", "", 0, 14, "WuberLiftH")
          MockState.time = MockState.time + 5; OS.RunTickers() -- queues pending WuberRoadH
          MockState.combat = true
          MockState.sentAddon = {}
          MockState.channels["WuberRoadH"] = 15; MockState.channelById[15] = "WuberRoadH"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "15. WuberRoadH", "", "", 0, 15, "WuberRoadH")
          assert(CntSent("WUBER", "CHANNEL", "WuberRoadH", "Q~1~") == 0, "M.cq() must emit 0 cold Q when IsCB() is active")
          MockState.combat = false

          -- M.cq() guard: WSCAN.a -> 0 cold Q when scan is active
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "NOT_ALLOWED_IN_CHANNEL", "", "", "15. WuberRoadH", "", "", 0, 15, "WuberRoadH")
          MockState.time = MockState.time + 5; OS.RunTickers() -- queues pending WuberTripH
          OS._wuberScan.a = true
          MockState.sentAddon = {}
          MockState.channels["WuberTripH"] = 16; MockState.channelById[16] = "WuberTripH"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "16. WuberTripH", "", "", 0, 16, "WuberTripH")
          assert(CntSent("WUBER", "CHANNEL", "WuberTripH", "Q~1~") == 0, "M.cq() must emit 0 cold Q while WSCAN.a is active")
          OS._wuberScan.a = false

          -- M.cq() guard: IsT() -> 0 S.nx join & 0 cold Q
          JoinTemporaryChannel = origJoin; JoinChannelByName = origJoin
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "NOT_ALLOWED_IN_CHANNEL", "", "", "16. WuberTripH", "", "", 0, 16, "WuberTripH")
          OS.TestMode.SetEnabled(true)
          MockState.sentAddon = {}
          MockState.time = MockState.time + 15; OS.RunTickers()
          assert(CntSent("WUBER", "CHANNEL", nil, "Q~1~") == 0, "M.cq() must emit 0 cold Q during IsT() test mode")
          OS.TestMode.SetEnabled(false)

          -- IsWL() guard: stays 1-slot & 0 cold Q
          C_AddOns = { IsAddOnLoaded = function(n) return n == "Wuber" end }
          IsAddOnLoaded = C_AddOns.IsAddOnLoaded
          MockState.sentAddon = {}
          MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "" and CntSent("WUBER", "CHANNEL", nil, "Q~1~") == 0,
            "IsWL() must stay 1-slot and emit 0 cold Q")
        `, "17s-4c #4 M.cq() async YOU_JOINED, dedupe & IsCB/WSCAN.a/IsT/IsWL guards");

        const L4d = makeState();
        runLua(L4d, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          local origJoin = JoinTemporaryChannel

          -- #1266-1A: SwSl clears same-slot pending S.nP so Slot 1 YOU_JOINED is NOT hijacked into S.nx
          function JoinTemporaryChannel(name) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name end
          function JoinChannelByName(name) JoinTemporaryChannel(name) end
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "LkOne", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "CHANNEL", "HijV1", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "CHANNEL", "HijV2", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 0.5; OS.RunTickers() -- sets async S.nP="WuberRouteH", S.nPS=6
          -- 3rd voice triggers SwSl(6) (3 > 1*2), clearing S.nP and starting Slot 1 async join to WuberRouteH
          MockState.time = MockState.time + 4.5
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Kargath", 20000, "open", 6), "CHANNEL", "HijV3", "", "", 8, "8. WuberRideH")
          MockState.channels["WuberRouteH"] = 14; MockState.channelById[14] = "WuberRouteH"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "14. WuberRouteH", "", "", 0, 14, "WuberRouteH")
          assert(wb.ActiveChannelName() == "WuberRouteH" and wb.ReachFacts().nextChannel == "",
            "#1266-1A SwSl must clear S.nP so YOU_JOINED lands in LIVE S.ch, not S.nx (ch=" .. tostring(wb.ActiveChannelName()) .. " nx=" .. tostring(wb.ReachFacts().nextChannel) .. ")")

          -- #1266-1B: SwSl clears unrelated pending S.nP so Slot 2 is NOT bricked after locking new LIVE slot
          OS.AdapterHost.SetEnabled("wuber", false)
          OS.db.stats.wuberLiveChannel = {}
          for nm, id in pairs(MockState.channels) do
            if nm:sub(1, 5) == "Wuber" then MockState.channels[nm] = nil; MockState.channelById[id] = nil end
          end
          MockState.channels["WuberRideH"] = 8; MockState.channelById[8] = "WuberRideH"
          MockState.time = MockState.time + 5
          OS.AdapterHost.SetEnabled("wuber", true)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "LkOneB", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 0.5; OS.RunTickers() -- sets unrelated async S.nP="WuberLiftH" (slot 2)
          -- 3 voices for #8 WuberLaneH trigger SwSl(8) (3 > 1*2) while unrelated S.nP="WuberLiftH" is pending
          MockState.time = MockState.time + 5
          JoinTemporaryChannel = origJoin; JoinChannelByName = origJoin
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Everlook", 20000, "open", 8), "WHISPER", "UnrV1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Everlook", 20000, "open", 8), "WHISPER", "UnrV2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Everlook", 20000, "open", 8), "WHISPER", "UnrV3")
          assert(wb.ActiveChannelName() == "WuberLaneH")
          local l8 = MockState.channels["WuberLaneH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Everlook", 20000, "open", 8), "CHANNEL", "LkEight", "", "", l8, l8 .. ". WuberLaneH")
          MockState.time = MockState.time + 5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel ~= "", "#1266-1B SwSl must clear unrelated S.nP so Slot 2 recovers cleanly")

          -- #1266-1C: ResetWalk (Rider->Driver) clears pending S.nP so LIVE #1 YOU_JOINED is NOT hijacked into S.nx
          OS.AdapterHost.SetEnabled("wuber", false)
          OS.db.stats.wuberLiveChannel = {}
          for nm, id in pairs(MockState.channels) do
            if nm:sub(1, 5) == "Wuber" then MockState.channels[nm] = nil; MockState.channelById[id] = nil end
          end
          MockState.channels["WuberLiftH"] = 8; MockState.channelById[8] = "WuberLiftH"
          MockState.time = MockState.time + 5
          OS.AdapterHost.SetEnabled("wuber", true)
          assert(wb.ActiveChannelName() == "WuberLiftH")
          function JoinTemporaryChannel(name) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name end
          function JoinChannelByName(name) JoinTemporaryChannel(name) end
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 2), "CHANNEL", "LkTwo", "", "", 8, "8. WuberLiftH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "V1a", "", "", 8, "8. WuberLiftH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "V1b", "", "", 8, "8. WuberLiftH")
          MockState.time = MockState.time + 0.5; OS.RunTickers() -- sets async S.nP="WuberRideH", S.nPS=1
          MockState.time = MockState.time + 5
          OS.Driver.Open("Orgrimmar", 25000, 3, "RwNoHijack") -- calls ResetWalk -> clears S.nP, joins #1 async
          MockState.channels["WuberRideH"] = 15; MockState.channelById[15] = "WuberRideH"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "15. WuberRideH", "", "", 0, 15, "WuberRideH")
          assert(wb.ActiveChannelName() == "WuberRideH" and wb.ReachFacts().nextChannel ~= "WuberRideH",
            "#1266-1C ResetWalk must clear S.nP so Driver #1 YOU_JOINED is never hijacked into S.nx (nx=" .. tostring(wb.ReachFacts().nextChannel) .. ")")
          OS.Driver.Close()

          -- #1266-1D: MkCp at 20/20 clears pending S.nP so Slot 2 recovers once 5 slots are freed
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "LkCap1", "", "", 15, "15. WuberRideH")
          MockState.time = MockState.time + 5; OS.RunTickers() -- sets async S.nP="WuberLiftH"
          local fillN = 0
          while OS.GetChannelSlotStats().count < 20 do
            fillN = fillN + 1
            local id = 40 + fillN; local nm = "CapFill" .. fillN
            MockState.channels[nm] = id; MockState.channelById[id] = nm
          end
          OS.FireWowEvent("CHAT_MSG_SYSTEM", "You have reached the maximum number of channels.")
          JoinTemporaryChannel = origJoin; JoinChannelByName = origJoin
          for i = 1, 5 do
            local nm = "CapFill" .. i; local id = MockState.channels[nm]
            MockState.channels[nm] = nil; MockState.channelById[id] = nil
          end
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", "41. CapFill1", "", "", 0, 41, "CapFill1")
          MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH",
            "#1266-1D MkCp must clear S.nP so Slot 2 recovers once cap clears (free>=5), got " .. tostring(wb.ReachFacts().nextChannel))
          for i = 6, fillN do
            local nm = "CapFill" .. i; local id = MockState.channels[nm]
            if id then MockState.channels[nm] = nil; MockState.channelById[id] = nil end
          end

          -- #1266-2: LOAD_QUIET dead S.nx same-slot async rejoin clears stale S.nx/S.nQ and fires M.cq()
          OS.FireWowEvent("LOADING_SCREEN_ENABLED")
          OS.FireWowEvent("LOADING_SCREEN_DISABLED")
          local lId = MockState.channels["WuberLiftH"]
          MockState.channels["WuberLiftH"] = nil; MockState.channelById[lId] = nil
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_LEFT", "", "", lId .. ". WuberLiftH", "", "", 0, lId, "WuberLiftH")
          assert(wb.ReachFacts().nextChannel == "WuberLiftH", "LOAD_QUIET suppresses YOU_LEFT leaving stale S.nx with Ci==0")
          MockState.time = MockState.time + 65 -- past 30s LOAD_QUIET & 60s S.nSw cooldown so M.pn() triggers M.sn()
          function JoinTemporaryChannel(name) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name end
          function JoinChannelByName(name) JoinTemporaryChannel(name) end
          OS.RunTickers() -- M.pn() -> M.sn() clears dead S.nx via ClrNx() and starts async S.nP="WuberLiftH"
          MockState.sentAddon = {}
          MockState.channels["WuberLiftH"] = 16; MockState.channelById[16] = "WuberLiftH"
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "16. WuberLiftH", "", "", 0, 16, "WuberLiftH")
          local q1266 = CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~")
          assert(wb.ReachFacts().nextChannel == "WuberLiftH" and q1266 == 1,
            "#1266-2 async same-slot rejoin after LOAD_QUIET drop must clear stale S.nx/S.nQ and send 1 cold Q via M.cq(), got nx=" ..
            tostring(wb.ReachFacts().nextChannel) .. " q=" .. q1266 .. " free=" .. tostring(OS.GetChannelSlotStats().free))
        `, "17s-4d #1266-1 SwSl/ResetWalk/MkCp pending S.nP cleanup & #1266-2 LOAD_QUIET stale S.nx M.cq() rejoin");

        // 5) 17s-5: Wyft full parity + isolation (S.cT @tag + S.wdDrv Z/M/I, PumpWD, keepAlive, passive Slot 2, S.nx cold Q, 0 cross-pollution)
        const L5 = makeState();
        runLua(L5, helper + `
          local OS = WildSummons
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(wb.ActiveChannelName() == "WuberRideH" and wy.ActiveChannelName() == "WyftRideH")

          -- Cold Q S.cT routing (@<id> in f[4]) for Wyft AND Wuber with zero cross-pollution
          OS.ChannelOutbox.Reset(); MockState.sentAddon = {}
          wy:Ping()
          local wyQn, wyQm = CntSent("WUBER", "CHANNEL", "WyftRideH", "Q~1~")
          assert(wyQn == 1)
          local wyQp = OS.Split(wyQm.msg, "~")
          local wyTag = wyQp[10]
          assert(wyQp[9] == "2.6.5" and type(wyTag) == "string" and wyTag:match("^[A-Za-z][A-Za-z][A-Za-z][A-Za-z]$") ~= nil,
            "Wyft Ping must emit 2.6.5 cold Q with 4-char tag")

          wb:Ping()
          local wbQn, wbQm = CntSent("WUBER", "CHANNEL", "WuberRideH", "Q~1~")
          assert(wbQn == 1)
          local wbTag = OS.Split(wbQm.msg, "~")[10]
          assert(wbTag ~= wyTag)

          -- Z reply tagged @wyTag routes ONLY to Wyft (not Wuber) and whispers WyftColdDrv via Wyft PumpWD
          local wbRx0, wyRx0, wbTx0, wyTx0 = wb:Stats().rx, wy:Stats().rx, wb:Stats().tx, wy:Stats().tx
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~6~f~Orgrimmar~@" .. wyTag .. "~01AAWyftColdDrv", "WHISPER", "WyftColdPeer")
          assert(wy:Stats().rx == wyRx0 + 1 and wb:Stats().rx == wbRx0, "Wyft @tag Z must route ONLY to Wyft (0 Wuber rx)")
          assert(wy:Stats().tx == wyTx0 + 1 and wb:Stats().tx == wbTx0, "Wyft @tag Z must whisper via Wyft PumpWD only")
          assert(CntSent("WUBER", "WHISPER", "WyftColdDrv", "Q~1~") == 1)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", 6, "2.6.5"), "WHISPER", "WyftColdDrv")
          assert(wy:Stats().seen == 1 and wb:Stats().seen == 0, "WyftColdDrv D reply must stay isolated to Wyft (0 Wuber sightings)")

          -- Reverse: Z reply tagged @wbTag routes ONLY to Wuber (0 Wyft pollution)
          local wbRx1, wyRx1, wbTx1, wyTx1 = wb:Stats().rx, wy:Stats().rx, wb:Stats().tx, wy:Stats().tx
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~7~f~Orgrimmar~@" .. wbTag .. "~01AAWubColdDrv", "WHISPER", "WubColdPeer")
          assert(wb:Stats().rx == wbRx1 + 1 and wy:Stats().rx == wyRx1, "Wuber @tag Z must route ONLY to Wuber (0 Wyft rx)")
          assert(wb:Stats().tx == wbTx1 + 1 and wy:Stats().tx == wyTx1, "Wuber @tag Z must whisper via Wuber PumpWD only")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", 7, "2.6.5"), "WHISPER", "WubColdDrv")
          assert(wb:Stats().seen == 1 and wy:Stats().seen == 1, "WubColdDrv D reply must stay isolated to Wuber (Wyft seen stays 1)")

          -- Wyft passive rider Slot 2 + #4 M.cq() S.nx cold Q (with S.cT routing) & zero Wuber impact
          OS.ChannelOutbox.Reset(); MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 0, "open", 1, "2.6.5"), "CHANNEL", "Wyft LiveDrv", "", "", 9, "9. WyftRideH")
          MockState.time = MockState.time + 0.5; OS.RunTickers()
          assert(wy.ReachFacts().locked == true and wy.ReachFacts().nextChannel == "WyftLiftH",
            "Locked Wyft rider must join passive WyftLiftH, got " .. tostring(wy.ReachFacts().nextChannel))
          assert(wb.ReachFacts().locked == false and wb.ReachFacts().nextChannel == "", "Wuber must remain unaffected by Wyft lock/passive Slot #2")
          assert(CntSent("WUBER", "CHANNEL", "WyftLiftH", "D~1~") == 0 and CntSent("WUBER", "CHANNEL", "WyftLiftH", "X~1~") == 0)
          local wnxN, wnxM = CntSent("WUBER", "CHANNEL", "WyftLiftH", "Q~1~")
          assert(wnxN == 1, "Wyft passive S.nx join must send 1 cold Q, got " .. wnxN)
          local wnxP = OS.Split(wnxM.msg, "~")
          local wyNxTag = wnxP[10]
          assert(wnxP[9] == "2.6.5" and type(wyNxTag) == "string" and wyNxTag:match("^[A-Za-z][A-Za-z][A-Za-z][A-Za-z]$") ~= nil)
          -- S.nx cold Q tag routes Z reply to Wyft only
          local wbRx2, wyRx2 = wb:Stats().rx, wy:Stats().rx
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~Orgrimmar~@" .. wyNxTag .. "~01AAWyftNxDrv", "WHISPER", "WyftNxPeer")
          assert(wy:Stats().rx == wyRx2 + 1 and wb:Stats().rx == wbRx2, "Wyft S.nx cold Q @tag must route Z strictly to Wyft")
          MockState.time = MockState.time + 1.1; OS.RunTickers()

          -- Wyft M.tq() (45s rotating table Q) sets Wyft S.wdDrv -> Z/M/I replies route via S.wdDrv with 0 Wuber cross-pollution
          OS.MainWindow.Create()
          OS.MainWindow.frame:Show()
          MockState.sentAddon = {}
          local wyTx2 = wy:Stats().tx
          MockState.time = MockState.time + 15; OS.RunTickers()
          local wtqN, wtqM = CntSent("WUBER", "WHISPER", "Wyft LiveDrv", "Q~1~")
          assert(wtqN == 1 and wy:Stats().tx > wyTx2, "Wyft M.tq() must send table Q to Wyft LiveDrv")
          local wtqP = OS.Split(wtqM.msg, "~")
          assert(wtqP[7] == "l" and wtqP[9] == "2.6.5" and wtqP[12] == "1", "Wyft table Q must carry f[5]='l', f[7]='2.6.5', f[10]='1'")

          MockState.sentAddon = {}
          local wbRx3, wyRx3, wbDrp3, wyDrp3 = wb:Stats().rx, wy:Stats().rx, wb:Stats().dropped, wy:Stats().dropped
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~Orgrimmar~~01AAWyftWdZDrv", "WHISPER", "Wyft LiveDrv")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~1~f~Orgrimmar~~WyftWdMDrv:o:0:5:1", "WHISPER", "Wyft LiveDrv")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "I~1~wyftsync", "WHISPER", "Wyft LiveDrv")
          assert(wy:Stats().rx == wyRx3 + 2 and wb:Stats().rx == wbRx3, "Wyft S.wdDrv Z/M must route ONLY to Wyft (0 Wuber rx)")
          assert(wy:Stats().dropped == wyDrp3 and wb:Stats().dropped == wbDrp3, "Wyft Z/M/I must cause 0 drops")
          for i = 1, 3 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          local wyWSet = WhisperQTargets()
          assert(wyWSet["wyftwdzdrv"] == 1 and wyWSet["wyftwdmdrv"] == 1, "Wyft PumpWD must whisper Z/M-decoded targets")

          -- Wyft whisper-only driver + keepAlive (M.ka) at 540-600s with 0 Wuber TX
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 0, "busy", 6, "2.6.5"), "WHISPER", "WyftWdZDrv")
          -- Close Wuber's driver & anchor Wuber LIVE with a busy channel peer so Wuber neither echo-walks nor runs M.tq()/M.ka() at +550s
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "X~1~Orgrimmar", "WHISPER", "WubColdDrv")
          assert(wb:Stats().seen == 0, "Closing WubColdDrv must clear Wuber sightings without affecting Wyft")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1, "2.6.5"), "CHANNEL", "WubLockBusy", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 1; OS.RunTickers()
          OS.db.stats.wyftKnownDrivers = {}
          OS.db.stats.wuberKnownDrivers = {}
          MockState.sentAddon = {}
          local wbTxKa, wyTxKa = wb:Stats().tx, wy:Stats().tx
          MockState.time = MockState.time + 550; OS.RunTickers()
          for i = 1, 3 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          assert(CntSent("WUBER", "WHISPER", "WyftWdZDrv", "Q~1~") == 1, "Wyft OS.Every(15) keepAlive must re-ping WyftWdZDrv at 540-600s")
          assert(wy:Stats().tx > wyTxKa and wb:Stats().tx == wbTxKa, "Wyft keepAlive must run on Wyft with 0 Wuber TX, got wbDelta=" .. tostring(wb:Stats().tx - wbTxKa))

          -- Wyft passive Slot 2 drops cleanly (0 X) at free == 2
          OS.GetChannelSlotStats = function() return { count = 18, cap = 20 } end
          MockState.sentAddon = {}
          MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wy.ReachFacts().nextChannel == "" and MockState.channels["WyftLiftH"] == nil and CntSent("WUBER", "CHANNEL", nil, "X~1~") == 0,
            "Wyft passive Slot #2 must drop cleanly with 0 X at free==2")
        `, "17s-5 Wyft full parity (S.cT/S.wdDrv Z/M/I, PumpWD, keepAlive, passive Slot #2, S.nx cold Q) & zero cross-pollution");

        const L5b = makeState();
        runLua(L5b, helper + `
          local OS = WildSummons
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")

          -- #1268-1: @<tag> cold-Q Z reply routes strictly to tag owner even when OTHER bridge holds S.wdDrv[sk] (<60s)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~SharedPeer", "WHISPER", "KSeed")
          assert(CntSent("WUBER", "WHISPER", "SharedPeer", "Q~1~") == 1) -- wuber now holds S.wdDrv["sharedpeer"]
          OS.ChannelOutbox.Reset(); MockState.sentAddon = {}
          wy:Ping()
          local _, wyQm = CntSent("WUBER", "CHANNEL", "WyftRideH", "Q~1~")
          local wyTag = OS.Split(wyQm.msg, "~")[10]
          local wbRx0, wyRx0, wbTx0, wyTx0 = wb:Stats().rx, wy:Stats().rx, wb:Stats().tx, wy:Stats().tx
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~2~f~Orgrimmar~@" .. wyTag .. "~01AAWyftOnlyPeer", "WHISPER", "SharedPeer")
          assert(wy:Stats().rx == wyRx0 + 1 and wb:Stats().rx == wbRx0,
            "#1268-1 @wyTag Z from SharedPeer must NOT leak to Wuber even while Wuber holds S.wdDrv")
          assert(wy:Stats().tx == wyTx0 + 1 and wb:Stats().tx == wbTx0,
            "#1268-1 @wyTag Z must whisper via Wyft PumpWD only")

          -- Reverse #1268-1: Wyft holds S.wdDrv["revshared"], Wuber sends @wbTag -> routes strictly to Wuber
          local rs = OS.DetectRuleset()
          OS.db.stats.wyftKnownDrivers = {
            revshared = { name = "RevShared", rawName = "RevShared", ts = MockState.epoch, ruleset = rs, faction = "H" },
          }
          MockState.time = MockState.time + 2; OS.RunTickers()
          assert(wy:WhisperDiscoveryRound(true) == 1) -- wyft now holds S.wdDrv["revshared"]
          OS.ChannelOutbox.Reset(); MockState.sentAddon = {}
          wb:Ping()
          local _, wbQm = CntSent("WUBER", "CHANNEL", "WuberRideH", "Q~1~")
          local wbTag = OS.Split(wbQm.msg, "~")[10]
          local wbRx1, wyRx1, wbTx1, wyTx1 = wb:Stats().rx, wy:Stats().rx, wb:Stats().tx, wy:Stats().tx
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~2~f~Orgrimmar~@" .. wbTag .. "~01AAWubOnlyPeer", "WHISPER", "RevShared")
          assert(wb:Stats().rx == wbRx1 + 1 and wy:Stats().rx == wyRx1,
            "#1268-1 reverse: @wbTag Z from RevShared must NOT leak to Wyft while Wyft holds S.wdDrv")
          assert(wb:Stats().tx == wbTx1 + 1 and wy:Stats().tx == wyTx1,
            "#1268-1 reverse: @wbTag Z must whisper via Wuber PumpWD only")

          -- #1268-2: untagged Z/M routes via S.tqD only, NOT leaked to other bridge holding plain PumpWD S.wdDrv
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 0, "open", 1, "2.6.5"), "CHANNEL", "SwitchedDrv", "", "", 9, "9. WyftRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1, "2.6.5"), "CHANNEL", "WubBusyLock", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 2; OS.RunTickers()
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~SwitchedDrv", "WHISPER", "KSw") -- wuber plain PumpWD sets S.wdDrv["switcheddrv"] (NOT S.tqD!)
          OS.MainWindow.Create(); OS.MainWindow.frame:Show()
          MockState.sentAddon = {}
          MockState.time = MockState.time + 15; OS.RunTickers() -- wyft M.tq() sends table Q to SwitchedDrv (sets wyft S.tqD!)
          assert(CntSent("WUBER", "WHISPER", "SwitchedDrv", "Q~1~") >= 1)
          local wbRx2, wyRx2, wbTx2, wyTx2 = wb:Stats().rx, wy:Stats().rx, wb:Stats().tx, wy:Stats().tx
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~2~f~Orgrimmar~~01AAWyftTqBuddy", "WHISPER", "SwitchedDrv")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~1~f~Orgrimmar~~WyftTqMBuddy:o:0:5:1", "WHISPER", "SwitchedDrv")
          assert(wy:Stats().rx == wyRx2 + 2 and wb:Stats().rx == wbRx2,
            "#1268-2 untagged Z/M must route via Wyft S.tqD only (0 Wuber rx leak despite Wuber plain PumpWD S.wdDrv)")
          for i = 1, 3 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          assert(wy:Stats().tx > wyTx2 and wb:Stats().tx == wbTx2,
            "#1268-2 untagged Z/M must whisper via Wyft only (0 Wuber tx leak)")
        `, "17s-5b #1268-1/2 cross-bridge @<tag> & S.tqD isolation with S.wdDrv held on other bridge");
      });

      // 17t. Track B: Map icon size (large/small/logo), WildSummonsWorldMapToggle button & Editable Thank-You Messages + Settings geometry
      runSub("17t", () => {
        // 1) 17t-1: Map icon size ("large", "small", "logo"), defaults/backfill, Settings cycle, live viewSig Refresh + RescalePins (0 recluster / 0 SetBackdrop), exact 3-mode geometry & bogus fallback
        const L1 = createLuaState(`
          WildSummonsDB = {
            schemaVersion = 2,
            ui = { showMapPins = true, activeTab = "ride" },
          }
        `);
        runLua(
          L1,
          `
          local OS = WildSummons
          local WMP = OS.WorldMapPins
          assert(OS.DEFAULTS.ui.mapIconSize == "large", "OS.DEFAULTS.ui.mapIconSize must default to 'large'")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.EnsureDB()
          assert(OS.db.ui.mapIconSize == "large", "EnsureDB() must backfill missing mapIconSize to 'large', got " .. tostring(OS.db.ui.mapIconSize))

          -- Set up WorldMapFrame + 3 distinct clusters: normal open (y=0.40), flipped Quick Ride (y=0.08 < 0.14), busy (y=0.55)
          local fakeChild = CreateFrame("Frame", nil, UIParent)
          fakeChild:SetSize(1000, 500)
          fakeChild:SetScale(0.5)
          WorldMapFrame = CreateFrame("Frame", "WorldMapFrame", UIParent)
          WorldMapFrame.ScrollContainer = { Child = fakeChild }
          WorldMapFrame.GetMapID = function() return 1454 end
          WorldMapFrame:Show()

          OS.AdapterHost.ClearSightings()
          OS.AdapterHost.ReportDriver("native", { name = "Open Pin", dest = "Orgrimmar", mapID = 1454, x = 0.50, y = 0.40, price = 30000, state = "open", seats = 3, faction = "H" })
          OS.AdapterHost.ReportDriver("native", { name = "Flip Qr", dest = "Kargath", mapID = 1454, x = 0.30, y = 0.08, price = 20000, state = "open", seats = 2, queue = 0, quickRide = true, driverClass = "WARLOCK", driverLevel = 60, faction = "H" })
          OS.AdapterHost.ReportDriver("native", { name = "Busy Pin", dest = "Everlook", mapID = 1454, x = 0.72, y = 0.55, price = 40000, state = "busy", seats = 1, faction = "H" })
          WMP.Refresh()

          local pOpen, pFlip, pBusy = nil, nil, nil
          for i = 1, #WMP.pins do
            local pin = WMP.pins[i]
            if pin and pin:IsShown() and pin.cluster then
              if pin.cluster.y < 0.14 then pFlip = pin
              elseif pin.cluster.hasOpen then pOpen = pin
              else pBusy = pin end
            end
          end
          assert(pOpen and pFlip and pBusy, "Expected all 3 test pins (open, flipped QR, busy) to show")

          local function approx(a, b) return math.abs((a or 0) - (b or 0)) < 0.01 end
          local function checkPinGeom(pin, mode, isFlip)
            local exp = {
              large = { w = 40, h = 54, drop = 54, icon = 26, glow = 44, oy = 18, pbH = 15, pbMin = 36, pbMax = 68, pbPad = 14 },
              small = { w = 30, h = 40, drop = 40, icon = 20, glow = 32, oy = 13, pbH = 14, pbMin = 32, pbMax = 64, pbPad = 12 },
              logo  = { w = 30, h = 30, drop = 0,  icon = 24, glow = 40, oy = 0,  pbH = 14, pbMin = 32, pbMax = 64, pbPad = 12 },
            }
            local e = exp[mode]
            assert(pin:GetWidth() == e.w and pin:GetHeight() == e.h,
              mode .. " pin size mismatch: got " .. pin:GetWidth() .. "x" .. pin:GetHeight())
            assert(pin.icon:GetWidth() == e.icon and pin.icon:GetHeight() == e.icon,
              mode .. " icon size mismatch: got " .. pin.icon:GetWidth() .. "x" .. pin.icon:GetHeight())
            assert(pin.glow:GetWidth() == e.glow and pin.glow:GetHeight() == e.glow,
              mode .. " glow size mismatch: got " .. pin.glow:GetWidth() .. "x" .. pin.glow:GetHeight())
            assert(pin.priceBg:GetHeight() == e.pbH,
              mode .. " priceBg height mismatch: got " .. pin.priceBg:GetHeight())
            local expPw = math.max(e.pbMin, math.min(e.pbMax, (pin._ll or 0) * 6 + e.pbPad))
            assert(pin.priceBg:GetWidth() == expPw,
              mode .. " priceBg width mismatch: expected " .. expPw .. ", got " .. pin.priceBg:GetWidth())

            local pbPt, _, pbRelPt, _, pbY = pin.priceBg:GetPoint(1)
            if isFlip then
              assert(pbPt == "TOP" and pbRelPt == "BOTTOM" and pbY == -1,
                mode .. " flipped priceBg anchor must be TOP->BOTTOM (0,-1), got " .. tostring(pbPt) .. "->" .. tostring(pbRelPt) .. " y=" .. tostring(pbY))
            else
              assert(pbPt == "BOTTOM" and pbRelPt == "TOP" and pbY == 1,
                mode .. " normal priceBg anchor must be BOTTOM->TOP (0,1), got " .. tostring(pbPt) .. "->" .. tostring(pbRelPt) .. " y=" .. tostring(pbY))
            end

            local icPt, _, icRelPt, icX, icY = pin.icon:GetPoint(1)
            local glPt, _, glRelPt, glX, glY = pin.glow:GetPoint(1)
            local pinAnchor = pin._lastPoint and pin._lastPoint[1]
            if mode == "logo" then
              assert(not pin.drop:IsShown() and pin.ring:IsShown(), "logo mode must hide drop and show ring")
              assert(pin.ring:GetWidth() == 30 and pin.ring:GetHeight() == 30, "logo ring must be 30x30")
              assert(pinAnchor == "CENTER", "logo pin map anchor must be CENTER even on flip=" .. tostring(isFlip) .. ", got " .. tostring(pinAnchor))
              assert(icPt == "CENTER" and icRelPt == "CENTER" and icX == 0 and icY == 0, "logo icon must anchor CENTER (0,0)")
              assert(glPt == "CENTER" and glRelPt == "CENTER" and glX == 0 and glY == 0, "logo glow must anchor CENTER (0,0)")
            else
              assert(pin.drop:IsShown() and not pin.ring:IsShown(), mode .. " mode must show drop and hide ring")
              assert(pin.drop:GetWidth() == e.drop and pin.drop:GetHeight() == e.drop, mode .. " drop must be " .. e.drop .. "x" .. e.drop)
              local expPinAnc = isFlip and "TOP" or "BOTTOM"
              assert(pinAnchor == expPinAnc, mode .. " flip=" .. tostring(isFlip) .. " pin anchor must be " .. expPinAnc .. ", got " .. tostring(pinAnchor))
              local expSubPt = isFlip and "BOTTOM" or "TOP"
              local expSubY = isFlip and e.oy or -e.oy
              assert(icPt == "CENTER" and icRelPt == expSubPt and icX == 0 and icY == expSubY,
                mode .. " icon anchor mismatch: got " .. tostring(icRelPt) .. " " .. tostring(icY))
              assert(glPt == "CENTER" and glRelPt == expSubPt and glX == 0 and glY == expSubY,
                mode .. " glow anchor mismatch: got " .. tostring(glRelPt) .. " " .. tostring(glY))
              if isFlip then
                assert(pin.drop._texCoord and pin.drop._texCoord[3] == 1 and pin.drop._texCoord[4] == 0,
                  mode .. " flipped drop must invert V texCoord (0,1,1,0)")
              end
            end
          end

          -- Verify initial "large" geometry
          checkPinGeom(pOpen, "large", false)
          checkPinGeom(pFlip, "large", true)
          checkPinGeom(pBusy, "large", false)

          -- Show Settings and spy on WMP.ComputePins + SetBackdrop count
          OS.MainWindow.ShowTab("settings")
          local sp = OS.MainWindow.panels.settings
          assert(sp.mapIconSizeBtn ~= nil and sp.mapIconSizeBtn:GetWidth() == 94 and sp.mapIconSizeBtn:GetHeight() == 17,
            "Settings mapIconSizeBtn must exist with size 94x17")
          assert(sp.mapIconSizeBtn.text:GetText() == "Large Pin", "Initial mapIconSizeBtn label must be 'Large Pin'")

          local reclusterCalls = 0
          local origCompute = WMP.ComputePins
          WMP.ComputePins = function(...)
            reclusterCalls = reclusterCalls + 1
            return origCompute(...)
          end
          local bd0 = MockState.setBackdropCalls

          -- Cycle 1: Large Pin -> Small Pin (live Refresh fast-path via viewSig)
          sp.mapIconSizeBtn._scripts["OnClick"](sp.mapIconSizeBtn)
          assert(OS.db.ui.mapIconSize == "small" and sp.mapIconSizeBtn.text:GetText() == "Small Pin",
            "Click 1 must cycle 'large' -> 'small' ('Small Pin')")
          assert(reclusterCalls == 0 and MockState.setBackdropCalls == bd0,
            "Live mapIconSize Refresh must do 0 re-clustering and 0 post-build SetBackdrop")
          checkPinGeom(pOpen, "small", false)
          checkPinGeom(pFlip, "small", true)
          checkPinGeom(pBusy, "small", false)

          -- Cycle 2: Small Pin -> Logo (live Refresh fast-path via viewSig + ring tinted by TintPin)
          sp.mapIconSizeBtn._scripts["OnClick"](sp.mapIconSizeBtn)
          assert(OS.db.ui.mapIconSize == "logo" and sp.mapIconSizeBtn.text:GetText() == "Logo",
            "Click 2 must cycle 'small' -> 'logo' ('Logo')")
          assert(reclusterCalls == 0 and MockState.setBackdropCalls == bd0,
            "Live mapIconSize Refresh to 'logo' must do 0 re-clustering and 0 post-build SetBackdrop")
          checkPinGeom(pOpen, "logo", false)
          checkPinGeom(pFlip, "logo", true)
          checkPinGeom(pBusy, "logo", false)

          -- Verify TintPin tints pin.ring for Quick Ride (gold), Open (purple), Busy (slate), and hover brightening
          local rcOpen, rcQr, rcBusy = pOpen.ring._vertexColor, pFlip.ring._vertexColor, pBusy.ring._vertexColor
          assert(rcOpen and approx(rcOpen[1], 0.58) and approx(rcOpen[2], 0.30) and approx(rcOpen[3], 0.94),
            "logo Open ring must receive purple TintPin color")
          assert(rcQr and approx(rcQr[1], 0.984) and approx(rcQr[2], 0.749) and approx(rcQr[3], 0.141),
            "logo Quick Ride ring must receive gold TintPin color")
          assert(rcBusy and approx(rcBusy[1], 0.46) and approx(rcBusy[2], 0.46) and approx(rcBusy[3], 0.54),
            "logo Busy ring must receive slate TintPin color")
          pOpen._scripts["OnEnter"](pOpen)
          pOpen._scripts["OnUpdate"](pOpen, 0.2)
          assert(approx(pOpen.ring._vertexColor[1], 0.78) and approx(pOpen.ring._vertexColor[2], 0.54) and approx(pOpen.ring._vertexColor[3], 1.0),
            "logo ring must brighten on hover via TintPin")
          pOpen._scripts["OnLeave"](pOpen)
          pOpen._scripts["OnUpdate"](pOpen, 0.2)

          -- Cycle 3: Logo -> Large Pin
          sp.mapIconSizeBtn._scripts["OnClick"](sp.mapIconSizeBtn)
          assert(OS.db.ui.mapIconSize == "large" and sp.mapIconSizeBtn.text:GetText() == "Large Pin",
            "Click 3 must cycle 'logo' -> 'large' ('Large Pin')")
          assert(reclusterCalls == 0 and MockState.setBackdropCalls == bd0,
            "Live mapIconSize Refresh back to 'large' must do 0 re-clustering and 0 post-build SetBackdrop")
          checkPinGeom(pOpen, "large", false)
          checkPinGeom(pFlip, "large", true)

          -- RescalePins() viewSig fast-path also applies mapIconSize live with 0 re-clustering & 0 SetBackdrop
          OS.db.ui.mapIconSize = "small"
          WMP.RescalePins()
          assert(reclusterCalls == 0 and MockState.setBackdropCalls == bd0, "RescalePins() must do 0 re-clustering and 0 SetBackdrop")
          checkPinGeom(pOpen, "small", false)
          checkPinGeom(pFlip, "small", true)

          OS.db.ui.mapIconSize = "logo"
          WMP.RescalePins()
          assert(reclusterCalls == 0 and MockState.setBackdropCalls == bd0, "RescalePins() to logo must do 0 re-clustering and 0 SetBackdrop")
          checkPinGeom(pOpen, "logo", false)
          checkPinGeom(pFlip, "logo", true)

          -- Bogus mapIconSize values fall back safely to "large"
          for _, bogus in ipairs({ "giant", "", 123, false }) do
            OS.db.ui.mapIconSize = bogus
            WMP.Refresh()
            OS.MainWindow.RefreshSettings()
            assert(sp.mapIconSizeBtn.text:GetText() == "Large Pin", "Bogus mapIconSize=" .. tostring(bogus) .. " must display 'Large Pin'")
            checkPinGeom(pOpen, "large", false)
            checkPinGeom(pFlip, "large", true)
          end
          OS.db.ui.mapIconSize = nil
          WMP.Refresh()
          OS.MainWindow.RefreshSettings()
          assert(sp.mapIconSizeBtn.text:GetText() == "Large Pin")
          checkPinGeom(pOpen, "large", false)
          -- Clicking from bogus/nil advances cleanly to "small"
          OS.db.ui.mapIconSize = "bogus_val"
          sp.mapIconSizeBtn._scripts["OnClick"](sp.mapIconSizeBtn)
          assert(OS.db.ui.mapIconSize == "small" and sp.mapIconSizeBtn.text:GetText() == "Small Pin",
            "Clicking mapIconSizeBtn from bogus value must cycle cleanly to 'small'")
          assert(reclusterCalls == 0 and MockState.setBackdropCalls == bd0,
            "All mode switches & fallbacks must incur 0 re-clustering and 0 post-build SetBackdrop")

          WMP.ComputePins = origCompute
          WMP.HideAll()
          WorldMapFrame = nil
        `,
          "17t-1 Map icon size (large/small/logo), EnsureDB backfill, live viewSig Refresh/RescalePins & bogus fallback"
        );

        // 2) 17t-2: WildSummonsWorldMapToggle button (geometry, level 9050, ScrollContainer vs fallback anchor, strata sync, reparenting, bidirectional sync, 0 SetBackdrop, 0 SetAlpha(0))
        const L2 = createLuaState();
        runLua(
          L2,
          `
          local OS = WildSummons
          local WMP = OS.WorldMapPins
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.ShowTab("settings")
          local sp = OS.MainWindow.panels.settings

          -- Case A: Mock WorldMapFrame where ScrollContainer is a plain table without GetRight -> fallback (-8, -62)
          local fakeChild1 = CreateFrame("Frame", nil, UIParent)
          fakeChild1:SetSize(1000, 500)
          local map1 = CreateFrame("Frame", "WorldMapFrame", UIParent)
          map1:SetFrameStrata("MEDIUM")
          map1.ScrollContainer = { Child = fakeChild1 }
          map1.GetMapID = function() return 1454 end
          map1:Show()
          WorldMapFrame = map1

          OS.AdapterHost.ClearSightings()
          OS.AdapterHost.ReportDriver("native", { name = "Tog Pin", dest = "Orgrimmar", mapID = 1454, x = 0.5, y = 0.4, price = 25000, state = "open", seats = 3, faction = "H" })
          MockState.setAlphaZeroCalls = 0
          local bdPreToggle = MockState.setBackdropCalls
          local b = WMP.SyncToggleBtn()
          assert(b ~= nil and b == WMP.toggleBtn and b == MockState.frames["WildSummonsWorldMapToggle"],
            "SyncToggleBtn must create WildSummonsWorldMapToggle")
          assert(MockState.setBackdropCalls == bdPreToggle and b._backdrop == nil,
            "WildSummonsWorldMapToggle must use 0 SetBackdrop calls even at build")
          assert(b:GetParent() == map1, "Toggle button must parent to WorldMapFrame")
          assert(b:GetWidth() == 28 and b:GetHeight() == 28, "Toggle button must be 28x28")
          assert(b:GetFrameLevel() == 9050, "Toggle button frame level must be 9050, got " .. tostring(b:GetFrameLevel()))
          assert(b:GetFrameStrata() == "HIGH", "MEDIUM WorldMapFrame must sync toggle strata to HIGH, got " .. tostring(b:GetFrameStrata()))
          assert(b.bg:GetWidth() == 24 and b.icon:GetWidth() == 20 and b.ring:GetWidth() == 30 and b.hl:GetWidth() == 30,
            "Toggle button textures must be bg=24, icon=20, ring=30, hl=30")
          assert(b.hl._blend == "ADD" and not b.hl:IsShown(), "Toggle highlight must be ADD blend and hidden by default")
          local p1, r1, rp1, x1, y1 = b:GetPoint(1)
          assert(p1 == "TOPRIGHT" and r1 == map1 and rp1 == "TOPRIGHT" and x1 == -8 and y1 == -62,
            "Mock ScrollContainer fallback must anchor TOPRIGHT->WorldMapFrame TOPRIGHT (-8,-62), got " .. tostring(x1) .. "," .. tostring(y1))

          -- Case B: Real ScrollContainer frame WITH GetRight -> (-8, -38), reparenting on new WorldMapFrame & safe strata sync
          local map2 = CreateFrame("Frame", "WorldMapFrame", UIParent)
          local sc2 = CreateFrame("Frame", nil, map2)
          sc2:SetSize(980, 520)
          local fakeChild2 = CreateFrame("Frame", nil, sc2)
          fakeChild2:SetSize(1000, 500)
          sc2.Child = fakeChild2
          map2.ScrollContainer = sc2
          map2.GetMapID = function() return 1454 end
          map2:SetFrameStrata("FULLSCREEN_DIALOG")
          map2:Show()
          WorldMapFrame = map2
          WMP._hooked = false
          WMP.Refresh()

          assert(b:GetParent() == map2, "Toggle button must reparent cleanly when WorldMapFrame changes")
          local p2, r2, rp2, x2, y2 = b:GetPoint(1)
          assert(p2 == "TOPRIGHT" and r2 == sc2 and rp2 == "TOPRIGHT" and x2 == -8 and y2 == -38,
            "ScrollContainer with GetRight must anchor TOPRIGHT->ScrollContainer TOPRIGHT (-8,-38), got " .. tostring(x2) .. "," .. tostring(y2))
          assert(b:GetFrameStrata() == "FULLSCREEN_DIALOG", "FULLSCREEN_DIALOG WorldMapFrame must sync toggle strata")

          for _, pair in ipairs({
            { "FULLSCREEN", "FULLSCREEN" },
            { "DIALOG", "DIALOG" },
            { "MEDIUM", "HIGH" },
            { "LOW", "HIGH" },
          }) do
            map2:SetFrameStrata(pair[1])
            WMP.SyncToggleBtn()
            assert(b:GetFrameStrata() == pair[2], "Map strata " .. pair[1] .. " must sync toggle strata to " .. pair[2] .. ", got " .. tostring(b:GetFrameStrata()))
          end
          -- Secret strata value falls back safely to HIGH without error
          MockState.secretSet["SECRET_STRATA"] = true
          local origGetStrata = map2.GetFrameStrata
          map2.GetFrameStrata = function() return "SECRET_STRATA" end
          WMP.SyncToggleBtn()
          assert(b:GetFrameStrata() == "HIGH", "Secret WorldMapFrame strata must safely fall back to HIGH")
          map2.GetFrameStrata = origGetStrata

          local bdAfterBuild = MockState.setBackdropCalls
          local pin1 = WMP.pins[1]
          assert(pin1 ~= nil and pin1:IsShown(), "World map pin must show while showMapPins=true")
          assert(b:IsShown() and b._on == true and b.icon:IsDesaturated() == false, "Toggle button must start in ON state")
          assert(b.icon._vertexColor[1] == 1 and b.icon._vertexColor[4] == 1 and b.ring._vertexColor[1] == 1 and b.ring._vertexColor[2] == 0.86,
            "ON toggle button must have full-color icon and gold ring tint")
          assert(sp.mapPinsBtn.text:GetText() == "ON", "Settings mapPinsBtn must show ON")

          -- Hover OnEnter -> hl shown + GameTooltip shows ON
          b._scripts["OnEnter"](b)
          assert(b.hl:IsShown() and GameTooltip:IsShown() and GameTooltip:IsOwned(b) and GameTooltip._anchor == "ANCHOR_LEFT",
            "OnEnter must show highlight and ANCHOR_LEFT GameTooltip")
          assert(GameTooltip._lines[1] == "WildSummons Map Pins: ON" and GameTooltip._lines[2]:find("/wsum mappins", 1, true),
            "ON tooltip lines mismatch: " .. tostring(GameTooltip._lines[1]))

          -- Click toggle button while hovered -> OFF: hides pins, keeps button visible, desaturates & dims, updates tooltip live, syncs Settings
          b._scripts["OnClick"](b)
          assert(OS.db.ui.showMapPins == false, "Click must set OS.db.ui.showMapPins=false")
          assert(not pin1:IsShown() and b:IsShown(), "Toggle OFF must hide pins while keeping toggle button visible")
          assert(b._on == false and b.icon:IsDesaturated() == true, "Toggle OFF must desaturate icon")
          assert(b.icon._vertexColor[1] == 0.45 and b.icon._vertexColor[3] == 0.5 and b.icon._vertexColor[4] == 0.85,
            "Toggle OFF icon tint mismatch")
          assert(b.ring._vertexColor[1] == 0.45 and b.ring._vertexColor[2] == 0.45 and b.ring._vertexColor[3] == 0.5 and b.ring._vertexColor[4] == 0.8,
            "Toggle OFF ring tint mismatch")
          assert(GameTooltip._lines[1] == "WildSummons Map Pins: OFF",
            "Hovered click must live-update GameTooltip to OFF, got " .. tostring(GameTooltip._lines[1]))
          assert(sp.mapPinsBtn.text:GetText() == "OFF",
            "Toggle button click must sync Settings mapPinsBtn to OFF while MainWindow is shown")

          -- OnLeave & OnHide hide highlight + owned tooltip
          b._scripts["OnLeave"](b)
          assert(not b.hl:IsShown() and not GameTooltip:IsShown(), "OnLeave must hide highlight and GameTooltip")
          b._scripts["OnEnter"](b)
          assert(b.hl:IsShown() and GameTooltip:IsOwned(b))
          b._scripts["OnHide"](b)
          assert(not b.hl:IsShown() and not GameTooltip:IsShown(), "OnHide must hide highlight and owned GameTooltip")

          -- Bidirectional sync: Settings p.mapPinsBtn click -> ON (calls WMP.Refresh() -> WMP.SyncToggleBtn())
          sp.mapPinsBtn._scripts["OnClick"](sp.mapPinsBtn)
          assert(OS.db.ui.showMapPins == true and sp.mapPinsBtn.text:GetText() == "ON", "Settings click must restore showMapPins=true")
          assert(WMP.pins[1]:IsShown() and b._on == true and b.icon:IsDesaturated() == false,
            "Settings mapPinsBtn toggle must show pins and sync toggle button back to ON")

          -- Bidirectional sync: /wsum mappins -> OFF -> ON
          OS.MainWindow.HandleSlash("mappins")
          assert(OS.db.ui.showMapPins == false and not WMP.pins[1]:IsShown() and b._on == false and b.icon:IsDesaturated() == true and sp.mapPinsBtn.text:GetText() == "OFF",
            "/wsum mappins OFF must hide pins, dim toggle button & sync Settings")
          OS.MainWindow.HandleSlash("mappins")
          assert(OS.db.ui.showMapPins == true and WMP.pins[1]:IsShown() and b._on == true and b.icon:IsDesaturated() == false and sp.mapPinsBtn.text:GetText() == "ON",
            "/wsum mappins ON must show pins, restore toggle button & sync Settings")

          -- Clicking toggle button while MainWindow is hidden works cleanly without opening MainWindow
          OS.MainWindow.frame:Hide()
          b._scripts["OnClick"](b)
          assert(OS.db.ui.showMapPins == false and not OS.MainWindow.frame:IsShown() and not WMP.pins[1]:IsShown() and b._on == false,
            "Toggle click with hidden MainWindow must not open MainWindow")
          OS.MainWindow.ShowTab("settings")
          assert(sp.mapPinsBtn.text:GetText() == "OFF", "Settings must show OFF when opened after World Map toggle")

          -- Zero post-build SetBackdrop & zero :SetAlpha(0)
          assert(MockState.setBackdropCalls == bdAfterBuild,
            "WorldMap toggle & bidirectional sync must make 0 post-build SetBackdrop calls, delta=" .. tostring(MockState.setBackdropCalls - bdAfterBuild))
          assert(MockState.setAlphaZeroCalls == 0,
            "WorldMap toggle must make 0 SetAlpha(0) calls, got " .. tostring(MockState.setAlphaZeroCalls))
          assert(b:GetAlpha() == 1 and b.bg:GetAlpha() == 1 and b.icon:GetAlpha() == 1 and b.ring:GetAlpha() == 1 and b.hl:GetAlpha() == 1,
            "Toggle button and all child textures must keep alpha == 1")

          WMP.HideAll()
          WorldMapFrame = nil
        `,
          "17t-2 WildSummonsWorldMapToggle geometry, fallback/ScrollContainer anchor, strata sync, reparenting & bidirectional sync"
        );
        // Static invariant check: zero :SetAlpha(0) and zero SetBackdrop in UI/WorldMapPins.lua
        const wmpSrc = fs.readFileSync(path.join(ADDON_DIR, "UI", "WorldMapPins.lua"), "utf8");
        assert.equal(wmpSrc.includes(":SetAlpha(0)"), false, "UI/WorldMapPins.lua must contain zero :SetAlpha(0)");
        assert.equal(wmpSrc.includes("SetBackdrop("), false, "UI/WorldMapPins.lua must contain zero SetBackdrop(");

        // 3) 17t-3: Editable Thank-You Message & 464x436 Settings Card Geometry (0 overlap, bounds <= 436, Enter/FocusLost/SaveBtn, sanitize <=180, interpolation, focus preservation, blank/whitespace/||| resets & 255B macro)
        const L3 = createLuaState();
        runLua(
          L3,
          `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.ShowTab("settings")
          local sp = OS.MainWindow.panels.settings
          local card = sp._children[1]
          assert(card ~= nil and card:GetWidth() == 464 and card:GetHeight() == 436,
            "Settings card 'a' must be 464x436, got " .. tostring(card and card:GetWidth()) .. "x" .. tostring(card and card:GetHeight()))
          assert(sp.suGuildBtn == nil, "Deleted sp.suGuildBtn must remain nil")
          assert(sp.adTextBox == nil and sp.partyTextBox == nil and sp.riderThanksBox == nil and sp.driverThanksBox == nil,
            "Moved inline template EditBoxes must no longer exist on Settings panel")

          -- Verify all required named Settings widgets exist with expected sizes
          local namedChecks = {
            { "mapPinsBtn", sp.mapPinsBtn, 46, 17 },
            { "mapIconSizeBtn", sp.mapIconSizeBtn, 94, 17 },
            { "rulesetBtn", sp.rulesetBtn, 78, 20 },
            { "seatsModeBtn", sp.seatsModeBtn, 78, 20 },
            { "seatsBox", sp.seatsBox, 42, 20 },
            { "minShardsBox", sp.minShardsBox, 38, 20 },
            { "adCooldownBox", sp.adCooldownBox, 52, 20 },
            { "kwBox", sp.kwBox, 134, 20 },
            { "customMsgsBtn", sp.customMsgsBtn, 134, 22 },
            { "resizeHudsBtn", sp.resizeHudsBtn, 134, 22 },
            { "saveBtn", sp.saveBtn, 112, 24 },
            { "testModeBtn", sp.testModeBtn, 78, 20 },
          }
          for i = 1, #namedChecks do
            local c = namedChecks[i]
            assert(c[2] ~= nil and c[2]:GetWidth() == c[3] and c[2]:GetHeight() == c[4],
              "Settings widget " .. c[1] .. " must be " .. c[3] .. "x" .. c[4] .. ", got " .. tostring(c[2] and c[2]:GetWidth()) .. "x" .. tostring(c[2] and c[2]:GetHeight()))
          end

          -- Full geometry check across ALL 41 direct children of card 'a' (incl. Resize HUDs & Keybindings)
          local aL, aT = card:GetLeft(), card:GetTop()
          local rects, foundKeybindings, maxY = {}, false, 0
          for i = 1, #card._children do
            local ch = card._children[i]
            local x1 = ch:GetLeft() - aL
            local y1 = aT - ch:GetTop()
            local x2, y2
            if ch._type == "FontString" then
              local txt = ch:GetText() or ""
              if txt:find("Keybindings:", 1, true) then foundKeybindings = true end
              local rawX2 = ch:GetRight() - aL
              x2 = (rawX2 > x1) and rawX2 or (x1 + math.max(1, #txt) * 6)
              y2 = y1 + ((ch._fontObj == "GameFontNormal") and 13 or 11)
            else
              x2 = ch:GetRight() - aL
              y2 = aT - ch:GetBottom()
            end
            assert(x1 >= 0 and y1 >= 0 and x2 <= 464 and y2 <= 436,
              string.format("Settings widget #%d (%s '%s') out of 464x436 bounds: [%.1f,%.1f]-[%.1f,%.1f]",
                i, tostring(ch._type), tostring(ch:GetText()), x1, y1, x2, y2))
            if y2 > maxY then maxY = y2 end
            rects[#rects + 1] = { idx = i, kind = ch._type, txt = ch:GetText(), x1 = x1, y1 = y1, x2 = x2, y2 = y2 }
          end
          assert(#rects == 41, "Settings card 'a' must contain all 41 widgets, got " .. #rects)
          assert(foundKeybindings, "Keybindings FontString must be present inside Settings card 'a'")
          assert(maxY <= 436, "Settings card maxY must be <= 436, got " .. tostring(maxY))
          for i = 1, #rects do
            for j = i + 1, #rects do
              local r1, r2 = rects[i], rects[j]
              local ov = (r1.x1 < r2.x2 and r2.x1 < r1.x2 and r1.y1 < r2.y2 and r2.y1 < r1.y2)
              assert(not ov, string.format("Settings widget overlap between #%d (%s '%s' [%.1f,%.1f]-[%.1f,%.1f]) and #%d (%s '%s' [%.1f,%.1f]-[%.1f,%.1f])",
                r1.idx, r1.kind, r1.txt, r1.x1, r1.y1, r1.x2, r1.y2, r2.idx, r2.kind, r2.txt, r2.x1, r2.y1, r2.x2, r2.y2))
            end
          end

          -- Open Custom Messages modal via p.customMsgsBtn and verify thank-you EditBoxes
          sp.customMsgsBtn._scripts["OnClick"](sp.customMsgsBtn)
          local mm = OS.MainWindow.messagesModal
          assert(mm ~= nil and mm:IsShown(), "p.customMsgsBtn must open UI.messagesModal")

          -- Initial defaults shown in both EditBoxes
          assert(OS.DEFAULTS.rider.thanksText == "Thanks for the summon!")
          assert(OS.DEFAULTS.driver.thanksText == "Thanks for riding with WildSummons! Safe travels.")
          assert(mm.riderThanksBox:GetText() == OS.DEFAULTS.rider.thanksText, "riderThanksBox must initialize to default")
          assert(mm.driverThanksBox:GetText() == OS.DEFAULTS.driver.thanksText, "driverThanksBox must initialize to default")

          -- Save via OnEnterPressed (strips pipes, tildes, control chars, collapses whitespace)
          mm.riderThanksBox:SetFocus()
          mm.riderThanksBox:SetText("  Ty   {driver} for {dest} ({price})!|cffff0000~\\n\\t  ")
          mm.riderThanksBox._scripts["OnEnterPressed"](mm.riderThanksBox)
          assert(not mm.riderThanksBox:HasFocus(), "OnEnterPressed must clear focus")
          assert(OS.db.rider.thanksText == "Ty {driver} for {dest} ({price})! cffff0000",
            "Rider thanks Enter save/sanitize mismatch: " .. tostring(OS.db.rider.thanksText))
          assert(mm.riderThanksBox:GetText() == OS.db.rider.thanksText)

          -- Save via Focus-Loss (ClearFocus -> OnEditFocusLost)
          mm.driverThanksBox:SetFocus()
          mm.driverThanksBox:SetText("  Cheers   {rider} from {driver} at {dest} ({price})!~|  ")
          mm.driverThanksBox:ClearFocus()
          assert(OS.db.driver.thanksText == "Cheers {rider} from {driver} at {dest} ({price})!",
            "Driver thanks focus-loss save/sanitize mismatch: " .. tostring(OS.db.driver.thanksText))
          assert(mm.driverThanksBox:GetText() == OS.db.driver.thanksText)

          -- Save via mm.saveBtn + <=180 char truncation
          mm.riderThanksBox:SetText(string.rep("R", 220))
          mm.driverThanksBox:SetText(string.rep("D", 220))
          mm.saveBtn._scripts["OnClick"](mm.saveBtn)
          assert(#OS.db.rider.thanksText == 180 and OS.db.rider.thanksText == string.rep("R", 180),
            "mm.saveBtn must clamp riderThanksBox to <=180 chars, got " .. #OS.db.rider.thanksText)
          assert(#OS.db.driver.thanksText == 180 and OS.db.driver.thanksText == string.rep("D", 180),
            "mm.saveBtn must clamp driverThanksBox to <=180 chars, got " .. #OS.db.driver.thanksText)
          assert(mm.riderThanksBox:GetText() == OS.db.rider.thanksText and mm.driverThanksBox:GetText() == OS.db.driver.thanksText)

          -- UI.RefreshSettings() syncs unfocused modal boxes AND preserves in-focus drafts
          OS.db.rider.thanksText = "Synced Rider Msg"
          OS.db.driver.thanksText = "Synced Driver Msg"
          OS.MainWindow.RefreshSettings()
          assert(mm.riderThanksBox:GetText() == "Synced Rider Msg" and mm.driverThanksBox:GetText() == "Synced Driver Msg",
            "RefreshSettings must sync unfocused thank-you boxes in shown modal")

          mm.riderThanksBox:SetFocus()
          mm.riderThanksBox:SetText("In-focus rider draft")
          mm.driverThanksBox:SetFocus()
          mm.driverThanksBox:SetText("In-focus driver draft")
          OS.db.rider.thanksText = "External Rider Overwrite"
          OS.db.driver.thanksText = "External Driver Overwrite"
          OS.MainWindow.RefreshSettings()
          assert(mm.riderThanksBox:GetText() == "In-focus rider draft" and mm.driverThanksBox:GetText() == "In-focus driver draft",
            "RefreshSettings must preserve in-focus text in both thank-you boxes")
          mm.riderThanksBox:ClearFocus()
          mm.driverThanksBox:ClearFocus()
          assert(OS.db.rider.thanksText == "In-focus rider draft" and OS.db.driver.thanksText == "In-focus driver draft",
            "Focus-loss after draft must persist edited text")

          -- Blank / whitespace-only / ||| inputs reset to defaults via Enter, Focus-Loss, and mm.saveBtn
          local badInputs = { "", "   \\t  ", "|||", "~|~" }
          for _, bad in ipairs(badInputs) do
            mm.riderThanksBox:SetFocus()
            mm.riderThanksBox:SetText(bad)
            mm.riderThanksBox._scripts["OnEnterPressed"](mm.riderThanksBox)
            assert(OS.db.rider.thanksText == OS.DEFAULTS.rider.thanksText and mm.riderThanksBox:GetText() == OS.DEFAULTS.rider.thanksText,
              "Rider Enter with '" .. bad .. "' must reset to default")

            mm.driverThanksBox:SetFocus()
            mm.driverThanksBox:SetText(bad)
            mm.driverThanksBox:ClearFocus()
            assert(OS.db.driver.thanksText == OS.DEFAULTS.driver.thanksText and mm.driverThanksBox:GetText() == OS.DEFAULTS.driver.thanksText,
              "Driver focus-loss with '" .. bad .. "' must reset to default")

            mm.riderThanksBox:SetText(bad)
            mm.driverThanksBox:SetText(bad)
            mm.saveBtn._scripts["OnClick"](mm.saveBtn)
            assert(OS.db.rider.thanksText == OS.DEFAULTS.rider.thanksText and mm.riderThanksBox:GetText() == OS.DEFAULTS.rider.thanksText,
              "Rider saveBtn with '" .. bad .. "' must reset to default")
            assert(OS.db.driver.thanksText == OS.DEFAULTS.driver.thanksText and mm.driverThanksBox:GetText() == OS.DEFAULTS.driver.thanksText,
              "Driver saveBtn with '" .. bad .. "' must reset to default")
          end

          -- Direct DB corruption also displays defaults on RefreshSettings()
          OS.db.rider.thanksText = "|||"
          OS.db.driver.thanksText = "   "
          OS.MainWindow.RefreshSettings()
          assert(mm.riderThanksBox:GetText() == OS.DEFAULTS.rider.thanksText and mm.driverThanksBox:GetText() == OS.DEFAULTS.driver.thanksText,
            "RefreshSettings must show default text when DB contains blank/||| values")

          -- Rider.ThankAndLeave() interpolation ({driver}, {dest}, {price} incl. Free) & never-empty whisper on blank/|||/nil/secret/empty-placeholder
          local function runRiderThanks(tpl, isQr, price)
            OS.db.rider.autoThank = true
            OS.db.rider.thanksText = tpl
            MockState.sentChat = {}
            MockState.inGroup = false
            OS.Rider.active = {
              id = "RdThk1", driver = "Summon Lock", rawDriver = "Summon Lock",
              dest = "Orgrimmar", price = price or 25000, isQuickRide = isQr or false,
              stage = "paid", status = "accepted", thanked = false,
            }
            assert(OS.Rider.ThankAndLeave() == true and OS.Rider.active == nil)
            assert(#MockState.sentChat == 1 and MockState.sentChat[1].chatType == "WHISPER" and MockState.sentChat[1].chanId == "Summon Lock",
              "ThankAndLeave must emit 1 whisper to Summon Lock")
            return MockState.sentChat[1].msg
          end
          assert(runRiderThanks("Ty {driver} for {dest} ({price})!", false, 25000) == "Ty Summon Lock for Orgrimmar (2g 50s)!",
            "Rider ThankAndLeave must interpolate {driver}/{dest}/{price}")
          assert(runRiderThanks("Quick thanks {driver} at {dest} ({price})", true, 0) == "Quick thanks Summon Lock at Orgrimmar (Free)",
            "Rider ThankAndLeave Quick Ride 0c must interpolate {price} as Free")
          MockState.secretSet["SEC_RIDER_THANKS"] = true
          for _, bad in ipairs({ "", "   ", "|||", "{rider}", "SEC_RIDER_THANKS" }) do
            local got = runRiderThanks(bad, false, 25000)
            assert(got == OS.DEFAULTS.rider.thanksText and got ~= "",
              "Rider ThankAndLeave with '" .. tostring(bad) .. "' must emit default, got '" .. tostring(got) .. "'")
          end
          assert(runRiderThanks(nil, false, 25000) == OS.DEFAULTS.rider.thanksText, "Rider ThankAndLeave with nil must emit default")

          -- Driver NextButtonPlan() macro interpolation ({rider}, {driver}, {dest}, {price}), never-empty whisper on blank/|||/nil/secret & <=255B with intact /uninvite
          OS.Driver.Open("Kargath", 30000, 3, "ThanksTest")
          MockState.inGroup = true
          MockState.isLeader = true
          MockState.groupMembers = { { unit = "party1", name = "BobRider-Twisting Nether", connected = true } }
          OS.Driver.ScanRoster()
          local function driverMacroFor(tpl, price, isQr, rawName, cleanName)
            OS.db.driver.thanksText = tpl
            OS.Driver.queue = { {
              id = "DrThk1", rider = cleanName or "BobRider", rawRider = rawName or "BobRider-Twisting Nether",
              key = OS.Key(rawName or "BobRider-Twisting Nether"), adapterId = "native",
              price = price ~= nil and price or 30000, isQuickRide = isQr or false,
              stage = "paid", status = "accepted",
            } }
            local pl = OS.Driver.NextButtonPlan(nil)
            assert(pl.mode == "thanks", "Paid rider must produce thanks plan, got " .. tostring(pl.mode))
            assert(#pl.macro <= 255, "Driver thanks macro exceeded 255B: " .. #pl.macro)
            return pl.macro
          end

          local mInterp = driverMacroFor("Ty {rider} from {driver} at {dest} ({price})!", 30000, false)
          assert(mInterp:find("/w BobRider-TwistingNether Ty BobRider from Test Warlock at Kargath (3g)!", 1, true),
            "Driver macro must interpolate {rider}/{driver}/{dest}/{price}, got: " .. tostring(mInterp))
          assert(mInterp:find("/uninvite BobRider-TwistingNether", 1, true), "Driver macro must keep intact /uninvite")

          local mFree = driverMacroFor("Free ride {rider} ({price})!", 0, true)
          assert(mFree:find("/w BobRider-TwistingNether Free ride BobRider (Free)!", 1, true),
            "Driver Quick Ride 0c macro must interpolate {price} as Free, got: " .. tostring(mFree))

          MockState.secretSet["SEC_DRIVER_THANKS"] = true
          for _, bad in ipairs({ "", "   ", "|||", "SEC_DRIVER_THANKS" }) do
            local mBad = driverMacroFor(bad, 30000, false)
            assert(mBad:find("/w BobRider-TwistingNether " .. OS.DEFAULTS.driver.thanksText, 1, true),
              "Driver macro with '" .. tostring(bad) .. "' must emit default thanks, got: " .. tostring(mBad))
            assert(mBad:find("/uninvite BobRider-TwistingNether", 1, true), "Driver fallback macro must keep intact /uninvite")
          end
          local mNil = driverMacroFor(nil, 30000, false)
          assert(mNil:find("/w BobRider-TwistingNether " .. OS.DEFAULTS.driver.thanksText, 1, true) and mNil:find("/uninvite BobRider-TwistingNether", 1, true),
            "Driver macro with nil must emit default thanks and intact /uninvite")

          -- #1271: editing mm.driverThanksBox via Enter, Focus-Loss, and mm.saveBtn updates WildSummonsCastButton macrotext immediately
          OS.MainWindow.ShowTab("settings")
          if not mm:IsShown() then OS.MainWindow.ToggleMessagesModal() end
          OS.MainWindow.SyncCastButton()
          assert(OS.MainWindow.castBtn ~= nil, "WildSummonsCastButton must exist")
          mm.driverThanksBox:SetFocus()
          mm.driverThanksBox:SetText("Enter thanks {rider}!")
          mm.driverThanksBox._scripts["OnEnterPressed"](mm.driverThanksBox)
          assert(tostring(OS.MainWindow.castBtn:GetAttribute("macrotext")):find("/w BobRider-TwistingNether Enter thanks BobRider!", 1, true),
            "#1271 driverThanksBox Enter must immediately update castBtn macrotext, got: " .. tostring(OS.MainWindow.castBtn:GetAttribute("macrotext")))

          mm.driverThanksBox:SetFocus()
          mm.driverThanksBox:SetText("Blur thanks {rider}!")
          mm.driverThanksBox:ClearFocus()
          assert(tostring(OS.MainWindow.castBtn:GetAttribute("macrotext")):find("/w BobRider-TwistingNether Blur thanks BobRider!", 1, true),
            "#1271 driverThanksBox Focus-Loss must immediately update castBtn macrotext, got: " .. tostring(OS.MainWindow.castBtn:GetAttribute("macrotext")))

          mm.driverThanksBox:SetText("SaveBtn thanks {rider}!")
          mm.saveBtn._scripts["OnClick"](mm.saveBtn)
          assert(tostring(OS.MainWindow.castBtn:GetAttribute("macrotext")):find("/w BobRider-TwistingNether SaveBtn thanks BobRider!", 1, true),
            "#1271 mm.saveBtn must immediately update castBtn macrotext to latest driverThanksBox value, got: " .. tostring(OS.MainWindow.castBtn:GetAttribute("macrotext")))

          -- Extreme length: 180-char + 200-char thanksText & long rider name -> <=255B with non-empty whisper & intact /uninvite
          MockState.groupMembers = { { unit = "party1", name = "Superlongridername-Reallylongrealmname", connected = true } }
          OS.Driver.ScanRoster()
          for _, len in ipairs({ 180, 200 }) do
            local mLong = driverMacroFor(string.rep("X", len), 30000, false, "Superlongridername-Reallylongrealmname", "Superlongridername")
            assert(#mLong <= 255, "Long (" .. len .. ") thanks macro must stay <= 255B, got " .. #mLong)
            assert(mLong:find("/w Superlongridername-Reallylongrealmname X", 1, true), "Long thanks macro must keep non-empty whisper")
            assert(mLong:sub(-#"/uninvite Superlongridername-Reallylongrealmname") == "/uninvite Superlongridername-Reallylongrealmname",
              "Long thanks macro must keep intact trailing /uninvite, got: " .. tostring(mLong))
          end
          OS.Driver.Close()
        `,
          "17t-3 Settings 464x436 45-widget zero-overlap geometry, editable thank-you boxes, sanitization, interpolation & fallback"
        );
      });

      // 17u. Wave 2 P0/P1/P2 regressions across Slices A-D
      runSub("17u", () => {
        const makeForeverState = (pre = "") => createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2, Services = 4, SummonersUnion = 6, OpenSummonH = 7, WuberRideH = 8, WyftRideH = 9 }
          MockState.channelById = { [1] = "General", [2] = "Trade", [4] = "Services", [6] = "SummonersUnion", [7] = "OpenSummonH", [8] = "WuberRideH", [9] = "WyftRideH" }
          ${pre}
        `);
        const helper = `
          local function MkD(dest, price, st, slot, ver, f35)
            local f = {}
            for i = 1, 35 do f[i] = "" end
            f[1], f[2], f[3], f[4], f[5], f[6], f[7], f[8], f[9], f[10], f[11], f[13], f[16] =
              dest or "Orgrimmar", "1454", "452", "638", tostring(price ~= nil and price or 20000), "summon", st or "open", "1", "3", "H", ver or "2.9.31", "0", "1"
            f[27] = slot and tostring(slot) or ""
            f[29] = "A"
            f[32] = "A6939"
            if f35 then f[35] = f35 end
            return "D~1~" .. table.concat(f, "~")
          end
          local function CntSent(pfx, ct, tgtSub, kindPfx)
            local n, last = 0, nil
            for i = 1, #MockState.sentAddon do
              local m = MockState.sentAddon[i]
              local okT = true
              if tgtSub then
                local nm = type(m.target) == "number" and MockState.channelById[m.target] or tostring(m.target or "")
                okT = nm:lower() == tgtSub:lower()
              end
              if m.prefix == pfx and (not ct or m.chatType == ct) and okT and (not kindPfx or m.msg:sub(1, #kindPfx) == kindPfx) then
                n = n + 1; last = m
              end
            end
            return n, last
          end
          local function WhisperQTargets()
            local set, list = {}, {}
            for i = 1, #MockState.sentAddon do
              local m = MockState.sentAddon[i]
              if m.prefix == "WUBER" and m.chatType == "WHISPER" and m.msg:sub(1, 4) == "Q~1~" then
                local t = tostring(m.target or "")
                set[t:lower()] = (set[t:lower()] or 0) + 1
                list[#list + 1] = { target = t, msg = m.msg, time = m.time }
              end
            end
            return set, list
          end
        `;

        // 17u-1 (D-07): Driver.lua tonumber in UNIT_SPELLCAST_* (no nil _dq crash)
        const L1 = createLuaState();
        runLua(L1, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.db.driver.autoInvite = false
          OS.Driver.Open("Orgrimmar", 25000, 3, "D07")
          MockState.inGroup = true
          MockState.groupMembers = { { unit = "party1", name = "SpellRider", connected = true } }
          OS.Driver.ScanRoster()
          OS.Emit("RIDE_REQUEST", { id = "SpCast", rider = "SpellRider", rawRider = "SpellRider", adapterId = "native", dest = "Orgrimmar", price = 25000 })
          assert(#OS.Driver.queue == 1, "Expected queued rider for D-07")
          local e = OS.Driver.queue[1]
          OS.Driver.AcceptById(e.id)
          OS.Driver.ScanRoster()
          assert(e.stage == "joined", "Expected rider stage joined, got " .. tostring(e.stage))

          local err0 = #__OS_TEST_ERRORS
          OS.Driver.pendingSummonReqId = e.id
          OS.Driver.pendingSummonAt = MockState.time
          -- String spellID in a3 exercises _dq(a3) == 698
          OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "Cast-3-1234-0-0-698", "698")
          assert(#__OS_TEST_ERRORS == err0 and e.stage == "summoning" and OS.Driver.castingReqId == e.id,
            "D-07 UNIT_SPELLCAST_START with string spellID '698' must not crash and must enter summoning, got stage=" .. tostring(e.stage))

          -- String spell name + empty string a3 exercises _dq("") + _dq(name) + _bi(a2)
          OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_START", "player", "Ritual of Summoning", "")
          assert(#__OS_TEST_ERRORS == err0 and e.stage == "portal",
            "D-07 UNIT_SPELLCAST_CHANNEL_START with string args must advance to portal, got " .. tostring(e.stage))

          -- String spellID in a2 exercises _dq(a2) == 698
          OS.FireWowEvent("UNIT_SPELLCAST_INTERRUPTED", "player", "698", nil)
          assert(#__OS_TEST_ERRORS == err0 and OS.Driver.castingReqId == nil and e.stage == "joined",
            "D-07 UNIT_SPELLCAST_INTERRUPTED with string '698' must clear castingReqId and revert to joined")

          -- Non-summon string spellID ignored without error
          OS.FireWowEvent("UNIT_SPELLCAST_FAILED", "player", "Shadow Bolt", "686")
          assert(#__OS_TEST_ERRORS == err0 and OS.Driver.lastSummonFailAt == 0,
            "D-07 non-summon UNIT_SPELLCAST_FAILED must be ignored without error")

          -- Summon UNIT_SPELLCAST_FAILED with string spellID sets lastSummonFailAt
          OS.FireWowEvent("UNIT_SPELLCAST_FAILED", "player", "Cast-3-1234-0-0-698", "698")
          assert(#__OS_TEST_ERRORS == err0 and OS.Driver.lastSummonFailAt == MockState.time,
            "D-07 summon UNIT_SPELLCAST_FAILED with string '698' must record lastSummonFailAt")

          -- UNIT_SPELLCAST_CHANNEL_STOP with string args + secret guard
          OS.Driver.castingReqId = e.id
          e.stage = "summoning"
          OS.FireWowEvent("UNIT_SPELLCAST_CHANNEL_STOP", "player", "Ritual of Summoning", "698")
          assert(#__OS_TEST_ERRORS == err0 and OS.Driver.castingReqId == nil and e.stage == "joined",
            "D-07 UNIT_SPELLCAST_CHANNEL_STOP with string args must clear castingReqId cleanly")

          MockState.secretSet["SEC_SPELL"] = true
          OS.FireWowEvent("UNIT_SPELLCAST_START", "player", "SEC_SPELL", "SEC_SPELL")
          assert(#__OS_TEST_ERRORS == err0, "D-07 secret spell args must not error")
          OS.Driver.Close()
        `, "17u-1 D-07 Driver.lua tonumber in UNIT_SPELLCAST_* (no nil _dq crash)");

        // 17u-2 (D-01): Hyphenated Forever name "Jean-Luc Vane" preservation vs realmed "BobRider-TwistingNether"
        const L2a = makeForeverState(`MockState.playerName = "Jean-Luc Vane"`);
        runLua(L2a, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.PlayerRealm() == "", "Forever test state must be realmless")
          assert(OS.Key("Jean-Luc Vane") == "jean-luc vane",
            "D-01 realmless OS.Key must preserve space in hyphenated name, got " .. tostring(OS.Key("Jean-Luc Vane")))
          assert(OS.CompactTarget("Jean-Luc Vane", false) == "Jean-Luc Vane",
            "D-01 realmless CompactTarget(false) must preserve 'Jean-Luc Vane', got " .. tostring(OS.CompactTarget("Jean-Luc Vane", false)))
          assert(OS.CompactTarget("Jean-Luc Vane", true) == "Jean-Luc-Vane",
            "D-01 realmless CompactTarget(true) must convert spaces to '-' for /w, got " .. tostring(OS.CompactTarget("Jean-Luc Vane", true)))
          assert(OS.Key("Jean-Luc") == "jean-luc")
          assert(OS.IsSelf("Jean-Luc Vane") == true and OS.IsSelf("Jean-Luc") == false,
            "D-01 OS.IsSelf must match hyphenated Forever self 'Jean-Luc Vane' without falsely matching 'Jean-Luc'")
        `, "17u-2a D-01 realmless Forever hyphenated 'Jean-Luc Vane' preservation");

        const L2b = createLuaState(`MockState.realm = "EU-PvE"`);
        runLua(L2b, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.Key("BobRider-Twisting Nether") == "bobrider-twistingnether",
            "D-01 realmed OS.Key must compact realm tail spaces, got " .. tostring(OS.Key("BobRider-Twisting Nether")))
          assert(OS.Key("BobRider-TwistingNether") == "bobrider-twistingnether")
          assert(OS.CompactTarget("BobRider-Twisting Nether", false) == "BobRider-TwistingNether",
            "D-01 realmed CompactTarget(false) must compact realm tail, got " .. tostring(OS.CompactTarget("BobRider-Twisting Nether", false)))
          assert(OS.CompactTarget("BobRider-Twisting Nether", true) == "BobRider-TwistingNether")
          assert(OS.Key("CrossGuy-US PvP") == "crossguy-uspvp")
          MockState.realm = "Twisting Nether"
          assert(OS.Key("BobRider-TwistingNether") == "bobrider" and OS.CompactTarget("BobRider-Twisting Nether", false) == "BobRider",
            "D-01 same-realm stripping must remain intact")
        `, "17u-2b D-01 realmed 'BobRider-TwistingNether' compaction");

        // 17u-3 (A-04 / D-12): 20/20 disabled-slot ghost & sticky-slot MkCp()/MC() halt without infinite 4s leave thrash
        const L3a = createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2 }
          MockState.channelById = { [1] = "General", [2] = "Trade" }
          for i = 3, 18 do
            local nm = "FullChan" .. i
            MockState.channels[nm] = i
            MockState.channelById[i] = nm
          end
          MockState.channels["WuberLiftH"] = 19; MockState.channelById[19] = "WuberLiftH"
          MockState.channels["OpenSummonAmberH"] = 20; MockState.channelById[20] = "OpenSummonAmberH"
          MockState.disabledChannels["WuberLiftH"] = true
          MockState.disabledChannels["OpenSummonAmberH"] = true
          __leaveCounts = {}
          local _origLeave = LeaveChannelByName
          function LeaveChannelByName(nm)
            __leaveCounts[nm] = (__leaveCounts[nm] or 0) + 1
            if MockState.disabledChannels[nm] then return end
            return _origLeave(nm)
          end
        `);
        runLua(L3a, `
          local OS = WildSummons
          local wb, na = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("native")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.AdapterHost.SetEnabled("sumunion", false)
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(wb.ReachFacts().channelCapHit == true and wb.ReachFacts().needsManualJoin == true,
            "A-04 20/20 disabled-slot ghost must trigger Wuber MkCp() cleanly")
          assert(na.ReachFacts().channelCapHit == true and na.ReachFacts().needsManualJoin == true,
            "D-12 20/20 disabled-slot ghost must trigger Native MC() cleanly")
          assert((__leaveCounts["WuberLiftH"] or 0) == 0 and (__leaveCounts["OpenSummonAmberH"] or 0) == 0,
            "A-04/D-12 must skip disabled=true ghost slots (0 LeaveChannelByName calls), got wb=" ..
            tostring(__leaveCounts["WuberLiftH"]) .. " na=" .. tostring(__leaveCounts["OpenSummonAmberH"]))
          for i = 1, 6 do MockState.time = MockState.time + 4.5; OS.RunTickers() end
          assert((__leaveCounts["WuberLiftH"] or 0) == 0 and (__leaveCounts["OpenSummonAmberH"] or 0) == 0,
            "A-04/D-12 must NOT thrash LeaveChannelByName across 4s ticks on 20/20 disabled ghosts")
        `, "17u-3a A-04/D-12 20/20 disabled-slot ghost MkCp()/MC() halt without 4s leave thrash");

        const L3b = createLuaState(`
          MockState.realm = ""
          MockState.normalizedRealm = ""
          MockState.guid = "Player-6939-00001234"
          MockState.channels = { General = 1, Trade = 2 }
          MockState.channelById = { [1] = "General", [2] = "Trade" }
          for i = 3, 18 do
            local nm = "FullChan" .. i
            MockState.channels[nm] = i
            MockState.channelById[i] = nm
          end
          MockState.channels["WuberLiftH"] = 19; MockState.channelById[19] = "WuberLiftH"
          MockState.channels["OpenSummonAmberH"] = 20; MockState.channelById[20] = "OpenSummonAmberH"
          __leaveCounts = {}
          function LeaveChannelByName(nm)
            __leaveCounts[nm] = (__leaveCounts[nm] or 0) + 1
            -- Sticky ghost: server never removes channel on leave
          end
        `);
        runLua(L3b, `
          local OS = WildSummons
          local wb, na = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("native")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.AdapterHost.SetEnabled("sumunion", false)
          OS.FireWowEvent("PLAYER_LOGIN")
          -- Both adapters adopt their pre-joined non-disabled slot; refuse them so both try to rotate at 20/20
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "19. WuberLiftH", "", "", 0, 19, "WuberLiftH")
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", "20. OpenSummonAmberH", "", "", 0, 20, "OpenSummonAmberH")
          assert(__leaveCounts["WuberLiftH"] == 1 and __leaveCounts["OpenSummonAmberH"] == 1,
            "Refusal leaves sticky channel once before 20/20 rotation")
          -- First 4s rotation hits 20/20 -> LvOt/JS tries leaving sticky slot once & records 120s S.stkL/W.slL
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(__leaveCounts["WuberLiftH"] == 2 and __leaveCounts["OpenSummonAmberH"] == 2,
            "First 20/20 rotation attempt tries leaving sticky addon slot once, got wb=" ..
            tostring(__leaveCounts["WuberLiftH"]) .. " na=" .. tostring(__leaveCounts["OpenSummonAmberH"]))
          -- Next 4s retry sees 120s S.stkL/W.slL cooldown -> halts via MkCp()/MC() with 0 extra leaves
          for i = 1, 6 do MockState.time = MockState.time + 4.5; OS.RunTickers() end
          assert(wb.ReachFacts().channelCapHit == true and na.ReachFacts().channelCapHit == true,
            "A-04/D-12 sticky-slot 120s cooldown must halt via MkCp()/MC() instead of looping")
          assert(__leaveCounts["WuberLiftH"] == 2 and __leaveCounts["OpenSummonAmberH"] == 2,
            "A-04/D-12 must halt with 0 further leaves across 6x 4.5s ticks, got wb=" ..
            tostring(__leaveCounts["WuberLiftH"]) .. " na=" .. tostring(__leaveCounts["OpenSummonAmberH"]))
        `, "17u-3b A-04/D-12 20/20 sticky-slot 120s cooldown halts at 1 leave via MkCp()/MC()");

        // 17u-4 (A-05): Forever syncListOnJoin InvalidChannel(7) immunity (S.jAsk)
        const L4 = makeForeverState(`
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
        `);
        runLua(L4, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("PLAYER_LOGIN")
          -- JnSl(1) joined WuberRideH synchronously & armed S.jAsk["wuberrideh"] + 3s S.tF ping
          assert(wb.ActiveChannelName() == "WuberRideH" and MockState.channels["WuberRideH"] ~= nil)
          local rid = MockState.channels["WuberRideH"]

          -- Fire InvalidChannel(7) at +3.1s (< JG=4s): S.jAsk immunity preserves WuberRideH & resets S.pS
          MockState.sendAddonResult = 7
          MockState.time = MockState.time + 3.1
          OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH" and MockState.channels["WuberRideH"] == rid,
            "A-05 InvalidChannel(7) within <4s S.jAsk window must NOT leave or blacklist WuberRideH, got " .. tostring(wb.ActiveChannelName()))

          -- YOU_JOINED clears S.jAsk and retries Ping cleanly once channel is ready
          MockState.sendAddonResult = 0
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", rid .. ". WuberRideH", "", "", 0, rid, "WuberRideH")
          assert(CntSent("WUBER", "CHANNEL", "WuberRideH", "Q~1~") == 1,
            "A-05 YOU_JOINED after S.jAsk InvalidChannel(7) must clear S.jAsk and retry channel Q")

          -- S.nx syncListOnJoin InvalidChannel(7) immunity: lock WuberRideH -> M.sn joins WuberLiftH while result==7 -> stays in S.nx, retries M.cq on YOU_JOINED
          MockState.sendAddonResult = 7
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "A05 Lock", "", "", rid, rid .. ". WuberRideH")
          MockState.time = MockState.time + 1.0; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH" and MockState.channels["WuberLiftH"] ~= nil,
            "A-05 S.nx InvalidChannel(7) within S.jAsk must keep WuberLiftH in S.nx without M.fn skip/leave, got " .. tostring(wb.ReachFacts().nextChannel))
          local lid = MockState.channels["WuberLiftH"]
          MockState.sendAddonResult = 0
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", lid .. ". WuberLiftH", "", "", 0, lid, "WuberLiftH")
          assert(CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~") == 1,
            "A-05 YOU_JOINED on S.nx after InvalidChannel(7) must retry M.cq cold Q")

          -- After S.jAsk expires (>4s & cleared), InvalidChannel(7) on unlocked primary DOES advance normally
          OS.AdapterHost.SetEnabled("wuber", false)
          MockState.channels["WuberRideH"] = nil; MockState.channelById[rid] = nil
          MockState.channels["WuberLiftH"] = nil; MockState.channelById[lid] = nil
          OS.AdapterHost.SetEnabled("wuber", true)
          assert(wb.ActiveChannelName() == "WuberRideH")
          MockState.time = MockState.time + 5; OS.RunTickers() -- past JG=4s
          MockState.sendAddonResult = 7
          wb:Ping()
          MockState.sendAddonResult = 0
          assert(MockState.channels["WuberRideH"] == nil,
            "A-05 InvalidChannel(7) after S.jAsk expires must still leave & advance unlocked slot")
        `, "17u-4 A-05 Forever syncListOnJoin InvalidChannel(7) S.jAsk immunity & YOU_JOINED retry");

        // 17u-5 (A-01 / A-02 / A-03): S.nP / S.pJn / ActI wedges & combat S.tNx deferral
        const L5a = makeForeverState();
        runLua(L5a, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("PLAYER_LOGIN")

          -- A-01(1): missed YOU_JOINED while Ci(nn)>0 -> S.tNx adopts S.nP into S.nx & sends cold Q
          local origJoin = JoinTemporaryChannel
          function JoinTemporaryChannel(nm) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = nm end
          function JoinChannelByName(nm) JoinTemporaryChannel(nm) end
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "A01 Lock", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 0.5; OS.RunTickers() -- queues async S.nP = WuberLiftH
          assert(wb.ReachFacts().nextChannel == "", "Pending S.nP must not yet appear as S.nx")
          MockState.channels["WuberLiftH"] = 14; MockState.channelById[14] = "WuberLiftH"
          MockState.sentAddon = {}
          MockState.time = MockState.time + 4.2; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH" and MockState.channels["WuberLiftH"] == 14,
            "A-01 S.tNx must adopt Ci(nn)>0 into S.nx instead of falsely refusing, got " .. tostring(wb.ReachFacts().nextChannel))
          assert(CntSent("WUBER", "CHANNEL", "WuberLiftH", "Q~1~") == 1, "A-01 S.tNx adoption must send 1 cold Q")

          -- A-03: ActI() taking S.nx into S.ch must call ClrNx() so S.nx ~= S.ch
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
          wb:Ping() -- S.ch missing -> ActI() falls back to FJ(true) -> adopts WuberLiftH and clears S.nx
          assert(wb.ActiveChannelName() == "WuberLiftH" and wb.ReachFacts().nextChannel == "",
            "A-03 ActI() taking S.nx into S.ch must clear S.nx, got ch=" .. tostring(wb.ActiveChannelName()) .. " nx=" .. tostring(wb.ReachFacts().nextChannel))
          JoinTemporaryChannel = origJoin; JoinChannelByName = origJoin
        `, "17u-5a A-01 S.tNx adoption of Ci(nn)>0 & A-03 ActI() ClrNx()");

        const L5b = makeForeverState();
        runLua(L5b, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("PLAYER_LOGIN")

          -- A-01(2): S.tNx firing in combat defers WITHOUT skipping/blacklisting WuberLiftH
          local origJoin = JoinTemporaryChannel
          function JoinTemporaryChannel(nm) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = nm end
          function JoinChannelByName(nm) JoinTemporaryChannel(nm) end
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "A01Cb Lock", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 0.5; OS.RunTickers() -- S.nP = WuberLiftH armed
          MockState.combat = true
          MockState.time = MockState.time + 4.2; OS.RunTickers() -- S.tNx fires in combat -> defer, NO skip
          MockState.combat = false
          JoinTemporaryChannel = origJoin; JoinChannelByName = origJoin
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")
          MockState.time = MockState.time + 4.2; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH",
            "A-01 combat S.tNx deferral must NOT skip WuberLiftH (must join WuberLiftH after combat), got " .. tostring(wb.ReachFacts().nextChannel))
        `, "17u-5b A-01 combat S.tNx deferral without false refusal");

        const L5c = makeForeverState();
        runLua(L5c, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("PLAYER_LOGIN")

          -- A-02(1): LkLv clears wedged S.pJn/S.pL so passive S.nx proceeds cleanly
          local origJoin = JoinTemporaryChannel
          function JoinTemporaryChannel(nm) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = nm end
          function JoinChannelByName(nm) JoinTemporaryChannel(nm) end
          -- 3 whisper Z votes for slot #6 trigger SwSl(6) -> async ArmP sets S.pJn = WuberRouteH
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~6~f~Orgrimmar~~01AAPjnV1", "WHISPER", "PjnP1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~6~f~Orgrimmar~~01AAPjnV2", "WHISPER", "PjnP2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~6~f~Orgrimmar~~01AAPjnV3", "WHISPER", "PjnP3")
          -- Before 4s timeout, peer D locks WuberRideH -> LkLv must clear S.pJn & allow S.nx join
          JoinTemporaryChannel = origJoin; JoinChannelByName = origJoin
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "A02 Lock", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wb.ReachFacts().locked == true and wb.ActiveChannelName() == "WuberRideH" and wb.ReachFacts().nextChannel == "WuberRouteH",
            "A-02 LkLv must clear S.pJn so passive S.nx joins voted WuberRouteH, got ch=" .. tostring(wb.ActiveChannelName()) .. " nx=" .. tostring(wb.ReachFacts().nextChannel))

          -- A-02(2): ArmP timeout in combat clears S.pJn before returning on IsCB()
          OS.AdapterHost.SetEnabled("wuber", false)
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
          MockState.channels["WuberLiftH"] = nil
          for id, nm in pairs(MockState.channelById) do if nm == "WuberLiftH" then MockState.channelById[id] = nil end end
          function JoinTemporaryChannel(nm) MockState.joinedAttempts[#MockState.joinedAttempts + 1] = nm end
          function JoinChannelByName(nm) JoinTemporaryChannel(nm) end
          OS.AdapterHost.SetEnabled("wuber", true) -- JnSl(1) -> ArmP sets S.pJn = WuberRideH
          MockState.combat = true
          MockState.time = MockState.time + 4.2; OS.RunTickers() -- ArmP fires in combat -> clears S.pJn, sets defW
          MockState.combat = false
          JoinTemporaryChannel = origJoin; JoinChannelByName = origJoin
          OS.FireWowEvent("PLAYER_REGEN_ENABLED") -- ResD -> JnPg joins WuberRideH
          assert(wb.ActiveChannelName() == "WuberRideH" and MockState.channels["WuberRideH"] ~= nil,
            "A-02 ArmP combat exit must recover cleanly onto WuberRideH")
          local rid2 = MockState.channels["WuberRideH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "CHANNEL", "A02 Lock2", "", "", rid2, rid2 .. ". WuberRideH")
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wb.ReachFacts().nextChannel == "WuberLiftH",
            "A-02 cleared S.pJn must allow passive S.nx after combat recovery, got " .. tostring(wb.ReachFacts().nextChannel))
        `, "17u-5c A-02 S.pJn cleared in LkLv & ArmP combat timeout");

        // 17u-6 (A-08 / A-09): OwnN co-residency R/Q delivery & Wyft @tag expiry/secret guard
        const L6a = makeForeverState();
        runLua(L6a, helper + `
          local OS = WildSummons
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.db.driver.autoInvite = false

          -- A-08(S2A): Wyft addon loaded, Wuber active, Driver open at 2g -> R & Q delivered to Wuber
          Wyft = { ChannelStatus = function() return { live = "WyftRideH", joined = true } end }
          assert(wy.IsConflictLoaded() == true and wb.IsConflictLoaded() == false)
          OS.Driver.Open("Orgrimmar", 20000, 3, "S2A")
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "R~1~AbCdEf~Orgrimmar~20000~0~0~2.9.31", "WHISPER", "S2ARider")
          assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].adapterId == "wuber" and OS.Driver.queue[1].id == "AbCdEf",
            "A-08 S2A: Wuber R~ >=1g must be delivered when Wyft addon is co-resident")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "WHISPER", "S2AQPeer")
          assert(CntSent("WUBER", "WHISPER", "S2AQPeer", "D~1~") == 1,
            "A-08 S2A: Wuber whisper Q~ must receive D reply when Wyft addon is co-resident")
          OS.Driver.Close()
          Wyft = nil

          -- A-08(S1C + 17a guardrail): Wuber addon loaded, Wyft active, Driver open at 0c -> 0c R & Q delivered to Wyft; >=1g R still dropped!
          Wuber = { ChannelStatus = function() return { live = "WuberRideH", joined = true } end }
          assert(wb.IsConflictLoaded() == true and wy.IsConflictLoaded() == false)
          OS.Driver.Open("Orgrimmar", 0, 3, "S1C")
          MockState.sentAddon = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "R~1~WyFree~Orgrimmar~0~0~0~2.9.31", "WHISPER", "S1CRider")
          assert(#OS.Driver.queue == 1 and OS.Driver.queue[1].adapterId == "wyft" and OS.Driver.queue[1].id == "WyFree",
            "A-08 S1C: Wyft 0c R~ must be delivered when Wuber addon is co-resident")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "WHISPER", "S1CQPeer")
          assert(CntSent("WUBER", "WHISPER", "S1CQPeer", "D~1~") == 1,
            "A-08 S1C: Wyft whisper Q~ must receive D reply when Wuber addon is co-resident")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "R~1~PaidNo~Orgrimmar~50000~0~0~2.9.31", "WHISPER", "PaidRider")
          assert(#OS.Driver.queue == 1, "A-08 17a guardrail: >=1g R~ must still drop on Wyft when Wuber addon is loaded")
          OS.Driver.Close()
          Wuber = nil
        `, "17u-6a A-08 OwnN co-residency R/Q delivery (S2A & S1C) + 17a guardrail");

        const L6b = makeForeverState();
        runLua(L6b, helper + `
          local OS = WildSummons
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")

          -- A-09: Wyft @tag expires after 30s -> must NOT leak into Wuber (or Wyft)
          OS.ChannelOutbox.Reset(); MockState.sentAddon = {}
          wy:Ping()
          local _, wyQm = CntSent("WUBER", "CHANNEL", "WyftRideH", "Q~1~")
          local wyTag = OS.Split(wyQm.msg, "~")[10]
          assert(type(wyTag) == "string" and #wyTag == 4)
          MockState.time = MockState.time + 35
          local wbRx0, wyRx0 = wb:Stats().rx, wy:Stats().rx
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~Orgrimmar~@" .. wyTag .. "~01AAExpiredTagDrv", "WHISPER", "ExpTagPeer")
          assert(wb:Stats().rx == wbRx0 and wy:Stats().rx == wyRx0,
            "A-09 expired Wyft @tag Z must NOT leak into Wuber or Wyft, got wb=" .. (wb:Stats().rx - wbRx0) .. " wy=" .. (wy:Stats().rx - wyRx0))

          -- A-09: B._wd secret guard (no error, returns false)
          MockState.secretSet["SEC_TAG"] = true
          MockState.secretSet["SEC_SK"] = true
          local err0 = #__OS_TEST_ERRORS
          assert(wb._wd("peer", "SEC_TAG") == false and wb._wd("SEC_SK", "@abcd") == false and wy._wd("SEC_SK", nil) == false,
            "A-09 B._wd must reject secret tg/sk and return false")
          assert(#__OS_TEST_ERRORS == err0)
        `, "17u-6b A-09 Wyft @tag expiry no-leak & B._wd secret guard");

        // 17u-7 (A-18): M.tq() non-starvation under 16/min backlog
        const L7 = makeForeverState();
        runLua(L7, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.MainWindow.Create(); OS.MainWindow.frame:Show()

          -- Seed open 2.9.31 driver so M.tq() has an eligible target, settle passive S.nx
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1, "2.9.31"), "CHANNEL", "TqStarveDrv", "", "", 8, "8. WuberRideH")
          MockState.time = MockState.time + 5; OS.RunTickers()

          -- Advance past initial 45s window and saturate S.wdQ with 25 gossip names
          MockState.time = MockState.time + 50
          local sentTimes = {}
          local origSend = C_ChatInfo.SendAddonMessage
          C_ChatInfo.SendAddonMessage = function(p, m, ct, t)
            if p == "WUBER" and ct == "WHISPER" and m:sub(1, 4) == "Q~1~" then
              sentTimes[#sentTimes + 1] = MockState.time
            end
            return origSend(p, m, ct, t)
          end
          MockState.sentAddon = {}
          MockState.combat = true
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~St01~St02~St03~St04~St05~St06~St07~St08", "WHISPER", "KSt1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~St09~St10~St11~St12~St13~St14~St15~St16", "WHISPER", "KSt2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~St17~St18~St19~St20~St21~St22~St23~St24", "WHISPER", "KSt3")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~St25~St26~St27~St28~St29~St30~St31~St32", "WHISPER", "KSt4")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~St33~St34~St35~St36~St37~St38~St39~St40", "WHISPER", "KSt5")
          MockState.combat = false
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")

          -- Drain across 2 minutes under continuous backlog
          for step = 1, 130 do
            MockState.time = MockState.time + 1.05
            OS.RunTickers()
          end
          local tqCount = 0
          for i = 1, #MockState.sentAddon do
            local m = MockState.sentAddon[i]
            if m.prefix == "WUBER" and m.chatType == "WHISPER" and m.target == "TqStarveDrv" and m.msg:sub(1, 4) == "Q~1~" then
              if OS.Split(m.msg, "~")[7] == "l" then tqCount = tqCount + 1 end
            end
          end
          assert(tqCount >= 2, "A-18 M.tq() must NOT starve under 16/min gossip backlog (expected >=2 table Qs in 135s, got " .. tqCount .. ")")

          -- Strict sliding 60s whisper cap <= 16/min preserved
          local peakPerMin = 0
          for i = 1, #sentTimes do
            local c = 0
            for j = i, #sentTimes do
              if sentTimes[j] - sentTimes[i] < 60 then c = c + 1 else break end
            end
            if c > peakPerMin then peakPerMin = c end
          end
          assert(peakPerMin <= 16, "A-18 sliding 60s whisper cap must stay <=16/min, got " .. peakPerMin)
        `, "17u-7 A-18 M.tq() non-starvation under 16/min backlog & strict <=16/min cap");

        // 17u-8 (A-19): M.ka() promotion of buried queue entry & <=660s window
        const L8 = makeForeverState();
        runLua(L8, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.MainWindow.Create(); OS.MainWindow.frame:Show()

          local t0 = MockState.time
          -- Whisper-only busy driver (won't be picked by M.tq()) & older expired driver
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "ExpiredKa")
          MockState.time = t0 + 40
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "WHISPER", "BuriedKa")
          -- Lock WuberRideH with busy channel peer so no echo-walk/M.tq interferes
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "busy", 1), "CHANNEL", "KaLockBusy", "", "", 8, "8. WuberRideH")
          MockState.time = t0 + 45; OS.RunTickers()

          -- At t0+665: ExpiredKa age=665 (>660 -> dropped), BuriedKa age=625 (in 600..660!)
          -- Bury BuriedKa behind 8 gossip entries as a non-ka kL entry in S.wdQ while combat pauses PumpWD
          MockState.time = t0 + 665
          MockState.combat = true
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Bg01~Bg02~Bg03~Bg04~Bg05~Bg06~Bg07~Bg08", "WHISPER", "KBg")
          -- Seed wuberKnownDrivers with BuriedKa so WhisperDiscoveryRound(true) appends BuriedKa at tail (non-ka)
          OS.db.stats.wuberKnownDrivers = {
            buriedka = { name = "BuriedKa", rawName = "BuriedKa", ts = MockState.epoch, ruleset = OS.DetectRuleset(), faction = "H" },
          }
          assert(wb:WhisperDiscoveryRound(true) == 1, "BuriedKa must enter S.wdQ tail as non-ka kL entry")
          OS.db.stats.wuberKnownDrivers = {}

          -- Unpause combat and trigger OS.Every(15) at t0+680 (BuriedKa age=640 <= 660, ExpiredKa age=680 > 660)
          MockState.combat = false
          MockState.sentAddon = {}
          MockState.time = t0 + 680; OS.RunTickers()
          local _, kList = WhisperQTargets()
          assert(#kList >= 1 and kList[1].target == "BuriedKa",
            "A-19 M.ka() must promote buried BuriedKa (age=640 in 540..660s) to Q[1] ahead of gossip, got " .. tostring(kList[1] and kList[1].target))
          -- Verify ExpiredKa (>660s) was NOT kept alive
          for i = 1, 10 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          local kSet = WhisperQTargets()
          assert(kSet["expiredka"] == nil, "A-19 driver >660s old must NOT be pinged by M.ka()")
        `, "17u-8 A-19 M.ka() 540..660s window & promotion of buried non-ka Q entry");

        // 17u-9 (A-21 / A-22 / D-13): quiet-realm own-echo anchor + #1 recovery consensus (>=3 non-lock) + M.rc(IsBc()) + solo-driver D echo persist
        const L9a = makeForeverState();
        runLua(L9a, helper + `
          local OS = WildSummons
          local wb, na = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("native")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(wb.ActiveChannelName() == "WuberRideH" and na.ActiveChannelName() == "OpenSummonH")

          -- A-21 & D-13: own Q echo anchors quiet-realm rider on #1 past 10s ArmE/AE timer
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.6.5~aBcD", "CHANNEL", "Test Warlock", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~H~0.4.3", "CHANNEL", "Test Warlock", "", "", 7, "7. OpenSummonH")
          MockState.time = MockState.time + 15; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberRideH" and MockState.channels["WuberRideH"] ~= nil,
            "A-21 own echo must anchor quiet-realm Wuber rider on #1, got " .. tostring(wb.ActiveChannelName()))
          assert(na.ActiveChannelName() == "OpenSummonH" and MockState.channels["OpenSummonH"] ~= nil,
            "D-13 own echo must anchor quiet-realm Native rider on #1, got " .. tostring(na.ActiveChannelName()))

          -- A-22(c): solo driver D echo persists wuberLiveChannel after >=60s
          OS.Driver.Open("Orgrimmar", 25000, 3, "SoloPersist")
          MockState.epoch = MockState.epoch + 65
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 25000, "open", 1), "CHANNEL", "Test Warlock", "", "", 8, "8. WuberRideH")
          local ldb = OS.db.stats.wuberLiveChannel and OS.db.stats.wuberLiveChannel["EU-PvE|H"]
          assert(ldb ~= nil and ldb.name == "WuberRideH" and ldb.slot == 1,
            "A-22(c) solo driver D echo must persist wuberLiveChannel on #1")
          OS.Driver.Close()
        `, "17u-9a A-21/D-13 quiet-realm own-echo anchor & A-22(c) solo-driver persist");

        const L9b = makeForeverState(`
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
          WildSummonsDB = { schemaVersion = 2, stats = { wuberRefusedChannels = { ["EU-PvE|H"] = { wuberrideh = 1735500000 - 120 } } } }
        `);
        runLua(L9b, helper + `
          local OS = WildSummons
          local wb = OS.AdapterHost.Get("wuber")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("PLAYER_LOGIN")

          -- A-22(a): M.rc(IsBc()) must NOT poison #1 for riders despite persisted refusal
          assert(wb.ActiveChannelName() == "WuberRideH" and MockState.channels["WuberRideH"] ~= nil,
            "A-22(a) M.rc(false) must NOT poison #1 for riders, got " .. tostring(wb.ActiveChannelName()))

          -- A-22(b): Walk off #1 on silence (non-lock skip), lock #2 WuberLiftH (1 peer), then 3 whisper votes for #1 recover back to #1
          MockState.time = MockState.time + 10.5; OS.RunTickers() -- ArmE silent walk off #1 (non-lock skip)
          MockState.time = MockState.time + 4.5; OS.RunTickers()  -- joins #2 WuberLiftH
          assert(wb.ActiveChannelName() == "WuberLiftH", "Expected silent walk to #2 WuberLiftH, got " .. tostring(wb.ActiveChannelName()))
          local l2Id = MockState.channels["WuberLiftH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 2), "CHANNEL", "L2SoloPeer", "", "", l2Id, l2Id .. ". WuberLiftH")
          assert(wb.ReachFacts().locked == true and wb.ActiveChannelName() == "WuberLiftH")
          MockState.time = MockState.time + 4.5 -- clear 4s join throttle so SwSl(1) fires synchronously
          -- 3 distinct whisper drivers reporting slot #1 clear non-lock skip & switch back to #1
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "WHISPER", "RecVote1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "WHISPER", "RecVote2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "WHISPER", "RecVote3")
          assert(wb.ActiveChannelName() == "WuberRideH",
            "A-22(b) >=3 non-lock #1 votes must recover stranded rider from #2 back to #1, got " .. tostring(wb.ActiveChannelName()))

          -- Guardrail: lock-skipped #1 (WRONG_PASSWORD) must NOT be overridden by 3 votes
          local r1Id = MockState.channels["WuberRideH"]
          OS.FireWowEvent("CHAT_MSG_CHANNEL_NOTICE", "WRONG_PASSWORD", "", "", r1Id .. ". WuberRideH", "", "", 0, r1Id, "WuberRideH")
          MockState.time = MockState.time + 4.5; OS.RunTickers()
          assert(wb.ActiveChannelName() == "WuberLiftH")
          local l2b = MockState.channels["WuberLiftH"]
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 2), "CHANNEL", "L2LockPeer", "", "", l2b, l2b .. ". WuberLiftH")
          MockState.time = MockState.time + 4.5
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "WHISPER", "LockVote1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "WHISPER", "LockVote2")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1), "WHISPER", "LockVote3")
          assert(wb.ActiveChannelName() == "WuberLiftH",
            "A-22(b) password-locked #1 must NOT be recovered by 3 votes, got " .. tostring(wb.ActiveChannelName()))
        `, "17u-9b A-22(a)/(b) M.rc(IsBc()) & >=3 non-lock #1 consensus recovery");

        // 17u-10 (A-38): EnqG OS.IsSelf & hostile target token rejection
        const L10 = makeForeverState(`MockState.playerName = "Test Warlock"`);
        runLua(L10, helper + `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("PLAYER_LOGIN")
          MockState.sentAddon = {}
          -- Self (exact & hyphenated) + hostile tokens + 2 valid names (GoodDrv, Jean-Luc)
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER",
            "K~1~Test Warlock~Test-Warlock~Bad|Pipe~A~12345~Bad/Slash~Bad[Brk]~GoodDrv",
            "WHISPER", "KHostile1")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER",
            "K~1~" .. string.rep("Z", 61) .. "~Bad;Semi~Bad$Dol~Bad\\nLine~Bad:Col~Jean-Luc",
            "WHISPER", "KHostile2")
          for i = 1, 6 do MockState.time = MockState.time + 1.1; OS.RunTickers() end
          local wSet, wList = WhisperQTargets()
          assert(#wList == 2 and wSet["gooddrv"] == 1 and wSet["jean-luc"] == 1,
            "A-38 EnqG must reject OS.IsSelf variants & hostile tokens while allowing GoodDrv & Jean-Luc, got n=" .. #wList)
          for _, bad in ipairs({"test warlock", "test-warlock", "bad|pipe", "a", "12345", "bad/slash", "bad[brk]", "bad;semi", "bad$dol"}) do
            assert(wSet[bad] == nil, "A-38 must reject " .. bad)
          end
        `, "17u-10 A-38 EnqG OS.IsSelf & hostile target token rejection");

        // 17u-11 (B-01 / B-02 / B-03): WorldMapPins combat guard + maximized strata + OpenMap viewport scale
        const L11 = createLuaState();
        runLua(L11, `
          local OS = WildSummons
          local WMP = OS.WorldMapPins
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")

          local map = CreateFrame("Frame", "WorldMapFrame", UIParent)
          map:SetFrameStrata("MEDIUM")
          local sc = CreateFrame("Frame", nil, map)
          sc:SetSize(1000, 500)
          sc._left, sc._bottom, sc._right, sc._top = 100, 0, 1100, 500
          function sc:GetEffectiveScale() return 1.0 end
          local child = CreateFrame("Frame", nil, sc)
          child:SetSize(1000, 500)
          sc.Child = child
          map.ScrollContainer = sc
          map.GetMapID = function() return 1454 end
          function map:Maximize() self:SetFrameStrata("FULLSCREEN") end
          function map:Minimize() self:SetFrameStrata("MEDIUM") end
          map:Show()
          WorldMapFrame = map

          OS.AdapterHost.ClearSightings()
          OS.AdapterHost.ReportDriver("native", { name = "MapPin Drv", dest = "Orgrimmar", mapID = 1454, x = 0.50, y = 0.40, price = 25000, state = "open", seats = 3, faction = "H" })

          -- B-01: Combat lockdown guards prevent CreateFrame/SetParent/SetFrameStrata & recover on PLAYER_REGEN_ENABLED
          local cfCalls = 0
          local origCF = CreateFrame
          CreateFrame = function(...) cfCalls = cfCalls + 1; return origCF(...) end
          MockState.combat = true
          WMP.SyncToggleBtn()
          WMP.Refresh()
          assert(cfCalls == 0 and WMP._pendCombat == true and WMP.toggleBtn == nil and #WMP.pins == 0,
            "B-01 combat guard must defer frame creation (0 CreateFrame calls, _pendCombat=true), got cf=" .. cfCalls)
          CreateFrame = origCF

          MockState.combat = false
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")
          assert(WMP._pendCombat == nil and WMP.toggleBtn ~= nil and WMP.toggleBtn:IsShown() and WMP.pins[1] and WMP.pins[1]:IsShown(),
            "B-01 PLAYER_REGEN_ENABLED must recover toggle button and pins cleanly")

          -- B-01: ShowPopover in combat defers without creating popover
          MockState.combat = true
          WMP.ShowPopover(WMP.pins[1])
          assert(WMP.popover == nil and WMP._pendCombat == true, "B-01 ShowPopover in combat must not create popover")
          MockState.combat = false
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")

          -- B-02: Maximize/Minimize hooks sync toggle, pin & popover strata (FULLSCREEN / FULLSCREEN_DIALOG / HIGH / DIALOG)
          map:Maximize()
          assert(WMP.toggleBtn:GetFrameStrata() == "FULLSCREEN" and WMP.pins[1]:GetFrameStrata() == "FULLSCREEN",
            "B-02 Maximize must raise toggle & pin strata to FULLSCREEN, got t=" .. tostring(WMP.toggleBtn:GetFrameStrata()) .. " p=" .. tostring(WMP.pins[1]:GetFrameStrata()))
          WMP.ShowPopover(WMP.pins[1])
          assert(WMP.popover and WMP.popover:IsShown() and WMP.popover:GetFrameStrata() == "FULLSCREEN_DIALOG" and WMP.popover:GetFrameLevel() == 9100,
            "B-02 Maximized popover must use FULLSCREEN_DIALOG strata & level 9100, got " .. tostring(WMP.popover and WMP.popover:GetFrameStrata()))
          map:Minimize()
          assert(WMP.toggleBtn:GetFrameStrata() == "HIGH" and WMP.pins[1]:GetFrameStrata() == "HIGH" and WMP.popover:GetFrameStrata() == "DIALOG",
            "B-02 Minimize must restore HIGH toggle/pin and DIALOG popover strata")

          -- B-03: OpenMap smooth-zoom effective-scale conversion in IsPinInViewport
          sc._left, sc._bottom, sc._right, sc._top = 100, 100, 500, 400
          local pin = WMP.pins[1]
          function pin:GetEffectiveScale() return 0.5 end
          function pin:GetCenter() return 600, 400 end -- 600*0.5=300 in [100,500], 400*0.5=200 in [100,400] (raw 600 > 500!)
          WMP.RescalePins()
          WMP.Refresh()
          assert(WMP.popover:IsShown() == true,
            "B-03 IsPinInViewport must scale pin center by pinScale/scScale so visible zoomed pin keeps popover open")
          function pin:GetCenter() return 1200, 400 end -- 1200*0.5=600 > 500 (genuinely offscreen)
          WMP.Refresh()
          assert(WMP.popover:IsShown() == false,
            "B-03 genuinely offscreen pin after effective-scale conversion must auto-close popover")

          WMP.HideAll()
          WorldMapFrame = nil
        `, "17u-11 B-01/B-02/B-03 WorldMapPins combat guard, maximized strata & OpenMap viewport scale");

        // 17u-12 (C-01 / C-02): Settings Escape-cancel + Save-blurs-seatsBox
        const L12 = createLuaState();
        runLua(L12, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.db.driver.autoInvite = false
          OS.Driver.Open("Orgrimmar", 25000, 3, "CfgEsc")
          OS.Emit("RIDE_REQUEST", { id = "EscRid", rider = "EscRider", rawRider = "EscRider", adapterId = "native", dest = "Orgrimmar", price = 25000 })
          OS.Driver.AcceptById("EscRid")
          OS.Driver.MarkPaid("EscRid")
          OS.MainWindow.ShowTab("settings")
          OS.MainWindow.SyncCastButton()
          local sp = OS.MainWindow.panels.settings
          sp.customMsgsBtn._scripts["OnClick"](sp.customMsgsBtn)
          local mm = OS.MainWindow.messagesModal
          assert(mm ~= nil and mm:IsShown(), "p.customMsgsBtn must open UI.messagesModal")

          -- C-01: Escape reverts draft in Custom Messages modal & Settings without committing DB or updating WildSummonsCastButton
          local origThanks = OS.db.driver.thanksText
          local origSeats = OS.db.driver.seats
          local origMacro = OS.MainWindow.castBtn:GetAttribute("macrotext")
          mm.driverThanksBox:SetFocus()
          mm.driverThanksBox:SetText("Abandoned Escape Draft!")
          mm.driverThanksBox._scripts["OnEscapePressed"](mm.driverThanksBox)
          assert(not mm.driverThanksBox:HasFocus(), "C-01 Escape must clear focus")
          assert(OS.db.driver.thanksText == origThanks and mm.driverThanksBox:GetText() == origThanks,
            "C-01 Escape must revert driverThanksBox without saving DB, got db=" .. tostring(OS.db.driver.thanksText) .. " box=" .. tostring(mm.driverThanksBox:GetText()))
          assert(OS.MainWindow.castBtn:GetAttribute("macrotext") == origMacro,
            "C-01 Escape must NOT mutate WildSummonsCastButton macrotext")

          OS.Driver.SetSeatsMode("manual")
          OS.MainWindow.RefreshSettings()
          origSeats = OS.db.driver.seats
          sp.seatsBox:SetFocus()
          sp.seatsBox:SetText("9")
          sp.seatsBox._scripts["OnEscapePressed"](sp.seatsBox)
          assert(not sp.seatsBox:HasFocus() and OS.db.driver.seats == origSeats and sp.seatsBox:GetText() == tostring(origSeats),
            "C-01 Escape on seatsBox must revert without committing")

          -- C-02: Save Settings blurs all 4 remaining Settings boxes (seatsBox, minShardsBox, adCooldownBox, kwBox) & commits them
          sp.seatsBox:SetFocus(); sp.seatsBox:SetText("7")
          sp.minShardsBox:SetFocus(); sp.minShardsBox:SetText("3")
          sp.adCooldownBox:SetFocus(); sp.adCooldownBox:SetText("600")
          sp.kwBox:SetFocus(); sp.kwBox:SetText("invme")
          sp.saveBtn._scripts["OnClick"](sp.saveBtn)
          assert(not sp.seatsBox:HasFocus() and not sp.minShardsBox:HasFocus() and not sp.adCooldownBox:HasFocus() and not sp.kwBox:HasFocus(),
            "C-02 Save Settings must blur all 4 remaining Settings EditBoxes")
          assert(OS.db.driver.seats == 7 and OS.db.driver.minShards == 3 and OS.db.driver.adCooldown == 600 and OS.db.driver.whisperKeyword == "invme",
            "C-02 Save Settings must commit blurred seats/minShards/adCooldown/kw values")

          mm.riderThanksBox:SetFocus()
          mm.riderThanksBox:SetText("|||")
          mm.saveBtn._scripts["OnClick"](mm.saveBtn)
          assert(not mm.riderThanksBox:HasFocus() and OS.db.rider.thanksText == OS.DEFAULTS.rider.thanksText and mm.riderThanksBox:GetText() == OS.DEFAULTS.rider.thanksText,
            "C-02 Custom Messages Save must blur focused riderThanksBox and re-render default text")
          OS.Driver.Close()
        `, "17u-12 C-01/C-02 Settings Escape-cancel & Save-blurs-seatsBox");

        // 17u-13 (D-02 / D-03 / D-04 / D-05): ReadExternalAddonChannel sanitize/speaking/pos-int/C_AddOns secret guard & NoteChanAct cB<=64 cap
        const L13 = makeForeverState(`
          MockState.channels["WuberRouteH"] = 11; MockState.channelById[11] = "WuberRouteH"
          MockState.channels["WuberRideH"] = nil; MockState.channelById[8] = nil
        `);
        runLua(L13, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")

          -- D-02: ReadExternalAddonChannel sanitizes channel & speaking (no \\n / |H / |c)
          Wuber = { ChannelStatus = function() return { live = "WuberRouteH\\n|Hitem:1|h|cffff0000BAD|r", joined = true } end }
          local rSan = OS.ReadExternalAddonChannel("wuber")
          assert(rSan.loaded == true and type(rSan.channel) == "string" and not rSan.channel:find("\\n", 1, true) and not rSan.channel:find("|", 1, true),
            "D-02 ReadExternalAddonChannel must sanitize control/pipe escapes, got " .. tostring(rSan.channel))

          -- D-03: Joined speaking overrides stale live, recomputes chatNum, drops stale slot; speaking==false when joined==false
          Wuber = { ChannelStatus = function() return { live = "WuberRideH", speaking = "WuberRouteH", index = 1, chatNum = 8, joined = true } end }
          local rSpk = OS.ReadExternalAddonChannel("wuber")
          assert(rSpk.channel == "WuberRouteH" and rSpk.chatNum == 11 and rSpk.slot == nil and rSpk.speaking == true,
            "D-03 joined speaking must prefer WuberRouteH (/11), drop stale slot, set speaking=true, got ch=" .. tostring(rSpk.channel) .. " num=" .. tostring(rSpk.chatNum) .. " slot=" .. tostring(rSpk.slot))

          Wuber = { ChannelStatus = function() return { speaking = "WuberRouteH", joined = false } end }
          local rNotJ = OS.ReadExternalAddonChannel("wuber")
          assert(rNotJ.joined == false and rNotJ.speaking == false,
            "D-03 string speaking with joined=false must report speaking=false, got " .. tostring(rNotJ.speaking))

          -- D-04: Positive-integer slot/chatNum only (reject 0/negative, floor positive floats)
          Wuber = { ChannelStatus = function() return { live = "WuberUnjoinedH", index = 0, slot = -3, chatNum = 0, channelId = -5, joined = false } end }
          local rZero = OS.ReadExternalAddonChannel("wuber")
          assert(rZero.slot == nil and rZero.chatNum == nil,
            "D-04 zero/negative slot & chatNum must normalize to nil, got slot=" .. tostring(rZero.slot) .. " chatNum=" .. tostring(rZero.chatNum))
          Wuber = { ChannelStatus = function() return { live = "WuberRouteH", index = 2.9, chatNum = 11.8, joined = true } end }
          local rFlt = OS.ReadExternalAddonChannel("wuber")
          assert(rFlt.slot == 2 and rFlt.chatNum == 11,
            "D-04 positive float slot/chatNum must floor to integers 2/11, got " .. tostring(rFlt.slot) .. "/" .. tostring(rFlt.chatNum))

          -- D-05: Secret C_AddOns table guard
          Wuber = nil
          local secCA = { IsAddOnLoaded = function() return true end }
          MockState.secretSet[secCA] = true
          C_AddOns = secCA
          local origIAL = IsAddOnLoaded; IsAddOnLoaded = nil
          local err0 = #__OS_TEST_ERRORS
          local rSecCA = OS.ReadExternalAddonChannel("wuber")
          assert(#__OS_TEST_ERRORS == err0 and rSecCA.loaded == false,
            "D-05 secret C_AddOns must fail closed with 0 errors")
          C_AddOns = nil; IsAddOnLoaded = origIAL

          -- D-05: NoteChanAct H(k) guard, cK %c strip & cB <= 64 bucket cap
          OS.NoteChanAct("wuber", "NonStrCh", "d", 12345)
          OS.NoteChanAct("wuber", "NonStrCh", "d", {})
          assert(OS.GetChanAct("wuber", "NonStrCh", 60).drv == 0, "D-05 non-string k must be ignored")
          MockState.time = 990
          OS.NoteChanAct("wuber", "Ctrl\\nChan", "d", "CtrlPeer")
          assert(OS.GetChanAct("wuber", "CtrlChan", 60).drv == 1, "D-05 cK must strip %c control chars")

          -- Fill 64 buckets (CapChan1 at t=1000, CapChan2..64 at t=1020) then add CapChan65 at t=1030 -> evicts oldest CtrlChan & CapChan1
          MockState.time = 1000
          OS.NoteChanAct("captest", "CapChan1", "d", "CapPeer1")
          MockState.time = 1020
          for i = 2, 64 do OS.NoteChanAct("captest", "CapChan" .. i, "d", "CapPeer" .. i) end
          MockState.time = 1030
          -- Note: CtrlChan already occupies 1 bucket, so CapChan1 is already evicted at CapChan64 or CapChan65!
          OS.NoteChanAct("captest", "CapChan65", "d", "CapPeer65")
          assert(OS.GetChanAct("captest", "CapChan1", 60).lastAt == 0,
            "D-05 NoteChanAct cB<=64 cap must evict oldest bucket CapChan1")
          assert(OS.GetChanAct("captest", "CapChan65", 60).drv == 1,
            "D-05 newest bucket CapChan65 must be retained")
        `, "17u-13 D-02/D-03/D-04/D-05 ReadExternalAddonChannel & NoteChanAct cB<=64 cap");

        // 17u-14 (C-03 / D-11 / D-19): Wyft 0c Free UI (MainWindow + StepBar) + overcharge guard (Rider.lua)
        const L14 = makeForeverState();
        runLua(L14, helper + `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.db.driver.autoInvite = false
          OS.db.driver.partyCallout = true
          OS.db.driver.partyText = "Summoning {rider} ({price})"

          -- C-03(1): BuildSummonMacro formats Wyft 0c as Free (never Ask)
          local mac = UI.BuildSummonMacro({ rider = "WyftRdr", rawRider = "WyftRdr", adapterId = "wyft", price = 0, isQuickRide = false })
          assert(mac:find("(Free)", 1, true) and not mac:find("(Ask)", 1, true),
            "C-03 BuildSummonMacro must render Wyft 0c as 'Free', got " .. tostring(mac))

          -- C-03(2): MiniHud QueueDrawer renders Wyft 0c as Free + free-summon tooltip
          OS.Driver.Open("Orgrimmar", 0, 3, "WyftFree")
          OS.Emit("RIDE_REQUEST", { id = "WyUiId", rider = "WyftRdr", rawRider = "WyftRdr", adapterId = "wyft", dest = "Orgrimmar", price = 0 })
          local qe = OS.Driver.queue[1]
          assert(qe ~= nil)
          qe.status = "accepted"; qe.stage = "arrived"
          OS.Emit("DRIVER_CHANGED")
          assert(UI.miniHud and UI.miniHud.queueDrawer and UI.miniHud.queueDrawer:IsShown(),
            "Expected MiniHud queueDrawer shown for arrived Wyft rider")
          local qRow = UI.miniHud.queueDrawer.rows[1]
          assert(qRow.text:GetText():find("Free", 1, true) and not qRow.text:GetText():find("Ask", 1, true),
            "C-03 QueueDrawer must render Wyft 0c as 'Free', got " .. tostring(qRow.text:GetText()))
          assert(qRow.btn1._osTipBody == "Mark free summon complete.",
            "C-03 QueueDrawer Done tooltip must say 'Mark free summon complete.', got " .. tostring(qRow.btn1._osTipBody))
          OS.Driver.Close()

          -- D-19: StepBar.DriverStep shows 'Free ride - click Finish' for Wyft 0c arrived
          local stWy, lbWy = OS.StepBar.DriverStep({ stage = "arrived", price = 0, adapterId = "wyft", isQuickRide = false })
          assert(stWy == 5 and lbWy == "Free ride - click Finish",
            "D-19 StepBar.DriverStep must show 'Free ride - click Finish' for Wyft 0c, got " .. tostring(stWy) .. " / " .. tostring(lbWy))
          local stWb, lbWb = OS.StepBar.DriverStep({ stage = "arrived", price = 0, adapterId = "wuber", isQuickRide = false })
          assert(stWb == 5 and lbWb == "Arrived - click Finish",
            "D-19 non-free Wuber 0c must keep 'Arrived - click Finish', got " .. tostring(lbWb))

          -- D-11: Rider.lua strictly rejects A quotes > 0 on 0c Wyft rides, while accepting 0c
          MockState.sentAddon = {}
          MockState.prints = {}
          OS.Rider.active = {
            id = "WyOvCh", driver = "GreedyWyft", driverKey = "greedywyft", rawDriver = "GreedyWyft",
            adapterId = "wyft", dest = "Orgrimmar", price = 0, requestedPrice = 0, maxPrice = 0,
            isQuickRide = false, freePromised = false, status = "requested", stage = "requested",
          }
          OS.AdapterHost.OnRideEvent("wyft", { kind = "A", id = "WyOvCh", from = "GreedyWyft", price = 10000, eta = 60 })
          assert(OS.Rider.active == nil,
            "D-11 0c Wyft ride must cancel when driver quotes >0c (10000c overcharge)")
          assert(CntSent("WUBER", "WHISPER", "GreedyWyft", "C~1~WyOvCh") == 1,
            "D-11 overcharged Wyft ride must send C~ cancel to GreedyWyft")

          OS.Rider.active = {
            id = "WyOkFr", driver = "FairWyft", driverKey = "fairwyft", rawDriver = "FairWyft",
            adapterId = "wyft", dest = "Orgrimmar", price = 0, requestedPrice = 0, maxPrice = 0,
            isQuickRide = false, freePromised = false, status = "requested", stage = "requested",
          }
          OS.AdapterHost.OnRideEvent("wyft", { kind = "A", id = "WyOkFr", from = "FairWyft", price = 0, eta = 60 })
          assert(OS.Rider.active ~= nil and OS.Rider.active.status == "accepted" and OS.Rider.active.price == 0,
            "D-11 legitimate 0c A quote on Wyft ride must be accepted")
          OS.Rider.active = nil
        `, "17u-14 C-03/D-11/D-19 Wyft 0c Free UI (MainWindow + StepBar) & Rider overcharge guard");

        // 17u-15 (#1345 Core/Init.lua Ap()): CAMWOW realm preserves hyphenated "Jean-Luc Vane" while realmed "BobRider-TwistingNether" still strips
        const L15 = createLuaState(`
          MockState.realm = "CAMWOW EU5 Realm 5 PvE"
          MockState.guid = "Player-6939-00001234"
          MockState.playerName = "Jean-Luc Vane"
        `);
        runLua(L15, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(GetRealmName() == "CAMWOW EU5 Realm 5 PvE")
          assert(OS.Key("Jean-Luc Vane") == "jean-luc vane",
            "#1345 CAMWOW realm must preserve 'jean-luc vane' in OS.Key, got " .. tostring(OS.Key("Jean-Luc Vane")))
          assert(OS.CompactTarget("Jean-Luc Vane", false) == "Jean-Luc Vane",
            "#1345 CAMWOW realm must preserve 'Jean-Luc Vane' in CompactTarget(false), got " .. tostring(OS.CompactTarget("Jean-Luc Vane", false)))
          assert(OS.CompactTarget("Jean-Luc Vane", true) == "Jean-Luc-Vane",
            "#1345 CAMWOW realm CompactTarget(true) must convert space to '-', got " .. tostring(OS.CompactTarget("Jean-Luc Vane", true)))
          assert(OS.CleanName("Jean-Luc Vane-CAMWOW EU5 Realm 5 PvE") == "Jean-Luc Vane" and
            OS.Key("Jean-Luc Vane-CAMWOW EU5 Realm 5 PvE") == "jean-luc vane",
            "#1345 CAMWOW suffix must still strip cleanly from hyphenated Forever name")

          -- Realmed WoW: own-realm "-TwistingNether" still strips while cross-realm compacts realm tail
          MockState.realm = "Twisting Nether"
          assert(OS.Key("BobRider-TwistingNether") == "bobrider" and OS.CompactTarget("BobRider-TwistingNether", false) == "BobRider",
            "#1345 realmed Twisting Nether must still strip '-TwistingNether', got key=" .. tostring(OS.Key("BobRider-TwistingNether")) ..
            " ct=" .. tostring(OS.CompactTarget("BobRider-TwistingNether", false)))
          MockState.realm = "EU-PvE"
          assert(OS.Key("BobRider-Twisting Nether") == "bobrider-twistingnether" and
            OS.CompactTarget("BobRider-Twisting Nether", false) == "BobRider-TwistingNether",
            "#1345 cross-realm BobRider-Twisting Nether must still compact realm tail")
        `, "17u-15 #1345 CAMWOW realm preserves 'Jean-Luc Vane' vs realmed 'BobRider-TwistingNether' strip");

        // 17u-16 (#1346 WuberBridge OwnN/B._wd): untagged legacy M ingests on wuber while expired Wyft @tag & recent Wyft-heard peer untagged M/Z do not leak
        const L16 = makeForeverState();
        runLua(L16, helper + `
          local OS = WildSummons
          local wb, wy = OS.AdapterHost.Get("wuber"), OS.AdapterHost.Get("wyft")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(not wb.IsConflictLoaded() and not wy.IsConflictLoaded())

          -- 1) Untagged legacy M (pt[6]=="") from fresh peer ingests on wuber & whispers target
          MockState.sentAddon = {}
          local wbRx0, wyRx0, wbTx0, wyTx0 = wb:Stats().rx, wy:Stats().rx, wb:Stats().tx, wy:Stats().tx
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~1~f~Orgrimmar~~LegTargetA:o:20000:5:1", "WHISPER", "LegacyMPeer")
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          assert(wb:Stats().rx == wbRx0 + 1 and wy:Stats().rx == wyRx0,
            "#1346 untagged legacy M must ingest on wuber (0 wyft rx), got wb=" .. (wb:Stats().rx - wbRx0) .. " wy=" .. (wy:Stats().rx - wyRx0))
          assert(wb:Stats().tx == wbTx0 + 1 and wy:Stats().tx == wyTx0 and CntSent("WUBER", "WHISPER", "LegTargetA", "Q~1~") == 1,
            "#1346 untagged legacy M must whisper LegTargetA via wuber only")

          -- 2) Expired Wyft @tag (pt[6]=="@...") must NOT leak into wuber or wyft
          OS.ChannelOutbox.Reset(); MockState.sentAddon = {}
          wy:Ping()
          local _, wyQm = CntSent("WUBER", "CHANNEL", "WyftRideH", "Q~1~")
          local wyTag = OS.Split(wyQm.msg, "~")[10]
          assert(type(wyTag) == "string" and #wyTag == 4)
          MockState.time = MockState.time + 35 -- >30s expiry
          MockState.sentAddon = {}
          local wbRx1, wyRx1, wbTx1, wyTx1 = wb:Stats().rx, wy:Stats().rx, wb:Stats().tx, wy:Stats().tx
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~Orgrimmar~@" .. wyTag .. "~01AAExpTagZLeak", "WHISPER", "ExpTagPeer")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~0~f~Orgrimmar~@" .. wyTag .. "~ExpTagMLeak:o:20000:5:1", "WHISPER", "ExpTagPeer")
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          assert(wb:Stats().rx == wbRx1 and wy:Stats().rx == wyRx1 and wb:Stats().tx == wbTx1 and wy:Stats().tx == wyTx1,
            "#1346 expired Wyft @tag Z/M must NOT leak into wuber or wyft")

          -- 3) Recent Wyft-heard peer untagged M/Z (pt[6]=="") must NOT leak into wuber
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 0, "open", 1, "2.9.31"), "CHANNEL", "WyftOnlyPeer", "", "", 9, "9. WyftRideH")
          assert(wy._wd("wyftonlypeer", 1) ~= false and wb._wd("wyftonlypeer", 1) == false,
            "Expected WyftOnlyPeer recently heard on wyft only")
          MockState.sentAddon = {}
          local wbRx2, wyRx2, wbTx2, wyTx2 = wb:Stats().rx, wy:Stats().rx, wb:Stats().tx, wy:Stats().tx
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "M~1~0~f~Orgrimmar~~WyftLeakM:o:0:5:1", "WHISPER", "WyftOnlyPeer")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~Orgrimmar~~01AAWyftLeakZ", "WHISPER", "WyftOnlyPeer")
          MockState.time = MockState.time + 1.1; OS.RunTickers()
          assert(wb:Stats().rx == wbRx2 and wy:Stats().rx == wyRx2 and wb:Stats().tx == wbTx2 and wy:Stats().tx == wyTx2,
            "#1346 recent Wyft-heard peer untagged M/Z must NOT leak into wuber (got wbRx=" .. (wb:Stats().rx - wbRx2) .. ")")
          local _, wList = WhisperQTargets()
          assert(#wList == 0, "#1346 WyftOnlyPeer untagged M/Z must emit 0 whispers, got " .. #wList)
        `, "17u-16 #1346 untagged legacy M vs expired Wyft @tag & recent Wyft-heard peer untagged M/Z");

        // 17u-17 (#1346 WuberBridge EG whitelist): accepts "O'Brien Vale" while rejecting "Bob'", "DROP TABLE x", SQL/punctuation/tab
        const L17 = makeForeverState();
        runLua(L17, helper + `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.AdapterHost.SetEnabled("wyft", false)
          OS.FireWowEvent("PLAYER_LOGIN")
          MockState.sentAddon = {}

          -- Valid internal apostrophe & hyphenated names via Z & K
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Z~1~0~f~OG~~01AAO'Brien Vale~01AAJean-Luc Vane~01AABob'~01AA'LeadApos~01AADROP TABLE x~01AABad--Dash", "WHISPER", "EGPeer1")
          -- Tab, quotes, equals, angle brackets, braces, backslash via K
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "K~1~Tab\\tName~Quote\\"Name~Eq=Sign~Ang<Brk>~Curly{Brk}~Back\\\\Slash", "WHISPER", "EGPeer2")
          -- f[35] SQL injection payload with ';' delimiter ("Bob'; DROP TABLE x;--")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1, "2.9.31", "Bob'; DROP TABLE x;--"), "WHISPER", "EGPeer3")
          for i = 1, 8 do MockState.time = MockState.time + 1.1; OS.RunTickers() end

          local wSet, wList = WhisperQTargets()
          assert(#wList == 2 and wSet["o'brien vale"] == 1 and wSet["jean-luc vane"] == 1,
            "#1346 EnqG must accept 'O'Brien Vale' & 'Jean-Luc Vane' while rejecting all SQL/apos/multi-space/tab/punct payloads, got n=" .. #wList)
          for _, bad in ipairs({"bob'", "'leadapos", "drop table x", "bad--dash", "tab\\tname", "quote\\"name", "eq=sign", "ang<brk>", "curly{brk}", "back\\\\slash"}) do
            assert(wSet[bad] == nil, "#1346 EnqG must reject " .. bad)
          end
        `, "17u-17 #1346 EnqG whitelist accepts 'O'Brien Vale' & rejects 'Bob'', 'DROP TABLE x', SQL/punct/tab");

        // 17u-18 (#1362 UI/MainWindow.lua): CH modal '?' hover icon on wuber/wyft addonConflict & sumunion tsuConflict, hidden when clean/TestMode/hidden
        const L18 = makeForeverState();
        runLua(L18, `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()

          -- Clean wuber/wyft/sumunion: helpBtn hidden & status anchored at x=10
          UI.ToggleChannelsModal("wuber")
          local m = UI.channelsModal
          local bdPre = MockState.setBackdropCalls
          local function statusX(c) local _, _, _, x = c.status:GetPoint(1); return x end
          assert(m.cards[1].helpBtn ~= nil and m.cards[1].helpBtn:IsShown() == false and statusX(m.cards[1]) == 10,
            "17u-18 clean wuber must hide helpBtn and anchor status at x=10")
          assert(m.cards[2].helpBtn:IsShown() == false and m.cards[3].helpBtn:IsShown() == false)

          -- Wuber addonConflict: helpBtn shown with "Both Loaded" + "/reload" tooltip, status shifted to x=30
          Wuber = { ChannelStatus = function() return { live = "WuberRideH", joined = true } end }
          m:Hide(); UI.ToggleChannelsModal("wuber")
          assert(m.cards[1].helpBtn:IsShown() == true and statusX(m.cards[1]) == 30,
            "17u-18 wuber addonConflict must show helpBtn and shift status to x=30")
          assert(m.cards[1].helpBtn._osTipTitle:find("Both Loaded", 1, true) and m.cards[1].helpBtn._osTipTitle:find("Wuber", 1, true) and
            m.cards[1].helpBtn._osTipBody:find("/reload", 1, true),
            "17u-18 wuber helpBtn tooltip must include 'Both Loaded' and '/reload'")
          assert(m.cards[1].status:GetText():find("Addon conflict", 1, true), "17u-18 must preserve 'Addon conflict' status substring")
          assert(m.cards[2].helpBtn:IsShown() == false and m.cards[3].helpBtn:IsShown() == false)

          -- Test Mode hides conflict helpBtn & restores status x=10
          OS.TestMode.SetEnabled(true)
          UI.RefreshChannelsModal()
          assert(m.cards[1].helpBtn:IsShown() == false and statusX(m.cards[1]) == 10,
            "17u-18 Test Mode must hide conflict helpBtn")
          OS.TestMode.SetEnabled(false)
          Wuber = nil

          -- Wyft addonConflict: helpBtn shown with Wyft "Both Loaded" + "/reload"
          Wyft = { ChannelStatus = function() return { live = "WyftRideH", joined = true } end }
          m:Hide(); UI.ToggleChannelsModal("wyft")
          assert(m.cards[1].helpBtn:IsShown() == true and statusX(m.cards[1]) == 30,
            "17u-18 wyft addonConflict must show helpBtn")
          assert(m.cards[1].helpBtn._osTipTitle:find("Both Loaded", 1, true) and m.cards[1].helpBtn._osTipTitle:find("Wyft", 1, true) and
            m.cards[1].helpBtn._osTipBody:find("/reload", 1, true),
            "17u-18 wyft helpBtn tooltip must include 'Both Loaded' and '/reload'")
          Wyft = nil

          -- SummonersUnion tsuConflict: helpBtn shown with Summoners Union "Both Loaded" + "/reload", unused cards hidden
          C_AddOns = { IsAddOnLoaded = function(n) return n == "TheSummonersUnion" end }
          OS.FireWowEvent("CHAT_MSG_ADDON", "SUMUNION", "1~S~on~20000~60~Orgrimmar~TSU", "CHANNEL", "Test Warlock", "", "", 6, "6. SummonersUnion")
          assert(OS.AdapterHost.Get("sumunion").ReachFacts().tsuConflict == true, "Expected tsuConflict=true")
          m:Hide(); UI.ToggleChannelsModal("sumunion")
          assert(m.cards[1].helpBtn:IsShown() == true and statusX(m.cards[1]) == 30,
            "17u-18 sumunion tsuConflict must show helpBtn")
          assert(m.cards[1].helpBtn._osTipTitle:find("Both Loaded", 1, true) and m.cards[1].helpBtn._osTipTitle:find("Summoners Union", 1, true) and
            m.cards[1].helpBtn._osTipBody:find("/reload", 1, true),
            "17u-18 sumunion helpBtn tooltip must include 'Both Loaded' and '/reload'")
          assert(not m.cards[2]:IsShown() and not m.cards[2].helpBtn:IsShown() and not m.cards[3]:IsShown() and not m.cards[3].helpBtn:IsShown(),
            "17u-18 hidden cards must keep helpBtn hidden")
          C_AddOns = nil

          -- Clean adapter again: helpBtn hidden & 0 post-build SetBackdrop calls
          m:Hide(); UI.ToggleChannelsModal("wuber")
          assert(m.cards[1].helpBtn:IsShown() == false and statusX(m.cards[1]) == 10,
            "17u-18 switching back to clean wuber must hide helpBtn")
          m:Hide()
          assert(not m:IsShown() and MockState.setBackdropCalls == bdPre,
            "17u-18 CH modal helpBtn updates must make 0 post-build SetBackdrop calls")
        `, "17u-18 #1362 CH modal '?' conflict hover icon (wuber/wyft/sumunion, clean/TestMode/hidden)");

        // 17u-19 (#1363 Core/Init.lua + Adapters/Native.lua): peer version 2-peer quorum, one-shot notice & malformed/blocked/self/secret/WUBER rejection
        const L19 = makeForeverState();
        runLua(L19, helper + `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.db.driver.autoInvite = false
          OS.Driver.Open("Orgrimmar", 25000, 3, "VerNotice")

          local function CntVerPrints()
            local n, last = 0, nil
            for i = 1, #MockState.prints do
              local s = MockState.prints[i]
              if s:find("github.com/uncle-bone/WildSummons/releases/latest", 1, true) then n = n + 1; last = s end
            end
            return n, last
          end
          local function NatD(ver)
            return "D~1~Orgrimmar~1454~452~638~20000~open~3~0~H~" .. ver .. "~~~EU-PvE~~WL:60~A6939~1"
          end

          -- (d) Blocked / self / secret / malformed ("9.9.9|H", "999.0.0") & WUBER 2.9.31 NEVER trigger a notice
          MockState.prints = {}
          OS.Block.Add("BlkVerDrv", "driver")
          OS.Block.Add("BlkVerRdr", "rider")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", NatD("0.6.0"), "CHANNEL", "Test Warlock", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~H~0.6.0", "CHANNEL", "Test Warlock", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~SlfReq~Orgrimmar~25000~~0.6.0", "WHISPER", "Test Warlock")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", NatD("0.6.1"), "CHANNEL", "BlkVerDrv", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~H~0.6.1", "CHANNEL", "BlkVerRdr", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~BlkReq~Orgrimmar~25000~~0.6.1", "WHISPER", "BlkVerRdr")
          local secV, secK = "SEC_VER_099", "SEC_KEY_099"
          MockState.secretSet[secV] = true; MockState.secretSet[secK] = true
          local err0 = #__OS_TEST_ERRORS
          assert(OS.NotePeerVersion(secV, "secpeer1") == false and OS.NotePeerVersion(secV, "secpeer2") == false and OS.NotePeerVersion("0.6.1", secK) == false)
          assert(#__OS_TEST_ERRORS == err0, "17u-19 secret NotePeerVersion args must not error")
          for _, badV in ipairs({ "9.9.9|H", "999.0.0", "100.0.0", "0.100.0", "0.4.1000", "0.4.5", "0.4.4", "0.4.3", "v0.6.0", "" }) do
            OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", NatD(badV), "CHANNEL", "BadPeerA", "", "", 7, "7. OpenSummonH")
            OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~H~" .. badV, "CHANNEL", "BadPeerB", "", "", 7, "7. OpenSummonH")
          end
          -- WUBER 2.9.31 messages from 3 peers never trigger OPENSUM update notice
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1, "2.9.31"), "CHANNEL", "WubVer1", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", MkD("Orgrimmar", 20000, "open", 1, "2.9.31"), "CHANNEL", "WubVer2", "", "", 8, "8. WuberRideH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "WUBER", "Q~1~1~~~~~~2.9.31", "CHANNEL", "WubVer3", "", "", 8, "8. WuberRideH")
          assert(CntVerPrints() == 0, "17u-19(d) self/blocked/secret/malformed/WUBER 2.9.31 must print 0 notices, got " .. CntVerPrints())

          -- (a) 1 non-self peer sending 0.6.1 across D, Q, and R still prints 0 notices
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", NatD("0.6.1"), "CHANNEL", "VerPeerOne", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~H~0.6.1", "CHANNEL", "VerPeerOne", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~OneReq~Orgrimmar~25000~~0.6.1", "WHISPER", "VerPeerOne")
          assert(CntVerPrints() == 0, "17u-19(a) 1 peer on 0.6.1 across D/Q/R must print 0 notices, got " .. CntVerPrints())

          -- (b) 2nd distinct peer on 0.6.1 (via Q) prints CurseForge update notice exactly once
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "Q~1~H~0.6.1", "CHANNEL", "VerPeerTwo", "", "", 7, "7. OpenSummonH")
          local n1, msg1 = CntVerPrints()
          assert(n1 == 1 and msg1:find("v0.6.1", 1, true) and msg1:find("v" .. OS.VERSION, 1, true) and not msg1:find("CurseForge", 1, true),
            "17u-19(b) 2nd distinct peer on 0.6.1 must print GitHub notice once (not CurseForge), got n=" .. n1 .. " msg=" .. tostring(msg1))

          -- (c) 3rd peer on 0.6.2 AND 2 distinct peers on 0.6.2 in the same session print 0 extra notices
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", NatD("0.6.1"), "CHANNEL", "VerPeerThree", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", NatD("0.6.2"), "CHANNEL", "VerPeer47A", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~Req47B~Orgrimmar~25000~~0.6.2", "WHISPER", "VerPeer47B")
          assert(CntVerPrints() == 1, "17u-19(c) 3rd peer on 0.6.2 & 2 peers on 0.6.2 must print 0 extra notices, got " .. CntVerPrints())
          OS.Driver.Close()
        `, "17u-19 #1363 peer version 2-peer quorum, one-shot GitHub notice & spoof/WUBER rejection");

        // Also verify OPENSUM R contributes as 2nd distinct peer in an independent state
        const L19r = makeForeverState();
        runLua(L19r, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.db.driver.autoInvite = false
          OS.Driver.Open("Orgrimmar", 25000, 3, "VerNoticeR")
          MockState.prints = {}
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "D~1~Orgrimmar~1454~452~638~20000~open~3~0~H~0.6.1~~~EU-PvE~~WL:60~A6939~1", "CHANNEL", "PeerD1", "", "", 7, "7. OpenSummonH")
          OS.FireWowEvent("CHAT_MSG_ADDON", "OPENSUM", "R~1~VerReq~Orgrimmar~25000~~0.6.1", "WHISPER", "PeerR2")
          local n = 0
          for i = 1, #MockState.prints do if MockState.prints[i]:find("github.com/uncle-bone/WildSummons/releases/latest", 1, true) then n = n + 1 end end
          assert(n == 1, "OPENSUM R as 2nd distinct peer on 0.6.1 must trigger CurseForge notice once, got " .. n)
          OS.Driver.Close()
        `, "OPENSUM R 2nd-peer quorum check");
      });

      // 17v. Issue #4: Custom Messages modal (6 cards, 0 overlaps, 0 post-build SetBackdrop, Save/Escape/Reset, whisper-back, {kw} ad, hardware-only invite whisper)
      runSub("17v", () => {
        // 17v-1: p.customMsgsBtn opens WildSummonsMessagesModal with 6 cards, exact layout, 0 overlaps, 0 post-build SetBackdrop
        const L1 = createLuaState();
        runLua(L1, `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.ShowTab("settings")
          local sp = UI.panels.settings
          assert(sp.customMsgsBtn ~= nil and sp.customMsgsBtn:GetWidth() == 134 and sp.customMsgsBtn:GetHeight() == 22,
            "17v-1 Settings p.customMsgsBtn must exist (134x22)")

          -- Click p.customMsgsBtn -> creates & shows WildSummonsMessagesModal (460x444)
          sp.customMsgsBtn._scripts["OnClick"](sp.customMsgsBtn)
          local m = UI.messagesModal
          assert(m ~= nil and m == MockState.frames["WildSummonsMessagesModal"] and m:IsShown(),
            "17v-1 p.customMsgsBtn must open WildSummonsMessagesModal")
          assert(m:GetWidth() == 460 and m:GetHeight() == 444,
            "17v-1 WildSummonsMessagesModal must be 460x444, got " .. m:GetWidth() .. "x" .. m:GetHeight())
          local bdAfterBuild = MockState.setBackdropCalls

          -- All 6 cards + 6 named EditBoxes + 3 bottom buttons present
          assert(#m.cards == 6, "17v-1 expected 6 message cards, got " .. #m.cards)
          local boxNames = { "adTextBox", "whisperBackTextBox", "inviteTextBox", "partyTextBox", "driverThanksBox", "riderThanksBox" }
          for i = 1, #boxNames do
            local nm = boxNames[i]
            local b = m[nm]
            assert(b ~= nil and b == m.cards[i].box and b:GetWidth() == 412 and b:GetHeight() == 22,
              "17v-1 box " .. nm .. " must be 412x22 on card #" .. i)
            assert(m.cards[i]:GetWidth() == 432 and m.cards[i]:GetHeight() == 54,
              "17v-1 card #" .. i .. " must be 432x54")
          end
          assert(m.saveBtn:GetWidth() == 140 and m.resetBtn:GetWidth() == 140 and m.closeBtn:GetWidth() == 140)

          -- Full modal geometry check: all direct children inside 460x444 with 0 overlaps (plus per-card label vs box check)
          local mL, mT = m:GetLeft(), m:GetTop()
          local rects = {}
          for i = 1, #m._children do
            local ch = m._children[i]
            local x1, y1 = ch:GetLeft() - mL, mT - ch:GetTop()
            local x2, y2
            if ch._type == "FontString" then
              local txt = ch:GetText() or ""
              local rx2 = ch:GetRight() - mL
              x2 = (rx2 > x1) and rx2 or (x1 + math.max(1, #txt) * 6)
              y2 = y1 + ((ch._fontObj == "GameFontNormalLarge") and 16 or 11)
            else
              x2, y2 = ch:GetRight() - mL, mT - ch:GetBottom()
            end
            assert(x1 >= 0 and y1 >= 0 and x2 <= 460 and y2 <= 444,
              string.format("17v-1 modal child #%d (%s) out of 460x444 bounds: [%.1f,%.1f]-[%.1f,%.1f]", i, tostring(ch._type), x1, y1, x2, y2))
            rects[#rects + 1] = { idx = i, kind = ch._type, x1 = x1, y1 = y1, x2 = x2, y2 = y2 }
          end
          for i = 1, #rects do
            for j = i + 1, #rects do
              local r1, r2 = rects[i], rects[j]
              local ov = (r1.x1 < r2.x2 and r2.x1 < r1.x2 and r1.y1 < r2.y2 and r2.y1 < r1.y2)
              assert(not ov, string.format("17v-1 modal overlap between child #%d (%s) and #%d (%s)", r1.idx, r1.kind, r2.idx, r2.kind))
            end
          end
          for i = 1, 6 do
            local c = m.cards[i]
            local cT = c:GetTop()
            local lblY2 = (cT - c.label:GetTop()) + 12
            local boxY1 = cT - c.box:GetTop()
            local boxY2 = cT - c.box:GetBottom()
            assert(lblY2 <= boxY1 and boxY2 <= 54,
              string.format("17v-1 card #%d label/box overlap or overflow: lblY2=%.1f box=[%.1f,%.1f]", i, lblY2, boxY1, boxY2))
          end

          -- Post-build Refresh/Toggle/Save/Reset/Close make 0 SetBackdrop calls
          UI.RefreshMessagesModal()
          m.saveBtn._scripts["OnClick"](m.saveBtn)
          m.resetBtn._scripts["OnClick"](m.resetBtn)
          m.closeBtn._scripts["OnClick"](m.closeBtn)
          assert(not m:IsShown(), "17v-1 Close button must hide WildSummonsMessagesModal")
          UI.ToggleMessagesModal()
          assert(m:IsShown(), "17v-1 ToggleMessagesModal must reopen modal")
          UI.ToggleMessagesModal()
          assert(not m:IsShown(), "17v-1 second ToggleMessagesModal must hide modal")
          assert(MockState.setBackdropCalls == bdAfterBuild,
            "17v-1 post-build modal interactions must make 0 SetBackdrop calls, delta=" .. tostring(MockState.setBackdropCalls - bdAfterBuild))
        `, "17v-1 WildSummonsMessagesModal 6 cards, 0 overlaps & 0 post-build SetBackdrop");

        // 17v-2: Save blurs all 6 & commits, Escape cancels/reverts via RefreshMessagesModal, Reset restores OS.DEFAULTS, optional blank=off & secret/length clamps
        const L2 = createLuaState();
        runLua(L2, `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.ShowTab("settings")
          UI.ToggleMessagesModal()
          local m = UI.messagesModal

          -- Defaults match OS.DEFAULTS
          assert(OS.DEFAULTS.driver.whisperBackText == '{dest} summon ({price}) - whisper "{kw}" for an invite!')
          assert(OS.DEFAULTS.driver.inviteText == "")
          assert(m.whisperBackTextBox:GetText() == OS.DEFAULTS.driver.whisperBackText)
          assert(m.inviteTextBox:GetText() == "")

          -- Save blurs all 6 simultaneously focused boxes & commits all 6 fields
          m.adTextBox:SetFocus(); m.adTextBox:SetText("Custom Ad {dest} {price} {kw}")
          m.whisperBackTextBox:SetFocus(); m.whisperBackTextBox:SetText("Custom WB {dest} {price} {kw}")
          m.inviteTextBox:SetFocus(); m.inviteTextBox:SetText("Custom Invite {rider} {dest} {price}")
          m.partyTextBox:SetFocus(); m.partyTextBox:SetText("Custom Party {rider} {dest} {price}")
          m.driverThanksBox:SetFocus(); m.driverThanksBox:SetText("Custom Drv Thanks {rider}")
          m.riderThanksBox:SetFocus(); m.riderThanksBox:SetText("Custom Rdr Thanks {driver}")
          MockState.prints = {}
          m.saveBtn._scripts["OnClick"](m.saveBtn)
          for _, b in ipairs({ m.adTextBox, m.whisperBackTextBox, m.inviteTextBox, m.partyTextBox, m.driverThanksBox, m.riderThanksBox }) do
            assert(not b:HasFocus(), "17v-2 Save must blur all 6 modal EditBoxes")
          end
          assert(OS.db.driver.adText == "Custom Ad {dest} {price} {kw}" and
            OS.db.driver.whisperBackText == "Custom WB {dest} {price} {kw}" and
            OS.db.driver.inviteText == "Custom Invite {rider} {dest} {price}" and
            OS.db.driver.partyText == "Custom Party {rider} {dest} {price}" and
            OS.db.driver.thanksText == "Custom Drv Thanks {rider}" and
            OS.db.rider.thanksText == "Custom Rdr Thanks {driver}",
            "17v-2 Save must commit all 6 custom message fields")

          -- Escape cancels & reverts draft via UI.RefreshMessagesModal() without mutating DB
          for _, pair in ipairs({
            { m.adTextBox, function() return OS.db.driver.adText end, "Custom Ad {dest} {price} {kw}" },
            { m.whisperBackTextBox, function() return OS.db.driver.whisperBackText end, "Custom WB {dest} {price} {kw}" },
            { m.inviteTextBox, function() return OS.db.driver.inviteText end, "Custom Invite {rider} {dest} {price}" },
            { m.partyTextBox, function() return OS.db.driver.partyText end, "Custom Party {rider} {dest} {price}" },
          }) do
            local box, getter, expected = pair[1], pair[2], pair[3]
            box:SetFocus(); box:SetText("DISCARDED ESCAPE DRAFT")
            box._scripts["OnEscapePressed"](box)
            assert(not box:HasFocus() and getter() == expected and box:GetText() == expected,
              "17v-2 Escape must blur & revert without mutating DB, expected " .. expected .. ", got " .. tostring(box:GetText()))
          end

          -- Blank optional (inviteText, partyText) turns them off (""); blank required resets to OS.DEFAULTS
          for _, b in ipairs({ m.adTextBox, m.whisperBackTextBox, m.inviteTextBox, m.partyTextBox, m.driverThanksBox, m.riderThanksBox }) do
            b:SetText("   ")
          end
          m.saveBtn._scripts["OnClick"](m.saveBtn)
          assert(OS.db.driver.inviteText == "" and m.inviteTextBox:GetText() == "", "17v-2 blank inviteText must stay off ('')")
          assert(OS.db.driver.partyText == "" and m.partyTextBox:GetText() == "", "17v-2 blank partyText must stay off ('')")
          assert(OS.db.driver.adText == OS.DEFAULTS.driver.adText and
            OS.db.driver.whisperBackText == OS.DEFAULTS.driver.whisperBackText and
            OS.db.driver.thanksText == OS.DEFAULTS.driver.thanksText and
            OS.db.rider.thanksText == OS.DEFAULTS.rider.thanksText,
            "17v-2 blank required fields must restore defaults")

          -- Reset blurs focused drafts without transient commit & restores all 6 from OS.DEFAULTS
          OS.db.driver.adText = "Temp Ad"; OS.db.driver.inviteText = "Temp Inv"; OS.db.driver.partyText = "Temp Party"
          m.adTextBox:SetFocus(); m.adTextBox:SetText("Focused Unsaved Ad")
          m.inviteTextBox:SetFocus(); m.inviteTextBox:SetText("Focused Unsaved Inv")
          m.resetBtn._scripts["OnClick"](m.resetBtn)
          assert(not m.adTextBox:HasFocus() and not m.inviteTextBox:HasFocus(), "17v-2 Reset must blur all boxes")
          assert(OS.db.driver.adText == OS.DEFAULTS.driver.adText and
            OS.db.driver.whisperBackText == OS.DEFAULTS.driver.whisperBackText and
            OS.db.driver.inviteText == "" and
            OS.db.driver.partyText == OS.DEFAULTS.driver.partyText and
            OS.db.driver.thanksText == OS.DEFAULTS.driver.thanksText and
            OS.db.rider.thanksText == OS.DEFAULTS.rider.thanksText,
            "17v-2 Reset must restore all 6 fields from OS.DEFAULTS")
          assert(m.inviteTextBox:GetText() == "" and m.partyTextBox:GetText() == OS.DEFAULTS.driver.partyText)

          -- Sanitize & length clamps (partyText <= 160, others <= 180) + secret value safety
          local dirty = "  " .. string.rep("A", 200) .. "|cffff0000~\\n\\t  "
          for _, b in ipairs({ m.adTextBox, m.whisperBackTextBox, m.inviteTextBox, m.partyTextBox, m.driverThanksBox, m.riderThanksBox }) do
            b:SetText(dirty)
          end
          m.saveBtn._scripts["OnClick"](m.saveBtn)
          assert(#OS.db.driver.partyText == 160 and #OS.db.driver.adText == 180 and #OS.db.driver.whisperBackText == 180 and
            #OS.db.driver.inviteText == 180 and #OS.db.driver.thanksText == 180 and #OS.db.rider.thanksText == 180,
            "17v-2 lengths must clamp to 160 (partyText) and 180 (other 5)")
          assert(not OS.db.driver.inviteText:find("[|~\\n\\t]"), "17v-2 Save must sanitize control/pipe/tilde chars")

          local err0 = #__OS_TEST_ERRORS
          MockState.secretSet["SEC_CUSTOM_MSG"] = true
          OS.db.driver.whisperBackText = "SEC_CUSTOM_MSG"
          OS.db.driver.inviteText = "SEC_CUSTOM_MSG"
          UI.RefreshMessagesModal()
          assert(#__OS_TEST_ERRORS == err0 and m.whisperBackTextBox:GetText() == OS.DEFAULTS.driver.whisperBackText and m.inviteTextBox:GetText() == "",
            "17v-2 secret DB values must sanitize safely on RefreshMessagesModal with 0 errors")
        `, "17v-2 Save/Escape/Reset, optional blank=off, required defaults & sanitize/secret clamps");

        // 17v-3: PublicChat.TryWhisperBack ({dest},{price},{kw} + blank fallback) & PostServicesAd ({kw} expansion)
        const L3 = createLuaState();
        runLua(L3, `
          local OS = WildSummons
          local chat = OS.AdapterHost.Get("chat")
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.Driver.Open("Orgrimmar", 25000, 3, "MsgTok")
          OS.db.driver.whisperBack = true
          OS.db.driver.whisperKeyword = "portme"
          chat.ResetWhisperBackLimits()

          -- Custom whisperBackText with {dest}, {price}, {kw}
          OS.db.driver.whisperBackText = "Summon to {dest} only {price}! Whisper {kw} now."
          MockState.sentChat = {}
          local ok1, msg1 = chat.TryWhisperBack("BuyerOne", "orgrimmar")
          assert(ok1 == true and msg1 == "Summon to Orgrimmar only 2g 50s! Whisper portme now.",
            "17v-3 TryWhisperBack custom format mismatch: " .. tostring(msg1))
          assert(#MockState.sentChat == 1 and MockState.sentChat[1].chatType == "WHISPER" and MockState.sentChat[1].msg == msg1)

          -- Blank / pipe-only / secret whisperBackText falls back to formatted OS.DEFAULTS.driver.whisperBackText
          MockState.secretSet["SEC_WB"] = true
          for idx, bad in ipairs({ "", "   ", "|||", "SEC_WB" }) do
            chat.ResetWhisperBackLimits()
            OS.db.driver.whisperBackText = bad
            MockState.sentChat = {}
            local okB, msgB = chat.TryWhisperBack("BuyerFb" .. idx, "orgrimmar")
            assert(okB == true and msgB == 'Orgrimmar summon (2g 50s) - whisper "portme" for an invite!',
              "17v-3 TryWhisperBack fallback mismatch for '" .. tostring(bad) .. "': " .. tostring(msgB))
          end

          -- PostServicesAd expands {kw} token in custom adText (and sanitizes secret whisperKeyword to "summon")
          OS.db.driver.adText = "WTS {dest} summon ({price}) - /w me '{kw}'!"
          OS.db.stats.lastServicesPostAt = 0
          MockState.sentChat = {}
          local okAd = chat.PostServicesAd()
          assert(okAd == true and #MockState.sentChat == 1 and
            MockState.sentChat[1].msg == "WTS Orgrimmar summon (2g 50s) - /w me 'portme'!",
            "17v-3 PostServicesAd must expand {kw}, got: " .. tostring(MockState.sentChat[1] and MockState.sentChat[1].msg))

          MockState.secretSet["SEC_KW"] = true
          OS.db.driver.whisperKeyword = "SEC_KW"
          OS.db.stats.lastServicesPostAt = 0
          MockState.sentChat = {}
          local err0 = #__OS_TEST_ERRORS
          local okAd2 = chat.PostServicesAd()
          assert(okAd2 == true and #__OS_TEST_ERRORS == err0 and
            MockState.sentChat[1].msg == "WTS Orgrimmar summon (2g 50s) - /w me 'summon'!",
            "17v-3 secret whisperKeyword must safely fall back to 'summon', got: " .. tostring(MockState.sentChat[1] and MockState.sentChat[1].msg))
          OS.Driver.Close()
        `, "17v-3 PublicChat.TryWhisperBack custom/fallback & PostServicesAd {kw} expansion");

        // 17v-4: Driver.OnInviteClicked optional inviteText (hardware-only, _invWhisSent dedupe, silent when blank/combat/auto-invite, Wyft 0c Free)
        const L4 = createLuaState();
        runLua(L4, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.db.driver.autoInvite = false
          OS.Driver.Open("Orgrimmar", 25000, 3, "InvMsg")

          -- Hardware click sends optional inviteText once & sets _invWhisSent dedupe
          OS.db.driver.inviteText = "Inviting {rider} to {dest} ({price})!"
          OS.Emit("RIDE_REQUEST", { id = "HwId01", rider = "HwRider", rawRider = "HwRider", adapterId = "native", dest = "Orgrimmar", price = 25000 })
          local e1 = OS.Driver.queue[1]
          MockState.sentChat = {}
          assert(OS.Driver.OnInviteClicked("HwId01") == true)
          assert(e1._invWhisSent == true and #MockState.sentChat == 1 and
            MockState.sentChat[1].chatType == "WHISPER" and MockState.sentChat[1].chanId == "HwRider" and
            MockState.sentChat[1].msg == "Inviting HwRider to Orgrimmar (2g 50s)!",
            "17v-4 hardware OnInviteClicked must send formatted inviteText once, got n=" .. #MockState.sentChat .. " msg=" .. tostring(MockState.sentChat[1] and MockState.sentChat[1].msg))
          -- Re-clicking same rider emits 0 duplicate whispers
          MockState.sentChat = {}
          assert(OS.Driver.OnInviteClicked("HwId01") == true and #MockState.sentChat == 0,
            "17v-4 _invWhisSent dedupe must prevent duplicate invite whispers")

          -- Silent when inviteText is blank ("")
          OS.db.driver.inviteText = ""
          OS.Emit("RIDE_REQUEST", { id = "BlkId1", rider = "BlankRid", rawRider = "BlankRid", adapterId = "native", dest = "Orgrimmar", price = 25000 })
          MockState.sentChat = {}
          assert(OS.Driver.OnInviteClicked("BlkId1") == true and #MockState.sentChat == 0,
            "17v-4 blank inviteText must stay silent")

          -- Silent during auto-invite (_ay passes isAuto=true) AND direct OnInviteClicked(id, true)
          OS.db.driver.inviteText = "Auto MUST NOT whisper {rider}"
          OS.db.driver.autoInvite = true
          MockState.sentChat = {}
          OS.Emit("RIDE_REQUEST", { id = "AutoId", rider = "AutoRider", rawRider = "AutoRider", adapterId = "native", dest = "Orgrimmar", price = 25000 })
          local eAuto = OS.Driver.queue[#OS.Driver.queue]
          assert(eAuto.id == "AutoId" and eAuto.stage == "invited" and #MockState.sentChat == 0 and eAuto._invWhisSent == nil,
            "17v-4 auto-invite (_ay isAuto=true) must NOT send inviteText whisper, got n=" .. #MockState.sentChat)
          OS.db.driver.autoInvite = false
          OS.Emit("RIDE_REQUEST", { id = "AutoD2", rider = "AutoDir", rawRider = "AutoDir", adapterId = "native", dest = "Orgrimmar", price = 25000 })
          MockState.sentChat = {}
          assert(OS.Driver.OnInviteClicked("AutoD2", true) == true and #MockState.sentChat == 0,
            "17v-4 OnInviteClicked(id, true) must stay silent")

          -- Silent in combat
          OS.Emit("RIDE_REQUEST", { id = "CbtId1", rider = "CbtRider", rawRider = "CbtRider", adapterId = "native", dest = "Orgrimmar", price = 25000 })
          MockState.combat = true
          MockState.sentChat = {}
          local okCb, errCb = OS.Driver.OnInviteClicked("CbtId1")
          assert(okCb == false and errCb == "restricted" and #MockState.sentChat == 0,
            "17v-4 combat must block invite & send 0 whispers")
          MockState.combat = false

          -- Wyft 0c formats {price} as "Free" (never Ask/0c); secret inviteText stays silent with 0 errors
          OS.Driver.Close()
          OS.db.driver.inviteText = "Welcome {rider} to {dest} ({price})!"
          OS.Driver.Open("Orgrimmar", 0, 3, "WyftInv")
          OS.Emit("RIDE_REQUEST", { id = "WyInv1", rider = "WyftInvRdr", rawRider = "WyftInvRdr", adapterId = "wyft", dest = "Orgrimmar", price = 0 })
          MockState.sentChat = {}
          assert(OS.Driver.OnInviteClicked("WyInv1") == true)
          assert(#MockState.sentChat == 1 and MockState.sentChat[1].msg == "Welcome WyftInvRdr to Orgrimmar (Free)!",
            "17v-4 Wyft 0c invite whisper must format {price} as 'Free', got: " .. tostring(MockState.sentChat[1] and MockState.sentChat[1].msg))

          local err0 = #__OS_TEST_ERRORS
          MockState.secretSet["SEC_INV_MSG"] = true
          OS.db.driver.inviteText = "SEC_INV_MSG"
          OS.Emit("RIDE_REQUEST", { id = "SecInv", rider = "SecInvRdr", rawRider = "SecInvRdr", adapterId = "wyft", dest = "Orgrimmar", price = 0 })
          MockState.sentChat = {}
          assert(OS.Driver.OnInviteClicked("SecInv") == true and #MockState.sentChat == 0 and #__OS_TEST_ERRORS == err0,
            "17v-4 secret inviteText must stay silent with 0 errors")
          OS.Driver.Close()
        `, "17v-4 Driver.OnInviteClicked hardware-only inviteText, _invWhisSent dedupe, blank/combat/auto silence & Wyft Free");

        // 17v-5 (Issue #3): Step 4 paid arrived rider big button opens trade directly
        const L5 = createLuaState();
        runLua(L5, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          OS.MainWindow.Create()
          OS.db.driver.autoInvite = false

          OS.Driver.Open("Orgrimmar", 20000, 3, "TradeBtn")
          OS.Emit("RIDE_REQUEST", { id = "TrdId1", rider = "PayRider", rawRider = "PayRider", adapterId = "native", dest = "Orgrimmar", price = 20000 })
          local e = OS.Driver.queue[1]
          e.status, e.stage = "accepted", "arrived"
          MockState.inRaid = false
          MockState.inGroup = true
          MockState.groupMembers = { { unit = "party1", name = "PayRider", connected = true } }
          OS.FireWowEvent("GROUP_ROSTER_UPDATE")
          assert(OS.Driver.FindUnitToken("PayRider") == "party1")

          local plan = OS.Driver.NextButtonPlan()
          assert(plan.mode == "trade" and plan.macro == "" and plan.reqId == "TrdId1" and plan.title:find("Open Trade:", 1, true),
            "17v-5 paid arrived must plan mode='trade' with Open Trade title, got mode=" .. tostring(plan.mode) .. " title=" .. tostring(plan.title))
          OS.MainWindow.SyncCastButton()
          local cb = OS.MainWindow.castBtn
          assert(cb and cb.actionMode == "trade" and not cb._osDimmed,
            "17v-5 castBtn must be enabled (not dimmed) in mode='trade'")

          -- Combat click must NOT initiate trade
          MockState.combat = true
          MockState.initiatedTrade = {}
          cb:GetScript("PreClick")(cb, "LeftButton", false)
          cb:GetScript("PostClick")(cb, "LeftButton", false)
          assert(#MockState.initiatedTrade == 0, "17v-5 combat click must not initiate trade")
          MockState.combat = false

          -- Hardware click out of combat opens trade once
          MockState.initiatedTrade = {}
          cb:GetScript("PreClick")(cb, "LeftButton", false)
          cb:GetScript("PostClick")(cb, "LeftButton", false)
          assert(#MockState.initiatedTrade == 1 and MockState.initiatedTrade[1] == "party1",
            "17v-5 click must call InitiateTrade('party1') once, got " .. #MockState.initiatedTrade)

          -- Active trade window switches button back to dimmed 'wait'
          OS.Driver.tradeState = { open = true, reqId = "TrdId1", offered = 0, closedAt = 0, printed = false }
          local wPlan = OS.Driver.NextButtonPlan()
          assert(wPlan.mode == "wait", "17v-5 active tradeState.open must return mode='wait', got " .. tostring(wPlan.mode))
          OS.Driver.tradeState = { open = false, reqId = nil, offered = 0, closedAt = 0, printed = false }

          -- Free (0c) arrived rider still routes to 'thanks'
          e.price = 0
          local fPlan = OS.Driver.NextButtonPlan()
          assert(fPlan.mode == "thanks", "17v-5 free arrived must stay mode='thanks', got " .. tostring(fPlan.mode))
          OS.Driver.Close()
        `, "17v-5 Issue #3 Step 4 paid arrived big button opens trade directly");
      });

      // 17w. v0.4.5: HUD Resize Mode (OS.ClampScale, live previews, step/corner drag, Reset/Cancel/Save, combat safety) & OS.Issue5Log opt-in diagnostic logger
      runSub("17w", () => {
        // 17w-1: OS.ClampScale bounds (0.20..2.00, 1% rounding, invalid/NaN/+-inf/secret -> 1), OS.DEFAULTS.ui defaults, and EnsureDB clamping corrupt schemaVersion=1 & 2 values
        const L1 = createLuaState();
        runLua(L1, `
          local OS = WildSummons
          assert(OS.DEFAULTS and OS.DEFAULTS.ui and
            OS.DEFAULTS.ui.scaleMain == 1 and OS.DEFAULTS.ui.scaleDriver == 1 and OS.DEFAULTS.ui.scaleRider == 1,
            "17w-1 OS.DEFAULTS.ui must default scaleMain/scaleDriver/scaleRider to 1")

          -- Exact bounds & 1% rounding
          assert(OS.ClampScale(0.20) == 0.20 and OS.ClampScale(0.0) == 0.20 and OS.ClampScale(-5) == 0.20 and OS.ClampScale(0.194) == 0.20,
            "17w-1 OS.ClampScale lower bound must clamp to 0.20")
          assert(OS.ClampScale(2.00) == 2.00 and OS.ClampScale(2.01) == 2.00 and OS.ClampScale(999) == 2.00,
            "17w-1 OS.ClampScale upper bound must clamp to 2.00")
          assert(OS.ClampScale(1) == 1 and OS.ClampScale(0.75) == 0.75 and OS.ClampScale(1.25) == 1.25,
            "17w-1 OS.ClampScale exact presets must stay exact")
          assert(OS.ClampScale(0.754) == 0.75 and OS.ClampScale(0.756) == 0.76 and OS.ClampScale(1.235) == 1.24,
            "17w-1 OS.ClampScale must round to 1% increments")
          assert(OS.ClampScale("1.25") == 1.25 and OS.ClampScale("5") == 2.00 and OS.ClampScale("-2") == 0.20,
            "17w-1 OS.ClampScale numeric strings must parse and clamp")

          -- Invalid / nil / bool / non-numeric string / table / NaN / +-inf / secret -> 1
          local secStr, secNum = "SEC_SCALE_STR", 1.77
          MockState.secretSet[secStr] = true
          MockState.secretSet[secNum] = true
          local err0 = #__OS_TEST_ERRORS
          local badInputs = { nil, false, true, "", "abc", "1.5x", {}, function() end, 0/0, math.huge, -math.huge, secStr, secNum }
          for i = 1, 13 do
            local got = OS.ClampScale(badInputs[i])
            assert(got == 1, "17w-1 OS.ClampScale bad input #" .. i .. " must return 1, got " .. tostring(got))
          end
          assert(#__OS_TEST_ERRORS == err0, "17w-1 secret OS.ClampScale inputs must emit 0 errors")

          -- Clean boot populates default scales = 1
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.db.ui.scaleMain == 1 and OS.db.ui.scaleDriver == 1 and OS.db.ui.scaleRider == 1,
            "17w-1 fresh DB must initialize scaleMain/scaleDriver/scaleRider to 1")
        `, "17w-1 OS.ClampScale bounds, rounding, invalid/secret safety & defaults");

        // 17w-1b: EnsureDB / ADDON_LOADED clamps corrupt schemaVersion=1 values on migration
        const L1v1 = createLuaState(`
          WildSummonsDB = {
            schemaVersion = 1,
            ui = { scaleMain = 99, scaleDriver = 0.01, scaleRider = "corrupt" },
          }
        `);
        runLua(L1v1, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.db.schemaVersion == 2, "17w-1 schemaVersion=1 must migrate to 2")
          assert(OS.db.ui.scaleMain == 2.00 and OS.db.ui.scaleDriver == 0.20 and OS.db.ui.scaleRider == 1,
            "17w-1 schemaVersion=1 corrupt scales must clamp on load, got " ..
            tostring(OS.db.ui.scaleMain) .. "," .. tostring(OS.db.ui.scaleDriver) .. "," .. tostring(OS.db.ui.scaleRider))
        `, "17w-1 EnsureDB clamps corrupt schemaVersion=1 scales");

        // 17w-1c: EnsureDB / ADDON_LOADED clamps corrupt schemaVersion=2 values on load (incl. direct EnsureDB without Be)
        const L1v2 = createLuaState(`
          WildSummonsDB = {
            schemaVersion = 2,
            ui = { scaleMain = -3, scaleDriver = 0/0, scaleRider = 1.337 },
          }
        `);
        runLua(L1v2, `
          local OS = WildSummons
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          assert(OS.db.ui.scaleMain == 0.20 and OS.db.ui.scaleDriver == 1 and OS.db.ui.scaleRider == 1.34,
            "17w-1 schemaVersion=2 corrupt scales must clamp on ADDON_LOADED, got " ..
            tostring(OS.db.ui.scaleMain) .. "," .. tostring(OS.db.ui.scaleDriver) .. "," .. tostring(OS.db.ui.scaleRider))

          -- Direct EnsureDB() call with fresh corrupt schemaVersion=2 table
          WildSummonsDB = {
            schemaVersion = 2,
            ui = { scaleMain = math.huge, scaleDriver = false, scaleRider = {} },
          }
          OS.db = nil
          OS.EnsureDB()
          assert(OS.db.ui.scaleMain == 1 and OS.db.ui.scaleDriver == 1 and OS.db.ui.scaleRider == 1,
            "17w-1 direct EnsureDB() must clamp corrupt schemaVersion=2 values to 1")
        `, "17w-1 EnsureDB clamps corrupt schemaVersion=2 scales");

        // 17w-2: p.resizeHudsBtn & /wsum resize open Main overlay + WildSummonsResizeDriver + WildSummonsResizeRider + unscaled WildSummonsResizeBar (0 post-build :SetBackdrop(, Settings card 0 overlaps)
        const L2 = createLuaState();
        runLua(L2, `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.ShowTab("settings")
          local sp = UI.panels.settings
          local card = sp._children[1]
          assert(sp.resizeHudsBtn ~= nil and sp.resizeHudsBtn:GetWidth() == 134 and sp.resizeHudsBtn:GetHeight() == 22,
            "17w-2 Settings p.resizeHudsBtn must exist (134x22)")

          -- Verify Settings card has 41 widgets with 0 overlaps & all within 464x436
          local aL, aT = card:GetLeft(), card:GetTop()
          local rects = {}
          for i = 1, #card._children do
            local ch = card._children[i]
            local x1, y1 = ch:GetLeft() - aL, aT - ch:GetTop()
            local x2, y2
            if ch._type == "FontString" then
              local txt = ch:GetText() or ""
              local rx2 = ch:GetRight() - aL
              x2 = (rx2 > x1) and rx2 or (x1 + math.max(1, #txt) * 6)
              y2 = y1 + ((ch._fontObj == "GameFontNormal") and 13 or 11)
            else
              x2, y2 = ch:GetRight() - aL, aT - ch:GetBottom()
            end
            assert(x1 >= 0 and y1 >= 0 and x2 <= 464 and y2 <= 436,
              string.format("17w-2 Settings child #%d out of 464x436 bounds", i))
            rects[#rects + 1] = { idx = i, x1 = x1, y1 = y1, x2 = x2, y2 = y2 }
          end
          assert(#rects == 41, "17w-2 Settings card must have 41 widgets, got " .. #rects)
          for i = 1, #rects do
            for j = i + 1, #rects do
              local r1, r2 = rects[i], rects[j]
              assert(not (r1.x1 < r2.x2 and r2.x1 < r1.x2 and r1.y1 < r2.y2 and r2.y1 < r1.y2),
                string.format("17w-2 Settings overlap between #%d and #%d", r1.idx, r2.idx))
            end
          end

          -- Non-1 saved scales verify previews scale while WildSummonsResizeBar stays unscaled (scale=1)
          OS.db.ui.scaleMain, OS.db.ui.scaleDriver, OS.db.ui.scaleRider = 0.50, 1.50, 0.75
          assert(UI.resizeMode == false and UI.resizeBar == nil and MockState.frames["WildSummonsResizeDriver"] == nil,
            "17w-2 resize frames must be lazily built")

          -- Open via Settings p.resizeHudsBtn
          sp.resizeHudsBtn._scripts["OnClick"](sp.resizeHudsBtn)
          assert(UI.resizeMode == true, "17w-2 p.resizeHudsBtn must enter resizeMode")
          local ov, rd, rr, bar = UI.resizeOverlay, UI.resizeDriver, UI.resizeRider, UI.resizeBar
          assert(ov ~= nil and ov:IsShown() and ov:GetParent() == UI.frame and ov.handle ~= nil and ov.pill ~= nil,
            "17w-2 Main overlay must be shown on UI.frame with handle & pill")
          assert(rd ~= nil and rd == MockState.frames["WildSummonsResizeDriver"] and rd:IsShown() and rd:GetScale() == 1.50,
            "17w-2 WildSummonsResizeDriver must be shown at scaleDriver=1.50")
          assert(rr ~= nil and rr == MockState.frames["WildSummonsResizeRider"] and rr:IsShown() and rr:GetScale() == 0.75,
            "17w-2 WildSummonsResizeRider must be shown at scaleRider=0.75")
          assert(bar ~= nil and bar == MockState.frames["WildSummonsResizeBar"] and bar:IsShown() and bar:GetScale() == 1,
            "17w-2 WildSummonsResizeBar must be shown and unscaled (scale=1)")
          assert(UI.frame:GetScale() == 0.50, "17w-2 Main frame must display at scaleMain=0.50")
          assert(ov.pill.text:GetText() == "50%" and rd.pill.text:GetText() == "150%" and rr.pill.text:GetText() == "75%",
            "17w-2 % pills must match initial scales")
          assert(bar.mainBtn.text:GetText() == "Main 50%" and bar.driverBtn.text:GetText() == "Driver 150%" and bar.riderBtn.text:GetText() == "Rider 75%",
            "17w-2 unscaled resizeBar buttons must match initial scales")

          -- Record SetBackdrop count after lazy build, then toggle off/on via /wsum resize -> 0 post-build SetBackdrop calls
          local bdAfterBuild = MockState.setBackdropCalls
          SlashCmdList.WILDSUMMONS("resize")
          assert(UI.resizeMode == false and not ov:IsShown() and not rd:IsShown() and not rr:IsShown() and not bar:IsShown(),
            "17w-2 /wsum resize while active must close resize mode & hide all 4 resize frames")
          SlashCmdList.WILDSUMMONS("resize")
          assert(UI.resizeMode == true and ov:IsShown() and rd:IsShown() and rr:IsShown() and bar:IsShown() and bar:GetScale() == 1,
            "17w-2 /wsum resize must reopen all 4 resize frames with unscaled bar")
          bar.cancelBtn._scripts["OnClick"](bar.cancelBtn)
          assert(UI.resizeMode == false and MockState.setBackdropCalls == bdAfterBuild,
            "17w-2 post-build resize open/close must make 0 SetBackdrop calls, delta=" .. tostring(MockState.setBackdropCalls - bdAfterBuild))
        `, "17w-2 p.resizeHudsBtn & /wsum resize open all 4 resize frames (0 post-build SetBackdrop, 0 Settings overlaps)");

        // 17w-3: % pill click & unscaled bar step buttons cycling 50->75->100->125->150->50% (incl. 20%->50% escape hatch) with invariant center; corner drag 20%-200% locked aspect ratio, zero initial jump, and 12000 coordinate clamp in a3/bk
        const L3 = createLuaState();
        runLua(L3, `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()
          MockState.uiEffectiveScale = 0.80

          -- Place Main off-center before entering resize mode so center invariance is non-trivial
          UI.frame:ClearAllPoints()
          UI.frame:SetPoint("CENTER", UIParent, "CENTER", 120, -80)
          OS.db.ui.point, OS.db.ui.x, OS.db.ui.y = "CENTER", 120, -80
          SlashCmdList.WILDSUMMONS("resize")

          local f, ov, rd, rr, bar = UI.frame, UI.resizeOverlay, UI.resizeDriver, UI.resizeRider, UI.resizeBar
          local function VisCenter(fr)
            local cx, cy = fr:GetCenter()
            local s = fr:GetScale()
            return cx * s, cy * s
          end
          local mCx0, mCy0 = VisCenter(f)
          local dCx0, dCy0 = VisCenter(rd)
          local rCx0, rCy0 = VisCenter(rr)
          assert(math.abs(mCx0 - 632) < 0.01 and math.abs(mCy0 - 304) < 0.01,
            "17w-3 expected initial Main visual center (632,304), got " .. mCx0 .. "," .. mCy0)

          -- Cycle Main via % pill: 100 -> 125 -> 150 -> 50 -> 75 -> 100 with invariant center
          local seq = { { 1.25, "125%" }, { 1.50, "150%" }, { 0.50, "50%" }, { 0.75, "75%" }, { 1.00, "100%" } }
          for i = 1, #seq do
            ov.pill._scripts["OnClick"](ov.pill)
            local expS, expTxt = seq[i][1], seq[i][2]
            assert(f:GetScale() == expS and ov.pill.text:GetText() == expTxt and bar.mainBtn.text:GetText() == ("Main " .. expTxt),
              "17w-3 Main pill cycle #" .. i .. " expected " .. expTxt .. ", got " .. tostring(f:GetScale()) .. "/" .. tostring(ov.pill.text:GetText()))
            local cx, cy = VisCenter(f)
            assert(math.abs(cx - mCx0) < 0.01 and math.abs(cy - mCy0) < 0.01,
              "17w-3 Main pill step #" .. i .. " drifted visual center: " .. cx .. "," .. cy .. " vs " .. mCx0 .. "," .. mCy0)
            assert(bar:GetScale() == 1, "17w-3 resizeBar must remain unscaled during stepping")
          end

          -- Cycle Driver & Rider via unscaled bar step buttons with invariant center
          for i = 1, #seq do
            bar.driverBtn._scripts["OnClick"](bar.driverBtn)
            bar.riderBtn._scripts["OnClick"](bar.riderBtn)
            local expS, expTxt = seq[i][1], seq[i][2]
            assert(rd:GetScale() == expS and rd.pill.text:GetText() == expTxt and bar.driverBtn.text:GetText() == ("Driver " .. expTxt),
              "17w-3 Driver bar cycle #" .. i .. " mismatch")
            assert(rr:GetScale() == expS and rr.pill.text:GetText() == expTxt and bar.riderBtn.text:GetText() == ("Rider " .. expTxt),
              "17w-3 Rider bar cycle #" .. i .. " mismatch")
            local dcx, dcy = VisCenter(rd)
            local rcx, rcy = VisCenter(rr)
            assert(math.abs(dcx - dCx0) < 0.01 and math.abs(dcy - dCy0) < 0.01, "17w-3 Driver visual center drifted")
            assert(math.abs(rcx - rCx0) < 0.01 and math.abs(rcy - rCy0) < 0.01, "17w-3 Rider visual center drifted")
          end

          -- Corner drag on Main (520x580) with non-1 UIParent effectiveScale=0.80: zero initial jump, locked aspect ratio, 20%-200% clamp
          local h = ov.handle
          local e = UIParent:GetEffectiveScale()
          assert(e == 0.80)
          local s0 = f:GetScale()
          local l0, t0 = f:GetLeft() * s0, f:GetTop() * s0
          -- Right-click must NOT start drag
          MockState.mouseDown = true
          h:GetScript("OnMouseDown")(h, "RightButton")
          assert(h:GetScript("OnUpdate") == nil, "17w-3 right-click on corner handle must not start drag")

          -- Grab 7 UIParent-units inside the BR corner -> OnMouseDown + immediate OnUpdate = zero initial jump
          local grabX = l0 + 520 * s0 - 7
          local grabY = t0 - 580 * s0 + 6
          MockState.cursorX, MockState.cursorY = grabX * e, grabY * e
          h:GetScript("OnMouseDown")(h, "LeftButton")
          local onUpd = h:GetScript("OnUpdate")
          assert(type(onUpd) == "function", "17w-3 LeftButton OnMouseDown must mount OnUpdate")
          onUpd(h, 0.016)
          assert(f:GetScale() == s0 and math.abs(f:GetLeft() * f:GetScale() - l0) < 0.01 and math.abs(f:GetTop() * f:GetScale() - t0) < 0.01,
            "17w-3 initial OnUpdate with unmoved cursor must produce zero jump")

          -- Drag diagonally to exact 1.50x: locked 520:580 aspect ratio & pinned top-left
          MockState.cursorX = (grabX + 520 * 0.50) * e
          MockState.cursorY = (grabY - 580 * 0.50) * e
          onUpd(h, 0.016)
          assert(f:GetScale() == 1.50 and f:GetWidth() == 520 and f:GetHeight() == 580,
            "17w-3 diagonal drag must scale uniformly to 1.50 keeping 520x580 aspect ratio, got " .. tostring(f:GetScale()))
          assert(ov.pill.text:GetText() == "150%" and bar.mainBtn.text:GetText() == "Main 150%")
          assert(math.abs(f:GetLeft() * 1.50 - l0) < 0.01 and math.abs(f:GetTop() * 1.50 - t0) < 0.01,
            "17w-3 top-left corner must stay pinned during drag")

          -- Horizontal-only drag still projects cleanly onto diagonal & preserves exact 520:580 aspect ratio
          MockState.cursorX = (grabX + 200) * e
          MockState.cursorY = grabY * e
          onUpd(h, 0.016)
          assert(f:GetWidth() == 520 and f:GetHeight() == 580 and f:GetScale() > 1.00 and f:GetScale() < 1.50,
            "17w-3 off-axis drag must preserve locked 520:580 aspect ratio")

          -- Clamp upper bound at 200% (2.00)
          MockState.cursorX = (grabX + 5000) * e
          MockState.cursorY = (grabY - 5000) * e
          onUpd(h, 0.016)
          assert(f:GetScale() == 2.00 and ov.pill.text:GetText() == "200%" and bar.mainBtn.text:GetText() == "Main 200%",
            "17w-3 corner drag must clamp upper bound at 2.00 (200%), got " .. tostring(f:GetScale()))

          -- Clamp lower bound at 20% (0.20)
          MockState.cursorX = (grabX - 5000) * e
          MockState.cursorY = (grabY + 5000) * e
          onUpd(h, 0.016)
          assert(f:GetScale() == 0.20 and ov.pill.text:GetText() == "20%" and bar.mainBtn.text:GetText() == "Main 20%",
            "17w-3 corner drag must clamp lower bound at 0.20 (20%), got " .. tostring(f:GetScale()))

          -- Releasing LeftButton via OnMouseUp ends drag & re-centers cleanly
          local cxPreUp, cyPreUp = VisCenter(f)
          h:GetScript("OnMouseUp")(h, "LeftButton")
          assert(h:GetScript("OnUpdate") == nil, "17w-3 OnMouseUp must clear OnUpdate")
          assert(f:GetPoint(1) == "CENTER", "17w-3 drag completion must re-anchor CENTER")
          local cxPostUp, cyPostUp = VisCenter(f)
          assert(math.abs(cxPostUp - cxPreUp) < 0.01 and math.abs(cyPostUp - cyPreUp) < 0.01,
            "17w-3 OnMouseUp re-centering must preserve visual center")

          -- 20% -> 50% escape hatch via unscaled control bar button with invariant visual center
          bar.mainBtn._scripts["OnClick"](bar.mainBtn)
          assert(f:GetScale() == 0.50 and ov.pill.text:GetText() == "50%" and bar.mainBtn.text:GetText() == "Main 50%",
            "17w-3 20% -> 50% escape hatch must jump to 50%, got " .. tostring(f:GetScale()))
          local cxEsc, cyEsc = VisCenter(f)
          assert(math.abs(cxEsc - cxPostUp) < 0.01 and math.abs(cyEsc - cyPostUp) < 0.01,
            "17w-3 20% -> 50% escape hatch must preserve visual center")

          -- Also verify IsMouseButtonDown("LeftButton")==false stops drag inside OnUpdate
          local drH = rd.handle
          MockState.mouseDown = true
          drH:GetScript("OnMouseDown")(drH, "LeftButton")
          assert(type(drH:GetScript("OnUpdate")) == "function")
          MockState.mouseDown = false
          drH:GetScript("OnUpdate")(drH, 0.016)
          assert(drH:GetScript("OnUpdate") == nil, "17w-3 IsMouseButtonDown=false must auto-stop drag in OnUpdate")

          bar.cancelBtn._scripts["OnClick"](bar.cancelBtn)
          MockState.uiEffectiveScale = 1

          -- 12000 coordinate clamp in bk (OnDragStop save) & a3 (DB_READY restore)
          -- Valid high scaled coords (e.g. x=2500 at 0.20x and up to 12000) must save & restore
          f:ClearAllPoints()
          f:SetPoint("CENTER", UIParent, "CENTER", 11500, -11500)
          f:GetScript("OnDragStart")(f)
          f:GetScript("OnDragStop")(f)
          assert(OS.db.ui.point == "CENTER" and OS.db.ui.x == 11500 and OS.db.ui.y == -11500,
            "17w-3 bk must persist coords within +-12000, got " .. tostring(OS.db.ui.x) .. "," .. tostring(OS.db.ui.y))

          -- Out-of-range coords (>12000) rejected by bk (DB stays at 11500,-11500)
          f:ClearAllPoints()
          f:SetPoint("CENTER", UIParent, "CENTER", 12001, 50)
          f:GetScript("OnDragStart")(f)
          f:GetScript("OnDragStop")(f)
          assert(OS.db.ui.x == 11500 and OS.db.ui.y == -11500, "17w-3 bk must reject |x|>12000")
          f:ClearAllPoints()
          f:SetPoint("CENTER", UIParent, "CENTER", 50, -12001)
          f:GetScript("OnDragStart")(f)
          f:GetScript("OnDragStop")(f)
          assert(OS.db.ui.x == 11500 and OS.db.ui.y == -11500, "17w-3 bk must reject |y|>12000")

          -- a3 via DB_READY: exact boundary +-12000 restored, >12000 reset to CENTER 0,0
          OS.db.ui.point, OS.db.ui.x, OS.db.ui.y = "TOPLEFT", 12000, -12000
          OS.Emit("DB_READY", OS.db)
          local ptOk, _, _, xOk, yOk = f:GetPoint(1)
          assert(ptOk == "TOPLEFT" and xOk == 12000 and yOk == -12000,
            "17w-3 a3 must accept exact +-12000 boundary, got " .. tostring(ptOk) .. " " .. tostring(xOk) .. "," .. tostring(yOk))

          OS.db.ui.point, OS.db.ui.x, OS.db.ui.y = "TOPLEFT", 12001, 0
          OS.Emit("DB_READY", OS.db)
          local ptC1, _, _, xC1, yC1 = f:GetPoint(1)
          assert(ptC1 == "CENTER" and xC1 == 0 and yC1 == 0,
            "17w-3 a3 must reset |x|>12000 to CENTER 0,0, got " .. tostring(ptC1) .. " " .. tostring(xC1) .. "," .. tostring(yC1))

          OS.db.ui.point, OS.db.ui.x, OS.db.ui.y = "BOTTOMRIGHT", 0, -15000
          OS.Emit("DB_READY", OS.db)
          local ptC2, _, _, xC2, yC2 = f:GetPoint(1)
          assert(ptC2 == "CENTER" and xC2 == 0 and yC2 == 0,
            "17w-3 a3 must reset |y|>12000 to CENTER 0,0")
        `, "17w-3 % pill & bar stepping, invariant center, corner drag 20%-200% & 12000 clamp");

        // 17w-4: Reset 100%, Cancel / OnHide Esc revert, Save / Done (persists scales, ApplyAllScales, QueueDrawer stays scale 1, cA flips at 0.20 & 2.00)
        const L4 = createLuaState();
        runLua(L4, `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()

          -- Seed initial non-1 saved scales & custom anchor
          OS.db.ui.scaleMain, OS.db.ui.scaleDriver, OS.db.ui.scaleRider = 1.25, 0.75, 1.50
          OS.db.ui.point, OS.db.ui.x, OS.db.ui.y = "TOPLEFT", 180, -90
          OS.Emit("DB_READY", OS.db)
          local f = UI.frame
          assert(f:GetScale() == 1.25 and UI.miniHud:GetScale() == 0.75 and UI.castBtn:GetScale() == 0.75 and UI.riderHud:GetScale() == 1.50)

          -- 1) Reset 100% resets all 3 live previews without mutating DB yet, then Cancel reverts original scale & position
          UI.ToggleResizeMode()
          local ov, rd, rr, bar = UI.resizeOverlay, UI.resizeDriver, UI.resizeRider, UI.resizeBar
          bar.mainBtn._scripts["OnClick"](bar.mainBtn) -- 1.25 -> 1.50
          bar.resetBtn._scripts["OnClick"](bar.resetBtn)
          assert(UI.resizeMode == true and f:GetScale() == 1 and rd:GetScale() == 1 and rr:GetScale() == 1,
            "17w-4 Reset 100% must set all 3 live preview scales to 1.00")
          assert(ov.pill.text:GetText() == "100%" and rd.pill.text:GetText() == "100%" and rr.pill.text:GetText() == "100%")
          assert(OS.db.ui.scaleMain == 1.25 and OS.db.ui.scaleDriver == 0.75 and OS.db.ui.scaleRider == 1.50,
            "17w-4 Reset 100% must not save to DB until Save / Done")

          bar.cancelBtn._scripts["OnClick"](bar.cancelBtn)
          local p1, _, _, x1, y1 = f:GetPoint(1)
          assert(UI.resizeMode == false and not bar:IsShown() and not ov:IsShown() and not rd:IsShown() and not rr:IsShown(),
            "17w-4 Cancel must close resize mode and hide all previews")
          assert(f:GetScale() == 1.25 and p1 == "TOPLEFT" and x1 == 180 and y1 == -90,
            "17w-4 Cancel must restore original Main scale & anchor, got s=" .. tostring(f:GetScale()) .. " pt=" .. tostring(p1) .. " " .. tostring(x1) .. "," .. tostring(y1))
          assert(OS.db.ui.scaleMain == 1.25 and OS.db.ui.scaleDriver == 0.75 and OS.db.ui.scaleRider == 1.50,
            "17w-4 Cancel must leave DB scales untouched")

          -- 2) OnHide Esc revert (hiding WildSummonsResizeBar directly) restores original scale & position without saving
          UI.ToggleResizeMode()
          bar.mainBtn._scripts["OnClick"](bar.mainBtn) -- 1.50
          bar.driverBtn._scripts["OnClick"](bar.driverBtn) -- 1.00
          bar.riderBtn._scripts["OnClick"](bar.riderBtn) -- 0.50
          bar:Hide()
          local p2, _, _, x2, y2 = f:GetPoint(1)
          assert(UI.resizeMode == false and not ov:IsShown() and not rd:IsShown() and not rr:IsShown(),
            "17w-4 OnHide Esc on resizeBar must exit resizeMode & hide all previews")
          assert(f:GetScale() == 1.25 and p2 == "TOPLEFT" and x2 == 180 and y2 == -90,
            "17w-4 OnHide Esc must restore original Main scale & anchor")
          assert(OS.db.ui.scaleMain == 1.25 and OS.db.ui.scaleDriver == 0.75 and OS.db.ui.scaleRider == 1.50,
            "17w-4 OnHide Esc must not persist draft scales")

          -- 3) Save / Done persists scaleMain/scaleDriver/scaleRider, calls ApplyAllScales(), QueueDrawer stays scale=1
          UI.ToggleResizeMode()
          -- 1.25 -> 1.50 -> 0.50 -> 0.75 for Main; 0.75 -> 1.00 -> 1.25 -> 1.50 for Driver; 1.50 -> 0.50 -> 0.75 -> 1.00 -> 1.25 for Rider
          for _ = 1, 3 do bar.mainBtn._scripts["OnClick"](bar.mainBtn) end
          for _ = 1, 3 do bar.driverBtn._scripts["OnClick"](bar.driverBtn) end
          for _ = 1, 4 do bar.riderBtn._scripts["OnClick"](bar.riderBtn) end
          bar.saveBtn._scripts["OnClick"](bar.saveBtn)

          assert(UI.resizeMode == false and not bar:IsShown() and not ov:IsShown() and not rd:IsShown() and not rr:IsShown(),
            "17w-4 Save / Done must close resize mode")
          assert(OS.db.ui.scaleMain == 0.75 and OS.db.ui.scaleDriver == 1.50 and OS.db.ui.scaleRider == 1.25,
            "17w-4 Save / Done must persist scaleMain=0.75, scaleDriver=1.50, scaleRider=1.25, got " ..
            tostring(OS.db.ui.scaleMain) .. "," .. tostring(OS.db.ui.scaleDriver) .. "," .. tostring(OS.db.ui.scaleRider))
          local qd = UI.miniHud.queueDrawer
          assert(qd ~= nil and qd == MockState.frames["WildSummonsQueueDrawer"])
          assert(UI.frame:GetScale() == 0.75 and UI.miniHud:GetScale() == 1.50 and UI.castBtn:GetScale() == 1.50 and UI.riderHud:GetScale() == 1.25,
            "17w-4 Save / Done must call UI.ApplyAllScales() across Main/MiniHud/CastBtn/RiderHud")
          assert(qd:GetScale() == 1 and qd:GetEffectiveScale() == 1.50,
            "17w-4 WildSummonsQueueDrawer must stay scale=1 (NOT double-scaled) and inherit effectiveScale=1.50, got scale=" ..
            tostring(qd:GetScale()) .. " eff=" .. tostring(qd:GetEffectiveScale()))

          -- 4) cA(a,h) queueDrawer flip math at scaleDriver=0.20 and scaleDriver=2.00
          OS.db.driver.autoInvite = false
          OS.Driver.Open("Orgrimmar", 50000, 3, "ScaleFlip")
          OS.Emit("RIDE_REQUEST", { id = "FlpId1", rider = "FlipRider", rawRider = "FlipRider", adapterId = "native", dest = "Orgrimmar", price = 50000 })
          local mh = UI.miniHud
          assert(qd:IsShown(), "17w-4 QueueDrawer must be shown with active rider")

          -- At 0.20x on 1024x768: scaled screen width d = 1024/0.20 = 5120 (d-428 = 4692)
          UIParent:SetSize(1024, 768)
          OS.db.ui.scaleDriver = 0.20
          mh:ClearAllPoints(); mh:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 600, 200)
          UI.ApplyAllScales()
          assert(mh:GetScale() == 0.20 and UI.castBtn:GetScale() == 0.20 and qd:GetScale() == 1)
          assert(qd:GetPoint(1) == "TOP", "17w-4 at 0.20x with room below, cA must anchor below (TOP), got " .. tostring(qd:GetPoint(1)))

          mh:ClearAllPoints(); mh:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 600, 10)
          UI.ApplyAllScales()
          assert(qd:GetPoint(1) == "TOPLEFT",
            "17w-4 at 0.20x near bottom with l=600 (600+416=1016 <= 5120-428), cA must flip RIGHT (TOPLEFT), got " .. tostring(qd:GetPoint(1)))

          mh:ClearAllPoints(); mh:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 4500, 10)
          UI.ApplyAllScales()
          assert(qd:GetPoint(1) == "TOPRIGHT",
            "17w-4 at 0.20x near bottom-right (4500+416=4916 > 5120-428), cA must flip LEFT (TOPRIGHT), got " .. tostring(qd:GetPoint(1)))

          -- At 2.00x on 1920x1080: scaled screen width d = 1920/2.00 = 960 (d-428 = 532)
          UIParent:SetSize(1920, 1080)
          OS.db.ui.scaleDriver = 2.00
          mh:ClearAllPoints(); mh:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 50, 200)
          UI.ApplyAllScales()
          assert(mh:GetScale() == 2.00 and UI.castBtn:GetScale() == 2.00 and qd:GetScale() == 1)
          assert(qd:GetPoint(1) == "TOP", "17w-4 at 2.00x with room below, cA must anchor below (TOP), got " .. tostring(qd:GetPoint(1)))

          mh:ClearAllPoints(); mh:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 50, 10)
          UI.ApplyAllScales()
          assert(qd:GetPoint(1) == "TOPLEFT",
            "17w-4 at 2.00x near bottom-left (50+416=466 <= 960-428), cA must flip RIGHT (TOPLEFT), got " .. tostring(qd:GetPoint(1)))

          mh:ClearAllPoints(); mh:SetPoint("BOTTOMLEFT", UIParent, "BOTTOMLEFT", 450, 10)
          UI.ApplyAllScales()
          assert(qd:GetPoint(1) == "TOPRIGHT",
            "17w-4 at 2.00x near bottom-right (450+416=866 > 960-428 & l>=420), cA must flip LEFT (TOPRIGHT), got " .. tostring(qd:GetPoint(1)))

          OS.Driver.Close()
        `, "17w-4 Reset 100%, Cancel/OnHide Esc revert, Save/Done, QueueDrawer non-double-scale & cA flip at 0.20/2.00");

        // 17w-5: Combat safety (refuse resize in combat, PLAYER_REGEN_DISABLED mid-drag aborts & closes cleanly without touching castBtn, ApplyAllScales sets castScaleDirty=true without castBtn:SetScale, PLAYER_REGEN_ENABLED flushes lockstep)
        const L5 = createLuaState();
        runLua(L5, `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")
          UI.Create()

          -- 1) Entering resize mode in combat is refused
          MockState.combat = true
          MockState.prints = {}
          UI.ToggleResizeMode()
          assert(UI.resizeMode == false and UI.resizeBar == nil, "17w-5 ToggleResizeMode in combat must be refused")
          SlashCmdList.WILDSUMMONS("resize")
          assert(UI.resizeMode == false and UI.resizeBar == nil, "17w-5 /wsum resize in combat must be refused")
          local foundRefuse = false
          for i = 1, #MockState.prints do
            if MockState.prints[i]:lower():find("combat", 1, true) then foundRefuse = true end
          end
          assert(foundRefuse, "17w-5 combat refusal must print combat warning")
          MockState.combat = false

          -- 2) PLAYER_REGEN_DISABLED mid-drag aborts drag & closes previews cleanly without touching WildSummonsCastButton
          UI.frame:ClearAllPoints()
          UI.frame:SetPoint("CENTER", UIParent, "CENTER", 50, -30)
          OS.db.ui.point, OS.db.ui.x, OS.db.ui.y = "CENTER", 50, -30
          UI.ToggleResizeMode()
          local ov, rd, rr, bar = UI.resizeOverlay, UI.resizeDriver, UI.resizeRider, UI.resizeBar
          local h = ov.handle
          local castCallsPre = UI.castBtn._setScaleCalls or 0

          MockState.mouseDown = true
          MockState.cursorX, MockState.cursorY = 700, 100
          h:GetScript("OnMouseDown")(h, "LeftButton")
          assert(type(h:GetScript("OnUpdate")) == "function", "17w-5 drag OnUpdate must be active before combat")
          MockState.cursorX, MockState.cursorY = 900, -100
          h:GetScript("OnUpdate")(h, 0.016)
          assert(UI.frame:GetScale() > 1.00, "17w-5 mid-drag scale must have changed before combat")

          MockState.combat = true
          OS.FireWowEvent("PLAYER_REGEN_DISABLED")
          assert(UI.resizeMode == false, "17w-5 PLAYER_REGEN_DISABLED must exit resizeMode")
          assert(h:GetScript("OnUpdate") == nil, "17w-5 PLAYER_REGEN_DISABLED must abort corner drag OnUpdate")
          assert(not ov:IsShown() and not rd:IsShown() and not rr:IsShown() and not bar:IsShown(),
            "17w-5 PLAYER_REGEN_DISABLED must hide all resize previews & bar")
          local rp, _, _, rx, ry = UI.frame:GetPoint(1)
          assert(UI.frame:GetScale() == 1 and rp == "CENTER" and rx == 50 and ry == -30,
            "17w-5 PLAYER_REGEN_DISABLED mid-drag must revert Main scale & position cleanly")
          assert((UI.castBtn._setScaleCalls or 0) == castCallsPre,
            "17w-5 PLAYER_REGEN_DISABLED resize abort must NOT call WildSummonsCastButton:SetScale")
          MockState.combat = false
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")

          -- 3) UI.ApplyAllScales() in combat sets UI.castScaleDirty=true without calling castBtn:SetScale, then PLAYER_REGEN_ENABLED flushes miniHud + castBtn in lockstep
          OS.db.ui.scaleMain, OS.db.ui.scaleDriver, OS.db.ui.scaleRider = 0.80, 1.40, 0.90
          MockState.combat = true
          local castCalls1 = UI.castBtn._setScaleCalls or 0
          local miniCalls1 = UI.miniHud._setScaleCalls or 0
          UI.ApplyAllScales()
          assert(UI.frame:GetScale() == 0.80 and UI.riderHud:GetScale() == 0.90,
            "17w-5 non-protected Main & RiderHud may scale in combat")
          assert(UI.castScaleDirty == true and UI.castButtonDirty == true,
            "17w-5 ApplyAllScales in combat must set UI.castScaleDirty=true & UI.castButtonDirty=true")
          assert((UI.castBtn._setScaleCalls or 0) == castCalls1 and UI.castBtn:GetScale() == 1,
            "17w-5 ApplyAllScales in combat must NOT call castBtn:SetScale")
          assert((UI.miniHud._setScaleCalls or 0) == miniCalls1 and UI.miniHud:GetScale() == 1,
            "17w-5 ApplyAllScales in combat must keep miniHud deferred in lockstep with castBtn")

          MockState.combat = false
          OS.FireWowEvent("PLAYER_REGEN_ENABLED")
          assert(UI.castScaleDirty == false, "17w-5 PLAYER_REGEN_ENABLED must clear UI.castScaleDirty")
          assert(UI.miniHud:GetScale() == 1.40 and UI.castBtn:GetScale() == 1.40,
            "17w-5 PLAYER_REGEN_ENABLED must flush miniHud & castBtn scales in lockstep to 1.40, got mini=" ..
            tostring(UI.miniHud:GetScale()) .. " cast=" .. tostring(UI.castBtn:GetScale()))
          assert((UI.castBtn._setScaleCalls or 0) > castCalls1 and UI.miniHud.queueDrawer:GetScale() == 1,
            "17w-5 castBtn:SetScale must run after combat while queueDrawer stays scale=1")
        `, "17w-5 combat safety: refuse in combat, mid-drag abort without touching castBtn & castScaleDirty lockstep flush");

        // 17w-6: Issue #5 per-target addon-whisper CHAT_MSG_SYSTEM suppression (Core/Init.lua) + dual ChatFrameUtil filter registration + Stage 3 & /wsum help regressions
        const L7 = createLuaState(`
          MockState.utilChatFilters = {}
          ChatFrameUtil = {
            AddMessageEventFilter = function(ev, fn)
              MockState.utilChatFilters[ev] = MockState.utilChatFilters[ev] or {}
              MockState.utilChatFilters[ev][#MockState.utilChatFilters[ev] + 1] = fn
            end,
          }
        `);
        runLua(L7, `
          local OS = WildSummons
          local UI = OS.MainWindow
          OS.FireWowEvent("ADDON_LOADED", "WildSummons")
          OS.FireWowEvent("PLAYER_LOGIN")

          -- (6) Distinct ChatFrame_AddMessageEventFilter and ChatFrameUtil.AddMessageEventFilter BOTH receive CHAT_MSG_SYSTEM & CHAT_MSG_CHANNEL_NOTICE
          assert(MockState.chatFilters["CHAT_MSG_SYSTEM"] and #MockState.chatFilters["CHAT_MSG_SYSTEM"] >= 1,
            "17w-7 ChatFrame_AddMessageEventFilter must receive CHAT_MSG_SYSTEM")
          assert(MockState.chatFilters["CHAT_MSG_CHANNEL_NOTICE"] and #MockState.chatFilters["CHAT_MSG_CHANNEL_NOTICE"] >= 1,
            "17w-7 ChatFrame_AddMessageEventFilter must receive CHAT_MSG_CHANNEL_NOTICE")
          assert(MockState.utilChatFilters["CHAT_MSG_SYSTEM"] and #MockState.utilChatFilters["CHAT_MSG_SYSTEM"] >= 1,
            "17w-7 distinct ChatFrameUtil.AddMessageEventFilter must ALSO receive CHAT_MSG_SYSTEM")
          assert(MockState.utilChatFilters["CHAT_MSG_CHANNEL_NOTICE"] and #MockState.utilChatFilters["CHAT_MSG_CHANNEL_NOTICE"] >= 1,
            "17w-7 distinct ChatFrameUtil.AddMessageEventFilter must ALSO receive CHAT_MSG_CHANNEL_NOTICE")

          local sysF1 = MockState.chatFilters["CHAT_MSG_SYSTEM"][#MockState.chatFilters["CHAT_MSG_SYSTEM"]]
          local sysF2 = MockState.utilChatFilters["CHAT_MSG_SYSTEM"][#MockState.utilChatFilters["CHAT_MSG_SYSTEM"]]
          local chF1 = MockState.chatFilters["CHAT_MSG_CHANNEL_NOTICE"][#MockState.chatFilters["CHAT_MSG_CHANNEL_NOTICE"]]
          local chF2 = MockState.utilChatFilters["CHAT_MSG_CHANNEL_NOTICE"][#MockState.utilChatFilters["CHAT_MSG_CHANNEL_NOTICE"]]
          assert(chF1(ChatFrame1, "CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "", "", "", "", "", "OpenSummonH") == true)
          assert(chF2(ChatFrame1, "CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "", "", "", "", "", "OpenSummonH") == true)
          assert(chF1(ChatFrame1, "CHAT_MSG_CHANNEL_NOTICE", "YOU_JOINED", "", "", "", "", "", "", "", "General") == false)

          -- (1) OS.SendAddonMsg WHISPER marks target (and space/hyphen alt key) suppressed for 10s
          OS._suppressNotFoundUntil = 0
          local okTx = OS.SendAddonMsg("WUBER", "D~1~Rog'mar", "WHISPER", "Zaajechany Zygmunt")
          assert(okTx == true, "17w-7 SendAddonMsg WHISPER must succeed")
          assert(OS.IsSuppressedNotFound("Zaajechany Zygmunt") == true,
            "17w-7 SendAddonMsg WHISPER must mark 'Zaajechany Zygmunt' suppressed")
          assert(OS.IsSuppressedNotFound("Zaajechany-Zygmunt") == true,
            "17w-7 SendAddonMsg WHISPER must also match hyphenated 'Zaajechany-Zygmunt'")

          -- (2) CHAT_MSG_SYSTEM filter returns true for suppressed player even when OS._suppressNotFoundUntil == 0
          assert(OS._suppressNotFoundUntil == 0)
          assert(sysF1(ChatFrame1, "CHAT_MSG_SYSTEM", "No player named 'Zaajechany Zygmunt' is currently playing.") == true,
            "17w-7 CHAT_MSG_SYSTEM filter (global) must suppress 'Zaajechany Zygmunt' with _suppressNotFoundUntil==0")
          assert(sysF2(ChatFrame1, "CHAT_MSG_SYSTEM", "No player named 'Zaajechany Zygmunt' is currently playing.") == true,
            "17w-7 CHAT_MSG_SYSTEM filter (ChatFrameUtil) must suppress 'Zaajechany Zygmunt' with _suppressNotFoundUntil==0")
          assert(sysF1(ChatFrame1, "CHAT_MSG_SYSTEM", "No player named 'Zaajechany-Zygmunt' is currently playing.") == true,
            "17w-7 CHAT_MSG_SYSTEM filter must also suppress hyphenated 'Zaajechany-Zygmunt'")

          -- (3) Unrelated manual /w typo returns false (never swallowed)
          assert(OS.IsSuppressedNotFound("ManualTypo Player") == false)
          assert(sysF1(ChatFrame1, "CHAT_MSG_SYSTEM", "No player named 'ManualTypo Player' is currently playing.") == false,
            "17w-7 unrelated 'ManualTypo Player' must NOT be suppressed")
          assert(sysF2(ChatFrame1, "CHAT_MSG_SYSTEM", "No player named 'ManualTypo Player' is currently playing.") == false,
            "17w-7 ChatFrameUtil filter must NOT suppress unrelated 'ManualTypo Player'")

          -- (4) Advancing MockState.time by 10.5s expires suppression
          MockState.time = MockState.time + 10.5
          assert(OS.IsSuppressedNotFound("Zaajechany Zygmunt") == false,
            "17w-7 'Zaajechany Zygmunt' must expire after +10.5s")
          assert(OS.IsSuppressedNotFound("Zaajechany-Zygmunt") == false,
            "17w-7 'Zaajechany-Zygmunt' must expire after +10.5s")
          assert(sysF1(ChatFrame1, "CHAT_MSG_SYSTEM", "No player named 'Zaajechany Zygmunt' is currently playing.") == false,
            "17w-7 expired 'Zaajechany Zygmunt' must return false from CHAT_MSG_SYSTEM filter")

          -- (5) Secret / nil / empty inputs never throw + 128-entry cap preserves newly added target
          local err0 = #__OS_TEST_ERRORS
          local secVal = "SEC_ISSUE5_TGT"
          MockState.secretSet[secVal] = true
          OS.NoteAddonWhisper(nil)
          OS.NoteAddonWhisper("")
          OS.NoteAddonWhisper(secVal)
          OS.NoteAddonWhisper({})
          OS.NoteAddonWhisper("ValidSecDur", secVal)
          assert(OS.IsSuppressedNotFound(nil) == false)
          assert(OS.IsSuppressedNotFound("") == false)
          assert(OS.IsSuppressedNotFound(secVal) == false)
          assert(OS.IsSuppressedNotFound({}) == false)
          assert(#__OS_TEST_ERRORS == err0, "17w-7 secret/nil/empty NoteAddonWhisper & IsSuppressedNotFound must emit 0 errors")

          for i = 1, 150 do
            MockState.time = MockState.time + 0.01
            OS.NoteAddonWhisper("CapPeer" .. i, 10)
          end
          MockState.time = MockState.time + 0.01
          OS.NoteAddonWhisper("New CapTarget", 10)
          assert(OS.IsSuppressedNotFound("New CapTarget") == true and OS.IsSuppressedNotFound("New-CapTarget") == true,
            "17w-7 128-cap must preserve newly added target & its alt space/hyphen key")
          assert(OS.IsSuppressedNotFound("CapPeer150") == true, "17w-7 recent entry CapPeer150 must remain suppressed")
          assert(OS.IsSuppressedNotFound("CapPeer1") == false, "17w-7 oldest entry CapPeer1 must be evicted past 128 cap")

          -- (7) Stage 3 regressions: /wsum resize from closed state shows active tab panel & hides active real WildSummonsRiderHud; /wsum log unknown prints log usage (not generic /wsum help)
          assert(UI.frame ~= nil and not UI.frame:IsShown(), "17w-7 Main frame must start closed before /wsum resize")
          for k, pnl in pairs(UI.panels) do
            assert(not pnl:IsShown(), "17w-7 panel " .. k .. " must start hidden before /wsum resize")
          end
          OS.Rider.active = {
            id = "St3Rid1", driver = "DemoLock", rawDriver = "DemoLock",
            dest = "Orgrimmar", price = 20000, stage = "portal", status = "accepted",
          }
          UI.SyncRiderHud()
          assert(UI.riderHud ~= nil and UI.riderHud:IsShown(), "17w-7 real WildSummonsRiderHud must be shown before /wsum resize")

          SlashCmdList.WILDSUMMONS("resize")
          assert(UI.resizeMode == true and UI.frame:IsShown(), "17w-7 /wsum resize from closed state must show Main frame")
          assert(UI.panels[UI.activeTab] ~= nil and UI.panels[UI.activeTab]:IsShown(),
            "17w-7 /wsum resize from closed state must show active tab panel (not blank)")
          assert(not UI.riderHud:IsShown(),
            "17w-7 /wsum resize must hide active real WildSummonsRiderHud so it does not collide with WildSummonsResizeRider")
          assert(UI.resizeRider and UI.resizeRider:IsShown() and UI.resizeRider.pill:GetPoint(1) == "TOPRIGHT",
            "17w-7 WildSummonsResizeRider pill must anchor TOPRIGHT clear of StepBar Done label")
          UI.resizeBar.mainBtn._scripts["OnClick"](UI.resizeBar.mainBtn)
          assert(UI.resizeOverlay.pill._osTipTitle == UI.resizeOverlay.pill.text:GetText() and
            UI.resizeBar.mainBtn._osTipTitle == UI.resizeBar.mainBtn.text:GetText(),
            "17w-7 resize pill & bar button tooltips must stay synced with current scale label")
          UI.ToggleResizeMode()
          OS.Rider.active = nil
          UI.SyncRiderHud()

          MockState.prints = {}
          SlashCmdList.WILDSUMMONS("unknowncmd")
          assert(#MockState.prints == 1 and MockState.prints[1]:find("Commands: /wsum [toggle, ride, ", 1, true) and
            not MockState.prints[1]:find("Commands: /wsum [^%]]*|", 1, false),
            "17w-6 /wsum unknowncmd help string must use commas with 0 raw '|' escapes, got: " .. tostring(MockState.prints[1]))
          -- Also verify zero '|' inside the help brackets
          local innerHelp = MockState.prints[1]:match("%[(.-)%]")
          assert(innerHelp and not innerHelp:find("|", 1, true),
            "17w-6 /wsum help list must contain 0 '|' chars, got: " .. tostring(innerHelp))
        `, "17w-6 Issue #5 per-target addon-whisper suppression, dual ChatFrameUtil filters & /wsum help regression");
      });

      if (subErrs.length > 0) {
        throw new Error(`Suite 17 failed (${subErrs.length} sub-block(s)):\n  - ` + subErrs.join("\n  - "));
      }
    },
  },
  {
    name: "18. v0.4.7 Channel Cap Semantics, Pending Reservations & Summon Button Hover/Press",
    run() {
      const L1 = createLuaState(`
        function GetBuildInfo() return "1.12.1", "5875", "Sep 2006", 11200 end
      `);
      runLua(L1, `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        assert(OS.channelCap == 10, "old 1.12 GetBuildInfo must default OS.channelCap to 10, got " .. tostring(OS.channelCap))
        local st0 = OS.GetChannelSlotStats()
        assert(st0.cap == 10, "old 1.12 GetChannelSlotStats().cap must be 10, got " .. tostring(st0.cap))
        OS.FireWowEvent("PLAYER_LOGIN")

        local base = OS.GetChannelSlotStats().count
        OS.channelCap = base + 1
        local origJoin = JoinTemporaryChannel
        local attempted = {}
        function JoinTemporaryChannel(name) attempted[#attempted + 1] = name end
        function JoinChannelByName(name) JoinTemporaryChannel(name) end
        local id1 = OS.JoinChan("PendTestA")
        assert(id1 == 0 and attempted[1] == "PendTestA", "first pending join must attempt PendTestA")
        local st1 = OS.GetChannelSlotStats()
        assert(st1.count == base and st1.pending == 1 and st1.full == true and st1.free == 0,
          "pending join must reserve the last slot (count=" .. tostring(st1.count) .. " pending=" .. tostring(st1.pending) .. ")")
        local id2, err2 = OS.JoinChan("PendTestB")
        assert(id2 == 0 and err2 == "channel_pending", "second join while pending fills cap must return 0,channel_pending; got " .. tostring(err2))
        assert(OS.channelCap == base + 1, "channel_pending must not shrink OS.channelCap, got " .. tostring(OS.channelCap))
        MockState.time = MockState.time + 5
        local st2 = OS.GetChannelSlotStats()
        assert(st2.pending == 0 and st2.full == false, "pending reservation must expire after 4s")

        OS.channelCap = base
        local id3, err3 = OS.JoinChan("PendTestC")
        assert(id3 == 0 and err3 == "channel_cap", "join at real cap must still return 0,channel_cap; got " .. tostring(err3))

        OS.channelCap = base + 2
        function JoinTemporaryChannel(name) end
        OS.JoinChan("PendTestE")
        JoinTemporaryChannel = origJoin
        JoinChannelByName = origJoin
        origJoin("PendTestE")
        local st3 = OS.GetChannelSlotStats()
        assert(st3.pending == 0 and st3.count == base + 1, "joined channel must clear pending reservation immediately")

        assert(OS.IsChannelCapMessage("You can only be in 10 channels at a time.") == true, "cap message 'can only be in' must match")
        assert(OS.IsChannelCapMessage("You have joined too many channels.") == true, "cap message 'too many channels' must match")
        assert(OS.IsChannelCapMessage("Hello there") == false, "normal chat must not match cap message")
      `, "18-1 channel cap semantics");

      const L2 = createLuaState();
      runLua(L2, `
        local OS = WildSummons
        local UI = OS.MainWindow
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        UI.ShowTab("ride")
        local btn = UI.panels.ride.rideActionBtn
        assert(btn and btn.text, "rideActionBtn with text must exist")
        local p, _, _, x0, y0 = btn.text:GetPoint(1)
        assert(p == "CENTER" and x0 == 0 and y0 == 6, "summon button text must start at CENTER 0,6, got " .. tostring(x0) .. "," .. tostring(y0))
        if btn._scripts["OnEnter"] then btn._scripts["OnEnter"](btn) end
        if btn._scripts["OnMouseDown"] then btn._scripts["OnMouseDown"](btn, "LeftButton") end
        local p2, _, _, x2, y2 = btn.text:GetPoint(1)
        assert(p2 == "CENTER" and x2 == 0 and y2 == 6,
          "hover/press must not re-anchor summon button label (got " .. tostring(p2) .. " " .. tostring(x2) .. "," .. tostring(y2) .. ")")
        if btn._scripts["OnMouseUp"] then btn._scripts["OnMouseUp"](btn, "LeftButton") end
        if btn._scripts["OnLeave"] then btn._scripts["OnLeave"](btn) end
        local p3, _, _, x3, y3 = btn.text:GetPoint(1)
        assert(p3 == "CENTER" and x3 == 0 and y3 == 6, "mouse-up/leave must keep summon button label anchored")
      `, "18-2 summon button text anchor");

      const L3 = createLuaState();
      runLua(L3, `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        assert(OS.channelCap == 20, "clients without 1.x GetBuildInfo must keep cap 20, got " .. tostring(OS.channelCap))
        OS.FireWowEvent("PLAYER_LOGIN")
      `, "18-3 default modern cap");
    },
  },

  {
    name: "19. v0.4.8 Login Grace, High-Slot Channel Join, Slice UI Anchoring & Mini-Azeroth Map",
    run() {
      const L1 = createLuaState();
      runLua(L1, `
        local OS = WildSummons
        OS.joinLoginDelay = 30
        OS.highSlotJoin = false
        local attempts = {}
        local origJoin = JoinTemporaryChannel
        JoinTemporaryChannel = function(name) attempts[#attempts + 1] = name end
        JoinChannelByName = function(name) JoinTemporaryChannel(name) end
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local gen = OS.JoinChan("General")
        assert(gen == 1, "already-joined General must still return /1 during login grace, got " .. tostring(gen))
        local id, err = OS.JoinChan("GraceTestChan")
        assert(id == 0 and err == "login_deferred", "join during 30s login grace must defer; got " .. tostring(id) .. "," .. tostring(err))
        assert(#attempts == 0, "no channel join attempt during login grace, got " .. #attempts)
        MockState.time = MockState.time + 29
        local id2, err2 = OS.JoinChan("GraceTestChan")
        assert(id2 == 0 and err2 == "login_deferred" and #attempts == 0, "join at 29s must still defer")
        MockState.time = MockState.time + 1
        assert(OS.IsLoginGraceActive() == false, "login grace must end at 30s")
        local id3 = OS.JoinChan("GraceTestChan")
        assert(#attempts == 1 and attempts[1] == "GraceTestChan", "join must be sent at 30s, got " .. #attempts)
        JoinTemporaryChannel = origJoin
        JoinChannelByName = origJoin
      `, "19-1 login grace");

      const L2 = createLuaState(`function GetBuildInfo() return "1.60.1", "16001", "Dec 2026", 16001 end`);
      runLua(L2, `
        local OS = WildSummons
        OS.joinLoginDelay = 0
        OS.highSlotJoin = true
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        assert(OS.GetChannelSlotStats().cap == 20, "Forever 1.60.1 cap must be 20")
        local log = {}
        function JoinTemporaryChannel(name)
          log[#log + 1] = "J:" .. name
          MockState.joinedAttempts[#MockState.joinedAttempts + 1] = name
          if MockState.channels[name] then return end
          local id = 1
          while MockState.channelById[id] do id = id + 1 end
          MockState.channels[name] = id
          MockState.channelById[id] = name
        end
        function JoinChannelByName(name) JoinTemporaryChannel(name) end
        function LeaveChannelByName(name)
          log[#log + 1] = "L:" .. name
          local id = MockState.channels[name]
          if id then MockState.channels[name] = nil; MockState.channelById[id] = nil end
        end
        local id, err = OS.JoinChan("NewNet")
        assert(id == 0 and err == "channel_pending", "gap join must queue with channel_pending; got " .. tostring(id) .. "," .. tostring(err))
        assert(MockState.channels["NewNet"] == nil, "real channel must not join before placeholders fill lower gaps")
        for i = 1, 40 do
          MockState.time = MockState.time + 0.25
          OS.RunTickers()
        end
        assert(MockState.channels["NewNet"] == 9, "NewNet must land at highest open slot /9, got " .. tostring(MockState.channels["NewNet"]) .. " log=" .. table.concat(log, ","))
        assert(MockState.channels["General"] == 1 and MockState.channelById[1] == "General", "General must stay at /1")
        assert(MockState.channels["Trade"] == 2 and MockState.channels["Services"] == 4, "Trade /2 and Services /4 must not be replaced")
        assert(MockState.channelById[3] == nil and MockState.channelById[5] == nil, "placeholder channels must be left after join")
        local holds = 0
        for id2, nm in pairs(MockState.channelById) do
          if tostring(nm):lower():sub(1, 15) == "wildsummonshold" then holds = holds + 1 end
        end
        assert(holds == 0, "no WildSummonsHold placeholder may remain joined, got " .. holds)
        local joinedSeq, leftSeq = {}, {}
        for i = 1, #log do
          local e = log[i]
          if e:sub(1, 2) == "J:" then joinedSeq[#joinedSeq + 1] = e:sub(3) end
          if e:sub(1, 2) == "L:" then leftSeq[#leftSeq + 1] = e:sub(3) end
        end
        assert(#joinedSeq == 3 and joinedSeq[1]:lower():sub(1, 15) == "wildsummonshold" and joinedSeq[2]:lower():sub(1, 15) == "wildsummonshold" and joinedSeq[3] == "NewNet",
          "join order must be two placeholders then NewNet, got " .. table.concat(joinedSeq, ","))
        assert(#leftSeq == 2 and leftSeq[1]:lower():sub(1, 15) == "wildsummonshold" and leftSeq[2]:lower():sub(1, 15) == "wildsummonshold",
          "cleanup must leave only placeholder channels, got " .. table.concat(leftSeq, ","))
      `, "19-2 high slot join");

      const L2b = createLuaState(`function GetBuildInfo() return "1.60.1", "16001", "Dec 2026", 16001 end`);
      runLua(L2b, `
        local OS = WildSummons
        OS.joinLoginDelay = 0
        OS.highSlotJoin = true
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        MockState.channels = { General = 1, Trade = 2 }
        MockState.channelById = { [1] = "General", [2] = "Trade" }
        local joins = {}
        function JoinTemporaryChannel(name)
          joins[#joins + 1] = name
          if MockState.channels[name] then return end
          local id = 1
          while MockState.channelById[id] do id = id + 1 end
          MockState.channels[name] = id
          MockState.channelById[id] = name
        end
        function JoinChannelByName(name) JoinTemporaryChannel(name) end
        function LeaveChannelByName(name)
          local id = MockState.channels[name]
          if id then MockState.channels[name] = nil; MockState.channelById[id] = nil end
        end
        local id, err = OS.JoinChan("CleanNet")
        assert(id == 3, "clean list join must land on the next open slot above the highest used channel; got " .. tostring(id) .. "," .. tostring(err))
        assert(#joins == 1 and joins[1] == "CleanNet", "clean list must join directly with no placeholders, got " .. table.concat(joins, ","))
        assert(MockState.channelById[1] == "General" and MockState.channelById[2] == "Trade", "General /1 and Trade /2 must stay in place")
      `, "19-2b clean list join");

      const L3 = createLuaState(`MockState.sliceEnabled = true`);
      runLua(L3, `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local f = CreateFrame("Frame", "WSThemeSliceTest", UIParent)
        f:SetSize(400, 300)
        local chrome = OS.UITheme.ApplyWindowChrome(f)
        assert(chrome ~= nil, "ApplyWindowChrome must return chrome data")
        local sl = f._osSlice
        assert(sl and sl ~= false, "sliced window texture must be created when slices are supported")
        assert(sl._sliceMargins and #sl._points >= 2, "sliced window texture must be anchored to the frame")
        local first = sl._points[1]
        assert(first and first[1] == "TOPLEFT", "sliced texture must anchor TOPLEFT, got " .. tostring(first and first[1]))
        local tex = tostring(sl._texture)
        assert(tex:find("theme", 1, true) and tex:find("card.tga", 1, true), "sliced texture must mount theme/card.tga, got " .. tex)
        local card = CreateFrame("Frame", "WSThemeCardTest", UIParent)
        card:SetSize(200, 120)
        OS.UITheme.ApplyPanelFrame(card)
        assert(card._osSlice and card._osSlice ~= false and #card._osSlice._points >= 2, "panel frame must have anchored slice texture")
        local v = card._osSlice._vertexColor
        assert(v and v[1] >= 0.78 and v[1] <= 1 and v[1] == v[2] and v[2] == v[3], "dark palette tint must stay visible (0.78..1), got " .. tostring(v and v[1]))
        OS.MainWindow.Create()
        OS.MainWindow.ShowTab("ride")
        local qbm = OS.QuickBookMenu
        assert(qbm and qbm.fallbackMapTex, "QuickBookMenu fallback map texture must exist")
        local mapTex = qbm.fallbackMapTex
        assert(type(mapTex._texture) == "string" and mapTex._texture:find("mini_azeroth.tga", 1, true), "fallback map must use mini_azeroth.tga, got " .. tostring(mapTex._texture))
        assert(mapTex._texCoord and #mapTex._texCoord == 4 and mapTex._texCoord[1] == 0.06 and mapTex._texCoord[2] == 0.94 and mapTex._texCoord[3] == 0.10 and mapTex._texCoord[4] == 0.88,
          "fallback map must crop with M,aq,R,ar = 0.06,0.94,0.10,0.88")
        assert(#mapTex._points >= 2, "fallback map must be anchored to its frame")
      `, "19-3 slice UI and map");
    },
  },

  {
    name: "20. v0.4.9 WoW Forever 20-Channel Cap Detection",
    run() {
      const L1 = createLuaState(`
        Constants = { ChatFrameConstants = { MaxChatChannels = 20 } }
        function GetBuildInfo() return "1.60.1", "70532", "Dec 2026", 16001 end
      `);
      runLua(L1, `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        assert(OS.channelCap == 20, "Forever MaxChatChannels=20 must set cap 20, got " .. tostring(OS.channelCap))
        OS.joinLoginDelay = 0
        OS.highSlotJoin = false
        OS.FireWowEvent("PLAYER_LOGIN")
        MockState.channels["Fill3"] = 3; MockState.channelById[3] = "Fill3"
        MockState.channels["Fill5"] = 5; MockState.channelById[5] = "Fill5"
        MockState.channels["Fill9"] = 9; MockState.channelById[9] = "Fill9"
        MockState.channels["Fill10"] = 10; MockState.channelById[10] = "Fill10"
        local st = OS.GetChannelSlotStats()
        assert(st.count == 10 and st.cap == 20 and st.full == false,
          "10 channels of 20 must not be full; count=" .. tostring(st.count) .. " cap=" .. tostring(st.cap) .. " full=" .. tostring(st.full))
        local id, err = OS.JoinChan("NewNet")
        assert(id == 11,
          "JoinChan at 10/20 must join at /11, got " .. tostring(id) .. "," .. tostring(err))
        assert(MockState.channelById[1] == "General" and MockState.channelById[2] == "Trade" and MockState.channelById[11] == "NewNet",
          "default channels must stay in place and NewNet must be at /11")
      `, "20-1 Forever 20-channel cap allows join above 10");

      const L2 = createLuaState(`
        function GetBuildInfo() return "1.60.1", "70532", "Dec 2026", 16001 end
      `);
      runLua(L2, `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        assert(OS.channelCap == 20, "Forever 1.60.1 without Constants must keep cap 20, got " .. tostring(OS.channelCap))
      `, "20-2 Forever without Constants keeps 20");

      const L3 = createLuaState(`
        function GetBuildInfo() return "1.12.1", "5875", "Sep 2006", 11200 end
      `);
      runLua(L3, `
        local OS = WildSummons
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        assert(OS.channelCap == 10, "old 1.12 client must keep cap 10, got " .. tostring(OS.channelCap))
      `, "20-3 old 1.12 client cap");
    },
  },

  {
    name: "21. v0.5.0 /wsum Command & Single-Channel Cleanup",
    run() {
      const L = createLuaState(`
        MockState.channels["WuberLiftH"] = 18; MockState.channelById[18] = "WuberLiftH"
        MockState.channels["WuberRoadH"] = 19; MockState.channelById[19] = "WuberRoadH"
        MockState.channels["WuberHopH"] = 20; MockState.channelById[20] = "WuberHopH"
        MockState.channels["WyftRideH"] = 21; MockState.channelById[21] = "WyftRideH"
        MockState.channels["WyftLiftH"] = 22; MockState.channelById[22] = "WyftLiftH"
        MockState.channels["OpenSummonAmberH"] = 23; MockState.channelById[23] = "OpenSummonAmberH"
        MockState.channels["OpenSummonAzureH"] = 24; MockState.channelById[24] = "OpenSummonAzureH"
      `);
      runLua(L, `
        local OS = WildSummons
        assert(_G.SLASH_WILDSUMMONS1 == "/wsum" and _G.SLASH_WILDSUMMONS2 == "/wildsummon" and _G.SLASH_WILDSUMMONS3 == "/wildsummons",
          "Slash aliases must be /wsum, /wildsummon, /wildsummons")
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local function CountPrefix(prefix)
          local n = 0
          for nm in pairs(MockState.channels) do
            if nm:lower():sub(1, #prefix) == prefix then n = n + 1 end
          end
          return n
        end
        assert(CountPrefix("wuber") == 1, "Wuber must keep exactly 1 channel, got " .. CountPrefix("wuber"))
        assert(CountPrefix("wyft") == 1, "Wyft must keep exactly 1 channel, got " .. CountPrefix("wyft"))
        assert(CountPrefix("opensummon") == 1, "Native must keep exactly 1 channel, got " .. CountPrefix("opensummon"))
        assert(MockState.channels["SummonersUnion"] ~= nil, "SummonersUnion must stay joined")
        MockState.prints = {}
        SlashCmdList["WILDSUMMONS"]("unknowncmd")
        assert(#MockState.prints == 1 and MockState.prints[1]:find("Commands: /wsum [", 1, true),
          "Help must name /wsum, got " .. tostring(MockState.prints[1]))
        assert(not MockState.prints[1]:find("Commands: /ws ", 1, true), "Help must not name /ws")
      `, "21 /wsum & single channel cleanup");
    },
  },

  {
    name: "22. v0.6.0 Mage Services, ESC Close & GitHub Update Notice",
    run() {
      const L = createLuaState();
      runLua(L, `
        local OS = WildSummons
        UISpecialFrames = {}
        OS.FireWowEvent("ADDON_LOADED", "WildSummons")
        OS.FireWowEvent("PLAYER_LOGIN")
        local UI = OS.MainWindow
        assert(#UISpecialFrames == 1 and UISpecialFrames[1] == "WildSummonsMainFrame", "ESC must close WildSummonsMainFrame via UISpecialFrames")
        assert(UI.tabs.mage ~= nil and UI.panels.mage ~= nil, "Mage tab and panel must exist")
        local chat = OS.AdapterHost.Get("chat")
        chat.HandleChatEvent("CHAT_MSG_CHANNEL", "WTS portal to Ironforge 50s", "MageIron", "", "4. Trade", "", "", "", "", "Trade")
        chat.HandleChatEvent("CHAT_MSG_CHANNEL", "WTB portal to Stormwind 1g", "BuyerPort", "", "4. Trade", "", "", "", "", "Trade")
        chat.HandleChatEvent("CHAT_MSG_CHANNEL", "[Wuber Eats] Conjured food & water, up to 6 stacks for 50s. I come to you. Whisper me.", "MageEats", "", "4. Services", "", "", "", "", "Services")
        chat.HandleChatEvent("CHAT_MSG_CHANNEL", "WTS mage food 25s", "Test Warlock", "", "4. Trade", "", "", "", "", "Trade")
        local plist, flist = OS.MageList("portal"), OS.MageList("food")
        assert(#plist == 1 and plist[1].name == "MageIron" and plist[1].detail == "Ironforge" and plist[1].price == 5000,
          "WTS portal ad must list MageIron to Ironforge for 50s")
        assert(#flist == 1 and flist[1].name == "MageEats" and flist[1].kind == "both" and flist[1].price == 5000,
          "Wuber Eats chat ad must list food & water for 50s, got " .. tostring(#flist))
        assert(chat.ParseLine("[Wuber Eats] Conjured food & water, up to 6 stacks for 50s. I come to you. Whisper me.", "MageEats") == nil,
          "Mage ads must stay excluded from summon PublicChat listings")
        for i = 1, #MockState.joinedAttempts do
          local nm = tostring(MockState.joinedAttempts[i]):lower()
          assert(not nm:find("mage", 1, true) and not nm:find("wild", 1, true), "Mage services must not join a new channel: " .. nm)
        end
        SlashCmdList["WILDSUMMONS"]("mage")
        local p = UI.panels.mage
        assert(UI.activeTab == "mage" and p:IsShown(), "/wsum mage must open the Mage tab")
        p.b2:GetScript("OnClick")(p.b2)
        assert(p.rows[1].orderBtn.offer and p.rows[1].orderBtn.offer.name == "MageIron", "Portal mode must show MageIron")
        MockState.sentChat = {}
        p.rows[1].orderBtn:GetScript("OnClick")(p.rows[1].orderBtn)
        assert(#MockState.sentChat == 1 and MockState.sentChat[1].chatType == "WHISPER" and MockState.sentChat[1].chanId == "MageIron",
          "Order must whisper the portal mage")
        local pm = MockState.sentChat[1].msg
        assert(pm:find("portal to Ironforge", 1, true) and pm:find("50", 1, true), "Portal whisper must name city and price, got " .. tostring(pm))
        local od = OS.db.mageOrder
        assert(od and od.target == "MageIron" and od.detail == "Ironforge" and od.stage == "sent", "Active portal order must be tracked")
        chat.HandleChatEvent("CHAT_MSG_WHISPER", "on my way", "MageIron")
        assert(OS.db.mageOrder.stage == "replied", "Whisper reply from mage must update order stage")
        p.ok:GetScript("OnClick")(p.ok)
        assert(OS.db.mageOrder == nil, "Clear must remove tracked order")
        p.b1:GetScript("OnClick")(p.b1)
        p.kb:GetScript("OnClick")(p.kb)
        p.kb:GetScript("OnClick")(p.kb)
        p.sb:GetScript("OnClick")(p.sb)
        assert(UI.mk == "both" and UI.ms == 2, "Food order options must cycle and clamp")
        MockState.sentChat = {}
        p.rows[1].orderBtn:GetScript("OnClick")(p.rows[1].orderBtn)
        assert(#MockState.sentChat == 1 and MockState.sentChat[1].chanId == "MageEats", "Food order must whisper MageEats")
        local fm = MockState.sentChat[1].msg
        assert(fm:find("2 stacks of food and water", 1, true), "Food whisper must include stacks and both types, got " .. tostring(fm))
        MockState.time = MockState.time + 601
        assert(#OS.MageList("food") == 0 and #OS.MageList("portal") == 0, "Chat offers must expire after 10 minutes")
      `, "22 Mage services, ESC close & notice");
    },
  },

];

let passed = 0;
for (const s of suites) {
  activeStates = [];
  s.run();
  checkAndReleaseStates(s.name);
  console.log(`PASS: ${s.name}`);
  passed++;
}
console.log(`\nALL ${passed}/${suites.length} LUA TEST SUITES PASSED (fengari).`);
