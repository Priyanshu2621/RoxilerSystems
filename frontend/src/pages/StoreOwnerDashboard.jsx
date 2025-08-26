import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import API from "../api/axios";
import "./StoreOwnerDashboard.css";

function StoreOwnerDashboard() {
  const [store, setStore] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch store details & ratings from backend
  const fetchData = useCallback(async () => {
    if (!token) {
      window.location.href = "/login";
      return;
    }
    try {
      setLoading(true);

      const storeRes = await API.get("/stores/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const ratingsRes = await API.get("/stores/ratings/my-store", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setStore(storeRes.data);
      setRatings(ratingsRes.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching data:", err);
      if (err.response?.status === 404) {
        setStore(null); // Backend says no store
      } else {
        setError("Failed to load dashboard.");
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ✅ If no store in backend, show sample stores for testing
  const sampleStore = {
    name: "My Coffee Hub",
    avgRating: 4.5,
  };

  const sampleRatings = [
    { id: 1, user: { name: "Alice" }, rating: 5 },
    { id: 2, user: { name: "Bob" }, rating: 4 },
  ];

  // Update password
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
      alert("Password update failed.");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  if (loading) return <p className="loading-text">Loading dashboard...</p>;

  const displayStore = store || sampleStore;
  const displayRatings = ratings.length > 0 ? ratings : sampleRatings;

  return (
    <div className="store-owner-dashboard">
      <header className="dashboard-header">
        <h1>{`${displayStore.name} Dashboard`}</h1>
        <div className="header-actions">
          <button onClick={handlePasswordUpdate}>Update Password</button>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* Average Rating */}
      <div className="dashboard-summary">
        <div className="summary-card">
          <h3>Average Rating</h3>
          <p className="rating-display">
            ⭐ {displayStore.avgRating ? displayStore.avgRating.toFixed(1) : "N/A"}
          </p>
        </div>
      </div>

      {/* Ratings Details */}
      <div className="ratings-section">
        <h2>User Ratings</h2>
        {displayRatings.length > 0 ? (
          <div className="chart-and-list">
            {/* Chart */}
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={displayRatings.map((r) => ({
                    name: r.user.name,
                    rating: r.rating,
                  }))}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} />
                  <Tooltip />
                  <Bar dataKey="rating" fill="#4facfe" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Ratings List */}
            <div className="ratings-list">
              <h4>All Ratings</h4>
              <ul>
                {displayRatings.map((r) => (
                  <li key={r.id}>
                    <strong>{r.user.name}</strong>: ⭐ {r.rating}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <p>No ratings yet.</p>
        )}
      </div>
    </div>
  );
}

export default StoreOwnerDashboard;
