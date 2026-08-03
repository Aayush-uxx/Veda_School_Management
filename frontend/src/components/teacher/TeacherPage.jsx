import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import { DAYS, PERIODS, ALL_GRADES } from "../../utils/timetableLogic";

const parseGradeString = (gradeStr) => {
  const match = gradeStr.match(/Grade (\d+) ([AB])/);
  if (!match) return null;
  return { grade: parseInt(match[1], 10), section: match[2] };
};

const TeacherPage = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("my-timetable");
  const [selectedGrade, setSelectedGrade] = useState("");

  const [myTimetable, setMyTimetable] = useState([]);
  const [gradeTimetable, setGradeTimetable] = useState([]);
  const [gradeLoading, setGradeLoading] = useState(false);

  const [leaves, setLeaves] = useState([]);
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [leaveDate, setLeaveDate] = useState("");
  const [leaveReason, setLeaveReason] = useState("");
  const [message, setMessage] = useState("");

  const [settingsEmail, setSettingsEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (user && user.id) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (selectedGrade) fetchGradeTimetable(selectedGrade);
  }, [selectedGrade]);

  const fetchData = async () => {
    try {
      const [timetableRes, leavesRes] = await Promise.all([
        API.get(`/timetable/teacher/${user.id}`),
        API.get("/leaves/my-leaves"),
      ]);
      setMyTimetable(timetableRes.data.timetable || []);
      setLeaves(leavesRes.data.leaves || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGradeTimetable = async (gradeStr) => {
    const parsed = parseGradeString(gradeStr);
    if (!parsed) return;
    setGradeLoading(true);
    try {
      const res = await API.get(
        `/timetable/grade/${parsed.grade}/section/${parsed.section}`
      );
      setGradeTimetable(res.data.timetable || []);
    } catch (error) {
      console.error("Error fetching grade timetable:", error);
    } finally {
      setGradeLoading(false);
    }
  };

  const getMySlots = (dayName, periodId) => {
    const dayKey = dayName.toLowerCase();
    return myTimetable.filter((t) => t.day === dayKey && t.period === periodId);
  };

  const getGradeSlot = (dayName, periodId) => {
    const dayKey = dayName.toLowerCase();
    return gradeTimetable.find(
      (t) => t.day === dayKey && t.period === periodId
    );
  };

  const printTable = (id) => {
    const content = document.getElementById(id).innerHTML;
    const win = window.open("", "_blank");
    win.document.write(
      `<html><head><title>Timetable</title><style>table{border-collapse:collapse;width:100%;}th,td{border:1px solid #000;padding:8px;text-align:center;}thead th{background:#3498db;color:#fff;}@media print{.no-print{display:none;}}</style></head><body>${content}</body></html>`
    );
    win.document.close();
    win.focus();
    win.print();
  };

  const downloadCSV = (id, title) => {
    const table = document.getElementById(id).querySelector("table");
    const rows = Array.from(table.querySelectorAll("tr"));
    const csvContent = rows
      .map((row) => {
        const cols = Array.from(row.querySelectorAll("th, td"));
        return cols
          .map((col) => `"${col.innerText.replace(/\n/g, " ")}"`)
          .join(",");
      })
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/ /g, "_")}.csv`;
    a.click();
  };

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    try {
      await API.post("/leaves", { date: leaveDate, reason: leaveReason });
      setMessage("Leave applied successfully!");
      setLeaveDate("");
      setLeaveReason("");
      setShowLeaveForm(false);
      fetchData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Error applying leave");
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSettingsMessage("");
    setSettingsError("");

    if (newPassword && newPassword !== confirmPassword) {
      setSettingsError("New passwords do not match");
      return;
    }

    setSavingSettings(true);
    try {
      const payload = { email: settingsEmail };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      await API.put("/teachers/me", payload);
      setSettingsMessage("Profile updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setSettingsError(
        error.response?.data?.message || "Error updating profile"
      );
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) return <div style={{ padding: "20px" }}>Loading...</div>;
  if (!user) return <div style={{ padding: "20px" }}>Please login</div>;

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Arial" }}>
      {}
      <div
        className="sidebar no-print"
        style={{
          width: "220px",
          background: "#2c3e50",
          color: "white",
          padding: "20px",
        }}
      >
        <h3>Teacher Panel</h3>
        <p>
          <strong>{user?.name}</strong>
        </p>
        <p style={{ fontSize: "14px", color: "#bdc3c7" }}>{user?.email}</p>
        <hr style={{ borderColor: "#34495e", margin: "15px 0" }} />
        <p
          onClick={() => setActiveTab("my-timetable")}
          style={{
            cursor: "pointer",
            padding: "10px",
            background: activeTab === "my-timetable" ? "#34495e" : "",
            borderRadius: "4px",
          }}
        >
          📋 My Timetable
        </p>
        <p
          onClick={() => setActiveTab("whole-school")}
          style={{
            cursor: "pointer",
            padding: "10px",
            background: activeTab === "whole-school" ? "#34495e" : "",
            borderRadius: "4px",
          }}
        >
          🌐 Whole School
        </p>
        <p
          onClick={() => setActiveTab("leaves")}
          style={{
            cursor: "pointer",
            padding: "10px",
            background: activeTab === "leaves" ? "#34495e" : "",
            borderRadius: "4px",
          }}
        >
          📝 Apply Leave
        </p>
        <p
          onClick={() => setActiveTab("settings")}
          style={{
            cursor: "pointer",
            padding: "10px",
            background: activeTab === "settings" ? "#34495e" : "",
            borderRadius: "4px",
          }}
        >
          ⚙️ Account Settings
        </p>
        <button
          onClick={logout}
          style={{
            width: "100%",
            marginTop: "20px",
            padding: "10px",
            background: "#e74c3c",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div
        style={{
          flex: 1,
          padding: "30px",
          background: "#f4f7f6",
          overflowY: "auto",
        }}
      >
        {activeTab === "my-timetable" && (
          <div
            id="personal-table"
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h2>My Personal Schedule</h2>
              <div className="no-print">
                <button
                  onClick={() => downloadCSV("personal-table", "My_Timetable")}
                  style={{
                    background: "#27ae60",
                    color: "white",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: "4px",
                    cursor: "pointer",
                    marginRight: "5px",
                  }}
                >
                  CSV
                </button>
                <button
                  onClick={() => printTable("personal-table")}
                  style={{
                    background: "#8e44ad",
                    color: "white",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Print
                </button>
              </div>
            </div>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginTop: "15px",
              }}
            >
              <thead>
                <tr style={{ background: "#3498db", color: "white" }}>
                  <th style={{ padding: "12px", border: "1px solid #ddd" }}>
                    Day/Period
                  </th>
                  {PERIODS.map((p) => (
                    <th
                      key={p.id}
                      style={{ padding: "12px", border: "1px solid #ddd" }}
                    >
                      {p.isBreak ? "Break" : p.name}
                      <br />
                      <small>{p.time}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DAYS.map((day, dayIndex) => (
                  <tr key={day}>
                    <td
                      style={{
                        padding: "12px",
                        border: "1px solid #ddd",
                        fontWeight: "bold",
                        background: "#f8f9fa",
                      }}
                    >
                      {day}
                    </td>
                    {PERIODS.map((period) => {
                      if (period.isBreak)
                        return (
                          <td
                            key={period.id}
                            style={{
                              padding: "12px",
                              border: "1px solid #ddd",
                              background: "#f9f9f9",
                            }}
                          >
                            -
                          </td>
                        );

                      const activeSlots = getMySlots(day, period.id);

                      return (
                        <td
                          key={period.id}
                          style={{ padding: "12px", border: "1px solid #ddd" }}
                        >
                          {activeSlots.length > 0
                            ? activeSlots.map((slot, i) => (
                                <div
                                  key={slot.id}
                                  style={{
                                    marginBottom:
                                      i < activeSlots.length - 1 ? "5px" : 0,
                                  }}
                                >
                                  <div
                                    style={{
                                      fontWeight: "bold",
                                      color: "#2980b9",
                                    }}
                                  >
                                    {slot.subject}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: "11px",
                                      color: "#7f8c8d",
                                    }}
                                  >{`Grade ${slot.grade} ${slot.section}`}</div>
                                </div>
                              ))
                            : "-"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "whole-school" && (
          <div>
            <h2>Whole School Schedule</h2>
            <div style={{ marginBottom: "20px" }}>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                style={{ padding: "8px", marginRight: "10px" }}
              >
                <option value="">Select Grade</option>
                {ALL_GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {selectedGrade && (
              <div
                id="school-view"
                style={{
                  background: "white",
                  padding: "20px",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <h3>{selectedGrade} Timetable</h3>
                  <div className="no-print">
                    <button
                      onClick={() => downloadCSV("school-view", selectedGrade)}
                      style={{
                        background: "#27ae60",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "4px",
                        cursor: "pointer",
                        marginRight: "5px",
                      }}
                    >
                      CSV
                    </button>
                    <button
                      onClick={() => printTable("school-view")}
                      style={{
                        background: "#8e44ad",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      Print
                    </button>
                  </div>
                </div>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    marginTop: "15px",
                  }}
                >
                  <thead>
                    <tr style={{ background: "#2c3e50", color: "white" }}>
                      <th style={{ padding: "12px", border: "1px solid #ddd" }}>
                        Day/Period
                      </th>
                      {PERIODS.map((p) => (
                        <th
                          key={p.id}
                          style={{ padding: "12px", border: "1px solid #ddd" }}
                        >
                          {p.isBreak ? "Break" : p.name}
                          <br />
                          <small>{p.time}</small>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {DAYS.map((day, dayIndex) => (
                      <tr key={day}>
                        <td
                          style={{
                            padding: "12px",
                            border: "1px solid #ddd",
                            fontWeight: "bold",
                            background: "#f8f9fa",
                          }}
                        >
                          {day}
                        </td>
                        {PERIODS.map((period) => {
                          if (period.isBreak)
                            return (
                              <td
                                key={period.id}
                                style={{
                                  padding: "12px",
                                  border: "1px solid #ddd",
                                  background: "#f9f9f9",
                                  color: "#999",
                                }}
                              >
                                Break
                              </td>
                            );
                          const slot = getGradeSlot(day, period.id);
                          return (
                            <td
                              key={period.id}
                              style={{
                                padding: "12px",
                                border: "1px solid #ddd",
                              }}
                            >
                              <div
                                style={{ fontWeight: "bold", color: "#2980b9" }}
                              >
                                {slot?.subject || "-"}
                              </div>
                              <div
                                style={{ fontSize: "11px", color: "#7f8c8d" }}
                              >
                                {slot?.Teacher?.name || "-"}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "leaves" && (
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
            }}
          >
            <h2>Leave Management</h2>
            <button
              onClick={() => setShowLeaveForm(!showLeaveForm)}
              style={{
                marginBottom: "15px",
                padding: "8px 16px",
                cursor: "pointer",
              }}
            >
              {showLeaveForm ? "Cancel" : "Apply for Leave"}
            </button>

            {showLeaveForm && (
              <form
                onSubmit={handleApplyLeave}
                style={{
                  marginBottom: "20px",
                  background: "#f8f9fa",
                  padding: "15px",
                  borderRadius: "4px",
                }}
              >
                <div style={{ marginBottom: "10px" }}>
                  <label style={{ display: "block" }}>Date</label>
                  <input
                    type="date"
                    value={leaveDate}
                    onChange={(e) => setLeaveDate(e.target.value)}
                    required
                    style={{ padding: "8px", width: "200px" }}
                  />
                </div>
                <div style={{ marginBottom: "10px" }}>
                  <label style={{ display: "block" }}>Reason</label>
                  <textarea
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    required
                    style={{ padding: "8px", width: "100%", minHeight: "60px" }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    padding: "8px 16px",
                    background: "#2ecc71",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Submit Application
                </button>
              </form>
            )}

            <h3>My Leave History</h3>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginTop: "10px",
              }}
            >
              <thead>
                <tr style={{ background: "#f39c12", color: "white" }}>
                  <th style={{ padding: "12px" }}>Date</th>
                  <th style={{ padding: "12px" }}>Reason</th>
                  <th style={{ padding: "12px" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td
                      colSpan="3"
                      style={{ padding: "20px", textAlign: "center" }}
                    >
                      No leave records.
                    </td>
                  </tr>
                ) : (
                  leaves.map((l) => (
                    <tr key={l.id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        {l.date}
                      </td>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        {l.reason}
                      </td>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        <span
                          style={{
                            padding: "4px 8px",
                            borderRadius: "12px",
                            fontSize: "12px",
                            background:
                              l.status === "pending"
                                ? "#f39c12"
                                : l.status === "approved"
                                ? "#27ae60"
                                : "#e74c3c",
                            color: "white",
                          }}
                        >
                          {l.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "settings" && (
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "8px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
              maxWidth: "450px",
            }}
          >
            <h2>Account Settings</h2>
            {settingsMessage && (
              <p style={{ color: "#27ae60" }}>{settingsMessage}</p>
            )}
            {settingsError && <p style={{ color: "red" }}>{settingsError}</p>}
            <form onSubmit={handleUpdateProfile}>
              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  Email
                </label>
                <input
                  type="email"
                  value={settingsEmail}
                  onChange={(e) => setSettingsEmail(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <hr style={{ margin: "20px 0", borderColor: "#eee" }} />
              <p
                style={{
                  color: "#7f8c8d",
                  fontSize: "14px",
                  marginBottom: "10px",
                }}
              >
                Leave password fields blank to keep your current password.
              </p>

              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>
              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>
              <div style={{ marginBottom: "15px" }}>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                style={{
                  padding: "10px 20px",
                  background: savingSettings ? "#95a5a6" : "#2ecc71",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: savingSettings ? "default" : "pointer",
                }}
              >
                {savingSettings ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherPage;
