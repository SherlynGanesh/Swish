
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API = "http://localhost:5000";

const getToken = () =>
  localStorage.getItem("token") ||
  sessionStorage.getItem("token");

function PublicStudentProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    postsCount: 0,
    followersCount: 0,
    followingCount: 0,
  });
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPublicProfile = async () => {
    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/api/profile/public/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load student profile."
        );
      }

      setProfile(data.profile || data.user || null);

      setStats({
        postsCount: data.stats?.postsCount ?? 0,
        followersCount: data.stats?.followersCount ?? 0,
        followingCount: data.stats?.followingCount ?? 0,
      });

      setIsFollowing(Boolean(data.isFollowing));
      setPosts(Array.isArray(data.posts) ? data.posts : []);

    } catch (err) {
      console.error("Public profile error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicProfile();
  }, [userId]);

  const handleFollow = async () => {
    const token = getToken();

    if (!token || !profile) return;

    try {
      setFollowLoading(true);

      const response = await fetch(
        `${API}/api/follows/${userId}`,
        {
          method: isFollowing ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update follow status."
        );
      }

      setIsFollowing((prev) => !prev);

      setStats((prev) => ({
        ...prev,
        followersCount: Math.max(
          0,
          prev.followersCount + (isFollowing ? -1 : 1)
        ),
      }));

    } catch (err) {
      alert(err.message);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.center}>
        Loading student profile...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div style={styles.center}>
        <p>{error || "Student profile not found."}</p>
        <button onClick={() => navigate("/home")}>
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        <button
          style={styles.backButton}
          onClick={() => navigate("/home")}
        >
          ← Back to Home
        </button>

        <div style={styles.card}>

          <div style={styles.cover} />

          <div style={styles.profileContent}>

            <div style={styles.avatar}>
              {profile.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={profile.fullName}
                  style={styles.avatarImage}
                />
              ) : (
                (profile.fullName || "S")
                  .charAt(0)
                  .toUpperCase()
              )}
            </div>

            <h2 style={styles.profileName}>{profile.fullName}</h2>  

            <p style={styles.username}>
              {profile.username
                ? profile.username.startsWith("@")
                  ? profile.username
                  : `@${profile.username}`
                : profile.role === "club"
                  ? "Username not added"
                  : "@student"}
            </p>

            <div style={styles.details}>
              <p>
                <strong>College:</strong>{" "}
                {profile.collegeName || "Not added"}
              </p>

              {profile.role === "club" ? (
                <p>Club / Organization</p>
              ) : (
                <>
                  <p>
                    <strong>Department:</strong>{" "}
                    {profile.department || "Not added"}
                  </p>

                  {profile.role === "faculty" ? (
                    <p>
                      <strong>Designation:</strong>{" "}
                      {profile.designation || "Not added"}
                    </p>
                  ) : (
                    <>
                      <p>
                        <strong>Programme:</strong>{" "}
                        {profile.programme || "Not added"}
                      </p>

                      <p>
                        <strong>Year:</strong>{" "}
                        {profile.year || "Not added"}
                      </p>
                    </>
                  )}
                </>
              )}
            </div>

            <p style={styles.bio}>
              {profile.role === "club"
                ? profile.organizationDescription || profile.bio || "No description added yet."
                : profile.bio || "No bio added yet."}
            </p>

            <div style={styles.stats}>

              <div style={styles.statItem}>
                <strong>{stats.postsCount}</strong>
                <span>Posts</span>
              </div>

              <div style={styles.statItem}>
                <strong>{stats.followersCount}</strong>
                <span>Followers</span>
              </div>

              <div style={styles.statItem}>
                <strong>{stats.followingCount}</strong>
                <span>Following</span>
              </div>

            </div>

            <button
              style={{
                ...styles.followButton,
                ...(isFollowing ? styles.followingButton : {}),
              }}
              onClick={handleFollow}
              disabled={followLoading}
            >
              {followLoading
                ? "Please wait..."
                : isFollowing
                  ? "Following"
                  : "Follow"}
            </button>

          </div>
        </div>

        <h3 style={styles.postsHeading}>
          {profile.role === "club"
            ? "Club Posts"
            : profile.role === "faculty"
              ? "Faculty Posts"
              : "Student Posts"}
        </h3>

        {posts.length === 0 ? (
          <div style={styles.empty}>
            No posts available.
          </div>
        ) : (
          <div style={styles.postGrid}>
            {posts.map((post) => (
              <div key={post._id || post.id} style={styles.postCard}>

                {post.images?.length > 0 ? (
                  <div style={styles.imageGrid}>
                    {post.images.map((image, index) => (
                      <img
                        key={index}
                        src={
                          typeof image === "string"
                            ? image
                            : image.imageUrl
                        }
                        alt="Student post"
                        style={styles.postImage}
                      />
                    ))}
                  </div>
                ) : post.imageUrl ? (
                  <img
                    src={post.imageUrl}
                    alt="Student post"
                    style={styles.postImage}
                  />
                ) : null}

                {post.caption && (
                  <p style={styles.caption}>
                    {post.caption}
                  </p>
                )}

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#FAF3EC",
    color: "#3B2A24",
    padding: "25px 16px",
    fontFamily: "Inter, sans-serif",
  },
  container: {
    maxWidth: "850px",
    margin: "auto",
  },
  center: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
    background: "#FAF3EC",
    color: "#3B2A24",
  },
  backButton: {
    background: "transparent",
    border: "none",
    color: "#3B2A24",
    cursor: "pointer",
    fontSize: "14px",
    marginBottom: "18px",
  },
  card: {
    background: "#FFFDFB",
    border: "1px solid #EADBCF",
    borderRadius: "14px",
    overflow: "hidden",
  },
  cover: {
    height: "115px",
    background: "#E8B9A5",
  },
  profileContent: {
    padding: "0 25px 25px",
    textAlign: "center",
  },
  avatar: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    background: "#E8B9A5",
    border: "4px solid #FFFDFB",
    margin: "-50px auto 10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "35px",
    fontWeight: "bold",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  profileName: {
    margin: "0 0 6px",
    fontSize: "20px",
    lineHeight: 1.4,
  },

  username: {
    color: "#75625A",
    margin: "0 0 16px",
    lineHeight: 1.5,
  },
  details: {
    color: "#75625A",
    fontSize: "13px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    alignItems: "center",
  },
  bio: {
    maxWidth: "550px",
    margin: "15px auto",
    lineHeight: 1.6,
  },
  stats: {
    display: "flex",
    justifyContent: "space-around",
    borderTop: "1px solid #EADBCF",
    borderBottom: "1px solid #EADBCF",
    padding: "18px 0",
    marginTop: "20px",
  },
  followButton: {
    marginTop: "20px",
    padding: "10px 35px",
    borderRadius: "999px",
    border: "none",
    background: "#A9604B",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
  },
  followingButton: {
    background: "#3B2A24",
  },
  postsHeading: {
    marginTop: "28px",
  },
  empty: {
    background: "#FFFDFB",
    padding: "35px",
    textAlign: "center",
    borderRadius: "12px",
  },
  postGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "15px",
  },
  postCard: {
    background: "#FFFDFB",
    border: "1px solid #EADBCF",
    borderRadius: "12px",
    overflow: "hidden",
  },
  imageGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "3px",
  },
  postImage: {
    width: "100%",
    maxHeight: "300px",
    objectFit: "cover",
  },
  caption: {
    padding: "12px",
    fontSize: "14px",
  },
  statItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px",
    flex: 1,
  },
};

export default PublicStudentProfile;
