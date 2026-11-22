# Migration Status: MOCK_DATA → Real API

## ✅ Completed Pages

### 1. HomePage (`/`)
- **Status**: ✅ Migrated
- **Hooks**: `useLiveMatch()`, `useUpcomingMatches()`, `useActiveTournament()`, `useGroups()`
- **API**: `/api/matches?status=live`, `/api/matches?status=scheduled`, `/api/tournaments/active`, `/api/groups`
- **Notes**: Loads live match, upcoming schedule, and groups preview

### 2. SchedulePage (`/schedule`)
- **Status**: ✅ Migrated
- **Hooks**: `useMatches(params)`
- **API**: `/api/matches` with status/round filters
- **Notes**: Filter by status works correctly

### 3. GroupsPage (`/groups`)
- **Status**: ✅ Migrated
- **Hooks**: `useGroups()`, `useGroupStandings(groupId)`
- **API**: `/api/groups`, `/api/standings/group/:id`
- **Notes**: Full standings tables with win/loss/points/rank

### 4. MatchDetailPage (`/schedule/:id`)
- **Status**: ✅ Migrated
- **Hooks**: `useMatchWithGames(id)`
- **API**: `/api/matches/:id/with-games`
- **Notes**: Shows match details with per-game results

### 5. PublicSidebar (component)
- **Status**: ✅ Migrated
- **Components**: `StandingsOverview`, `TeamStatsOverview`
- **Hooks**: `useGroups()`, `useRecentResults()`, `useGroupStandings()`
- **Notes**: Fixed React hooks rules violation by creating separate components

### 6. BracketPage (`/bracket`)
- **Status**: ✅ Migrated
- **Hooks**: `useBracket()`, `parseBracketRounds()`
- **API**: `/api/matches/bracket`
- **Notes**: Shows playoff bracket with QF/SF/GF structure, handles TBD teams with labels

---

## 🔄 In Progress

None currently

---

## ⏳ Pending Pages (Still Using MOCK_DATA)

### 1. Admin Pages
- **AdminDashboardPage**: Uses MOCK data for stats
- **AdminSchedulePage**: Uses MOCK_MATCHES for CRUD
- **AdminUsersPage**: Already uses real API
- **Note**: Admin migration is lower priority than public pages

### 2. Referee Pages
- **RefereeDashboardPage**: Uses MOCK data
- **MatchControlPage**: Uses MOCK data for submitting results
- **Note**: Referee functionality needs auth + BE endpoints

---

## 🔧 API Modules Created

### `/modules/esports/api/`
- ✅ `match.api.ts` - Match endpoints
- ✅ `group.api.ts` - Group endpoints  
- ✅ `tournament.api.ts` - Tournament endpoints
- ✅ `standings.api.ts` - Standings endpoints
- ✅ `bracket.api.ts` - Bracket playoff endpoints

### `/modules/esports/hooks/`
- ✅ `use-matches.ts` - Match query hooks
- ✅ `use-groups.ts` - Group query hooks
- ✅ `use-tournament.ts` - Tournament query hooks
- ✅ `use-standings.ts` - Standings query hooks
- ✅ `use-bracket.ts` - Bracket query hooks + parseBracketRounds utility

---

## 🐛 Bugs Fixed

### 1. API Path Issue (CRITICAL)
- **Problem**: FE called `/api/groups` but `baseURL` already has `/api` → became `/api/api/groups` (404)
- **Fix**: Changed all API files to use `/groups`, `/matches`, etc. (no `/api` prefix)
- **Files**: All `*.api.ts` files in `FE/src/modules/esports/api/`

### 2. React Hooks Rules Violation
- **Problem**: PublicSidebar called hooks in loops
- **Fix**: Created separate components `StandingsOverview`, `TeamStatsOverview`
- **Files**: `FE/src/modules/public/components/`

### 3. MatchStatus Type Mismatch
- **Problem**: FE used `'ongoing' | 'pending_confirm'`, BE uses `'live' | 'submitted'`
- **Fix**: Global replace in all FE files:
  - `'ongoing'` → `'live'`
  - `'pending_confirm'` → `'submitted'`
- **Files**: 19 files updated (status-badge.tsx, all page components)
- **Type**: `FE/src/shared/types/esports.types.ts` updated to match BE

---

## 📊 Migration Progress

- **Pages Migrated**: 5/5 public pages ✅ **ALL DONE!**
- **Components Migrated**: PublicSidebar
- **API Hooks**: 5 modules created (match, group, tournament, standings, bracket)
- **Type Safety**: ✅ All builds pass
- **Tests**: ⚠️ Not updated yet (still use MOCK_DATA)

---

## 🎯 Next Steps

1. **Test browser** - Test all 5 migrated public pages thoroughly
2. **Update component tests** to use mocked API instead of MOCK_DATA
3. **Admin pages migration** (lower priority)
4. **Referee pages migration** (needs auth flow)
5. **Remove unused MOCK_DATA** after confirming everything works

---

## 🔗 Related Files

- BE seed script: `BE/src/scripts/seed-full.ts`
- BE database config: `BE/src/config/db.ts` (dbName: "championleague")
- BE bracket service: `BE/src/services/match.service.ts` (getBracket function)
- FE API base: `FE/src/shared/api/http.ts` (baseURL: `/api`)
- Type definitions: `FE/src/shared/types/esports.types.ts`

---

Last updated: 2024-11-20 (after BracketPage migration - **ALL PUBLIC PAGES DONE!** 🎉)
