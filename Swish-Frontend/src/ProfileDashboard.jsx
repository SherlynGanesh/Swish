
import { useEffect, useRef, useState } from "react";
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
  Search,
  LogOut,
} from "lucide-react";

const API = "http://localhost:5000/api";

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
        <span
          className="block text-[13px] mt-1 opacity-60"
          style={{ color: inkText }}
        >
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
      style={{
        border: `1px solid ${hairline}`,
        borderRadius: "3px",
        color: inkText,
        fontFamily: "Inter, sans-serif",
      }}
      onFocus={(e) => {
        e.target.style.boxShadow = `0 0 0 2px ${clay}55`;
      }}
      onBlur={(e) => {
        e.target.style.boxShadow = "none";
      }}
    />
  );
}

function TextArea(props) {
  return (
    <textarea
      {...props}
      className="w-full px-3 py-2 text-[15px] bg-white outline-none transition-shadow resize-none"
      style={{
        border: `1px solid ${hairline}`,
        borderRadius: "3px",
        color: inkText,
        fontFamily: "Inter, sans-serif",
      }}
      onFocus={(e) => {
        e.target.style.boxShadow = `0 0 0 2px ${clay}55`;
      }}
      onBlur={(e) => {
        e.target.style.boxShadow = "none";
      }}
    />
  );
}

function SectionHeading({ children }) {
  return (
    <h2
      className="text-[19px] mb-1"
      style={{ fontFamily: "Fraunces, serif", color: inkText }}
    >
      {children}
    </h2>
  );
}

function SectionSubhead({ children }) {
  return (
    <p
      className="text-[13px] mb-5 opacity-60"
      style={{ color: inkText, fontFamily: "Inter, sans-serif" }}
    >
      {children}
    </p>
  );
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <div
      className="flex items-start justify-between gap-6 py-4"
      style={{ borderBottom: `1px solid ${hairline}` }}
    >
      <div>
        <div
          className="text-[15px]"
          style={{ color: inkText, fontFamily: "Inter, sans-serif" }}
        >
          {label}
        </div>

        {description && (
          <div
            className="text-[13px] opacity-60 mt-0.5"
            style={{ color: inkText }}
          >
            {description}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        className="relative shrink-0 w-11 h-6 transition-colors"
        style={{
          borderRadius: "999px",
          backgroundColor: checked ? clay : "#D9C5B6",
        }}
        aria-pressed={checked}
        aria-label={label}
      >
        <span
          className="absolute top-0.5 left-0.5 w-5 h-5 bg-white transition-transform"
          style={{
            borderRadius: "999px",
            transform: checked ? "translateX(20px)" : "translateX(0)",
          }}
        />
      </button>
    </div>
  );
}

function RadioCard({
  name,
  value,
  current,
  onChange,
  title,
  description,
}) {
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
        <div
          className="text-[15px]"
          style={{ color: inkText, fontFamily: "Inter, sans-serif" }}
        >
          {title}
        </div>

        <div
          className="text-[13px] opacity-60 mt-0.5"
          style={{ color: inkText }}
        >
          {description}
        </div>
      </div>
    </label>
  );
}

function SaveBar({ saved, onSave, saving = false }) {
  return (
    <div className="flex items-center gap-3 mt-8">
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="px-5 py-2.5 text-[15px] text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        style={{
          backgroundColor: clay,
          borderRadius: "3px",
          fontFamily: "Inter, sans-serif",
        }}
      >
        {saving ? "Saving..." : "Save changes"}
      </button>

      {saved && (
        <span
          className="flex items-center gap-1.5 text-[14px]"
          style={{ color: inkText, fontFamily: "Inter, sans-serif" }}
        >
          <Check size={16} /> Saved
        </span>
      )}
    </div>
  );
}

function BackendNotice({ children }) {
  return (
    <p
      className="text-[12px] mt-4 opacity-60"
      style={{ color: inkText, fontFamily: "Inter, sans-serif" }}
    >
      {children}
    </p>
  );
}

export default function ProfileSettingsDashboard() {
  const navigate = useNavigate();
  const photoInputRef = useRef(null);
    const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    newFollowers: true,
    mentions: true,
    weeklyDigest: false,
    emailNotifications: true,
  });

  const [visibility, setVisibility] = useState({
    profileAudience: "campus",
    hideFollowerCount: false,
    allowTagging: true,
    showActivityStatus: true,
  });

  const storedUser = JSON.parse(
    localStorage.getItem("user") ||
      sessionStorage.getItem("user") ||
      "null"
  );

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

  const [photoUrl, setPhotoUrl] = useState(
    storedUser?.photoUrl || ""
  );

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");

  const [security, setSecurity] = useState({
    twoStep: false,
    loginAlerts: true,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  const [sessions] = useState([
    {
      id: 1,
      device: "Current browser session",
      location: "This device",
      lastActive: "Active now",
      current: true,
    },
  ]);

  const [blockedAccounts, setBlockedAccounts] = useState([]);
  const [blockSearch, setBlockSearch] = useState("");
  const [blockingUser, setBlockingUser] = useState(false);

  const [dataPrivacy, setDataPrivacy] = useState({
    personalizedSuggestions: true,
    activityLogVisible: false,
  });

  const [downloadingData, setDownloadingData] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  const getToken = () => {
    const storage = localStorage.getItem("token")
      ? localStorage
      : sessionStorage;

    return {
      token: storage.getItem("token"),
      storage,
    };
  };

  const requestHeaders = (token) => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  // Fetch profile details.
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { token, storage } = getToken();

        if (!token) {
          alert("Please log in again.");
          return;
        }

        const response = await fetch(`${API}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch profile."
          );
        }

        const user = data.user || data;

        setProfile({
          name: user.fullName || "",
          bio: user.bio || "",
          program: [
            user.programme,
            user.department,
            user.year || user.designation,
          ]
            .filter(Boolean)
            .join(", "),
        });

        setAccount({
          email: user.email || "",
          username: user.username || "",
        });

        setPhotoUrl(user.photoUrl || "");

        setVisibility((prev) => ({
          ...prev,
          profileAudience: user.visibility || "campus",
        }));

        storage.setItem("user", JSON.stringify(user));
      } catch (error) {
        console.error("Fetch profile error:", error);
        alert(error.message);
      }
    };

    fetchProfile();
  }, []);

  // Fetch notification preferences.
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { token } = getToken();

        if (!token) return;

        const response = await fetch(
          `${API}/profile/notifications`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch notifications."
          );
        }

        const settings =
          data.notificationSettings || data.settings || data;

        setNotifications((prev) => ({
          ...prev,
          likes: settings.likes ?? prev.likes,
          comments: settings.comments ?? prev.comments,
          newFollowers: settings.follows ?? prev.newFollowers,
          mentions: settings.mentions ?? prev.mentions,
          weeklyDigest: settings.weeklyDigest ?? prev.weeklyDigest,
          emailNotifications:
            settings.emailNotifications ?? prev.emailNotifications,
        }));
      } catch (error) {
        console.error("Fetch notifications error:", error);
      }
    };

    fetchNotifications();
  }, []);

  // Fetch all five privacy preferences.
  useEffect(() => {
    const fetchPrivacySettings = async () => {
      try {
        const { token } = getToken();

        if (!token) return;

        const response = await fetch(`${API}/profile/privacy`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch privacy settings."
          );
        }

        const settings = data.privacySettings || data;

        setVisibility((prev) => ({
          ...prev,
          showActivityStatus:
            settings.showActivity ?? prev.showActivityStatus,
          hideFollowerCount:
            settings.hideFollowerCount ?? prev.hideFollowerCount,
          allowTagging:
            settings.allowTagging ?? prev.allowTagging,
        }));

        setDataPrivacy((prev) => ({
          ...prev,
          personalizedSuggestions:
            settings.personalizedSuggestions ??
            prev.personalizedSuggestions,
          activityLogVisible:
            settings.activityLogVisible ?? prev.activityLogVisible,
        }));
      } catch (error) {
        console.error("Fetch privacy settings error:", error);
      }
    };

    fetchPrivacySettings();
  }, []);

  // Fetch security preferences.
  useEffect(() => {
    const fetchSecuritySettings = async () => {
      try {
        const { token } = getToken();

        if (!token) return;

        const response = await fetch(`${API}/profile/security`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch security settings."
          );
        }

        const settings = data.securitySettings || data;

        setSecurity({
          twoStep: settings.twoStepVerification ?? false,
          loginAlerts: settings.loginAlerts ?? false,
        });
      } catch (error) {
        console.error("Fetch security settings error:", error);
      }
    };

    fetchSecuritySettings();
  }, []);

  // Fetch blocked users.
  useEffect(() => {
    const fetchBlockedUsers = async () => {
      try {
        const { token } = getToken();

        if (!token) return;

        const response = await fetch(
          `${API}/profile/blocked-users`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch blocked users."
          );
        }

        setBlockedAccounts(data.blockedUsers || []);
      } catch (error) {
        console.error("Fetch blocked users error:", error);
      }
    };

    fetchBlockedUsers();
  }, []);

  // Clean up temporary photo preview.
  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  // Select a profile photo.
  const handlePhotoSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setPhotoMessage("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setPhotoMessage(
        "Please select a JPG, PNG or WEBP image."
      );
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  // Upload profile photo.
  const handlePhotoUpload = async () => {
    if (!selectedPhoto) {
      setPhotoMessage("Please select a photo first.");
      return;
    }

    try {
      setUploadingPhoto(true);
      setPhotoMessage("");

      const { token, storage } = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const formData = new FormData();
      formData.append("photo", selectedPhoto);

      const response = await fetch(`${API}/profile/photo`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to upload profile photo."
        );
      }

      const updatedUser = data.user || data.profile || data;

      const newPhotoUrl =
        updatedUser.photoUrl ||
        updatedUser.secure_url ||
        updatedUser.url ||
        data.photoUrl ||
        data.secure_url ||
        data.url;

      if (!newPhotoUrl) {
        throw new Error(
          "Photo uploaded, but the server did not return a photo URL."
        );
      }

      setPhotoUrl(newPhotoUrl);
      setSelectedPhoto(null);
      setPhotoPreview("");
      setPhotoMessage("Profile photo updated successfully.");

      const oldUser = JSON.parse(
        storage.getItem("user") || "{}"
      );

      storage.setItem(
        "user",
        JSON.stringify({
          ...oldUser,
          photoUrl: newPhotoUrl,
        })
      );

      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Profile photo upload error:", error);
      setPhotoMessage(error.message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const cancelPhotoSelection = () => {
    setSelectedPhoto(null);
    setPhotoPreview("");
    setPhotoMessage("");

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  // Save settings.
  const handleSave = async () => {
    try {
      setSaving(true);
      setSaved(false);

      const { token, storage } = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const sendPatch = async (endpoint, payload) => {
        const response = await fetch(endpoint, {
          method: "PATCH",
          headers: requestHeaders(token),
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to save settings."
          );
        }

        return data;
      };

      if (activeTab === "visibility") {
        // Save main profile visibility.
        await sendPatch(`${API}/profile/visibility`, {
          visibility: visibility.profileAudience,
        });

        // Save the three additional visibility preferences.
        await sendPatch(`${API}/profile/privacy`, {
          showActivity: visibility.showActivityStatus,
          hideFollowerCount: visibility.hideFollowerCount,
          allowTagging: visibility.allowTagging,
        });
      } else if (activeTab === "data") {
        // Save the two Data & privacy preferences.
        await sendPatch(`${API}/profile/privacy`, {
          personalizedSuggestions:
            dataPrivacy.personalizedSuggestions,
          activityLogVisible: dataPrivacy.activityLogVisible,
        });
      } else if (activeTab === "security") {
        // Save security preferences.
        await sendPatch(`${API}/profile/security`, {
          twoStepVerification: security.twoStep,
          loginAlerts: security.loginAlerts,
        });
      } else if (activeTab === "notifications") {
        // Save all six notification preferences.
        await sendPatch(`${API}/profile/notifications`, {
          likes: notifications.likes,
          comments: notifications.comments,
          follows: notifications.newFollowers,
          mentions: notifications.mentions,
          weeklyDigest: notifications.weeklyDigest,
          emailNotifications: notifications.emailNotifications,
        });
      } else if (activeTab === "profile") {
        const data = await sendPatch(`${API}/auth/me`, {
          fullName: profile.name,
          bio: profile.bio,
        });

        const oldUser = JSON.parse(
          storage.getItem("user") || "{}"
        );

        const updatedUser = data.user || data;

        storage.setItem(
          "user",
          JSON.stringify({
            ...oldUser,
            ...updatedUser,
          })
        );
      } else if (activeTab === "account") {
        const username = account.username.trim();

        if (!/^@[a-z0-9._]{3,30}$/i.test(username)) {
          throw new Error("Username must start with @ and contain 3-30 letters, numbers, dots or underscores after it.");
        }

        const data = await sendPatch(`${API}/auth/me`, {
          username: username.toLowerCase(),
        });

        const oldUser = JSON.parse(
          storage.getItem("user") || "{}"
        );

        const updatedUser = data.user || data;

        storage.setItem(
          "user",
          JSON.stringify({
            ...oldUser,
            ...updatedUser,
          })
        );
      } else {
        throw new Error(
          "There are no settings to save in this section."
        );
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      console.error("Settings save error:", error);
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  // Change password.
  const handleChangePassword = async (event) => {
    event.preventDefault();

    try {
      setChangingPassword(true);
      setPasswordMessage("");

      const { token } = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API}/profile/change-password`,
        {
          method: "PATCH",
          headers: requestHeaders(token),
          body: JSON.stringify(passwordForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to change password."
        );
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setPasswordMessage(
        data.message || "Password changed successfully."
      );
    } catch (error) {
      console.error("Change password error:", error);
      setPasswordMessage(error.message);
    } finally {
      setChangingPassword(false);
    }
  };

  // Unblock a user.
  const unblock = async (userId) => {
    try {
      const { token } = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API}/profile/unblock`,
        {
          method: "POST",
          headers: requestHeaders(token),
          body: JSON.stringify({ userId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to unblock user."
        );
      }

      setBlockedAccounts((prev) =>
        prev.filter((user) => user.id !== userId)
      );
    } catch (error) {
      console.error("Unblock user error:", error);
      alert(error.message);
    }
  };

  // Block a user by username.
  const block = async () => {
    try {
      if (!blockSearch.trim()) {
        alert("Please enter a username.");
        return;
      }

      setBlockingUser(true);

      const { token } = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API}/profile/block`,
        {
          method: "POST",
          headers: requestHeaders(token),
          body: JSON.stringify({
            username: blockSearch.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to block user."
        );
      }

      setBlockSearch("");

      const refreshResponse = await fetch(
        `${API}/profile/blocked-users`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const refreshData = await refreshResponse.json();

      if (!refreshResponse.ok) {
        throw new Error(
          refreshData.message || "Unable to refresh blocked users."
        );
      }

      setBlockedAccounts(refreshData.blockedUsers || []);
    } catch (error) {
      console.error("Block user error:", error);
      alert(error.message);
    } finally {
      setBlockingUser(false);
    }
  };

  // Download account data as a JSON file.
  const handleDownloadData = async () => {
    try {
      setDownloadingData(true);

      const { token } = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API}/profile/my-data`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to download your data."
        );
      }

      const blob = new Blob(
        [JSON.stringify(result.data, null, 2)],
        { type: "application/json" }
      );

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = "swish-account-data.json";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Download data error:", error);
      alert(error.message);
    } finally {
      setDownloadingData(false);
    }
  };

  // Deactivate account.
  const handleDeactivateAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate your Swish account? You will be logged out. Your account data is not permanently deleted."
    );

    if (!confirmed) return;

    try {
      setDeactivating(true);

      const { token } = getToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${API}/profile/deactivate`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to deactivate account."
        );
      }

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");

      alert(
        data.message ||
          "Your account has been deactivated successfully."
      );

      navigate("/login");
    } catch (error) {
      console.error("Deactivate account error:", error);
      alert(error.message);
    } finally {
      setDeactivating(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex justify-center px-4 py-10"
      style={{ backgroundColor: paper }}
    >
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
            className="relative w-16 h-16 flex items-center justify-center shrink-0 overflow-visible"
            style={{
              borderRadius: "3px",
              backgroundColor: cardBg,
              border: `1px solid ${hairline}`,
            }}
          >
            {photoPreview || photoUrl ? (
              <img
                src={photoPreview || photoUrl}
                alt="Profile"
                className="w-full h-full"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />
            ) : (
              <span
                className="text-2xl"
                style={{
                  fontFamily: "Fraunces, serif",
                  color: inkText,
                }}
              >
                {profile.name.charAt(0).toUpperCase()}
              </span>
            )}

            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="absolute -bottom-2 -right-2 w-7 h-7 flex items-center justify-center bg-white"
              style={{
                borderRadius: "999px",
                border: `1px solid ${hairline}`,
              }}
              aria-label="Change photo"
              title="Change profile photo"
            >
              <Camera size={13} style={{ color: inkText }} />
            </button>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoSelect}
              className="hidden"
            />
          </div>

          <div className="min-w-0">
            <h1
              className="text-[28px] leading-none"
              style={{
                fontFamily: "Fraunces, serif",
                color: inkText,
              }}
            >
              {profile.name}
            </h1>

            <p
              className="text-[14px] mt-1 opacity-70"
              style={{
                color: inkText,
                fontFamily: "Inter, sans-serif",
              }}
            >
              Signed in as {profile.name} · {account.email}
            </p>

            {selectedPhoto && (
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span
                  className="text-xs opacity-70"
                  style={{ color: inkText }}
                >
                  {selectedPhoto.name}
                </span>

                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={handlePhotoUpload}
                  className="px-3 py-1 text-xs text-white disabled:opacity-50"
                  style={{
                    backgroundColor: clay,
                    borderRadius: "3px",
                  }}
                >
                  {uploadingPhoto ? "Uploading..." : "Upload photo"}
                </button>

                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={cancelPhotoSelection}
                  className="text-xs underline disabled:opacity-50"
                  style={{ color: inkText }}
                >
                  Cancel
                </button>
              </div>
            )}

            {photoMessage && (
              <p
                className="text-xs mt-2"
                style={{
                  color: photoMessage.includes("successfully")
                    ? "#287A45"
                    : "#A33B2C",
                }}
              >
                {photoMessage}
              </p>
            )}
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
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSaved(false);
                    setPasswordMessage("");
                  }}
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

          <div
            className="p-7"
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${hairline}`,
              borderRadius: "4px",
            }}
          >
            {/* PROFILE */}
            {activeTab === "profile" && (
              <>
                <SectionHeading>Profile</SectionHeading>

                <SectionSubhead>
                  How you appear to your campus network.
                </SectionSubhead>

                <Field label="Display name">
                  <TextInput
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        name: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field
                  label="Program & year"
                  hint="This information is managed through your campus account."
                >
                  <TextInput value={profile.program} readOnly />
                </Field>

                <Field
                  label="Bio"
                  hint="Visible on your profile to your campus network."
                >
                  <TextArea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        bio: e.target.value,
                      })
                    }
                  />
                </Field>

                <SaveBar
                  saved={saved}
                  saving={saving}
                  onSave={handleSave}
                />
              </>
            )}

            {/* ACCOUNT */}
            {activeTab === "account" && (
              <>
                <SectionHeading>Account</SectionHeading>

                <SectionSubhead>
                  Your login identity and campus verification.
                </SectionSubhead>

                <Field
                  label="Campus email"
                  hint="Used to verify your campus status."
                >
                  <TextInput value={account.email} readOnly />
                </Field>

                <Field label="Username" hint="Your Swish ID must begin with @.">
                  <TextInput
                    value={account.username}
                    placeholder="@yourname"
                    onChange={(e) => {
                      const value = e.target.value.toLowerCase();
                      setAccount({
                        ...account,
                        username: value && !value.startsWith("@") ? `@${value.replace(/^@+/, "")}` : value,
                      });
                    }}
                  />
                </Field>

                <SaveBar
                  saved={saved}
                  saving={saving}
                  onSave={handleSave}
                />
              </>
            )}

            {/* SECURITY */}
            {activeTab === "security" && (
              <>
                <SectionHeading>Sign-in & security</SectionHeading>

                <SectionSubhead>
                  Manage your password and sign-in preferences.
                </SectionSubhead>

                <form onSubmit={handleChangePassword}>
                  <Field label="Current password">
                    <TextInput
                      type="password"
                      autoComplete="current-password"
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value,
                        })
                      }
                      placeholder="Enter current password"
                    />
                  </Field>

                  <Field
                    label="New password"
                    hint="Your password must contain at least 8 characters."
                  >
                    <TextInput
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      placeholder="Enter new password"
                    />
                  </Field>

                  <Field label="Confirm new password">
                    <TextInput
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      placeholder="Confirm new password"
                    />
                  </Field>

                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="px-5 py-2.5 text-[14px] text-white disabled:opacity-50"
                    style={{
                      backgroundColor: clay,
                      borderRadius: "3px",
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <Lock size={14} />
                      {changingPassword
                        ? "Changing password..."
                        : "Change password"}
                    </span>
                  </button>

                  {passwordMessage && (
                    <p
                      className="text-[13px] mt-3"
                      style={{
                        color: passwordMessage.includes("successfully")
                          ? "#287A45"
                          : "#A33B2C",
                      }}
                    >
                      {passwordMessage}
                    </p>
                  )}
                </form>

                <div
                  className="mt-8 pt-5"
                  style={{ borderTop: `1px solid ${hairline}` }}
                >
                  <SectionHeading>
                    Additional security preferences
                  </SectionHeading>

                  <Toggle
                    label="Two-step verification"
                    description="Require an additional code when signing in."
                    checked={security.twoStep}
                    onChange={(v) =>
                      setSecurity({
                        ...security,
                        twoStep: v,
                      })
                    }
                  />

                  <Toggle
                    label="Login alerts"
                    description="Get notified when your account is accessed from a new device."
                    checked={security.loginAlerts}
                    onChange={(v) =>
                      setSecurity({
                        ...security,
                        loginAlerts: v,
                      })
                    }
                  />

                  <BackendNotice>
                    Your security preferences are saved to your account.
                    Actual two-step verification and login alert delivery
                    still require additional authentication and email logic.
                  </BackendNotice>

                  <SaveBar
                    saved={saved}
                    saving={saving}
                    onSave={handleSave}
                  />
                </div>

                <div className="mt-6">
                  <div
                    className="text-[15px] mb-3"
                    style={{
                      color: inkText,
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    Current session
                  </div>

                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-4 py-3"
                      style={{
                        borderBottom: `1px solid ${hairline}`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Smartphone
                          size={16}
                          style={{ color: inkText }}
                          className="opacity-60"
                        />

                        <div>
                          <div
                            className="text-[14.5px]"
                            style={{
                              color: inkText,
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            {s.device}
                          </div>

                          <div
                            className="text-[13px] opacity-60"
                            style={{ color: inkText }}
                          >
                            {s.location} · {s.lastActive}
                          </div>
                        </div>
                      </div>

                      <span
                        className="text-xs opacity-60"
                        style={{ color: inkText }}
                      >
                        Current
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* VISIBILITY */}
            {activeTab === "visibility" && (
              <>
                <SectionHeading>Visibility</SectionHeading>

                <SectionSubhead>
                  Who can see your profile and activity.
                </SectionSubhead>

                <div className="mb-6">
                  <div
                    className="text-[15px] mb-2"
                    style={{
                      color: inkText,
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    Who can see your posts
                  </div>

                  <RadioCard
                    name="audience"
                    value="campus"
                    current={visibility.profileAudience}
                    onChange={(v) =>
                      setVisibility({
                        ...visibility,
                        profileAudience: v,
                      })
                    }
                    title="My campus only"
                    description="Visible only to verified users at your institution."
                  />

                  <RadioCard
                    name="audience"
                    value="followers"
                    current={visibility.profileAudience}
                    onChange={(v) =>
                      setVisibility({
                        ...visibility,
                        profileAudience: v,
                      })
                    }
                    title="Followers only"
                    description="Only people who follow you can see your posts."
                  />

                  <RadioCard
                    name="audience"
                    value="private"
                    current={visibility.profileAudience}
                    onChange={(v) =>
                      setVisibility({
                        ...visibility,
                        profileAudience: v,
                      })
                    }
                    title="Private"
                    description="Keep your profile private."
                  />
                </div>

                <Toggle
                  label="Show activity status"
                  description="Let others see when you're active on Swish."
                  checked={visibility.showActivityStatus}
                  onChange={(v) =>
                    setVisibility({
                      ...visibility,
                      showActivityStatus: v,
                    })
                  }
                />

                <Toggle
                  label="Hide follower count"
                  description="Follower and following counts stay visible only to you."
                  checked={visibility.hideFollowerCount}
                  onChange={(v) =>
                    setVisibility({
                      ...visibility,
                      hideFollowerCount: v,
                    })
                  }
                />

                <Toggle
                  label="Allow tagging"
                  description="Others in your network can tag you in posts and comments."
                  checked={visibility.allowTagging}
                  onChange={(v) =>
                    setVisibility({
                      ...visibility,
                      allowTagging: v,
                    })
                  }
                />

                <BackendNotice>
                  Your profile visibility and all three additional
                  visibility preferences are saved to your account.
                </BackendNotice>

                <SaveBar
                  saved={saved}
                  saving={saving}
                  onSave={handleSave}
                />
              </>
            )}

            {/* BLOCKING */}
            {activeTab === "blocking" && (
              <>
                <SectionHeading>Blocking</SectionHeading>

                <SectionSubhead>
                  Manage the accounts you have blocked.
                </SectionSubhead>

                <div className="flex items-center gap-2 mb-5">
                  <div className="relative flex-1">
                    <Search
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
                      style={{ color: inkText }}
                    />

                    <input
                      value={blockSearch}
                      onChange={(e) =>
                        setBlockSearch(e.target.value)
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          block();
                        }
                      }}
                      placeholder="Search by username to block"
                      className="w-full pl-9 pr-3 py-2 text-[14.5px] bg-white outline-none"
                      style={{
                        border: `1px solid ${hairline}`,
                        borderRadius: "3px",
                        color: inkText,
                        fontFamily: "Inter, sans-serif",
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={block}
                    disabled={blockingUser}
                    className="px-4 py-2 text-[14px] text-white disabled:opacity-50"
                    style={{
                      backgroundColor: clay,
                      borderRadius: "3px",
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    {blockingUser ? "Blocking..." : "Block"}
                  </button>
                </div>

                <div
                  className="text-[15px] mb-2"
                  style={{
                    color: inkText,
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  Blocked accounts ({blockedAccounts.length})
                </div>

                {blockedAccounts.length === 0 && (
                  <p
                    className="text-[14px] opacity-60"
                    style={{ color: inkText }}
                  >
                    You haven't blocked anyone.
                  </p>
                )}

                {blockedAccounts.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between py-3"
                    style={{
                      borderBottom: `1px solid ${hairline}`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {b.photoUrl ? (
                        <img
                          src={b.photoUrl}
                          alt=""
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs"
                          style={{
                            backgroundColor: paper,
                            color: inkText,
                          }}
                        >
                          {(b.fullName || b.username || "?")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}

                      <div>
                        <div
                          className="text-[14.5px]"
                          style={{
                            color: inkText,
                            fontFamily: "Inter, sans-serif",
                          }}
                        >
                          {b.fullName || b.username}
                        </div>

                        {b.username && (
                          <div
                            className="text-[12px] opacity-60"
                            style={{ color: inkText }}
                          >
                            {b.username?.startsWith("@") ? b.username : `@${b.username}`}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => unblock(b.id)}
                      className="text-[13px] opacity-70 hover:opacity-100"
                      style={{
                        color: inkText,
                        fontFamily: "Inter, sans-serif",
                      }}
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </>
            )}

            {/* DATA & PRIVACY */}
            {activeTab === "data" && (
              <>
                <SectionHeading>Data & privacy</SectionHeading>

                <SectionSubhead>
                  Control your data and how it's used.
                </SectionSubhead>

                <Toggle
                  label="Personalized suggestions"
                  description="Use your activity to suggest people and posts you might like."
                  checked={dataPrivacy.personalizedSuggestions}
                  onChange={(v) =>
                    setDataPrivacy({
                      ...dataPrivacy,
                      personalizedSuggestions: v,
                    })
                  }
                />

                <Toggle
                  label="Show activity log to others"
                  description="Let people you follow see a summary of your recent likes and comments."
                  checked={dataPrivacy.activityLogVisible}
                  onChange={(v) =>
                    setDataPrivacy({
                      ...dataPrivacy,
                      activityLogVisible: v,
                    })
                  }
                />

                <BackendNotice>
                  Both privacy preferences are saved to your account.
                </BackendNotice>

                <SaveBar
                  saved={saved}
                  saving={saving}
                  onSave={handleSave}
                />

                <div className="mt-7">
                  <div
                    className="text-[15px] mb-1"
                    style={{
                      color: inkText,
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    Download your data
                  </div>

                  <p
                    className="text-[13px] opacity-60 mb-3"
                    style={{ color: inkText }}
                  >
                    Download a JSON copy of your account and profile
                    information.
                  </p>

                  <button
                    type="button"
                    onClick={handleDownloadData}
                    disabled={downloadingData}
                    className="flex items-center gap-2 px-3 py-2 text-[14px] disabled:opacity-50"
                    style={{
                      border: `1px solid ${hairline}`,
                      borderRadius: "3px",
                      color: inkText,
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    <Download size={14} />
                    {downloadingData
                      ? "Preparing download..."
                      : "Download my data"}
                  </button>
                </div>

                <div
                  className="mt-7 pt-5"
                  style={{ borderTop: `1px solid ${hairline}` }}
                >
                  <div
                    className="text-[15px] mb-1"
                    style={{
                      color: inkText,
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    Deactivate account
                  </div>

                  <p
                    className="text-[13px] opacity-60 mb-3"
                    style={{ color: inkText }}
                  >
                    Deactivate your account and sign out. Your account
                    data is not permanently deleted.
                  </p>

                  <button
                    type="button"
                    onClick={handleDeactivateAccount}
                    disabled={deactivating}
                    className="px-3 py-2 text-[14px] disabled:opacity-50"
                    style={{
                      border: "1px solid #A33B2C",
                      borderRadius: "3px",
                      color: "#A33B2C",
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    {deactivating
                      ? "Deactivating..."
                      : "Deactivate my account"}
                  </button>
                </div>
                                <div
                  className="mt-7 pt-5"
                  style={{ borderTop: `1px solid ${hairline}` }}
                >
                  <div
                    className="text-[15px] mb-1"
                    style={{
                      color: inkText,
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    Logout
                  </div>

                  <p
                    className="text-[13px] opacity-60 mb-3"
                    style={{ color: inkText }}
                  >
                    Sign out of your Swish account.
                  </p>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2 text-[14px]"
                    style={{
                      border: "1px solid #A33B2C",
                      borderRadius: "3px",
                      color: "#A33B2C",
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    <LogOut size={14} />
                    Logout
                  </button>
                </div>

              </>
            )}

            {/* NOTIFICATIONS */}
            {activeTab === "notifications" && (
              <>
                <SectionHeading>Notifications</SectionHeading>

                <SectionSubhead>
                  Choose what you hear about, and how.
                </SectionSubhead>

                <Toggle
                  label="Likes"
                  description="Someone likes one of your posts."
                  checked={notifications.likes}
                  onChange={(v) =>
                    setNotifications({
                      ...notifications,
                      likes: v,
                    })
                  }
                />

                <Toggle
                  label="Comments"
                  description="Someone comments on your posts."
                  checked={notifications.comments}
                  onChange={(v) =>
                    setNotifications({
                      ...notifications,
                      comments: v,
                    })
                  }
                />

                <Toggle
                  label="New followers"
                  description="Someone in your campus network follows you."
                  checked={notifications.newFollowers}
                  onChange={(v) =>
                    setNotifications({
                      ...notifications,
                      newFollowers: v,
                    })
                  }
                />

                <Toggle
                  label="Mentions"
                  description="Someone mentions you in a post or comment."
                  checked={notifications.mentions}
                  onChange={(v) =>
                    setNotifications({
                      ...notifications,
                      mentions: v,
                    })
                  }
                />

                <Toggle
                  label="Weekly digest"
                  description="A summary email of activity in your network."
                  checked={notifications.weeklyDigest}
                  onChange={(v) =>
                    setNotifications({
                      ...notifications,
                      weeklyDigest: v,
                    })
                  }
                />

                <Toggle
                  label="Email notifications"
                  description="Also send the notifications above to your campus email."
                  checked={notifications.emailNotifications}
                  onChange={(v) =>
                    setNotifications({
                      ...notifications,
                      emailNotifications: v,
                    })
                  }
                />

                <BackendNotice>
                  All six notification preferences are saved to your account.
                  Actual email delivery and weekly digest scheduling require
                  separate email and scheduling functionality.
                </BackendNotice>

                <SaveBar
                  saved={saved}
                  saving={saving}
                  onSave={handleSave}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
