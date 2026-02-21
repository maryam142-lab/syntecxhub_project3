import { useEffect, useState } from 'react';
import { employeeApi, getApiErrorMessage } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalSalaryExpense: 0,
    employeesPerDepartment: [],
    recentHires: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');
        const { data } = await employeeApi.getDashboard();
        setStats(data);
      } catch (err) {
        setError(getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return <p className="alert">Loading dashboard...</p>;
  }

  return (
    <section>
      <h1 className="form-title">Dashboard Analytics</h1>
      {error && <p className="alert alert-error">{error}</p>}

      <div className="stats-grid">
        <article className="stat-card">
          <h3>Total Employees</h3>
          <p>{stats.totalEmployees}</p>
        </article>
        <article className="stat-card">
          <h3>Total Salary Expense</h3>
          <p>${Number(stats.totalSalaryExpense).toLocaleString()}</p>
        </article>
      </div>

      <div className="table-wrap">
        <h2 className="section-heading">Employees Per Department</h2>
        <table>
          <thead>
            <tr>
              <th>Department</th>
              <th>Count</th>
            </tr>
          </thead>
          <tbody>
            {stats.employeesPerDepartment.map((item) => (
              <tr key={item._id}>
                <td>{item._id}</td>
                <td>{item.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-wrap">
        <h2 className="section-heading">Recent Hires</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Department</th>
              <th>Joining Date</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentHires.map((item) => (
              <tr key={item._id}>
                <td>{item.name}</td>
                <td>{item.department}</td>
                <td>{new Date(item.joiningDate).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Dashboard;
