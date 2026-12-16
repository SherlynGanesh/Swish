import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Lock,
  Bell,
  Camera,
  Check,
  GraduationCap,
  Eye,
  UserX,
  Download,
  Smartphone,
  LogOut,
  Search,
} from "lucide-react";

/**
 * ProfileSettingsDashboard
 * Swish — campus social platform
 *
 * Drop this into your React frontend (MERN stack, per SRS Section 3).
 * Wire the `onSave` handlers to your Express API endpoints
 * (e.g. PATCH /api/users/:id) and swap the mock `user` state
 * for data fetched via your auth context / JWT session.
 */

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account", icon: GraduationCap },
  { id: "security", label: "Sign-in & security", icon: Lock },
  { id: "visibility", label: "Visibility", icon: Eye },
  { id: "blocking", label: "Blocking", icon: UserX },
  { id: "data", label: "Data & privacy", icon: Download },
  { id: "notifications", label: "Notifications", icon: Bell },
];

const inkText = "#3B2A24";
const paper = "#FAF3EC";
const cardBg = "#FFFDFB";
const hairline = "#EADBCF";
const clay = "#A9604B";

function Field({ label, hint, children }) {
  return (
    <label className="block mb-5">
      <span
        className="block text-[15px] mb-1.5"
        style={{ color: inkText, fontFamily: "Inter, sans-serif" }}
      >
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-[13px] mt-1 opacity-60" style={{ color: inkText }}>
          {hint}
        </span>
      )}
    </label>
  );
}

function TextInput(props) {
  return (
    <input
      {...props}
      className="w-full px-3 py-2 text-[15px] bg-white outline-none transition-shadow"
      style={{ border: `1px solid ${hairline}`, borderRadius: "3px", color: inkText, fontFamily: "Inter, sans-serif" }}
      onFocus={(e) => (e.target.style.boxShadow = `0 0 0 2px ${clay}55`)}
      onBlur={(e) => (e.target.style.boxShadow = "none")}
    />
  );
}

function TextArea(props) {
  return (
    <textarea
      {...props}
      className="w-full px-3 py-2 text-[15px] bg-white outline-none transition-shadow resize-none"
      style={{ border: `1px solid ${hairline}`, borderRadius: "3px", color: inkText, fontFamily: "Inter, sans-serif" }}
      onFocus={(e) => (e.target.style.boxShadow = `0 0 0 2px ${clay}55`)}
      onBlur={(e) => (e.target.style.boxShadow = "none")}
    />
  );
}

function SectionHeading({ children }) {
  return (
    <h2 className="text-[19px] mb-1" style={{ fontFamily: "Fraunces, serif", color: inkText }}>
      {children}
    </h2>
  );
}

function SectionSubhead({ children }) {
  return (
    <p className="text-[13px] mb-5 opacity-60" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
      {children}
    </p>
  );
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-start justify-between gap-6 py-4" style={{ borderBottom: `1px solid ${hairline}` }}>
      <div>
        <div className="text-[15px]" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>{label}</div>
        {description && (
          <div className="text-[13px] opacity-60 mt-0.5" style={{ color: inkText }}>{description}</div>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className="relative shrink-0 w-11 h-6 transition-colors"
        style={{ borderRadius: "999px", backgroundColor: checked ? clay : "#D9C5B6" }}
        aria-pressed={checked}
        aria-label={label}
      >
        <span
          className="absolute top-0.5 left-0.5 w-5 h-5 bg-white transition-transform"
          style={{ borderRadius: "999px", transform: checked ? "translateX(20px)" : "translateX(0)" }}
        />
      </button>
    </div>
  );
}

function RadioCard({ name, value, current, onChange, title, description }) {
  const active = value === current;
  return (
    <label
      className="flex items-start gap-3 p-3.5 mb-2 cursor-pointer transition-colors"
      style={{
        border: `1px solid ${active ? clay : hairline}`,
        borderRadius: "3px",
        backgroundColor: active ? "#F7E4DA" : "white",
      }}
    >
      <input
        type="radio"
        name={name}
        checked={active}
        onChange={() => onChange(value)}
        className="mt-1"
        style={{ accentColor: clay }}
      />
      <div>
        <div className="text-[15px]" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>{title}</div>
        <div className="text-[13px] opacity-60 mt-0.5" style={{ color: inkText }}>{description}</div>
      </div>
    </label>
  );
}

function SaveBar({ saved, onSave }) {
  return (
    <div className="flex items-center gap-3 mt-8">
      <button
        onClick={onSave}
        className="px-5 py-2.5 text-[15px] text-white transition-opacity hover:opacity-90"
        style={{ backgroundColor: clay, borderRadius: "3px", fontFamily: "Inter, sans-serif" }}
      >
        Save changes
      </button>
      {saved && (
        <span className="flex items-center gap-1.5 text-[14px]" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
          <Check size={16} /> Saved
        </span>
      )}
    </div>
  );
}

export default function ProfileSettingsDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);

  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  const [profile, setProfile] = useState({
    name: storedUser?.fullName || "",
    bio: storedUser?.bio || "",
    program: [
      storedUser?.programme,
      storedUser?.department,
      storedUser?.year || storedUser?.designation,
    ]
      .filter(Boolean)
      .join(", "),
  });

  const [account, setAccount] = useState({
    email: storedUser?.email || "",
    username: storedUser?.username || "",
  });

  const [security, setSecurity] = useState({
    twoStep: false,
    loginAlerts: true,
  });

  const [sessions] = useState([
    { id: 1, device: "MacBook Air · Chrome", location: "Campus Wi-Fi, Block C", lastActive: "Active now", current: true },
    { id: 2, device: "iPhone 14 · Swish app", location: "Hostel Wi-Fi", lastActive: "2 hours ago", current: false },
  ]);

  const [visibility, setVisibility] = useState({
    profileAudience: "campus", // "public" | "campus" | "followers"
    hideFollowerCount: false,
    allowTagging: true,
    showActivityStatus: true,
  });

  const [blockedAccounts, setBlockedAccounts] = useState([
    { id: 1, name: "unknown_user_42" },
  ]);
  const [blockSearch, setBlockSearch] = useState("");

  const [dataPrivacy, setDataPrivacy] = useState({
    personalizedSuggestions: true,
    activityLogVisible: false,
  });

  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    newFollowers: true,
    mentions: true,
    weeklyDigest: false,
    emailNotifications: true,
  });

  
  const handleSave = async () => {
    try {
      const storage = localStorage.getItem("token")
        ? localStorage
        : sessionStorage;

      const token = storage.getItem("token");

      if (!token) {
        alert("Please log in again.");
        return;
      }

      let payload = {};

      if (activeTab === "profile") {
        payload = {
          fullName: profile.name,
          bio: profile.bio,
        };
      } else if (activeTab === "account") {
        payload = {
          username: account.username.trim(),
        };
      } else {
        alert("Saving these settings is not connected yet.");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/auth/me",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save changes.");
      }

      const updatedUser = {
        ...JSON.parse(storage.getItem("user") || "{}"),
        ...data.user,
      };

      storage.setItem("user", JSON.stringify(updatedUser));

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      alert(error.message);
    }
  };


  const unblock = (id) => setBlockedAccounts(blockedAccounts.filter((b) => b.id !== id));

  return (
    <div className="min-h-screen w-full flex justify-center px-4 py-10" style={{ backgroundColor: paper }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap');
      `}</style>

      <div className="w-full max-w-4xl relative">
        <button
          type="button"
          onClick={() => navigate("/home")}
          className="absolute top-0 right-0 px-5 py-2.5 text-white text-sm"
          style={{ backgroundColor: clay, borderRadius: "3px" }}
        >
          Go to Home →
        </button>
                <div className="flex items-center gap-4 mb-8">
          <div
            className="relative w-16 h-16 flex items-center justify-center shrink-0"
            style={{ borderRadius: "3px", backgroundColor: cardBg, border: `1px solid ${hairline}` }}
          >
            <span className="text-2xl" style={{ fontFamily: "Fraunces, serif", color: inkText }}>
              {profile.name.charAt(0)}
            </span>
            <button
              className="absolute -bottom-2 -right-2 w-7 h-7 flex items-center justify-center bg-white"
              style={{ borderRadius: "999px", border: `1px solid ${hairline}` }}
              aria-label="Change photo"
            >
              <Camera size={13} style={{ color: inkText }} />
            </button>
          </div>
          <div>
            <h1 className="text-[28px] leading-none" style={{ fontFamily: "Fraunces, serif", color: inkText }}>
              {profile.name}
            </h1>
            <p className="text-[14px] mt-1 opacity-70" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
              Signed in as {profile.name} · {account.email}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-[210px_1fr] gap-8">
          <nav>
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-[14.5px] mb-1 transition-colors"
                  style={{
                    borderRadius: "3px",
                    color: active ? "#fff" : inkText,
                    backgroundColor: active ? clay : "transparent",
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="p-7" style={{ backgroundColor: cardBg, border: `1px solid ${hairline}`, borderRadius: "4px" }}>
            {activeTab === "profile" && (
              <>
                <SectionHeading>Profile</SectionHeading>
                <SectionSubhead>How you appear to your campus network.</SectionSubhead>
                <Field label="Display name">
                  <TextInput value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                </Field>
                <Field label="Program & year">
                  <TextInput value={profile.program} onChange={(e) => setProfile({ ...profile, program: e.target.value })} />
                </Field>
                <Field label="Bio" hint="Visible on your profile to your campus network.">
                  <TextArea rows={3} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
                </Field>
                <SaveBar saved={saved} onSave={handleSave} />
              </>
            )}

            {activeTab === "account" && (
              <>
                <SectionHeading>Account</SectionHeading>
                <SectionSubhead>Your login identity and campus verification.</SectionSubhead>
                <Field label="Campus email" hint="Used to verify your campus status.">
                  <TextInput value={account.email} onChange={(e) => setAccount({ ...account, email: e.target.value })} />
                </Field>
                <Field label="Username">
                  <TextInput value={account.username} onChange={(e) => setAccount({ ...account, username: e.target.value })} />
                </Field>
                <SaveBar saved={saved} onSave={handleSave} />
              </>
            )}

            {activeTab === "security" && (
              <>
                <SectionHeading>Sign-in & security</SectionHeading>
                <SectionSubhead>Manage how you sign in and where you're signed in.</SectionSubhead>

                <Field label="Password">
                  <button
                    type="button"
                    className="flex items-center gap-2 px-3 py-2 text-[14px]"
                    style={{ border: `1px solid ${hairline}`, borderRadius: "3px", color: inkText, fontFamily: "Inter, sans-serif" }}
                  >
                    <Lock size={14} /> Change password
                  </button>
                </Field>

                <Toggle
                  label="Two-step verification"
                  description="Require a code from your phone in addition to your password."
                  checked={security.twoStep}
                  onChange={(v) => setSecurity({ ...security, twoStep: v })}
                />
                <Toggle
                  label="Login alerts"
                  description="Get notified when your account is accessed from a new device."
                  checked={security.loginAlerts}
                  onChange={(v) => setSecurity({ ...security, loginAlerts: v })}
                />

                <div className="mt-6">
                  <div className="text-[15px] mb-3" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
                    Where you're signed in
                  </div>
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-4 py-3"
                      style={{ borderBottom: `1px solid ${hairline}` }}
                    >
                      <div className="flex items-center gap-3">
                        <Smartphone size={16} style={{ color: inkText }} className="opacity-60" />
                        <div>
                          <div className="text-[14.5px]" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
                            {s.device} {s.current && <span className="opacity-50">· this device</span>}
                          </div>
                          <div className="text-[13px] opacity-60" style={{ color: inkText }}>
                            {s.location} · {s.lastActive}
                          </div>
                        </div>
                      </div>
                      {!s.current && (
                        <button
                          onClick={() => navigate("/login")}
                          className="text-[13px] flex items-center gap-1 opacity-70 hover:opacity-100"
                          style={{ color: inkText, fontFamily: "Inter, sans-serif" }}
                        >
                          <LogOut size={13} /> Log out
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <SaveBar saved={saved} onSave={handleSave} />
              </>
            )}

            {activeTab === "visibility" && (
              <>
                <SectionHeading>Visibility</SectionHeading>
                <SectionSubhead>Who can see your profile and activity.</SectionSubhead>

                <div className="mb-6">
                  <div className="text-[15px] mb-2" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
                    Who can see your posts
                  </div>
                  <RadioCard
                    name="audience"
                    value="public"
                    current={visibility.profileAudience}
                    onChange={(v) => setVisibility({ ...visibility, profileAudience: v })}
                    title="Anyone on Swish"
                    description="Visible to all verified users across campuses."
                  />
                  <RadioCard
                    name="audience"
                    value="campus"
                    current={visibility.profileAudience}
                    onChange={(v) => setVisibility({ ...visibility, profileAudience: v })}
                    title="My campus only"
                    description="Visible only to verified users at your institution."
                  />
                  <RadioCard
                    name="audience"
                    value="followers"
                    current={visibility.profileAudience}
                    onChange={(v) => setVisibility({ ...visibility, profileAudience: v })}
                    title="Followers only"
                    description="Only people who follow you can see your posts."
                  />
                </div>

                <Toggle
                  label="Show activity status"
                  description="Let others see when you're active on Swish."
                  checked={visibility.showActivityStatus}
                  onChange={(v) => setVisibility({ ...visibility, showActivityStatus: v })}
                />
                <Toggle
                  label="Hide follower count"
                  description="Follower and following counts stay visible only to you."
                  checked={visibility.hideFollowerCount}
                  onChange={(v) => setVisibility({ ...visibility, hideFollowerCount: v })}
                />
                <Toggle
                  label="Allow tagging"
                  description="Others in your network can tag you in posts and comments."
                  checked={visibility.allowTagging}
                  onChange={(v) => setVisibility({ ...visibility, allowTagging: v })}
                />
                <SaveBar saved={saved} onSave={handleSave} />
              </>
            )}

            {activeTab === "blocking" && (
              <>
                <SectionHeading>Blocking</SectionHeading>
                <SectionSubhead>Blocked accounts can't view your profile, follow you, or message you.</SectionSubhead>

                <div className="flex items-center gap-2 mb-5">
                  <div className="relative flex-1">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" style={{ color: inkText }} />
                    <input
                      value={blockSearch}
                      onChange={(e) => setBlockSearch(e.target.value)}
                      placeholder="Search by username to block"
                      className="w-full pl-9 pr-3 py-2 text-[14.5px] bg-white outline-none"
                      style={{ border: `1px solid ${hairline}`, borderRadius: "3px", color: inkText, fontFamily: "Inter, sans-serif" }}
                    />
                  </div>
                  <button
                    className="px-4 py-2 text-[14px] text-white"
                    style={{ backgroundColor: clay, borderRadius: "3px", fontFamily: "Inter, sans-serif" }}
                  >
                    Block
                  </button>
                </div>

                <div className="text-[15px] mb-2" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
                  Blocked accounts ({blockedAccounts.length})
                </div>
                {blockedAccounts.length === 0 && (
                  <p className="text-[14px] opacity-60" style={{ color: inkText }}>You haven't blocked anyone.</p>
                )}
                {blockedAccounts.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-3" style={{ borderBottom: `1px solid ${hairline}` }}>
                    <span className="text-[14.5px]" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>@{b.name}</span>
                    <button
                      onClick={() => unblock(b.id)}
                      className="text-[13px] opacity-70 hover:opacity-100"
                      style={{ color: inkText, fontFamily: "Inter, sans-serif" }}
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </>
            )}

            {activeTab === "data" && (
              <>
                <SectionHeading>Data & privacy</SectionHeading>
                <SectionSubhead>Control your data and how it's used.</SectionSubhead>

                <Toggle
                  label="Personalized suggestions"
                  description="Use your activity to suggest people and posts you might like."
                  checked={dataPrivacy.personalizedSuggestions}
                  onChange={(v) => setDataPrivacy({ ...dataPrivacy, personalizedSuggestions: v })}
                />
                <Toggle
                  label="Show activity log to others"
                  description="Let people you follow see a summary of your recent likes and comments."
                  checked={dataPrivacy.activityLogVisible}
                  onChange={(v) => setDataPrivacy({ ...dataPrivacy, activityLogVisible: v })}
                />

                <div className="mt-6">
                  <div className="text-[15px] mb-1" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
                    Download your data
                  </div>
                  <p className="text-[13px] opacity-60 mb-3" style={{ color: inkText }}>
                    Get a copy of your posts, comments, and profile information.
                  </p>
                  <button
                    className="flex items-center gap-2 px-3 py-2 text-[14px]"
                    style={{ border: `1px solid ${hairline}`, borderRadius: "3px", color: inkText, fontFamily: "Inter, sans-serif" }}
                  >
                    <Download size={14} /> Request download
                  </button>
                </div>

                <div className="mt-6">
                  <div className="text-[15px] mb-1" style={{ color: inkText, fontFamily: "Inter, sans-serif" }}>
                    Deactivate account
                  </div>
                  <p className="text-[13px] opacity-60 mb-3" style={{ color: inkText }}>
                    Your profile and posts will be hidden until you sign back in.
                  </p>
                  <button
                    className="px-3 py-2 text-[14px]"
                    style={{ border: `1px solid #A33B2C`, borderRadius: "3px", color: inkText, fontFamily: "Inter, sans-serif" }}
                  >
                    Deactivate my account
                  </button>
                </div>
              </>
            )}

            {activeTab === "notifications" && (
              <>
                <SectionHeading>Notifications</SectionHeading>
                <SectionSubhead>Choose what you hear about, and how.</SectionSubhead>
                <Toggle
                  label="Likes"
                  description="Someone likes one of your posts."
                  checked={notifications.likes}
                  onChange={(v) => setNotifications({ ...notifications, likes: v })}
                />
                <Toggle
                  label="Comments"
                  description="Someone comments on your posts."
                  checked={notifications.comments}
                  onChange={(v) => setNotifications({ ...notifications, comments: v })}
                />
                <Toggle
                  label="New followers"
                  description="Someone in your campus network follows you."
                  checked={notifications.newFollowers}
                  onChange={(v) => setNotifications({ ...notifications, newFollowers: v })}
                />
                <Toggle
                  label="Mentions"
                  description="Someone mentions you in a post or comment."
                  checked={notifications.mentions}
                  onChange={(v) => setNotifications({ ...notifications, mentions: v })}
                />
                <Toggle
                  label="Weekly digest"
                  description="A summary email of activity in your network."
                  checked={notifications.weeklyDigest}
                  onChange={(v) => setNotifications({ ...notifications, weeklyDigest: v })}
                />
                <Toggle
                  label="Email notifications"
                  description="Also send the notifications above to your campus email."
                  checked={notifications.emailNotifications}
                  onChange={(v) => setNotifications({ ...notifications, emailNotifications: v })}
                />
                <SaveBar saved={saved} onSave={handleSave} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}