import { useState } from 'react';

function App() {
  const [teachers, setTeachers] = useState([]);
  const [error, setError] = useState('');

  const addTeacher = () => {
    const periodExists = teacher.some(t => t.period === Period);
  if (periodExists) {
      document.getElementById("error").
      alert("This period already has a teacher!");
      return;
  }
  const Name = document.getElementById("tName").value.trim();
const Subject = document.getElementById("tSubject").value;
const Type = document.getElementById("tType").value;
const Period = document.getElementById("tPeriod").value;
  if (!Name || !Subject || !Type || !Period) {
    const valid = document.getElementById("error");
    return (valid.innerHTML = "All fields are required");
  } else {
    document.getElementById("error").innerHTML = "";
  }
  teacher.push({
    name: Name,
    subject: Subject,
    type: Type,
    period: `Period ${Period}`,
  });
  const tList = document.getElementById("teacherList");
  tList.innerHTML =teacher.map(t=>`<div>${t.name} ${t.subject} ${t.type} ${t.period}<br><div>`).join("") ;
  document.getElementById("teacherForm").reset();
    
  };

  const generate = () => {
    // Your generate logic here
    console.log('Generate timetable clicked');
  };

  return (
    <div>
      <form id="teacherForm">
        <h1>Teacher Scheduler</h1>
        <div>
          <h2>Add Teachers</h2>
          <div>
            <input id="tName" placeholder="Teacher Name" />
            <select id="tSubject">
              <option value="math">Mathematics</option>
              <option value="english">English</option>
              <option value="nepali">Nepali</option>
              <option value="science">Science</option>
              <option value="social">Social Studies</option>
              <option value="other">Other</option>
            </select>
            <select id="tType">
              <option value="full">Full Time</option>
              <option value="part">Part Time (3 days/week)</option>
            </select>
            <input id="tPeriod" type="number" defaultValue="5" min="1" max="7" style={{width:'60px'}} title="Max periods/day" />
            <button type="button" onClick={addTeacher}>Add Teacher</button>
          </div>
          <div id="error">{error}</div>
          <div id="teacherList"></div>
        </div>
        <div className="box">
          <h2>Generate Schedule</h2>
          <button type="button" onClick={generate}>Generate Timetable</button>
          <div id="genMsg"></div>
        </div>
      </form>
    </div>
  );
}

export default App;