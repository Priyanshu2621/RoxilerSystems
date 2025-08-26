import { useState, useEffect } from "react";
import API from "../api/axios";
import "./UserDashboard.css";
import coffeehub from '../images/coffeehub.jpg';
function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedStore, setSelectedStore] = useState(null);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [userRatings, setUserRatings] = useState({});
  const [darkMode, setDarkMode] = useState(false);
  const [userName, setUserName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const token = localStorage.getItem("token");

  // Dark mode persistence
  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode") === "true";
    setDarkMode(savedMode);
  }, []);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      localStorage.setItem("darkMode", !prev);
      return !prev;
    });
  };

  // Fetch user info, stores, and ratings
  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    if (storedName) {
      setUserName(storedName);
    } else {
      API.get("/auth/me", { headers: { Authorization: `Bearer ${token}` } })
        .then(({ data }) => {
          setUserName(data.name);
          localStorage.setItem("userName", data.name);
        })
        .catch((err) => console.error("Error fetching user info", err));
    }

    const fetchData = async () => {
      try {
        const [storesRes, ratingsRes] = await Promise.all([
          API.get("/stores"),
          API.get("/ratings/user", { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        setStores(storesRes.data);

        const ratingMap = {};
        ratingsRes.data.forEach((r) => {
          ratingMap[r.storeId] = r.rating;
        });
        setUserRatings(ratingMap);
      } catch (err) {
        console.error("Error fetching data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const filteredStores = stores.filter(
    (store) =>
      store.name.toLowerCase().includes(search.toLowerCase()) ||
      store.address.toLowerCase().includes(search.toLowerCase())
  );

  const openModal = (store) => {
    setSelectedStore(store);
    setRating(userRatings[store.id] || 0);
    setFeedback("");
  };

  const closeModal = () => setSelectedStore(null);

  const submitRating = async () => {
    if (!selectedStore) return;
    setSubmitting(true);
    try {
      await API.post(
        "/ratings",
        { storeId: selectedStore.id, rating, feedback },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setUserRatings((prev) => ({ ...prev, [selectedStore.id]: rating }));

      const { data } = await API.get("/stores");
      setStores(data);

      closeModal();
    } catch (err) {
      console.error(err);
      alert("Error submitting rating");
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ Update password feature
  const handlePasswordUpdate = async () => {
    const newPassword = prompt("Enter your new password:");
    if (!newPassword) return;

    try {
      await API.put(
        "/users/me/password",
        { newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Password updated successfully!");
    } catch (err) {
      alert("Failed to update password.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  if (loading) return <p>Loading stores...</p>;

  return (
    <div className={`user-dashboard ${darkMode ? "dark-mode" : ""}`}>
      {/* Header */}
      <div className="header">
        <h1>Welcome, {userName || "User"}!</h1>
        <p>Browse and rate your favorite stores.</p>
        <button className="dark-toggle" onClick={toggleDarkMode}>
          {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
        </button>
        <button className="password-btn" onClick={handlePasswordUpdate}>
          Update Password
        </button>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Search Bar */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search store by name or address..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Store Grid */}
      <div className="store-grid">
        {filteredStores.length === 0 && <p>No stores found.</p>}
        {filteredStores.map((store) => (
          <div key={store.id} className="store-card">
             <img src={coffeehub} alt="Coffee Hub" />
            <h3>{store.name}</h3>
            <p>{store.address}</p>
            <p className="category">Overall Rating: ⭐ {store.avgRating || 0}</p>
            <p>
              Your Rating: {userRatings[store.id] ? `${userRatings[store.id]} ⭐` : "Not Rated"}
            </p>
            <button className="rate-btn" onClick={() => openModal(store)}>
              {userRatings[store.id] ? "Update Rating" : "Rate Now"}
            </button>
          </div>
        ))}
      </div>

      {/* Rating Modal */}
      {selectedStore && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>
              {userRatings[selectedStore.id] ? "Update Rating" : "Rate"} {selectedStore.name}
            </h2>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={star <= rating ? "star active" : "star"}
                  onClick={() => setRating(star)}
                >
                  ★
                </span>
              ))}
            </div>
            <textarea
              placeholder="Leave your feedback..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
            <div className="modal-actions">
              <button className="submit-btn" onClick={submitRating} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit"}
              </button>
              <button className="cancel-btn" onClick={closeModal} disabled={submitting}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
