
function Report() {
  // You can later pass props or use context to get real data
  const totalEmployees = 10;
  const totalShifts = 30;
  const totalLeaves = 5;

  return (
    <div className="reports-container">
      <h2>Reports</h2>
      <ul>
        <li>Total Employees: {totalEmployees}</li>
        <li>Total Shifts Assigned: {totalShifts}</li>
        <li>Total Leaves Taken: {totalLeaves}</li>
      </ul>
    </div>
  );
}

export default Report;