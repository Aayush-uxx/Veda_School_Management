import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../services/api";
import { DAYS, PERIODS, ALL_GRADES } from "../../utils/timetableLogic";

const parseGradeString = (gradeStr) => {
  const match = gradeStr.match(/Grade (\d+) ([AB])/);
  if (!match) return null;
  return { grade: parseInt(match[1], 10), section: match[2] };
};

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("teachers");

  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: "", code: "" });

  const [selectedGrade, setSelectedGrade] = useState("");
  const [gradeTimetable, setGradeTimetable] = useState([]);
  const [gradeLoading, setGradeLoading] = useState(false);

  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedGrade) fetchGradeTimetable(selectedGrade);
  }, [selectedGrade]);

  const fetchData = async () => {
    const [teachersRes, subjectsRes, leavesRes] = await Promise.allSettled([
      API.get("/teachers"),
      API.get("/subjects"),
      API.get("/leaves"),
    ]);

    if (teachersRes.status === "fulfilled") {
      setTeachers(teachersRes.value.data.teachers || []);
    } else {
      console.error("Error fetching teachers:", teachersRes.reason);
    }

    if (subjectsRes.status === "fulfilled") {
      setSubjects(subjectsRes.value.data.subjects || []);
    } else {
      console.error("Error fetching subjects:", subjectsRes.reason);
    }

    if (leavesRes.status === "fulfilled") {
      setLeaves(leavesRes.value.data.leaves || []);
    } else {
      console.error("Error fetching leaves:", leavesRes.reason);
    }

    setLoading(false);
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

  const getGradeSlot = (dayName, periodId) => {
    const dayKey = dayName.toLowerCase();
    return gradeTimetable.find(
      (t) => t.day === dayKey && t.period === periodId
    );
  };

  const deleteTeacher = async (id) => {
    if (window.confirm("Remove this teacher?")) {
      await API.delete(`/teachers/${id}`);
      fetchData();
      if (selectedGrade) fetchGradeTimetable(selectedGrade);
    }
  };

  const addSubject = async () => {
    try {
      await API.post("/subjects", newSubject);
      setShowSubjectForm(false);
      setNewSubject({ name: "", code: "" });
      fetchData();
    } catch (error) {
      alert("Error adding subject");
    }
  };

  const deleteSubject = async (id) => {
    if (window.confirm("Delete subject?")) {
      await API.delete(`/subjects/${id}`);
      fetchData();
    }
  };

  const printTable = () => {
    const content = document.getElementById("admin-grade-table").innerHTML;
    const win = window.open("", "_blank");
    win.document.write(
      `<html><head><title>Timetable</title><style>table{border-collapse:collapse;width:100%;}th,td{border:1px solid #000;padding:8px;text-align:center;}thead th{background:#3498db;color:#fff;}@media print{.no-print{display:none;}}</style></head><body>${content}</body></html>`
    );
    win.document.close();
    win.focus();
    win.print();
  };

  const downloadCSV = () => {
    const headers = [
      "Day",
      ...PERIODS.map((p) => (p.isBreak ? "Break" : p.name)),
    ];
    const rows = DAYS.map((day) => {
      const row = [day];
      PERIODS.forEach((period) => {
        if (period.isBreak) {
          row.push("Break");
        } else {
          const slot = getGradeSlot(day, period.id);
          row.push(`${slot?.subject || "-"} (${slot?.Teacher?.name || "-"})`);
        }
      });
      return row.join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Timetable_${selectedGrade.replace(/ /g, "_")}.csv`;
    a.click();
  };

  const handleLeaveAction = async (id, action) => {
    try {
      await API.put(`/leaves/${id}/${action}`);
      fetchData();
    } catch (error) {
      alert(`Error ${action}ing leave`);
    }
  };

  if (loading) return <div style={{ padding: "20px" }}>Loading...</div>;

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Arial" }}>
      <div
        className="sidebar no-print"
        style={{
          width: "220px",
          background: "#2c3e50",
          color: "white",
          padding: "20px",
        }}
      >
        <h3>Scheduler Admin</h3>
        <hr style={{ margin: "15px 0", borderColor: "#34495e" }} />
        <p
          onClick={() => setActiveTab("teachers")}
          style={{
            cursor: "pointer",
            padding: "10px",
            background: activeTab === "teachers" ? "#34495e" : "",
            borderRadius: "4px",
          }}
        >
          👨‍🏫 Teachers
        </p>
        <p
          onClick={() => setActiveTab("subjects")}
          style={{
            cursor: "pointer",
            padding: "10px",
            background: activeTab === "subjects" ? "#34495e" : "",
            borderRadius: "4px",
          }}
        >
          📚 Subjects
        </p>
        <p
          onClick={() => setActiveTab("timetable")}
          style={{
            cursor: "pointer",
            padding: "10px",
            background: activeTab === "timetable" ? "#34495e" : "",
            borderRadius: "4px",
          }}
        >
          📅 Timetable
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
          📝 Leaves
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
        {activeTab === "teachers" && (
          <div>
            <h2>Manage Teachers</h2>

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                background: "white",
                borderRadius: "8px",
                overflow: "hidden",
              }}
            >
              <thead style={{ background: "#3498db", color: "white" }}>
                <tr>
                  <th style={{ padding: "12px" }}>Subject</th>
                  <th style={{ padding: "12px" }}>Grade</th>
                  <th style={{ padding: "12px" }}>Teacher</th>
                  <th style={{ padding: "12px" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {teachers.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      style={{ padding: "20px", textAlign: "center" }}
                    >
                      No teachers added yet.
                    </td>
                  </tr>
                ) : (
                  teachers.map((t) => (
                    <tr key={t.id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        {t.subjects?.length ? t.subjects.join(", ") : "-"}
                      </td>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        {t.grades?.length ? t.grades.join(", ") : "-"}
                      </td>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        {t.name}
                      </td>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        <button
                          onClick={() => deleteTeacher(t.id)}
                          aria-label="Remove teacher"
                          title="Remove teacher"
                          style={{
                            background: "#e74c3c",
                            color: "white",
                            border: "none",
                            width: "28px",
                            height: "28px",
                            borderRadius: "50%",
                            cursor: "pointer",
                            fontSize: "14px",
                            lineHeight: 1,
                          }}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "subjects" && (
          <div>
            <h2>Manage Subjects</h2>
            <button
              onClick={() => setShowSubjectForm(!showSubjectForm)}
              style={{
                marginBottom: "15px",
                padding: "8px 16px",
                cursor: "pointer",
              }}
            >
              {showSubjectForm ? "Cancel" : "+ Add Subject"}
            </button>
            {showSubjectForm && (
              <div
                style={{
                  background: "white",
                  padding: "20px",
                  borderRadius: "8px",
                  marginBottom: "20px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                <input
                  placeholder="Subject Name"
                  value={newSubject.name}
                  onChange={(e) =>
                    setNewSubject({ ...newSubject, name: e.target.value })
                  }
                  style={{ marginRight: "10px", padding: "8px" }}
                />
                <input
                  placeholder="Code"
                  value={newSubject.code}
                  onChange={(e) =>
                    setNewSubject({ ...newSubject, code: e.target.value })
                  }
                  style={{ marginRight: "10px", padding: "8px" }}
                />
                <button
                  onClick={addSubject}
                  style={{
                    padding: "8px 16px",
                    background: "#2ecc71",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Add Subject
                </button>
              </div>
            )}
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                background: "white",
                borderRadius: "8px",
                overflow: "hidden",
              }}
            >
              <thead style={{ background: "#3498db", color: "white" }}>
                <tr>
                  <th style={{ padding: "12px" }}>Subject Name</th>
                  <th style={{ padding: "12px" }}>Code</th>
                  <th style={{ padding: "12px" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((s) => (
                  <tr key={s.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "12px", textAlign: "center" }}>
                      {s.name}
                    </td>
                    <td style={{ padding: "12px", textAlign: "center" }}>
                      {s.code}
                    </td>
                    <td style={{ padding: "12px", textAlign: "center" }}>
                      <button
                        onClick={() => deleteSubject(s.id)}
                        aria-label="Delete subject"
                        title="Delete subject"
                        style={{
                          background: "#e74c3c",
                          color: "white",
                          border: "none",
                          width: "28px",
                          height: "28px",
                          borderRadius: "50%",
                          cursor: "pointer",
                          fontSize: "14px",
                          lineHeight: 1,
                        }}
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "timetable" && (
          <div>
            <h2>Timetable</h2>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ marginRight: "10px" }}>Select Grade:</label>
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                style={{ padding: "8px" }}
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
                id="admin-grade-table"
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
                      onClick={downloadCSV}
                      style={{
                        background: "#27ae60",
                        color: "white",
                        border: "none",
                        padding: "6px 12px",
                        marginRight: "5px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      CSV
                    </button>
                    <button
                      onClick={printTable}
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

                {gradeLoading ? (
                  <p style={{ padding: "20px", textAlign: "center" }}>
                    Loading...
                  </p>
                ) : (
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      marginTop: "15px",
                    }}
                  >
                    <thead>
                      <tr style={{ background: "#2c3e50", color: "white" }}>
                        <th
                          style={{ padding: "12px", border: "1px solid #ddd" }}
                        >
                          Day/Period
                        </th>
                        {PERIODS.map((p) => (
                          <th
                            key={p.id}
                            style={{
                              padding: "12px",
                              border: "1px solid #ddd",
                            }}
                          >
                            {p.isBreak ? "Break" : p.name}
                            <br />
                            <small>{p.time}</small>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {DAYS.map((day) => (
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
                                  style={{
                                    fontWeight: "bold",
                                    color: "#2980b9",
                                  }}
                                >
                                  {slot?.subject || "-"}
                                </div>
                                <div
                                  style={{
                                    fontSize: "11px",
                                    color: "#7f8c8d",
                                    marginTop: "4px",
                                  }}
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
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "leaves" && (
          <div>
            <h2>Manage Leaves</h2>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                background: "white",
                borderRadius: "8px",
                overflow: "hidden",
              }}
            >
              <thead style={{ background: "#f39c12", color: "white" }}>
                <tr>
                  <th style={{ padding: "12px" }}>Teacher</th>
                  <th style={{ padding: "12px" }}>Date</th>
                  <th style={{ padding: "12px" }}>Reason</th>
                  <th style={{ padding: "12px" }}>Status</th>
                  <th style={{ padding: "12px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      style={{ padding: "20px", textAlign: "center" }}
                    >
                      No leave applications found.
                    </td>
                  </tr>
                ) : (
                  leaves.map((l) => (
                    <tr key={l.id} style={{ borderBottom: "1px solid #eee" }}>
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        {l.teacher?.name}
                      </td>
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
                      <td style={{ padding: "12px", textAlign: "center" }}>
                        {l.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleLeaveAction(l.id, "approve")}
                              style={{
                                background: "#27ae60",
                                color: "white",
                                border: "none",
                                padding: "4px 8px",
                                marginRight: "5px",
                                borderRadius: "4px",
                                cursor: "pointer",
                              }}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleLeaveAction(l.id, "reject")}
                              style={{
                                background: "#e74c3c",
                                color: "white",
                                border: "none",
                                padding: "4px 8px",
                                borderRadius: "4px",
                                cursor: "pointer",
                              }}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
