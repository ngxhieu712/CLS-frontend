import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGroups, useRecentResults, useGroupStandings } from '@/modules/esports';

// ─── Small logo ──────────────────────────────────────────────────────────────
function SidebarLogo({ name, tag, logoUrl, size = 22 }: { name: string; tag: string; logoUrl?: string; size?: number }) {
  const [err, setErr] = useState(false);
  return (
    <div className="flex items-center justify-center rounded-full overflow-hidden shrink-0"
      style={{ width: size, height: size, background: '#1a2035', border: '2px solid rgba(255,255,255,0.18)', borderRadius: '50%', overflow: 'hidden' }}>
      {logoUrl && !err
        ? <img src={logoUrl} alt={name} className="w-full h-full object-cover" onError={() => setErr(true)} />
        : <span className="font-bold text-amber-400" style={{ fontSize: size * 0.35 }}>{tag.slice(0,3)}</span>
      }
    </div>
  );
}

// ─── Panel wrapper ───────────────────────────────────────────────────────────
export function SidePanel({ title, children, accent = '#f59e0b' }: {
  title: string; children: React.ReactNode; accent?: string;
}) {
  return (
    <div className="rounded-xl overflow-hidden"
      style={{ background: '#0d1424', border: '1px solid rgba(255,255,255,0.07)', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
      <div className="px-3 py-2.5 flex items-center gap-2"
        style={{ background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.06)', borderLeft: `3px solid ${accent}` }}>
        <span className="text-[9px] font-extrabold uppercase tracking-widest" style={{ color: accent }}>{title}</span>
      </div>
      <div className="p-3">{children}</div>
    </div>
  );
}

// ─── Main public sidebar ─────────────────────────────────────────────────────
export const PublicSidebar = () => {
  // Fetch data
  const { data: groups = [] } = useGroups();
  const { data: recentResults = [] } = useRecentResults(5);

  return (
    <aside className="hidden lg:flex lg:flex-col gap-3 w-[272px] shrink-0">

      {/* ── BXH TỔNG VÒNG BẢNG ─────────────────────────────────── */}
      <SidePanel title="BẢNG XẾP HẠNG TỔNG VÒNG BẢNG">
        <StandingsOverview groups={groups} />
      </SidePanel>

      {/* ── KẾT QUẢ GẦN ĐÂY ───────────────────────────────────── */}
      <SidePanel title="KẾT QUẢ GẦN ĐÂY" accent="#22d3ee">
        {/* Col headers */}
        <div className="grid px-1 pb-2 text-[9px] font-bold uppercase tracking-wider"
          style={{ gridTemplateColumns: '2.5rem 1fr 3.5rem 3rem', color: '#64748b', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <span>ID</span><span>ĐỘI</span>
          <span className="text-center">SCORE</span>
          <span className="text-right">DATE</span>
        </div>
        <div className="mt-1 space-y-0">
          {recentResults.length === 0 && (
            <p className="py-3 text-center text-[11px] text-slate-400">Chưa có kết quả</p>
          )}
          {recentResults.map(m => (
            <Link key={m._id} to={`/matches/${m._id}`}
              className="grid items-center px-1 py-1.5 rounded transition-colors hover:bg-white/[0.04]"
              style={{ gridTemplateColumns: '2.5rem 1fr 3.5rem 3rem' }}>
              <span className="text-[9px] text-slate-500 tabular-nums">#{m._id.slice(-5)}</span>
              <div className="flex items-center gap-1 min-w-0">
                <SidebarLogo name={m.teamA?.name ?? ''} tag={m.teamA?.tag ?? '?'} logoUrl={m.teamA?.logoUrl} size={18} />
                <span className="text-[10px] text-slate-400 truncate">{m.teamA?.name ?? 'TBD'}</span>
              </div>
              <div className="flex items-center justify-center gap-1">
                <SidebarLogo name={m.teamA?.name ?? ''} tag={m.teamA?.tag ?? '?'} logoUrl={m.teamA?.logoUrl} size={14} />
                <span className="text-[10px] font-bold tabular-nums" style={{ color: '#22d3ee' }}>
                  {m.scoreA ?? 0}:{m.scoreB ?? 0}
                </span>
                <SidebarLogo name={m.teamB?.name ?? ''} tag={m.teamB?.tag ?? '?'} logoUrl={m.teamB?.logoUrl} size={14} />
              </div>
              <span className="text-right text-[9px] text-slate-500 tabular-nums">
                {new Date(m.scheduledAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}
              </span>
            </Link>
          ))}
        </div>
      </SidePanel>

      {/* ── DỮ LIỆU ĐỘI TUYỂN & CHỈ SỐ ───────────────────────── */}
      <SidePanel title="DỮ LIỆU ĐỘI TUYỂN & CHỈ SỐ" accent="#94a3b8">
        <TeamStatsOverview groups={groups} />
      </SidePanel>

    </aside>
  );
};

// ─── Standings Overview Component ────────────────────────────────────────────
function StandingsOverview({ groups }: { groups: any[] }) {
  // Collect all standings from all groups
  const allStandings: any[] = [];

  groups.forEach((group) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { data: standings = [] } = useGroupStandings(group._id);
    standings.forEach((row: any) => {
      allStandings.push({
        ...row,
        groupName: group.name,
      });
    });
  });

  // Sort by points
  const topStandings = allStandings
    .sort((a, b) => b.points - a.points)
    .slice(0, 7);

  return (
    <>
      {/* Col headers */}
      <div className="grid px-1 pb-2 text-[9px] font-bold uppercase tracking-wider"
        style={{ gridTemplateColumns: '2rem 1fr 2.5rem 2.5rem 3rem', color: '#64748b', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <span>HẠNG</span><span>ĐỘI</span>
        <span className="text-center">T</span>
        <span className="text-center">B</span>
        <span className="text-right">ĐIỂM</span>
      </div>
      <div className="mt-1 space-y-0">
        {topStandings.length === 0 && (
          <div className="py-3 text-center text-[11px] text-slate-400">Chưa có dữ liệu</div>
        )}
        {topStandings.map((row, i) => (
          <div key={row.team._id}
            className="grid items-center px-1 py-1.5 rounded transition-colors hover:bg-white/[0.03]"
            style={{ gridTemplateColumns: '2rem 1fr 2.5rem 2.5rem 3rem' }}>
            <span className="text-[10px] font-extrabold" style={{ color: i < 2 ? '#f59e0b' : '#94a3b8' }}>
              {row.groupName.replace('Bảng ', '')}{row.rank}
            </span>
            <div className="flex items-center gap-1.5 min-w-0">
              <SidebarLogo name={row.team.name} tag={row.team.tag} logoUrl={row.team.logo} />
              <span className="truncate text-[11px] font-medium" style={{ color: row.rank <= 2 ? '#e2e8f0' : '#64748b' }}>
                {row.team.name}
              </span>
            </div>
            <span className="text-center text-[11px] text-emerald-400 tabular-nums">{row.wins}</span>
            <span className="text-center text-[11px] text-red-400/60 tabular-nums">{row.losses}</span>
            <span className="text-right text-[11px] font-bold tabular-nums" style={{ color: row.rank <= 2 ? '#f59e0b' : '#64748b' }}>
              {row.points}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── Team Stats Overview Component ───────────────────────────────────────────
function TeamStatsOverview({ groups }: { groups: any[] }) {
  const topGroups = groups.slice(0, 2);

  return (
    <div className="grid grid-cols-2 gap-2">
      {topGroups.map((g) => {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const { data: standings = [] } = useGroupStandings(g._id);
        const topTeam = standings[0];
        if (!topTeam) return null;
        
        return (
          <div key={g._id} className="rounded-lg p-2"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-1.5 mb-2">
              <SidebarLogo name={topTeam.team.name} tag={topTeam.team.tag} logoUrl={topTeam.team.logo} size={20} />
              <span className="text-[10px] font-bold text-white truncate">{topTeam.team.name}</span>
            </div>
            {[
              { label: 'Win rate', val: topTeam.played > 0 ? `${Math.round((topTeam.wins / topTeam.played) * 100)}%` : '0%' },
              { label: 'Played', val: `${topTeam.played}` },
              { label: 'Map diff', val: topTeam.mapDiff > 0 ? `+${topTeam.mapDiff}` : `${topTeam.mapDiff}` },
            ].map(({ label, val }) => (
              <div key={label} className="flex justify-between text-[9px] py-0.5">
                <span className="text-slate-400">{label}</span>
                <span className="text-slate-400 tabular-nums font-medium">{val}</span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
