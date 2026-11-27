import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBracket, parseBracketRounds, type BracketMatch } from '@/modules/esports';
import { PublicSidebar } from '@/shared/components/public-sidebar';
import { LoadingState } from '@/shared/components/loading-state';
import { ErrorState } from '@/shared/components/error-state';

// ─── Layout constants (px) ────────────────────────────────────────────────────
const CW     = 200;  // card width
const CH     = 72;   // card height (2 rows × 36)
const HGAP   = 60;   // horizontal gap between rounds
const LABEL_H = 32;  // height of round label row

const GAP_QF = 24;

const QF_TOP = (i: number) => LABEL_H + i * (CH + GAP_QF);
const QF_MID = (i: number) => QF_TOP(i) + CH / 2;

const SF_TOP = (i: number) => (QF_MID(i * 2) + QF_MID(i * 2 + 1)) / 2 - CH / 2;
const SF_MID = (i: number) => SF_TOP(i) + CH / 2;

const GF_TOP = () => (SF_MID(0) + SF_MID(1)) / 2 - CH / 2;
const GF_MID = () => GF_TOP() + CH / 2;

const CANVAS_H = () => QF_TOP(3) + CH + LABEL_H;
const COL      = [0, CW + HGAP, (CW + HGAP) * 2];
const TOTAL_W  = COL[2] + CW;

// ─── Small logo ───────────────────────────────────────────────────────────────
function SmallLogo({ name, tag, logo }: { name?: string; tag?: string; logo?: string }) {
  const [err, setErr] = useState(false);
  return (
    <div style={{
      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
      background: '#1a2035', border: '2px solid rgba(255,255,255,0.18)',
      overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {logo && !err
        ? <img src={logo} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={() => setErr(true)} />
        : <span style={{ fontSize: 8, fontWeight: 800, color: 'rgba(255,255,255,0.35)' }}>{(tag ?? '?').slice(0, 3)}</span>
      }
    </div>
  );
}

// ─── Team row ─────────────────────────────────────────────────────────────────
function TeamRow({ name, tag, logo, score, isWinner, label }: {
  name?: string; tag?: string; logo?: string;
  score?: number; isWinner?: boolean; label?: string;
}) {
  const isTbd = !name;
  return (
    <div style={{
      height: 36, display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px',
      background: isWinner ? 'rgba(245,158,11,0.07)' : 'transparent',
    }}>
      {isTbd ? (
        <>
          <div style={{
            width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
            border: '1px dashed rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.02)',
          }} />
          <span style={{ fontSize: 11, color: '#64748b', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {label || 'TBD'}
          </span>
        </>
      ) : (
        <>
          <SmallLogo name={name} tag={tag} logo={logo} />
          <span style={{
            fontSize: 12, fontWeight: 600, flex: 1,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            color: isWinner ? '#f59e0b' : '#e2e8f0',
          }}>{name}</span>
          {score !== undefined && (
            <span style={{ fontSize: 13, fontWeight: 800, color: isWinner ? '#f59e0b' : '#64748b' }}>{score}</span>
          )}
        </>
      )}
    </div>
  );
}

// ─── Match card ───────────────────────────────────────────────────────────────
function MatchCard({ match, isGF }: { match: BracketMatch; isGF?: boolean }) {
  const isLive   = match.status === 'live';
  const isDone   = match.status === 'confirmed';
  const teamA    = match.teamA;
  const teamB    = match.teamB;
  const winnerId = match.winner?._id;

  // Score: derive from winner for simple BO1, or leave undefined for TBD
  // BE stores winner but not scoreA/scoreB directly — show name only
  return (
    <Link
      to={`/schedule/${match._id}`}
      style={{
        display: 'block', width: CW, borderRadius: 10, overflow: 'hidden', textDecoration: 'none',
        background: isGF ? 'linear-gradient(135deg,#131c30,#0d1424)' : '#0d1424',
        border: `1px solid ${isGF ? 'rgba(245,158,11,0.4)' : isLive ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.09)'}`,
        boxShadow: isGF ? '0 0 18px rgba(245,158,11,0.12)' : 'none',
      }}
    >
      <TeamRow
        name={teamA?.name}
        tag={teamA?.tag}
        logo={teamA?.logo}
        isWinner={isDone && winnerId === teamA?._id}
        label={match.teamALabel}
      />
      <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />
      <TeamRow
        name={teamB?.name}
        tag={teamB?.tag}
        logo={teamB?.logo}
        isWinner={isDone && winnerId === teamB?._id}
        label={match.teamBLabel}
      />
    </Link>
  );
}

// ─── Empty placeholder card ───────────────────────────────────────────────────
function EmptyCard() {
  return (
    <div style={{
      width: CW, borderRadius: 10, overflow: 'hidden',
      background: '#0d1424', border: '1px solid rgba(255,255,255,0.05)',
      opacity: 0.5,
    }}>
      <div style={{ height: 36, display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px' }}>
        <div style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, border: '1px dashed rgba(255,255,255,0.1)' }} />
        <span style={{ fontSize: 11, color: '#475569' }}>TBD</span>
      </div>
      <div style={{ height: 1, background: 'rgba(255,255,255,0.04)' }} />
      <div style={{ height: 36, display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px' }}>
        <div style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, border: '1px dashed rgba(255,255,255,0.1)' }} />
        <span style={{ fontSize: 11, color: '#475569' }}>TBD</span>
      </div>
    </div>
  );
}

// ─── SVG connector lines ──────────────────────────────────────────────────────
function Connectors({ h }: { h: number }) {
  const c  = 'rgba(255,255,255,0.18)';
  const sw = 1.5;
  const lines: React.ReactNode[] = [];

  // QF → SF
  for (let sf = 0; sf < 2; sf++) {
    const qfA  = sf * 2;
    const qfB  = sf * 2 + 1;
    const x1   = COL[0] + CW;
    const xMid = COL[1] - HGAP / 2;
    const x2   = COL[1];
    const yA   = QF_MID(qfA);
    const yB   = QF_MID(qfB);
    const yM   = SF_MID(sf);
    lines.push(
      <polyline key={`qf${qfA}-mid`} points={`${x1},${yA} ${xMid},${yA} ${xMid},${yM} ${x2},${yM}`}
        fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round" />,
      <polyline key={`qf${qfB}-mid`} points={`${x1},${yB} ${xMid},${yB} ${xMid},${yM}`}
        fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round" />,
    );
  }

  // SF → GF
  const x1   = COL[1] + CW;
  const xMid = COL[2] - HGAP / 2;
  const x2   = COL[2];
  const y0   = SF_MID(0);
  const y1   = SF_MID(1);
  const yGF  = GF_MID();
  lines.push(
    <polyline key="sf0-gf" points={`${x1},${y0} ${xMid},${y0} ${xMid},${yGF} ${x2},${yGF}`}
      fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round" />,
    <polyline key="sf1-gf" points={`${x1},${y1} ${xMid},${y1} ${xMid},${yGF}`}
      fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round" />,
  );

  return (
    <svg style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
      width={TOTAL_W} height={h} viewBox={`0 0 ${TOTAL_W} ${h}`}>
      {lines}
    </svg>
  );
}

// ─── BracketPage ──────────────────────────────────────────────────────────────
export const BracketPage = () => {
  const { data, isLoading, error } = useBracket();

  if (isLoading) return (
    <div className="flex gap-5 items-start">
      <div className="flex-1 min-w-0"><LoadingState /></div>
      <PublicSidebar />
    </div>
  );

  if (error || !data) return (
    <div className="flex gap-5 items-start">
      <div className="flex-1 min-w-0">
        <ErrorState error={error} />
      </div>
      <PublicSidebar />
    </div>
  );

  const { qf, sf, gf, rounds } = parseBracketRounds(data);

  // Giữ vị trí do API gán để trận mới lấp đúng ô trống, không làm các trận cũ đổi chỗ.
  const slotsFor = (matches: BracketMatch[], count: number) =>
    Array.from({ length: count }, (_, position) =>
      matches.find((match) => match.position === position) ?? null
    );
  const qfSlots = slotsFor(qf, 4);
  const sfSlots = slotsFor(sf, 2);
  const gfSlot = slotsFor(gf, 1)[0];

  const canvasH = CANVAS_H();

  // Tính % tiến độ playoff dựa trên số trận đã confirmed
  const allMatches = [...qf, ...sf, ...gf];
  const confirmedCount = allMatches.filter((m) => m?.status === 'confirmed').length;
  const progressPct = allMatches.length > 0
    ? Math.round((confirmedCount / allMatches.length) * 100)
    : 0;

  // Round labels từ API
  const LABELS = [
    { text: rounds[0]?.name?.toUpperCase() ?? 'TỨ KẾT',      color: '#94a3b8' },
    { text: rounds[1]?.name?.toUpperCase() ?? 'BÁN KẾT',     color: '#94a3b8' },
    { text: `🏆 ${rounds[2]?.name?.toUpperCase() ?? 'CHUNG KẾT'}`, color: '#f59e0b' },
  ];

  return (
    <div className="flex gap-5 items-start">
      <div className="flex-1 min-w-0 space-y-4">
        <h1 className="text-lg font-extrabold text-white tracking-tight">SƠ ĐỒ NHÁNH ĐẤU PLAYOFF</h1>

        <div
          className="rounded-xl overflow-x-auto"
          style={{ background: '#0a1020', border: '1px solid rgba(255,255,255,0.07)', padding: '24px 24px 20px' }}
        >
          {/* Round label row */}
          <div style={{ display: 'flex', width: TOTAL_W, marginBottom: 12 }}>
            {LABELS.map((lbl, ci) => (
              <div key={ci} style={{
                width: CW, marginLeft: ci === 0 ? 0 : HGAP,
                textAlign: 'center', fontSize: 10, fontWeight: 800,
                textTransform: 'uppercase', letterSpacing: '0.1em', color: lbl.color,
              }}>
                {lbl.text}
              </div>
            ))}
          </div>

          {/* Cards + SVG connectors */}
          <div style={{ position: 'relative', width: TOTAL_W, height: canvasH }}>
            <Connectors h={canvasH} />

            {/* QF */}
            {qfSlots.map((match, i) => (
              <div key={match?._id ?? `qf-empty-${i}`} style={{ position: 'absolute', left: COL[0], top: QF_TOP(i) }}>
                {match ? <MatchCard match={match} /> : <EmptyCard />}
              </div>
            ))}

            {/* SF */}
            {sfSlots.map((match, i) => (
              <div key={match?._id ?? `sf-empty-${i}`} style={{ position: 'absolute', left: COL[1], top: SF_TOP(i) }}>
                {match ? <MatchCard match={match} /> : <EmptyCard />}
              </div>
            ))}

            {/* GF */}
            <div style={{ position: 'absolute', left: COL[2], top: GF_TOP() }}>
              {gfSlot ? <MatchCard match={gfSlot} isGF /> : <EmptyCard />}
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <p style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f59e0b' }}>
                PLAYOFF PROGRESS
              </p>
              <p style={{ fontSize: 10, color: '#64748b' }}>
                {confirmedCount}/{allMatches.length} trận hoàn thành
              </p>
            </div>
            <div style={{ height: 6, borderRadius: 9999, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${progressPct}%`, borderRadius: 9999,
                background: 'linear-gradient(90deg,#f59e0b,#d97706)',
                boxShadow: '0 0 8px rgba(245,158,11,0.4)',
                transition: 'width 0.5s ease',
              }} />
            </div>
          </div>
        </div>
      </div>

      <PublicSidebar />
    </div>
  );
};
