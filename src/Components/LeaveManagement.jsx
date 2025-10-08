import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function LeaveManagement() {
  const leaveTypes = [
    "Casual Leave",
    "Earned Leave",
    "Paternity Leave",
    "Sick Leave",
    "Compensatory Off",
    "Loss of Pay",
    "Child Adoption Leave for Men"
  ];

  const absenceReasons = [
    "Medical Appointment",
    "Family Emergency",
    "Vacation",
    "Other"
  ];

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [leaveType, setLeaveType] = useState("");
  const [absenceReason, setAbsenceReason] = useState("");
  const [comments, setComments] = useState("");
  const [leaveList, setLeaveList] = useState([]);

  // ✅ Function to calculate weekdays only (excluding Saturday & Sunday)
  const calculateWeekdays = (start, end) => {
    let count = 0;
    let current = new Date(start);

    while (current <= end) {
      const day = current.getDay(); // 0 = Sunday, 6 = Saturday
      if (day !== 0 && day !== 6) {
        count++;
      }
      current.setDate(current.getDate() + 1);
    }

    return count;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const duration = startDate && endDate ? calculateWeekdays(startDate, endDate) : 0;

    const newLeave = {
      startDate: startDate.toLocaleDateString(),
      endDate: endDate.toLocaleDateString(),
      leaveType,
      absenceReason,
      comments,
      duration
    };

    setLeaveList([...leaveList, newLeave]);
    // Reset form
    setStartDate(null);
    setEndDate(null);
    setLeaveType("");
    setAbsenceReason("");
    setComments("");
  };

  return (
    <div className="leave-container">
      <h2>Apply Leave - India</h2>

      <form className="leave-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label>Start Date *</label>
          <DatePicker
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            placeholderText="Select start date"
            dateFormat="MM/dd/yyyy"
          />
        </div>

        <div className="form-row">
          <label>End Date *</label>
          <DatePicker
            selected={endDate}
            onChange={(date) => setEndDate(date)}
            placeholderText="Select end date"
            dateFormat="MM/dd/yyyy"
          />
        </div>

        <div className="form-row">
          <label>Absence Name *</label>
          <select
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value)}
            required
          >
            <option value="">Select Leave Type</option>
            {leaveTypes.map((type, index) => (
              <option key={index} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label>Absence Reason *</label>
          <select
            value={absenceReason}
            onChange={(e) => setAbsenceReason(e.target.value)}
            required
          >
            <option value="">Select Reason</option>
            {absenceReasons.map((reason, index) => (
              <option key={index} value={reason}>
                {reason}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label>Requester Comments</label>
          <textarea
            maxLength={300}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Type leave reason"
          />
          <small>{300 - comments.length} characters remaining</small>
        </div>

        <div className="form-row info-row">
          <span>
            Duration: {startDate && endDate ? calculateWeekdays(startDate, endDate) : 0} days
          </span>
        </div>

        <div className="form-actions">
          <button type="submit" className="submit-btn">Submit</button>
          <button type="button" className="cancel-btn">Cancel</button>
        </div>
      </form>

      <h3>Leave Requests</h3>
      <table className="leave-table">
        <thead>
          <tr>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Leave Type</th>
            <th>Reason</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          {leaveList.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                No leaves added yet.
              </td>
            </tr>
          ) : (
            leaveList.map((leave, index) => (
              <tr key={index}>
                <td>{leave.startDate}</td>
                <td>{leave.endDate}</td>
                <td>{leave.leaveType}</td>
                <td>{leave.absenceReason}</td>
                <td>{leave.duration}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default LeaveManagement;