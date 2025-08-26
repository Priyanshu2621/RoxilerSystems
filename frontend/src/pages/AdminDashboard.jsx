import { useState, useEffect, useCallback } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import jsPDF from "jspdf";
import "jspdf-autotable";
import API from "../api/axios";
import "./AdminDashboard.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

function AdminDashboard() {
  const [darkMode, setDarkMode] = useState(false);
  const [filter, setFilter] = useState({ search: "", role: "All" });
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", address: "", role: "user" });
  const [newStore, setNewStore] = useState({ name: "", email: "", address: "" });

  const [editingUserId, setEditingUserId] = useState(null);
  const [editingStoreId, setEditingStoreId] = useState(null);
  const [editedUser, setEditedUser] = useState({});
  const [editedStore, setEditedStore] = useState({});

  const token = localStorage.getItem("token");

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const usersRes = await API.get("/users", { headers: { Authorization: `Bearer ${token}` } });
      const storesRes = await API.get("/stores", { headers: { Authorization: `Bearer ${token}` } });
      setUsers(usersRes.data);
      setStores(storesRes.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Add new user
  const addUser = async () => {
    // Basic frontend validation to check if fields are empty
    if (!newUser.name || !newUser.email || !newUser.password || !newUser.address) {
      alert("Please fill in all user details: Name, Email, Password, and Address.");
      return;
    }
    
    try {
      const res = await API.post("/users", newUser, { headers: { Authorization: `Bearer ${token}` } });
      setUsers([...users, res.data]);
      alert("User added successfully!");
      setNewUser({ name: "", email: "", password: "", address: "", role: "user" });
    } catch (err) {
      console.error("Add User Error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Error adding user");
    }
  };

  // Add new store
  const addStore = async () => {
    // Basic frontend validation for store
    if (!newStore.name || !newStore.email || !newStore.address) {
      alert("Please fill in all store details: Name, Email, and Address.");
      return;
    }
    
    try {
      const res = await API.post("/stores", newStore, { headers: { Authorization: `Bearer ${token}` } });
      setStores([...stores, res.data]);
      alert("Store added successfully!");
      setNewStore({ name: "", email: "", address: "" });
    } catch (err) {
      console.error(err);
      alert("Error adding store");
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  // Inline Editing Functions
  const startEditUser = (user) => {
    setEditingUserId(user.id);
    setEditedUser({ ...user });
  };

  const saveEditUser = async (id) => {
    try {
      const res = await API.put(`/users/${id}`, editedUser, { headers: { Authorization: `Bearer ${token}` } });
      setUsers(users.map((u) => (u.id === id ? res.data : u)));
      setEditingUserId(null);
    } catch (err) {
      console.error(err);
      alert("Error updating user");
    }
  };

  const cancelEditUser = () => setEditingUserId(null);

  const startEditStore = (store) => {
    setEditingStoreId(store.id);
    setEditedStore({ ...store });
  };

  const saveEditStore = async (id) => {
    try {
      const res = await API.put(`/stores/${id}`, editedStore, { headers: { Authorization: `Bearer ${token}` } });
      setStores(stores.map((s) => (s.id === id ? res.data : s)));
      setEditingStoreId(null);
    } catch (err) {
      console.error(err);
      alert("Error updating store");
    }
  };

  const cancelEditStore = () => setEditingStoreId(null);

  // Delete functions
  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await API.delete(`/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setUsers(users.filter((u) => u.id !== id));
      alert("User deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Error deleting user");
    }
  };

  const deleteStore = async (id) => {
    if (!window.confirm("Are you sure you want to delete this store?")) return;
    try {
      await API.delete(`/stores/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setStores(stores.filter((s) => s.id !== id));
      alert("Store deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Error deleting store");
    }
  };

  // Filtered lists
  const filteredUsers =
    users?.filter(
      (u) =>
        (u.name?.toLowerCase().includes(filter.search.toLowerCase()) ||
          u.email?.toLowerCase().includes(filter.search.toLowerCase()) ||
          u.address?.toLowerCase().includes(filter.search.toLowerCase())) &&
        (filter.role === "All" || u.role === filter.role)
    ) || [];

  const filteredStores =
    stores?.filter(
      (s) =>
        s.name?.toLowerCase().includes(filter.search.toLowerCase()) ||
        s.email?.toLowerCase().includes(filter.search.toLowerCase()) ||
        s.address?.toLowerCase().includes(filter.search.toLowerCase())
    ) || [];

  if (loading) return <p>Loading dashboard...</p>;

  // Chart data
  const categories = [...new Set(stores.map((s) => s.category || "Other"))];
  const barData = {
    labels: categories,
    datasets: [
      {
        label: "Stores per Category",
        data: categories.map((cat) => stores.filter((s) => (s.category || "Other") === cat).length),
        backgroundColor: darkMode ? "#ffcd56" : "#43cea2",
      },
    ],
  };

  const doughnutData = {
    labels: ["5 Stars", "4 Stars", "3 Stars", "2 Stars", "1 Star"],
    datasets: [
      {
        data: [5, 4, 3, 2, 1].map((star) => stores.reduce((acc, s) => acc + ((s.avgRating || 0) === star ? 1 : 0), 0)),
        backgroundColor: ["#43cea2", "#36a2eb", "#ffcd56", "#ff6384", "#d63384"],
      },
    ],
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Admin Dashboard Report", 14, 20);
    doc.autoTable({
      startY: 30,
      head: [["Metric", "Value"]],
      body: [
        ["Total Users", users.length],
        ["Total Stores", stores.length],
        ["Total Ratings", stores.reduce((acc, s) => acc + (s.avgRating || 0), 0)],
      ],
    });
    doc.save("dashboard-report.pdf");
  };

  return (
    <div className={`admin-dashboard ${darkMode ? "dark-mode" : ""}`}>
      <header className="main-header">
        <h1>StoreScore Admin</h1>
        <button onClick={toggleDarkMode}>{darkMode ? "☀ Light" : "🌙 Dark"}</button>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <div className="summary-cards">
        <div className="card">
          <h3>Total Users</h3>
          <p>{users.length}</p>
        </div>
        <div className="card">
          <h3>Total Stores</h3>
          <p>{stores.length}</p>
        </div>
        <div className="card">
          <h3>Total Ratings</h3>
          <p>{stores.reduce((acc, s) => acc + (s.avgRating || 0), 0)}</p>
        </div>
      </div>

      {/* Add New User */}
      <div className="add-section">
        <h3>Add New User</h3>
        <input placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
        <input placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
        <input placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} />
        <input placeholder="Address" value={newUser.address} onChange={(e) => setNewUser({ ...newUser, address: e.target.value })} />
        <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
          <option value="user">Normal User</option>
          <option value="admin">Admin</option>
          <option value="store_owner">Store Owner</option>
        </select>
        <button onClick={addUser}>Add User</button>
      </div>

      {/* Add New Store */}
      <div className="add-section">
        <h3>Add New Store</h3>
        <input placeholder="Name" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} />
        <input placeholder="Email" value={newStore.email} onChange={(e) => setNewStore({ ...newStore, email: e.target.value })} />
        <input placeholder="Address" value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} />
        <button onClick={addStore}>Add Store</button>
      </div>

      {/* Filters */}
      <div className="filters">
        <input placeholder="Search by Name/Email/Address" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
        <select value={filter.role} onChange={(e) => setFilter({ ...filter, role: e.target.value })}>
          <option value="All">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
          <option value="store_owner">Store Owner</option>
        </select>
      </div>

      {/* Users List */}
      <div className="list-section">
        <h3>Users</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Address</th>
              <th>Role</th>
              <th>Rating</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id}>
                {editingUserId === u.id ? (
                  <>
                    <td><input value={editedUser.name} onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })} /></td>
                    <td><input value={editedUser.email} onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })} /></td>
                    <td><input value={editedUser.address} onChange={(e) => setEditedUser({ ...editedUser, address: e.target.value })} /></td>
                    <td>
                      <select value={editedUser.role} onChange={(e) => setEditedUser({ ...editedUser, role: e.target.value })}>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="store_owner">Store Owner</option>
                      </select>
                    </td>
                    <td>{editedUser.role === "store_owner" ? editedUser.avgRating || 0 : "-"}</td>
                    <td>
                      <button onClick={() => saveEditUser(u.id)}>Save</button>
                      <button onClick={cancelEditUser}>Cancel</button>
                      <button onClick={() => deleteUser(u.id)}>Delete</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.address}</td>
                    <td>{u.role}</td>
                    <td>{u.role === "store_owner" ? u.avgRating || 0 : "-"}</td>
                    <td>
                      <button onClick={() => startEditUser(u)}>Edit</button>
                      <button onClick={() => deleteUser(u.id)}>Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Stores List */}
      <div className="list-section">
        <h3>Stores</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Address</th>
              <th>Rating</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStores.map((s) => (
              <tr key={s.id}>
                {editingStoreId === s.id ? (
                  <>
                    <td><input value={editedStore.name} onChange={(e) => setEditedStore({ ...editedStore, name: e.target.value })} /></td>
                    <td><input value={editedStore.email} onChange={(e) => setEditedStore({ ...editedStore, email: e.target.value })} /></td>
                    <td><input value={editedStore.address} onChange={(e) => setEditedStore({ ...editedStore, address: e.target.value })} /></td>
                    <td>{editedStore.avgRating || 0}</td>
                    <td>
                      <button onClick={() => saveEditStore(s.id)}>Save</button>
                      <button onClick={cancelEditStore}>Cancel</button>
                      <button onClick={() => deleteStore(s.id)}>Delete</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>{s.address}</td>
                    <td>{s.avgRating || 0}</td>
                    <td>
                      <button onClick={() => startEditStore(s)}>Edit</button>
                      <button onClick={() => deleteStore(s.id)}>Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="charts">
        <div className="chart-card">
          <h3>Stores by Category</h3>
          <Bar data={barData} />
        </div>
        <div className="chart-card">
          <h3>Ratings Distribution</h3>
          <Doughnut data={doughnutData} />
        </div>
      </div>

      <button className="pdf-btn" onClick={downloadPDF}>⬇ Download PDF</button>
    </div>
  );
}

export default AdminDashboard;