import { useEffect, useRef, useState } from "react";
import {
  AppleLogo, Avatar, Btn, GoogleG, Icon, LogoMark, Modal, Toast, go,
} from "../components/ui";
import { demoRules } from "../data/mock";

/* Creator Registration & Login — 26 Figma frames:
   Landing (lo-fi) · 3a sign in/up (email + phone) · 3b existing · recovery ·
   3c new account · 3e OTP · 3f profile (+ crop / upload errors) · 3g website. */

type Step =
  | "signin" | "existing" | "new" | "forgot" | "check-inbox"
  | "otp" | "profile" | "website";

const SAMPLE_PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f6c9a0"/><stop offset="1" stop-color="#c96f4a"/>
      </linearGradient></defs>
      <rect width="640" height="640" fill="url(#g)"/>
      <circle cx="320" cy="250" r="120" fill="#8d5524"/>
      <path d="M320 120c-90 0-140 70-140 170 0 60 20 110 40 140h200c20-30 40-80 40-140 0-100-50-170-140-170z" fill="#3b2314"/>
      <circle cx="320" cy="270" r="88" fill="#c68642"/>
      <path d="M110 640c10-120 100-180 210-180s200 60 210 180z" fill="#5a3df0"/>
    </svg>`,
  );

export function Landing({ onAuth }: { onAuth: () => void }) {
  return (
    <div className="landing">
      <header className="landing-nav">
        <LogoMark size={36} />
        <nav className="nav-links" aria-hidden>
          <span>Features</span><span>Creators</span><span>Pricing</span><span>Blog</span>
        </nav>
        <div className="nav-actions">
          <Btn variant="ghost" onClick={onAuth}>Sign In</Btn>
          <Btn className="btn-pill" onClick={onAuth}>Join as Creator</Btn>
        </div>
      </header>
      <section className="landing-hero">
        <p className="eyebrow">PLACEHOLDER EYEBROW TEXT</p>
        <h1>Lo-Fi Dummy Headline Goes Here</h1>
        <p className="sub">
          Placeholder subtext goes here. This is where a short supporting line
          would explain the value in one or two sentences.
        </p>
        <div className="landing-cta">
          <Btn onClick={onAuth}>Join as Creator</Btn>
          <Btn variant="outline" onClick={onAuth}>See how it works</Btn>
        </div>
        <div className="landing-image">IMAGE PLACEHOLDER</div>
      </section>
      <section className="landing-features" aria-hidden>
        {[0, 1, 2].map((i) => (
          <div className="feature-block" key={i}>
            <div className="fb-img" />
            <div className="fb-title" />
            <div className="fb-line" />
            <div className="fb-line short" />
          </div>
        ))}
      </section>
    </div>
  );
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button className="auth-back" onClick={onClick} aria-label="Back">
      <Icon name="arrow-left" size={22} />
    </button>
  );
}

function EmailChip({ email, onEdit }: { email: string; onEdit: () => void }) {
  return (
    <span className="email-chip">
      {email}
      <button onClick={onEdit}>Edit</button>
    </span>
  );
}

function PasswordField({
  label, value, onChange, error, autoFocus,
}: {
  label: string; value: string; onChange: (v: string) => void;
  error?: string; autoFocus?: boolean;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label className="field-label" htmlFor={label}>{label}</label>
      <div className="input-wrap">
        <input
          id={label}
          className={`input${error ? " input-error" : ""}`}
          type={show ? "text" : "password"}
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)}
          placeholder="••••••••"
        />
        <button
          type="button" className="input-icon-btn" aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow((s) => !s)}
        >
          <Icon name={show ? "eye-off" : "eye"} size={20} />
        </button>
      </div>
      {error ? <span className="field-error">{error}</span> : null}
    </div>
  );
}

export default function AuthFlow({ route }: { route: string }) {
  const [step, setStep] = useState<Step>("signin");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  };

  // Sign-in state
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [resent, setResent] = useState(false);

  // OTP state
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [otpTimer, setOtpTimer] = useState(30);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => {
    if (step !== "otp" || otpTimer <= 0) return;
    const t = window.setTimeout(() => setOtpTimer((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [step, otpTimer]);

  // Profile state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropFailed, setCropFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const fileRef = useRef<HTMLInputElement>(null);

  // Website state
  const [theme, setTheme] = useState("#5a3df0");
  const [font, setFont] = useState("Inter");

  const openAuth = () => { setStep("signin"); go("#/auth"); };
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

  const continueEmail = () => {
    if (!emailValid) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");
    setPassword(""); setPasswordError("");
    setNewPassword(""); setNewPasswordError("");
    setStep(email.trim().toLowerCase() === demoRules.existingEmail ? "existing" : "new");
  };

  const sendCode = () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 10) {
      setPhoneError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setPhoneError("");
    setOtp(["", "", "", "", "", ""]); setOtpError(""); setOtpTimer(30);
    setStep("otp");
  };

  const login = () => {
    if (password === demoRules.wrongPassword || password.length < 8) {
      setPasswordError("Incorrect password. Please try again.");
      return;
    }
    setPasswordError("");
    go("#/bookings");
  };

  const createAccount = () => {
    if (newPassword.length < 8) {
      setNewPasswordError("Password is too weak. Use at least 8 characters.");
      return;
    }
    setNewPasswordError("");
    setStep("profile");
  };

  const verifyOtp = () => {
    if (otp.join("") !== demoRules.otp) {
      setOtpError("Incorrect code. Please try again.");
      return;
    }
    setOtpError("");
    setStep("profile");
  };

  const onOtpChange = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[i] = digit;
    setOtp(next);
    setOtpError("");
    if (digit && i < 5) otpRefs.current[i + 1]?.focus();
  };
  const onOtpPaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    e.preventDefault();
    setOtp(text.split("").concat(["", "", "", "", "", ""]).slice(0, 6));
    otpRefs.current[Math.min(text.length, 5)]?.focus();
  };

  const usernameTaken = demoRules.takenUsernames.includes(username.trim().toLowerCase());
  const suggestions = (() => {
    const base = (firstName || "aanya").toLowerCase().replace(/[^a-z]/g, "") || "aanya";
    const last = (lastName || "kapoor").toLowerCase().replace(/[^a-z]/g, "");
    return [`${base}.${last}`, `${base}_${last[0] || "k"}`, `its${base}`];
  })();
  const profileFilled = firstName.trim() && lastName.trim() && username.trim() && !usernameTaken;

  const onPhotoFile = (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }
    setPhotoError("");
    setCropFailed(false);
    setZoom(1);
    setCropSrc(URL.createObjectURL(file));
  };

  const profileContinue = () => {
    if (!avatar) {
      setPhotoError("⚠ A profile photo is required.");
      return;
    }
    setPhotoError("");
    setStep("website");
  };

  if (step === "website") {
    return (
      <WebsiteStep
        firstName={firstName || "Aanya"}
        lastName={lastName || "Kapoor"}
        username={username || "aanya"}
        avatar={avatar}
        theme={theme} setTheme={setTheme}
        font={font} setFont={setFont}
        toast={toast} showToast={showToast}
      />
    );
  }

  const card = (
    <div className="auth-card">
      {step === "signin" && (
        <>
          <div className="auth-logo"><LogoMark size={72} round /></div>
          <div className="auth-head">
            <h1>Welcome to Creators.app</h1>
            <p>Please sign in or sign up below.</p>
          </div>
          {mode === "email" ? (
            <>
              <div className="field">
                <div className="label-row">
                  <label className="field-label" htmlFor="email">Email</label>
                  <button className="toggle-link" onClick={() => setMode("phone")}>
                    <Icon name="phone" size={16} /> Use Mobile Number
                  </button>
                </div>
                <input
                  id="email" className={`input${emailError ? " input-error" : ""}`}
                  type="email" placeholder="you@email.com" value={email} autoFocus
                  onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && email && continueEmail()}
                />
                {emailError && <span className="field-error">{emailError}</span>}
              </div>
              <Btn className="btn-block" disabled={!email.trim()} onClick={continueEmail}>
                Continue with Email
              </Btn>
              <div className="divider">or</div>
              <div className="social-stack">
                <Btn variant="outline" className="btn-block" onClick={() => {
                  setFirstName("Aanya"); setLastName("Kapoor"); setUsername("aanya");
                  setStep("profile");
                }}>
                  <GoogleG /> Sign in with Google
                </Btn>
                <Btn variant="outline" className="btn-block" onClick={() => {
                  setFirstName("Aanya"); setLastName("Kapoor"); setUsername("aanya");
                  setStep("profile");
                }}>
                  <AppleLogo /> Sign in with Apple
                </Btn>
              </div>
            </>
          ) : (
            <>
              <div className="field">
                <div className="label-row">
                  <label className="field-label" htmlFor="phone">Mobile number</label>
                  <button className="toggle-link" onClick={() => setMode("email")}>
                    <Icon name="mail" size={16} /> Use Email
                  </button>
                </div>
                <div className="input-wrap">
                  <span className="input-prefix">+91</span>
                  <input
                    id="phone" className={`input input-has-prefix${phoneError ? " input-error" : ""}`}
                    type="tel" inputMode="numeric" placeholder="98765 43210" value={phone} autoFocus
                    onChange={(e) => { setPhone(e.target.value); setPhoneError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && phone && sendCode()}
                  />
                </div>
                {phoneError && <span className="field-error">{phoneError}</span>}
              </div>
              <Btn className="btn-block" disabled={!phone.trim()} onClick={sendCode}>Send Code</Btn>
            </>
          )}
        </>
      )}

      {step === "existing" && (
        <>
          <BackBtn onClick={() => setStep("signin")} />
          <EmailChip email={email} onEdit={() => setStep("signin")} />
          <div className="auth-head left">
            <h1>Welcome back</h1>
            <p>Enter your password to continue.</p>
          </div>
          <PasswordField
            label="Password" value={password} error={passwordError} autoFocus
            onChange={(v) => { setPassword(v); setPasswordError(""); }}
          />
          <div className="forgot-row">
            <button className="text-link" onClick={() => { setResent(false); setStep("forgot"); }}>
              Forgot password?
            </button>
          </div>
          <Btn className="btn-block" disabled={!password} onClick={login}>Log In</Btn>
        </>
      )}

      {step === "forgot" && (
        <>
          <BackBtn onClick={() => setStep("existing")} />
          <EmailChip email={email} onEdit={() => setStep("signin")} />
          <div className="auth-head left">
            <h1>Reset your password</h1>
            <p>Enter your email and we&rsquo;ll send you a reset link.</p>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="reset-email">Email</label>
            <input
              id="reset-email" className={`input${emailError ? " input-error" : ""}`}
              type="email" value={email}
              onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
            />
            {emailError && <span className="field-error">{emailError}</span>}
          </div>
          <Btn className="btn-block" disabled={!email.trim()} onClick={() => {
            if (!emailValid) { setEmailError("Please enter a valid email address."); return; }
            setStep("check-inbox");
          }}>
            Send Reset Link
          </Btn>
        </>
      )}

      {step === "check-inbox" && (
        <>
          <div className="auth-head left">
            <h1>Check your inbox</h1>
            <p>We&rsquo;ve sent a password reset link to {email}.</p>
          </div>
          <Btn className="btn-block" onClick={() => setStep("existing")}>Back to Log In</Btn>
          <p className="center-note">
            Didn&rsquo;t get it?{" "}
            <button className="text-link" onClick={() => { setResent(true); showToast("Reset link resent"); }}>
              Resend link
            </button>
            {resent ? " · Sent again just now" : ""}
          </p>
        </>
      )}

      {step === "new" && (
        <>
          <BackBtn onClick={() => setStep("signin")} />
          <EmailChip email={email} onEdit={() => setStep("signin")} />
          <div className="auth-head left">
            <h1>Create your account</h1>
            <p>Set a password to finish signing up.</p>
          </div>
          <div>
            <PasswordField
              label="Create password" value={newPassword} error={newPasswordError} autoFocus
              onChange={(v) => { setNewPassword(v); setNewPasswordError(""); }}
            />
            {!newPasswordError && <p className="field-helper" style={{ marginTop: 8 }}>At least 8 characters.</p>}
          </div>
          <Btn className="btn-block" disabled={!newPassword} onClick={createAccount}>Create Account</Btn>
        </>
      )}

      {step === "otp" && (
        <>
          <BackBtn onClick={() => { setMode("phone"); setStep("signin"); }} />
          <div className="auth-head left">
            <h1>Verify your number</h1>
            <p>We sent a 6-digit code to +91 {phone.replace(/(\d{5})(\d{5})/, "$1 $2")}.</p>
          </div>
          <div>
            <div className="otp-row" onPaste={onOtpPaste}>
              {otp.map((d, i) => (
                <input
                  key={i}
                  ref={(el) => { otpRefs.current[i] = el; }}
                  className={`otp-box${otpError ? " error" : ""}`}
                  inputMode="numeric" maxLength={1} value={d} autoFocus={i === 0}
                  aria-label={`Digit ${i + 1}`}
                  onChange={(e) => onOtpChange(i, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
                    if (e.key === "Enter" && otp.every(Boolean)) verifyOtp();
                  }}
                />
              ))}
            </div>
            {otpError && <p className="field-error" style={{ marginTop: 12 }}>{otpError}</p>}
          </div>
          <Btn className="btn-block" disabled={!otp.every(Boolean)} onClick={verifyOtp}>Verify</Btn>
          <p className="center-note">
            Didn&rsquo;t get the code?{" "}
            {otpTimer > 0 ? (
              <span>Resend in 0:{String(otpTimer).padStart(2, "0")}</span>
            ) : (
              <button className="text-link" onClick={() => { setOtpTimer(30); showToast("Code resent"); }}>
                Resend
              </button>
            )}
          </p>
        </>
      )}

      {step === "profile" && (
        <>
          <div className="auth-head left">
            <h1>Complete your profile</h1>
            <p>This is how fans will see you.</p>
          </div>
          <div className="avatar-upload">
            <button
              className={`avatar-ring${photoError ? " error" : ""}`}
              onClick={() => fileRef.current?.click()}
              aria-label="Upload photo"
            >
              {avatar ? <img src={avatar} alt="Profile" /> : <Icon name="user" size={44} />}
              <span className="avatar-plus"><Icon name="plus" size={16} /></span>
            </button>
            <input
              ref={fileRef} type="file" accept="image/png,image/jpeg" hidden
              onChange={(e) => { onPhotoFile(e.target.files?.[0]); e.target.value = ""; }}
            />
            <button
              className={`upload-link${avatar ? " underline" : ""}`}
              onClick={() => fileRef.current?.click()}
            >
              {avatar ? "Replace Photo" : "Upload Photo"}
            </button>
            {!avatar && (
              <button className="sample-link" onClick={() => {
                setPhotoError(""); setCropFailed(false); setZoom(1); setCropSrc(SAMPLE_PHOTO);
              }}>
                Use a sample photo
              </button>
            )}
            {photoError && <span className="field-error">{photoError}</span>}
          </div>
          <div className="name-grid">
            <div className="field">
              <label className="field-label" htmlFor="first">First name</label>
              <input id="first" className="input" placeholder="Aanya" value={firstName}
                onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="last">Last name</label>
              <input id="last" className="input" placeholder="Kapoor" value={lastName}
                onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="username">Username</label>
            <input
              id="username" className={`input${usernameTaken ? " input-error" : ""}`}
              placeholder="username" value={username}
              onChange={(e) => setUsername(e.target.value.replace(/\s/g, "").toLowerCase())}
            />
            {usernameTaken ? (
              <>
                <span className="field-error">This username is taken.</span>
                <div className="suggestion-row">
                  {suggestions.map((s) => (
                    <button key={s} className="suggestion-chip" onClick={() => setUsername(s)}>{s}</button>
                  ))}
                </div>
              </>
            ) : (
              <span className="field-helper">creators.app/{username || "username"}</span>
            )}
          </div>
          <Btn
            className="btn-block"
            variant={avatar && profileFilled ? "purple" : "primary"}
            disabled={!profileFilled || photoError.startsWith("⚠")}
            onClick={profileContinue}
          >
            Continue
          </Btn>
        </>
      )}
    </div>
  );

  if (route !== "#/auth") {
    return (
      <>
        <Landing onAuth={openAuth} />
        <Toast message={toast} />
      </>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden><Landing onAuth={() => {}} /></div>
      <div className="auth-veil" />
      <div className="auth-center">{card}</div>

      <Modal open={!!cropSrc} onClose={() => setCropSrc(null)} width={520}>
        <h2>Crop your photo</h2>
        {cropFailed ? (
          <>
            <div className="crop-stage">
              <div className="crop-failed">
                <Icon name="camera" size={40} />
                <span className="field-error">Upload failed. Please try again.</span>
              </div>
            </div>
            <div className="modal-actions">
              <Btn variant="outline" onClick={() => setCropSrc(null)}>Cancel</Btn>
              <Btn onClick={() => { setCropFailed(false); }}>Try Again</Btn>
            </div>
          </>
        ) : (
          <>
            <div className="crop-stage">
              {cropSrc && (
                <img
                  src={cropSrc} alt="Crop preview"
                  style={{ transform: `scale(${zoom})` }}
                  onError={() => setCropFailed(true)}
                />
              )}
              <div className="crop-mask" />
              <div className="crop-grid" />
            </div>
            <div className="zoom-row">
              <Icon name="camera" size={18} />
              <input
                type="range" min={1} max={2.5} step={0.01} value={zoom}
                aria-label="Zoom"
                onChange={(e) => setZoom(Number(e.target.value))}
              />
              <span style={{ fontSize: 13, minWidth: 44, textAlign: "right" }}>
                {Math.round(zoom * 100)}%
              </span>
            </div>
            <button
              className="sample-link" style={{ marginTop: 14 }}
              onClick={() => setCropFailed(true)}
            >
              Simulate upload failure
            </button>
            <div className="modal-actions">
              <Btn variant="outline" onClick={() => setCropSrc(null)}>Cancel</Btn>
              <Btn onClick={() => {
                setAvatar(cropSrc);
                setCropSrc(null);
                setPhotoError("");
                showToast("Photo saved");
              }}>
                Save Photo
              </Btn>
            </div>
          </>
        )}
      </Modal>
      <Toast message={toast} />
    </div>
  );
}

/* ---------- 3g Your Website (Preview + Customize) ---------- */
const THEMES = [
  { name: "Purple", value: "#5a3df0" },
  { name: "Black", value: "#111111" },
  { name: "Green", value: "#2e9260" },
  { name: "Blue", value: "#1a73e8" },
  { name: "Pink", value: "#d81b60" },
  { name: "Orange", value: "#e65100" },
];
const FONTS = [
  { name: "Inter", sub: "Clean & modern", family: "'Inter', sans-serif" },
  { name: "Playfair Display", sub: "Elegant serif", family: "'Playfair Display', serif" },
  { name: "Space Grotesk", sub: "Bold & playful", family: "'Space Grotesk', sans-serif" },
];

function WebsiteStep({
  firstName, lastName, username, avatar, theme, setTheme, font, setFont, toast, showToast,
}: {
  firstName: string; lastName: string; username: string; avatar: string | null;
  theme: string; setTheme: (v: string) => void;
  font: string; setFont: (v: string) => void;
  toast: string | null; showToast: (m: string) => void;
}) {
  const [previewOnly, setPreviewOnly] = useState(false);
  const fontFamily = FONTS.find((f) => f.name === font)?.family ?? "'Inter', sans-serif";
  const copyLink = async () => {
    try { await navigator.clipboard.writeText(`https://creators.app/${username}`); } catch { /* clipboard unavailable */ }
    showToast("Link copied");
  };
  const publish = () => {
    showToast("Your website is live");
    window.setTimeout(() => go("#/bookings/intro"), 700);
  };

  return (
    <div className="website-page">
      <header className="website-topbar">
        <LogoMark size={30} />
        <strong style={{ fontSize: 16 }}>Creators.app</strong>
        <div className="spacer" />
        <Btn variant="outline" className="btn-sm" onClick={() => setPreviewOnly((p) => !p)}>
          {previewOnly ? "Back to editing" : "Preview"}
        </Btn>
        <Btn className="btn-sm" onClick={publish}>Publish</Btn>
      </header>
      <div className="website-body" style={previewOnly ? { gridTemplateColumns: "1fr" } : undefined}>
        {!previewOnly && (
          <aside className="website-panel">
            <div>
              <h1>Your Website</h1>
              <div className="site-link-row">
                creators.app/{username}
                <button onClick={copyLink} aria-label="Copy link"><Icon name="copy" size={16} /></button>
              </div>
            </div>
            <div className="panel-section">
              <h3>Theme</h3>
              <div className="swatch-row">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    className={`swatch${theme === t.value ? " selected" : ""}`}
                    style={{ background: t.value }}
                    aria-label={`${t.name} theme`}
                    title={t.name}
                    onClick={() => setTheme(t.value)}
                  />
                ))}
              </div>
            </div>
            <div className="panel-section">
              <h3>Font</h3>
              <div className="font-list">
                {FONTS.map((f) => (
                  <button
                    key={f.name}
                    className={`font-option${font === f.name ? " selected" : ""}`}
                    onClick={() => setFont(f.name)}
                  >
                    <span>
                      <span className="fname" style={{ fontFamily: f.family }}>{f.name}</span>
                      <span className="fsub" style={{ display: "block" }}>{f.sub}</span>
                    </span>
                    {font === f.name && <Icon name="check" size={18} />}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}
        <main className="website-preview-wrap">
          <div className="site-preview" style={{ fontFamily }}>
            <div
              className="site-cover"
              style={{ background: `linear-gradient(135deg, ${theme}, ${theme}99 55%, #11111122)` }}
            />
            <div className="site-body">
              <span className="site-avatar">
                <Avatar name={`${firstName} ${lastName}`} size={96} src={avatar} />
              </span>
              <h2>{firstName} {lastName}</h2>
              <p className="site-handle">creators.app/{username}</p>
              <p className="site-bio">
                Wellness creator sharing routines, mindset shifts and honest
                conversations. Book a 1:1 call and let&rsquo;s talk.
              </p>
              <Btn
                className="site-book-btn"
                style={{ background: theme }}
                onClick={() => go("#/bookings/intro")}
              >
                Book a Call
              </Btn>
              <div className="service-cards">
                <button className="service-card" onClick={() => go("#/bookings/intro")}>
                  <span className="service-icon" style={{ background: `${theme}1a`, color: theme }}>
                    <Icon name="video" size={22} />
                  </span>
                  <span>
                    <span className="stitle">Video Call</span>
                    <span className="ssub" style={{ display: "block" }}>30 min · Google Meet</span>
                  </span>
                  <span className="sprice">₹1,500</span>
                </button>
                <button className="service-card" onClick={() => go("#/bookings/intro")}>
                  <span className="service-icon" style={{ background: `${theme}1a`, color: theme }}>
                    <Icon name="phone" size={22} />
                  </span>
                  <span>
                    <span className="stitle">Voice Call</span>
                    <span className="ssub" style={{ display: "block" }}>30 min · Phone</span>
                  </span>
                  <span className="sprice">₹999</span>
                </button>
              </div>
              <div className="social-row" aria-hidden>
                {["camera", "video", "message", "link"].map((n) => (
                  <span key={n} className="social-dot"><Icon name={n} size={17} /></span>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
      <Toast message={toast} />
    </div>
  );
}
