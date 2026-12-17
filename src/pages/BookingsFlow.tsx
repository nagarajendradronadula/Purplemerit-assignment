import { useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar, Btn, Chip, Icon, LogoMark, Modal, Toast, go, inr,
} from "../components/ui";
import {
  initialRequests, initialUpcoming,
  type BookingRequest, type UpcomingCall,
} from "../data/mock";

/* Bookings — 19 Figma frames: C0alt intro · C1 landing · C5 availability/pricing ·
   C23 details panel · C25 add hours · C26/C26b copy hours · C27 unavailable days ·
   C32 after decline · C36 decline modal · C40/C40b saving/saved · C41/C42 unsaved ·
   C48 join window · C49 more menu · C50 live · C51/C51b notifications. */

type View = "bookings" | "intro" | "availability" | "dashboard" | "placeholder";
type CallState = "normal" | "join" | "live";
type Notif = null | "upcoming" | "live";

interface Slot { start: string; end: string }
interface DayHours { name: string; on: boolean; slots: Slot[] }
interface UnavailableRange { start: number; end: number; note: string }

const DEFAULT_DAYS: DayHours[] = [
  { name: "Monday", on: true, slots: [{ start: "9:00 AM", end: "5:00 PM" }] },
  { name: "Tuesday", on: true, slots: [{ start: "9:00 AM", end: "5:00 PM" }] },
  { name: "Wednesday", on: true, slots: [{ start: "9:00 AM", end: "5:00 PM" }] },
  { name: "Thursday", on: true, slots: [{ start: "9:00 AM", end: "5:00 PM" }] },
  { name: "Friday", on: true, slots: [{ start: "9:00 AM", end: "5:00 PM" }] },
  { name: "Saturday", on: false, slots: [] },
  { name: "Sunday", on: false, slots: [] },
];

const TIME_OPTIONS: string[] = [];
for (let h = 6; h <= 22; h++) {
  for (const m of [0, 30]) {
    if (h === 22 && m === 30) continue;
    const hr = h % 12 === 0 ? 12 : h % 12;
    TIME_OPTIONS.push(`${hr}:${m === 0 ? "00" : "30"} ${h < 12 ? "AM" : "PM"}`);
  }
}
function toMinutes(t: string) {
  const m = t.match(/(\d+):(\d+) (AM|PM)/);
  if (!m) return 0;
  let h = Number(m[1]) % 12;
  if (m[3] === "PM") h += 12;
  return h * 60 + Number(m[2]);
}

interface Detail {
  id: string; name: string; handle: string; fanSince: string;
  type: string; duration: string; dateLabel: string; timeLabel: string;
  price: number; message: string; respondIn?: string; isRequest: boolean;
}

export default function BookingsFlow({ route }: { route: string }) {
  const [view, setView] = useState<View>(
    route.includes("intro") ? "intro" : route.includes("availability") ? "availability" : "bookings",
  );
  const [placeholderTitle, setPlaceholderTitle] = useState("");
  useEffect(() => {
    if (route.includes("intro")) setView("intro");
    else if (route.includes("availability")) setView("availability");
    else if (route === "#/bookings") setView((v) => (v === "dashboard" || v === "placeholder" ? v : "bookings"));
  }, [route]);

  const [requests, setRequests] = useState<BookingRequest[]>(initialRequests);
  const [upcoming, setUpcoming] = useState<UpcomingCall[]>(initialUpcoming);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [declineTarget, setDeclineTarget] = useState<BookingRequest | null>(null);
  const [declineReason, setDeclineReason] = useState("Not available at this time");
  const [callState, setCallState] = useState<CallState>("normal");
  const [notif, setNotif] = useState<Notif>(null);
  const [showCancelAll, setShowCancelAll] = useState(false);
  const [confirmCancelAll, setConfirmCancelAll] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4000);
  };

  /* Availability state */
  const [tab, setTab] = useState<"availability" | "pricing">("availability");
  const [days, setDays] = useState<DayHours[]>(DEFAULT_DAYS);
  const [pricing, setPricing] = useState({ video: 1500, voice: 999 });
  const [unavailable, setUnavailable] = useState<UnavailableRange[]>([
    { start: 20, end: 22, note: "Goa shoot" },
  ]);
  const [dirty, setDirty] = useState(false);
  const [savedOnce, setSavedOnce] = useState(false);
  const [saving, setSaving] = useState(false);
  const savedSnapshot = useRef(JSON.stringify({ days: DEFAULT_DAYS, pricing: { video: 1500, voice: 999 }, unavailable: [{ start: 20, end: 22, note: "Goa shoot" }] }));
  const [pendingLeave, setPendingLeave] = useState<null | (() => void)>(null);
  const [editor, setEditor] = useState<null | { day: number; start: string; end: string; open: "start" | "end" | null }>(null);
  const [copyDay, setCopyDay] = useState<number | null>(null);
  const [copyChecked, setCopyChecked] = useState<Set<number>>(new Set());
  const [unavailOpen, setUnavailOpen] = useState(false);
  const [calRange, setCalRange] = useState<[number, number]>([20, 22]);
  const [calNote, setCalNote] = useState("Goa shoot");

  const markDirty = () => { setDirty(true); setSavedOnce(false); };

  const requestLeave = (action: () => void) => {
    if (dirty && view === "availability") setPendingLeave(() => action);
    else action();
  };

  const saveAvailability = () => {
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      setDirty(false);
      setSavedOnce(true);
      savedSnapshot.current = JSON.stringify({ days, pricing, unavailable });
      showToast("Changes saved");
    }, 1100);
  };

  const discardChanges = () => {
    const snap = JSON.parse(savedSnapshot.current) as {
      days: DayHours[]; pricing: { video: number; voice: number }; unavailable: UnavailableRange[];
    };
    setDays(snap.days); setPricing(snap.pricing); setUnavailable(snap.unavailable);
    setDirty(false); setEditor(null); setCopyDay(null);
    const action = pendingLeave;
    setPendingLeave(null);
    action?.();
  };

  const navTo = (v: View, title = "") => {
    requestLeave(() => {
      setView(v);
      setPlaceholderTitle(title);
      if (v === "bookings") go("#/bookings");
      if (v === "availability") go("#/bookings/availability");
      if (v === "intro") go("#/bookings/intro");
    });
  };

  const acceptRequest = (req: BookingRequest) => {
    setRequests((r) => r.filter((x) => x.id !== req.id));
    setUpcoming((u) => [
      ...u,
      {
        id: req.id, name: req.name,
        dateLabel: req.dateLabel.replace(",", " ·"), dayNum: req.dateLabel.match(/\d+/)?.[0] ?? "",
        timeLabel: req.timeLabel.split("–")[0], type: req.type, duration: req.duration,
        price: req.price, handle: req.handle, fanSince: req.fanSince, message: req.message,
      },
    ]);
    setDetail(null);
    showToast(`${req.name.split(" ")[0]}'s booking accepted`);
  };

  const confirmDecline = () => {
    if (!declineTarget) return;
    const first = declineTarget.name.split(" ")[0];
    setRequests((r) => r.filter((x) => x.id !== declineTarget.id));
    setDeclineTarget(null);
    setDetail(null);
    showToast(`${first}'s booking declined · ${inr(declineTarget.price)} refunded`);
  };

  const openRequestDetail = (req: BookingRequest) =>
    setDetail({ ...req, isRequest: true });
  const openUpcomingDetail = (call: UpcomingCall) =>
    setDetail({
      id: call.id, name: call.name, handle: call.handle, fanSince: call.fanSince,
      type: call.type, duration: call.duration,
      dateLabel: call.dateLabel, timeLabel: `${call.timeLabel} IST`,
      price: call.price, message: call.message, isRequest: false,
    });

  const kabir = upcoming.find((u) => u.id === "kabir");
  const resetDemo = () => {
    setRequests(initialRequests);
    setUpcoming(initialUpcoming);
    setCallState("normal");
    setShowCancelAll(false);
    showToast("Demo data reset");
  };

  const copyLink = async () => {
    try { await navigator.clipboard.writeText("https://creators.app/aanya"); } catch { /* noop */ }
    showToast("Booking page link copied");
  };

  const navItems: { label: string; icon: string; view: View; badge?: number }[] = [
    { label: "Dashboard", icon: "grid", view: "dashboard" },
    { label: "Bookings", icon: "bookings", view: "bookings", badge: requests.length || undefined },
    { label: "Calendar", icon: "calendar", view: "placeholder" },
    { label: "Earnings", icon: "wallet", view: "placeholder" },
    { label: "Messages", icon: "message", view: "placeholder" },
    { label: "Settings", icon: "settings", view: "placeholder" },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <LogoMark size={30} /> Creators.app
        </div>
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`nav-item${view === item.view && (item.view !== "placeholder" || placeholderTitle === item.label) ? " active" : ""}`}
            onClick={() => navTo(item.view, item.label)}
          >
            <Icon name={item.icon} size={20} />
            <span className="nav-label">{item.label}</span>
            {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
          </button>
        ))}
        <button className="sidebar-user" onClick={() => navTo("placeholder", "Settings")}>
          <Avatar name="Aanya Kapoor" size={38} />
          <span className="u-meta">
            <span className="uname">Aanya Kapoor</span>
            <span className="uhandle" style={{ display: "block" }}>creators.app/aanya</span>
          </span>
          <span className="chev"><Icon name="chevron-right" size={18} /></span>
        </button>
      </aside>

      <main className="main-area">
        {view === "intro" && (
          <Intro
            onSetup={() => navTo("availability")}
            onLater={() => navTo("bookings")}
          />
        )}
        {view === "dashboard" && (
          <Dashboard
            onNotif={(n) => setNotif(n)}
            onBookings={() => navTo("bookings")}
          />
        )}
        {view === "placeholder" && (
          <div className="placeholder-page">
            <LogoMark size={56} round />
            <h1>{placeholderTitle}</h1>
            <p>
              This section is outside the assignment frames. The designed
              screens are the registration/login flow and Bookings.
            </p>
            <Btn onClick={() => navTo("bookings")}>Go to Bookings</Btn>
          </div>
        )}
        {view === "bookings" && (
          <>
            <div className="page-head">
              <div>
                <h1>Bookings</h1>
                <p className="sub">Manage your 1:1 calls with fans.</p>
              </div>
              <div className="head-actions">
                <button
                  className="icon-btn" aria-label="More options"
                  onClick={() => setShowCancelAll((s) => !s)}
                >
                  <Icon name="dots" size={20} />
                </button>
                <Btn onClick={() => navTo("availability")}>Manage availability &amp; Pricing</Btn>
              </div>
            </div>

            <div className="bookings-grid">
              <div>
                <div className="stats-row">
                  <div className="stat-card">
                    <div className="stat-label"><span className="stat-dot" style={{ background: "#f9ab00" }} />Needs action</div>
                    <div className="stat-num">{String(requests.length).padStart(2, "0")}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label"><span className="stat-dot" style={{ background: "var(--green-accent)" }} />Upcoming</div>
                    <div className="stat-num">{String(upcoming.length).padStart(2, "0")}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label"><span className="stat-dot" style={{ background: "#9aa0a6" }} />Completed</div>
                    <div className="stat-num">05</div>
                  </div>
                </div>

                <h2 className="section-title">Needs your action ({requests.length})</h2>
                {requests.length === 0 && (
                  <div className="empty-state">All caught up — no requests waiting for a response.</div>
                )}
                {requests.map((req) => (
                  <div className="booking-card" key={req.id}>
                    <Avatar name={req.name} size={52} />
                    <div className="booking-main">
                      <div className="booking-name-row">
                        <span className="booking-name">{req.name}</span>
                        <Chip tone="amber">{req.respondIn}</Chip>
                      </div>
                      <div className="booking-meta">
                        <span><Icon name={req.type === "Video Call" ? "video" : "phone"} size={15} />{req.type} · {req.duration}</span>
                        <span><Icon name="calendar" size={15} />{req.dateLabel} · {req.timeLabel}</span>
                        <span style={{ fontWeight: 600, color: "var(--text)" }}>{inr(req.price)}</span>
                      </div>
                    </div>
                    <div className="booking-actions">
                      <Btn variant="danger-outline" className="btn-sm"
                        onClick={() => { setDeclineReason("Not available at this time"); setDeclineTarget(req); }}>
                        Decline
                      </Btn>
                      <Btn className="btn-sm" onClick={() => openRequestDetail(req)}>View details</Btn>
                    </div>
                  </div>
                ))}

                <h2 className="section-title">Upcoming ({upcoming.length})</h2>
                {upcoming.length === 0 && (
                  <div className="empty-state">No upcoming calls. Share your booking page to get booked.</div>
                )}
                {upcoming.map((call) => {
                  const isKabir = call.id === "kabir";
                  return (
                    <div
                      className={`booking-card${isKabir && callState !== "normal" ? " highlight" : ""}`}
                      key={call.id}
                    >
                      <div className={`date-block${isKabir ? " dark" : ""}`}>
                        <span className="db-day">{isKabir ? "TODAY" : call.dateLabel.split("·")[0].trim().toUpperCase()}</span>
                        <span className="db-num">{call.dayNum}</span>
                      </div>
                      <Avatar name={call.name} size={52} />
                      <div className="booking-main">
                        <div className="booking-name-row">
                          <span className="booking-name">{call.name}</span>
                          {isKabir && callState === "live" && (
                            <Chip tone="red"><span className="live-dot" />Live</Chip>
                          )}
                          {isKabir && callState === "join" && <Chip tone="green">Starts in 8 min</Chip>}
                          {isKabir && callState === "normal" && <Chip tone="gray">Starts in 2h 15m</Chip>}
                          <Chip tone="green">Paid</Chip>
                        </div>
                        <div className="booking-meta">
                          <span><Icon name={call.type === "Video Call" ? "video" : "phone"} size={15} />{call.type} · {call.duration}</span>
                          <span><Icon name="clock" size={15} />{call.dateLabel} · {call.timeLabel}</span>
                          <span style={{ fontWeight: 600, color: "var(--text)" }}>{inr(call.price)}</span>
                        </div>
                      </div>
                      <div className="booking-actions">
                        {isKabir && callState === "live" ? (
                          <Btn variant="danger" className="btn-sm" onClick={() => showToast("Joining live call…")}>
                            Join now
                          </Btn>
                        ) : isKabir && callState === "join" ? (
                          <Btn className="btn-sm" onClick={() => showToast("Opening call lobby…")}>
                            Join call
                          </Btn>
                        ) : (
                          <Btn variant="outline" className="btn-sm" onClick={() => openUpcomingDetail(call)}>
                            Details
                          </Btn>
                        )}
                      </div>
                    </div>
                  );
                })}

                {showCancelAll && upcoming.length > 0 && (
                  <div className="cancel-all-row">
                    <Btn variant="danger-outline" onClick={() => setConfirmCancelAll(true)}>
                      Cancel all upcoming calls
                    </Btn>
                  </div>
                )}
              </div>

              <aside className="rail">
                <div className="rail-card dark">
                  {callState === "live" ? (
                    <>
                      <div className="rail-eyebrow" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span className="live-dot" /> LIVE NOW
                      </div>
                      <h3>Started 2 min ago</h3>
                      <p className="rail-sub">Kabir Singh is waiting for you.</p>
                      <Btn className="btn-white btn-block" onClick={() => showToast("Joining live call…")}>
                        Join call
                      </Btn>
                    </>
                  ) : callState === "join" ? (
                    <>
                      <div className="rail-eyebrow">NEXT CALL</div>
                      <h3>Kabir Singh · in 8 min</h3>
                      <p className="rail-sub">Today 4:00 PM · Video Call · 30 min</p>
                      <Btn className="btn-white btn-block" onClick={() => showToast("Opening call lobby…")}>
                        Join call
                      </Btn>
                      <p className="rail-sub" style={{ marginTop: 14 }}>
                        Check your camera and mic before joining.
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="rail-eyebrow">NEXT CALL</div>
                      <h3>{kabir ? "Kabir Singh" : "No upcoming calls"}</h3>
                      <p className="rail-sub">
                        {kabir ? "Today 4:00 PM · Join opens 3:50 PM" : "Share your booking page to get booked."}
                      </p>
                      <Btn
                        className="btn-white btn-block" disabled={!kabir}
                        onClick={() => showToast("Join opens at 3:50 PM")}
                      >
                        Join call
                      </Btn>
                    </>
                  )}
                </div>

                <div className="rail-card">
                  <div className="rail-eyebrow" style={{ color: "var(--faint)", opacity: 1 }}>YOUR BOOKING PAGE</div>
                  <div className="rail-link-row">
                    creators.app/aanya
                    <Btn variant="outline" className="btn-sm" onClick={copyLink}>
                      <Icon name="copy" size={15} /> Copy link
                    </Btn>
                  </div>
                </div>

                <div className="rail-card">
                  <div className="rail-eyebrow" style={{ color: "var(--faint)", opacity: 1 }}>AVAILABILITY</div>
                  <div className="avail-summary">
                    {days.slice(0, 5).map((d) => (
                      <div key={d.name}>
                        <span>{d.name.slice(0, 3)}</span>
                        <span>{d.on && d.slots.length ? d.slots.map((s) => `${s.start} – ${s.end}`).join(", ") : "Unavailable"}</span>
                      </div>
                    ))}
                    <div><span>Sat – Sun</span><span>Unavailable</span></div>
                  </div>
                  <Btn variant="outline" className="btn-block" onClick={() => navTo("availability")}>
                    Edit availability
                  </Btn>
                </div>

                <div className="demo-cycler">
                  <div className="demo-label">DEMO STATES</div>
                  <div className="demo-btns">
                    <button className={`demo-btn${callState === "normal" ? " active" : ""}`}
                      onClick={() => setCallState("normal")}>Upcoming</button>
                    <button className={`demo-btn${callState === "join" ? " active" : ""}`}
                      onClick={() => setCallState("join")}>Join window</button>
                    <button className={`demo-btn${callState === "live" ? " active" : ""}`}
                      onClick={() => setCallState("live")}>Live</button>
                    <button className="demo-btn" onClick={() => setNotif("upcoming")}>Notify: upcoming</button>
                    <button className="demo-btn" onClick={() => setNotif("live")}>Notify: live</button>
                    <button className="demo-btn" onClick={() => navTo("intro")}>First-time intro</button>
                    <button className="demo-btn" onClick={resetDemo}>Reset data</button>
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}

        {view === "availability" && (
          <AvailabilityView
            tab={tab}
            setTab={(t) => requestLeave(() => setTab(t))}
            days={days} setDays={(d) => { setDays(d); markDirty(); }}
            pricing={pricing} setPricing={(p) => { setPricing(p); markDirty(); }}
            unavailable={unavailable}
            removeUnavailable={(i) => { setUnavailable(unavailable.filter((_, x) => x !== i)); markDirty(); }}
            dirty={dirty} saving={saving} savedOnce={savedOnce} onSave={saveAvailability}
            onBack={() => requestLeave(() => navTo("bookings"))}
            editor={editor} setEditor={setEditor}
            copyDay={copyDay} setCopyDay={setCopyDay}
            copyChecked={copyChecked} setCopyChecked={setCopyChecked}
            onOpenUnavail={() => { setCalRange([20, 22]); setCalNote("Goa shoot"); setUnavailOpen(true); }}
            copyLink={copyLink}
            showToast={showToast}
          />
        )}
      </main>

      {/* C23 View details side panel */}
      {detail && (
        <>
          <div className="panel-backdrop" onClick={() => setDetail(null)} />
          <aside className="side-panel">
            <button className="panel-close" onClick={() => setDetail(null)} aria-label="Close">
              <Icon name="x" size={18} />
            </button>
            <div className="side-panel-body">
              <Avatar name={detail.name} size={72} />
              <h2 style={{ fontSize: 24, fontWeight: 600, marginTop: 18, letterSpacing: "-0.02em" }}>
                {detail.name}
              </h2>
              <p style={{ color: "var(--muted)", marginTop: 6 }}>
                {detail.handle} · {detail.fanSince}
              </p>
              <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
                {detail.isRequest && <Chip>First-time booking</Chip>}
                {detail.respondIn && <Chip tone="amber">{detail.respondIn}</Chip>}
                {!detail.isRequest && <Chip tone="green">Confirmed · Paid</Chip>}
              </div>
              <div className="detail-rows">
                <div className="detail-row">
                  <span className="d-icon"><Icon name={detail.type === "Video Call" ? "video" : "phone"} size={20} /></span>
                  <div>
                    <div className="d-title">{detail.type} · {detail.duration}</div>
                    <div className="d-sub">1:1 call with {detail.name.split(" ")[0]}</div>
                  </div>
                </div>
                <div className="detail-row">
                  <span className="d-icon"><Icon name="calendar" size={20} /></span>
                  <div>
                    <div className="d-title">{detail.dateLabel} · {detail.timeLabel}</div>
                    <div className="d-sub">A calendar invite will be sent on acceptance.</div>
                  </div>
                </div>
                <div className="detail-row">
                  <span className="d-icon" style={{ color: "var(--green)" }}><Icon name="shield" size={20} /></span>
                  <div>
                    <div className="d-title">{inr(detail.price)} paid</div>
                    <div className="d-sub">Held safely until the call ends.</div>
                  </div>
                </div>
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginTop: 26 }}>Message</h3>
              <div className="message-box">{detail.message}</div>
            </div>
            <div className="side-panel-foot">
              {detail.isRequest ? (
                <>
                  <Btn variant="danger-outline" onClick={() => {
                    const req = requests.find((r) => r.id === detail.id);
                    if (req) { setDeclineReason("Not available at this time"); setDeclineTarget(req); }
                  }}>
                    Decline
                  </Btn>
                  <Btn onClick={() => {
                    const req = requests.find((r) => r.id === detail.id);
                    if (req) acceptRequest(req);
                  }}>
                    Accept booking
                  </Btn>
                </>
              ) : (
                <Btn variant="outline" onClick={() => setDetail(null)}>Close</Btn>
              )}
            </div>
          </aside>
        </>
      )}

      {/* C36 Decline modal */}
      <Modal open={!!declineTarget} onClose={() => setDeclineTarget(null)}>
        {declineTarget && (
          <>
            <h2>Decline {declineTarget.name.split(" ")[0]}&rsquo;s request?</h2>
            <p className="modal-sub">
              {declineTarget.name.split(" ")[0]} will be refunded {inr(declineTarget.price)} in full.
              This can&rsquo;t be undone.
            </p>
            <div className="reason-list">
              {["Not available at this time", "Not a good fit", "Other"].map((reason) => (
                <button
                  key={reason}
                  className={`reason-option${declineReason === reason ? " selected" : ""}`}
                  onClick={() => setDeclineReason(reason)}
                >
                  <span className="radio-dot" /> {reason}
                </button>
              ))}
            </div>
            <div className="modal-actions">
              <Btn variant="outline" onClick={() => setDeclineTarget(null)}>Keep request</Btn>
              <Btn variant="danger" onClick={confirmDecline}>Decline &amp; refund</Btn>
            </div>
          </>
        )}
      </Modal>

      {/* Cancel all confirm */}
      <Modal open={confirmCancelAll} onClose={() => setConfirmCancelAll(false)}>
        <h2>Cancel all upcoming calls?</h2>
        <p className="modal-sub">
          All {upcoming.length} upcoming calls will be cancelled and every fan
          refunded in full. This can&rsquo;t be undone.
        </p>
        <div className="modal-actions">
          <Btn variant="outline" onClick={() => setConfirmCancelAll(false)}>Keep calls</Btn>
          <Btn variant="danger" onClick={() => {
            setUpcoming([]);
            setConfirmCancelAll(false);
            setShowCancelAll(false);
            showToast("All upcoming calls cancelled · refunds issued");
          }}>
            Cancel all calls
          </Btn>
        </div>
      </Modal>

      {/* C27 Unavailable days modal */}
      <UnavailableModal
        open={unavailOpen}
        range={calRange} setRange={setCalRange}
        note={calNote} setNote={setCalNote}
        onClose={() => setUnavailOpen(false)}
        onConfirm={() => {
          setUnavailable([...unavailable, { start: calRange[0], end: calRange[1], note: calNote }]);
          markDirty();
          setUnavailOpen(false);
          showToast("Unavailable days added — save to apply");
        }}
      />

      {/* C41/C42 Unsaved changes modal */}
      <Modal open={!!pendingLeave} onClose={() => setPendingLeave(null)}>
        <h2>Unsaved changes</h2>
        <p className="modal-sub">
          You have unsaved availability changes. Leave without saving?
        </p>
        <div className="modal-actions">
          <Btn variant="outline" onClick={() => setPendingLeave(null)}>Keep editing</Btn>
          <Btn variant="danger" onClick={discardChanges}>Discard changes</Btn>
        </div>
      </Modal>

      {/* C51/C51b Notification cards */}
      {notif && (
        <div className="notif-card" role="alert">
          <button className="notif-close" onClick={() => setNotif(null)} aria-label="Dismiss">
            <Icon name="x" size={16} />
          </button>
          {notif === "upcoming" ? (
            <>
              <div className="notif-eyebrow">STARTS IN 10 MIN</div>
              <h3>Your call with Kabir is coming up</h3>
              <div className="notif-person">
                <Avatar name="Kabir Singh" size={44} />
                <div>
                  <div style={{ fontWeight: 600 }}>Kabir Singh</div>
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>Video Call · 30 min</div>
                </div>
              </div>
              <div className="notif-actions">
                <Btn variant="outline" onClick={() => { setNotif(null); showToast("We'll remind you in 5 minutes"); }}>
                  Remind me in 5 min
                </Btn>
                <Btn onClick={() => { setNotif(null); setCallState("join"); setView("bookings"); go("#/bookings"); }}>
                  Open lobby
                </Btn>
              </div>
            </>
          ) : (
            <>
              <div className="notif-eyebrow live"><span className="live-dot" /> LIVE NOW</div>
              <h3>Kabir Singh is waiting for you</h3>
              <div className="notif-person">
                <Avatar name="Kabir Singh" size={44} />
                <div>
                  <div style={{ fontWeight: 600 }}>Kabir Singh</div>
                  <div style={{ color: "var(--muted)", fontSize: 13 }}>Video Call · Started just now</div>
                </div>
              </div>
              <div className="notif-actions">
                <Btn variant="outline" onClick={() => setNotif(null)}>Dismiss</Btn>
                <Btn variant="danger" onClick={() => {
                  setNotif(null); setCallState("live"); setView("bookings"); go("#/bookings");
                  showToast("Joining live call…");
                }}>
                  Join now
                </Btn>
              </div>
            </>
          )}
        </div>
      )}

      <Toast message={toast} />
    </div>
  );
}

/* ---------- C0alt First-time intro ---------- */
function Intro({ onSetup, onLater }: { onSetup: () => void; onLater: () => void }) {
  return (
    <div className="intro-card">
      <div className="intro-illustration">
        <Icon name="video" size={64} />
      </div>
      <h1>Offer 1:1 calls to your fans</h1>
      <p className="intro-sub">
        Let fans book paid video and voice calls with you, right from your
        creator page. You choose when you&rsquo;re available and what you charge —
        we handle bookings, reminders and payments.
      </p>
      <div className="intro-features">
        <div className="intro-feature">
          <span className="if-icon"><Icon name="calendar" size={22} /></span>
          <div>
            <div className="if-title">Set your availability</div>
            <div className="if-sub">Pick the days and hours fans can book, and block days off anytime.</div>
          </div>
        </div>
        <div className="intro-feature">
          <span className="if-icon"><Icon name="wallet" size={22} /></span>
          <div>
            <div className="if-title">Set your price</div>
            <div className="if-sub">Charge what your time is worth for video and voice calls.</div>
          </div>
        </div>
        <div className="intro-feature">
          <span className="if-icon"><Icon name="shield" size={22} /></span>
          <div>
            <div className="if-title">Get paid securely</div>
            <div className="if-sub">Fans pay upfront. Money is held safely and released after the call.</div>
          </div>
        </div>
      </div>
      <div className="intro-actions">
        <Btn onClick={onSetup}>Set up calls</Btn>
        <Btn variant="ghost" onClick={onLater}>Maybe later</Btn>
      </div>
    </div>
  );
}

/* ---------- C51 dashboard skeleton behind notifications ---------- */
function Dashboard({ onNotif, onBookings }: { onNotif: (n: Notif) => void; onBookings: () => void }) {
  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Good afternoon, Aanya</h1>
          <p className="sub">Here&rsquo;s what&rsquo;s happening on your creator page.</p>
        </div>
        <div className="head-actions">
          <Btn variant="outline" className="btn-sm" onClick={() => onNotif("upcoming")}>
            Preview: upcoming alert
          </Btn>
          <Btn variant="outline" className="btn-sm" onClick={() => onNotif("live")}>
            Preview: live alert
          </Btn>
          <Btn className="btn-sm" onClick={onBookings}>Go to Bookings</Btn>
        </div>
      </div>
      <div className="skeleton-wrap" aria-hidden>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          <div className="skel" style={{ height: 110 }} />
          <div className="skel" style={{ height: 110 }} />
          <div className="skel" style={{ height: 110 }} />
        </div>
        <div className="skel" style={{ height: 28, width: "38%" }} />
        <div className="skel" style={{ height: 92 }} />
        <div className="skel" style={{ height: 92 }} />
        <div className="skel" style={{ height: 28, width: "30%" }} />
        <div className="skel" style={{ height: 92 }} />
        <div className="skel" style={{ height: 92 }} />
      </div>
    </div>
  );
}

/* ---------- C5/C25/C26 Availability + Pricing ---------- */
interface EditorState { day: number; start: string; end: string; open: "start" | "end" | null }

function AvailabilityView(props: {
  tab: "availability" | "pricing";
  setTab: (t: "availability" | "pricing") => void;
  days: DayHours[]; setDays: (d: DayHours[]) => void;
  pricing: { video: number; voice: number };
  setPricing: (p: { video: number; voice: number }) => void;
  unavailable: UnavailableRange[];
  removeUnavailable: (i: number) => void;
  dirty: boolean; saving: boolean; savedOnce: boolean; onSave: () => void;
  onBack: () => void;
  editor: EditorState | null; setEditor: (e: EditorState | null) => void;
  copyDay: number | null; setCopyDay: (d: number | null) => void;
  copyChecked: Set<number>; setCopyChecked: (s: Set<number>) => void;
  onOpenUnavail: () => void;
  copyLink: () => void;
  showToast: (m: string) => void;
}) {
  const {
    tab, setTab, days, setDays, pricing, setPricing, unavailable,
    removeUnavailable, dirty, saving, savedOnce, onSave, onBack,
    editor, setEditor, copyDay, setCopyDay, copyChecked, setCopyChecked,
    onOpenUnavail, copyLink, showToast,
  } = props;

  const updateDay = (i: number, patch: Partial<DayHours>) =>
    setDays(days.map((d, x) => (x === i ? { ...d, ...patch } : d)));

  const sameHours = (a: DayHours, b: DayHours) =>
    a.on === b.on && JSON.stringify(a.slots) === JSON.stringify(b.slots);

  const timeInUse = (dayIdx: number, time: string, kind: "start" | "end") => {
    const t = toMinutes(time);
    return days[dayIdx].slots.some((s) => {
      const a = toMinutes(s.start), b = toMinutes(s.end);
      return kind === "start" ? t >= a && t < b : t > a && t <= b;
    });
  };

  const confirmEditor = () => {
    if (!editor) return;
    if (toMinutes(editor.end) <= toMinutes(editor.start)) {
      showToast("End time must be after start time");
      return;
    }
    const day = days[editor.day];
    const slots = [...day.slots, { start: editor.start, end: editor.end }]
      .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
    updateDay(editor.day, { on: true, slots });
    setEditor(null);
    showToast(`Hours added to ${day.name}`);
  };

  const applyCopy = () => {
    if (copyDay === null) return;
    const source = days[copyDay];
    setDays(days.map((d, i) =>
      copyChecked.has(i) ? { ...d, on: source.on, slots: source.slots.map((s) => ({ ...s })) } : d,
    ));
    setCopyDay(null);
    setCopyChecked(new Set());
    showToast(`${source.name}'s hours copied`);
  };

  const pricingCard = (
    <div className="card-box">
      <h3>Pricing</h3>
      <p className="card-sub">What fans pay per 30-minute call.</p>
      <div style={{ marginTop: 10 }}>
        <div className="pricing-row">
          <span className="service-icon" style={{ background: "var(--green-bg)", color: "var(--green)" }}>
            <Icon name="video" size={20} />
          </span>
          <div>
            <div style={{ fontWeight: 600 }}>Video Call</div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>30 min</div>
          </div>
          <span className="price-input-wrap">
            ₹
            <input
              className="price-input" type="number" min={0} value={pricing.video}
              aria-label="Video call price"
              onChange={(e) => setPricing({ ...pricing, video: Number(e.target.value) || 0 })}
            />
          </span>
        </div>
        <div className="pricing-row">
          <span className="service-icon" style={{ background: "var(--amber-bg)", color: "var(--amber)" }}>
            <Icon name="phone" size={20} />
          </span>
          <div>
            <div style={{ fontWeight: 600 }}>Voice Call</div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>30 min</div>
          </div>
          <span className="price-input-wrap">
            ₹
            <input
              className="price-input" type="number" min={0} value={pricing.voice}
              aria-label="Voice call price"
              onChange={(e) => setPricing({ ...pricing, voice: Number(e.target.value) || 0 })}
            />
          </span>
        </div>
      </div>
    </div>
  );

  const bookingPageCard = (
    <div className="card-box">
      <h3>Your booking page</h3>
      <div className="rail-link-row">
        creators.app/aanya
        <Btn variant="outline" className="btn-sm" onClick={copyLink}>
          <Icon name="copy" size={15} /> Copy link
        </Btn>
      </div>
      <p className="card-sub" style={{ marginTop: 12 }}>
        Fans book from this link. Changes apply after you save.
      </p>
    </div>
  );

  return (
    <>
      <button className="toggle-link" onClick={onBack} style={{ marginBottom: 14 }}>
        <Icon name="arrow-left" size={16} /> Bookings
      </button>
      <div className="page-head" style={{ marginBottom: 8 }}>
        <div>
          <h1>Calls</h1>
          <p className="sub">Set when fans can book you, and what you charge.</p>
        </div>
        <div className="head-actions">
          <Btn onClick={onSave} disabled={saving || (savedOnce && !dirty)}>
            {saving ? <><span className="spinner" /> Saving…</> : "Save availability"}
          </Btn>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button className={`tab${tab === "availability" ? " active" : ""}`} onClick={() => setTab("availability")}>
          Availability
        </button>
        <button className={`tab${tab === "pricing" ? " active" : ""}`} onClick={() => setTab("pricing")}>
          Pricing
        </button>
      </div>

      {tab === "pricing" ? (
        <div className="avail-grid">
          <div>
            {pricingCard}
            <div className="card-box">
              <h3>How payouts work</h3>
              <p className="card-sub">
                Fans pay when they book. The amount is held safely and released
                to you after the call ends. Declined or cancelled requests are
                refunded in full automatically.
              </p>
            </div>
          </div>
          <aside>{bookingPageCard}</aside>
        </div>
      ) : (
        <div className="avail-grid">
          <div>
            <div className="card-box">
              <h3>Weekly hours</h3>
              <p className="card-sub">Recurring hours when fans can book calls with you.</p>
              <div style={{ marginTop: 8 }}>
                {days.map((day, i) => (
                  <div className="day-row" key={day.name}>
                    <span className="day-name">{day.name}</span>
                    <button
                      className={`switch${day.on ? " on" : ""}`}
                      role="switch" aria-checked={day.on}
                      aria-label={`${day.name} availability`}
                      onClick={() =>
                        updateDay(i, {
                          on: !day.on,
                          slots: !day.on && day.slots.length === 0
                            ? [{ start: "9:00 AM", end: "5:00 PM" }]
                            : day.slots,
                        })
                      }
                    />
                    <div className="day-slots">
                      {day.on && day.slots.length > 0 ? (
                        day.slots.map((slot, si) => (
                          <span className="slot-pill" key={si}>
                            {slot.start} – {slot.end}
                            <button
                              className="slot-x" aria-label={`Remove ${slot.start} slot`}
                              onClick={() => updateDay(i, { slots: day.slots.filter((_, x) => x !== si) })}
                            >
                              <Icon name="x" size={12} />
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="unavailable-label">Unavailable</span>
                      )}
                      {day.on && editor?.day !== i && (
                        <button
                          className="add-slot-btn"
                          onClick={() => setEditor({ day: i, start: "7:00 PM", end: "9:00 PM", open: null })}
                        >
                          <Icon name="plus" size={14} /> Add hours
                        </button>
                      )}
                    </div>
                    <div className="day-tools">
                      <span className="popover-anchor">
                        <button
                          className="tool-btn" aria-label={`Copy ${day.name}'s hours`}
                          onClick={() => {
                            setCopyDay(copyDay === i ? null : i);
                            setCopyChecked(new Set());
                          }}
                        >
                          <Icon name="copy" size={17} />
                        </button>
                        {copyDay === i && (
                          <div className="copy-popover">
                            <h4>Copy {day.name}&rsquo;s hours to</h4>
                            {days.map((target, ti) => {
                              if (ti === i) return null;
                              const same = sameHours(day, target);
                              const checked = copyChecked.has(ti);
                              return (
                                <button
                                  key={target.name}
                                  className="copy-day"
                                  disabled={same}
                                  onClick={() => {
                                    const next = new Set(copyChecked);
                                    if (checked) next.delete(ti); else next.add(ti);
                                    setCopyChecked(next);
                                  }}
                                >
                                  <span className={`checkbox${checked ? " checked" : ""}`}>
                                    {checked && <Icon name="check" size={13} />}
                                  </span>
                                  {target.name}
                                  {same && <span className="same">Same hours</span>}
                                </button>
                              );
                            })}
                            <div className="copy-actions">
                              <Btn variant="outline" onClick={() => setCopyDay(null)}>Cancel</Btn>
                              <Btn disabled={copyChecked.size === 0} onClick={applyCopy}>Apply</Btn>
                            </div>
                          </div>
                        )}
                      </span>
                      <button
                        className="tool-btn" aria-label={`Clear ${day.name}`}
                        onClick={() => updateDay(i, { on: false, slots: [] })}
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </div>

                    {editor?.day === i && (
                      <div className="slot-editor">
                        {(["start", "end"] as const).map((kind) => (
                          <span className="time-select-wrap" key={kind}>
                            <button
                              className="time-select"
                              onClick={() => setEditor({ ...editor, open: editor.open === kind ? null : kind })}
                            >
                              {editor[kind]} <Icon name="chevron-down" size={16} />
                            </button>
                            {editor.open === kind && (
                              <div className="time-dropdown">
                                {TIME_OPTIONS.map((t) => {
                                  const inUse = timeInUse(i, t, kind);
                                  const invalidEnd = kind === "end" && toMinutes(t) <= toMinutes(editor.start);
                                  const selected = editor[kind] === t;
                                  return (
                                    <button
                                      key={t}
                                      className="time-option"
                                      disabled={inUse || invalidEnd}
                                      onClick={() => setEditor({ ...editor, [kind]: t, open: null })}
                                    >
                                      {t}
                                      {selected && <Icon name="check" size={16} />}
                                      {inUse && !selected && <span className="in-use">IN USE</span>}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </span>
                        ))}
                        <button className="confirm-btn" onClick={confirmEditor} aria-label="Confirm hours">
                          <Icon name="check" size={18} />
                        </button>
                        <button className="cancel-btn" onClick={() => setEditor(null)} aria-label="Cancel">
                          <Icon name="x" size={18} />
                        </button>
                        <span className="editor-helper">Times already in use can&rsquo;t be selected.</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="card-box">
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                <div>
                  <h3>Unavailable days</h3>
                  <p className="card-sub">Block specific dates — holidays, shoots, breaks.</p>
                </div>
                <Btn variant="outline" className="btn-sm" style={{ marginLeft: "auto" }} onClick={onOpenUnavail}>
                  <Icon name="plus" size={15} /> Add
                </Btn>
              </div>
              {unavailable.length > 0 ? (
                <div className="unavail-chip-row">
                  {unavailable.map((u, i) => (
                    <span className="unavail-chip" key={i}>
                      {u.start}–{u.end} Oct 2026{u.note ? ` · ${u.note}` : ""}
                      <button aria-label="Remove unavailable days" onClick={() => removeUnavailable(i)}>
                        <Icon name="x" size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="card-sub" style={{ marginTop: 14 }}>No unavailable days set.</p>
              )}
            </div>
          </div>

          <aside>
            {pricingCard}
            <div style={{ height: 20 }} />
            {bookingPageCard}
          </aside>
        </div>
      )}
    </>
  );
}

/* ---------- C27 Unavailable days modal ---------- */
function UnavailableModal(props: {
  open: boolean;
  range: [number, number]; setRange: (r: [number, number]) => void;
  note: string; setNote: (n: string) => void;
  onClose: () => void; onConfirm: () => void;
}) {
  const { open, range, setRange, note, setNote, onClose, onConfirm } = props;
  const [pickingEnd, setPickingEnd] = useState(false);
  useEffect(() => { if (open) setPickingEnd(false); }, [open]);

  const booked: Record<number, string> = {
    21: "Ananya Rao — Wed 21 Oct 6:00 PM Voice",
    22: "Mamaearth — Thu 22 Oct 2:00 PM Video",
  };
  const conflicts = Object.keys(booked)
    .map(Number)
    .filter((d) => d >= range[0] && d <= range[1]);

  const firstDow = new Date(2026, 9, 1).getDay(); // Oct 2026
  const cells: (number | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: 31 }, (_, i) => i + 1),
  ];

  const pick = (day: number) => {
    if (!pickingEnd) {
      setRange([day, day]);
      setPickingEnd(true);
    } else {
      setRange([Math.min(range[0], day), Math.max(range[0], day)]);
      setPickingEnd(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} width={520}>
      <h2>Add unavailable days</h2>
      <p className="modal-sub">Select the days you&rsquo;re unavailable for calls.</p>
      <div className="calendar">
        <div className="calendar-head">
          <span className="cal-title">October 2026</span>
          <Chip>{range[0] === range[1] ? `${range[0]} Oct` : `${range[0]}–${range[1]} Oct`}</Chip>
        </div>
        <div className="calendar-grid">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <span className="cal-dow" key={d}>{d}</span>
          ))}
          {cells.map((day, i) =>
            day === null ? (
              <span key={`e${i}`} />
            ) : (
              <button
                key={day}
                disabled={day < 5}
                className={`cal-day${
                  day === range[0] || day === range[1]
                    ? " selected"
                    : day > range[0] && day < range[1]
                      ? " in-range"
                      : ""
                }`}
                onClick={() => pick(day)}
              >
                {day}
              </button>
            ),
          )}
        </div>
      </div>
      <div className="field" style={{ marginTop: 20 }}>
        <label className="field-label" htmlFor="unavail-note">Note (optional)</label>
        <input
          id="unavail-note" className="input" value={note}
          placeholder="e.g. Goa shoot"
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      {conflicts.length > 0 && (
        <div className="warning-box">
          <span className="w-icon"><Icon name="alert" size={20} /></span>
          <span>
            <strong>
              {conflicts.length} booked call{conflicts.length > 1 ? "s" : ""} fall
              {conflicts.length === 1 ? "s" : ""} in these days:
            </strong>
            <br />
            {conflicts.map((d) => booked[d]).join("; ")}.
            They&rsquo;ll stay booked — reschedule or cancel them separately if needed.
          </span>
        </div>
      )}
      <div className="modal-actions">
        <Btn variant="outline" onClick={onClose}>Cancel</Btn>
        <Btn onClick={onConfirm}>Block days</Btn>
      </div>
    </Modal>
  );
}
