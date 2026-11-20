# 🔄 Migration Guide: MOCK → Real API

Hướng dẫn chuyển từ MOCK data sang dữ liệu thật từ API.

---

## ✅ Bước 2: API Hooks đã hoàn tất

### 📦 Module mới: `esports`

Đã tạo module `FE/src/modules/esports/` chứa:

```
esports/
├── api/
│   ├── match.api.ts       # API functions cho matches
│   ├── group.api.ts       # API functions cho groups
│   ├── tournament.api.ts  # API functions cho tournament
│   ├── standings.api.ts   # API functions cho BXH
│   └── index.ts
├── hooks/
│   ├── use-matches.ts     # React Query hooks cho matches
│   ├── use-groups.ts      # React Query hooks cho groups
│   ├── use-tournament.ts  # React Query hooks cho tournament
│   ├── use-standings.ts   # React Query hooks cho standings
│   └── index.ts
└── index.ts
```

---

## 🎯 Cách sử dụng hooks

### 1. Matches (Trận đấu)

```tsx
import { useMatches, useMatch, useLiveMatch, useUpcomingMatches } from '@/modules/esports';

// Lấy danh sách trận với filter
const { data, isLoading, error } = useMatches({
  status: 'scheduled',
  phase: 'group',
  limit: 10
});

// Lấy chi tiết một trận
const { data: match } = useMatch('match-id');

// Lấy trận LIVE
const { data: liveData } = useLiveMatch();
const liveMatch = liveData?.items[0];

// Lấy trận sắp diễn ra
const { data: upcomingData } = useUpcomingMatches(5);
const upcoming = upcomingData?.items || [];
```

### 2. Groups (Bảng đấu)

```tsx
import { useGroups, useGroup, useGroupWithTeams } from '@/modules/esports';

// Lấy tất cả bảng
const { data: groupsData } = useGroups();
const groups = groupsData?.items || [];

// Lấy chi tiết một bảng
const { data: group } = useGroup('group-id');

// Lấy bảng kèm teams
const { data: groupWithTeams } = useGroupWithTeams('group-id');
```

### 3. Tournament (Giải đấu)

```tsx
import { useActiveTournament, useTournament } from '@/modules/esports';

// Lấy tournament đang active (cho public)
const { data: tournament } = useActiveTournament();

// Lấy tournament theo ID
const { data: tournament } = useTournament('tournament-id');
```

### 4. Standings (BXH)

```tsx
import { useGroupStandings, useTournamentStandings } from '@/modules/esports';

// Lấy BXH của một bảng
const { data: standings } = useGroupStandings('group-id');

// Lấy BXH toàn giải
const { data: tournamentStandings } = useTournamentStandings('tournament-id');
```

---

## 🔄 Bước 3: Thay thế MOCK data (Tiếp theo)

### Thứ tự migration:

1. ✅ **HomePage** - Ít phụ thuộc nhất
2. ✅ **SchedulePage** - Quan trọng nhất
3. ✅ **GroupsPage** - Cần standings API
4. ✅ **BracketPage** - Playoff matches
5. ✅ **MatchDetailPage** - Chi tiết trận
6. ✅ **PublicSidebar** - Recent results + standings
7. ⏳ **Admin pages** - Sau cùng

### Pattern migration:

**TRƯỚC (MOCK):**
```tsx
import { MOCK_MATCHES } from '@/shared/lib/mock-data';

const liveMatch = MOCK_MATCHES.find(m => m.status === 'ongoing');
const upcoming = MOCK_MATCHES.filter(m => m.status === 'scheduled');
```

**SAU (Real API):**
```tsx
import { useLiveMatch, useUpcomingMatches } from '@/modules/esports';

const { data: liveData } = useLiveMatch();
const liveMatch = liveData?.items[0];

const { data: upcomingData } = useUpcomingMatches(10);
const upcoming = upcomingData?.items || [];
```

---

## 🎨 Xử lý Loading & Error States

Tất cả hooks trả về `{ data, isLoading, error }`:

```tsx
import { useMatches } from '@/modules/esports';
import { LoadingState, ErrorState } from '@/shared/components';

function SchedulePage() {
  const { data, isLoading, error } = useMatches();

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;
  if (!data?.items.length) return <EmptyState message="Chưa có trận đấu" />;

  return (
    <div>
      {data.items.map(match => (
        <MatchRow key={match._id} match={match} />
      ))}
    </div>
  );
}
```

---

## 🔧 Type Safety

Tất cả hooks dùng types từ `@/shared/types/esports.types.ts`:

```typescript
import type { Match, Group, Team, Tournament } from '@/shared/types/esports.types';
```

Nếu backend response khác với type, cần update type definition.

---

## 🚀 Testing

Sau khi migrate từng page, test:

1. ✅ Data hiển thị đúng
2. ✅ Loading state hoạt động
3. ✅ Error handling OK
4. ✅ Empty state khi không có data
5. ✅ Pagination hoạt động (nếu có)

---

## 📝 Checklist Migration

- [ ] HomePage
- [ ] SchedulePage  
- [ ] GroupsPage
- [ ] BracketPage
- [ ] MatchDetailPage
- [ ] TeamsPage & TeamDetailPage
- [ ] PublicSidebar
- [ ] AdminDashboardPage
- [ ] AdminSchedulePage
- [ ] TeamManagementPage

---

## 💡 Tips

1. **Giữ MOCK imports tạm thời** - Comment out thay vì xóa để dễ rollback nếu cần
2. **Test từng page riêng** - Không migrate tất cả cùng lúc
3. **Kiểm tra Network tab** - Đảm bảo API calls đúng
4. **Console logs** - Log data để verify structure
5. **Fallback values** - Dùng `|| []` hoặc `?? defaultValue` để tránh null/undefined errors

---

## 🐛 Common Issues

### Issue 1: "data is undefined"
```tsx
// ❌ Sai
const matches = data.items;

// ✅ Đúng
const matches = data?.items || [];
```

### Issue 2: "Cannot read property of null"
```tsx
// ❌ Sai
<div>{match.teamA.name}</div>

// ✅ Đúng
<div>{match.teamA?.name ?? 'TBD'}</div>
```

### Issue 3: Pagination không hoạt động
```tsx
// ✅ Dùng query params từ URL
const [searchParams] = useSearchParams();
const page = Number(searchParams.get('page')) || 1;

const { data } = useMatches({ page, limit: 10 });
```

---

## 📞 Support

Nếu gặp vấn đề trong migration, check:
1. Backend đang chạy? (`npm run dev` trong BE)
2. Database có data? (`npm run seed:full`)
3. Network tab có lỗi API?
4. Console có error?
