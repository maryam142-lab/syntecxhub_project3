import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmployeeCard from '../components/EmployeeCard';
import { employeeApi, getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

const initialFilters = {
  search: '',
  department: '',
  minSalary: '',
  maxSalary: '',
  sort: '-createdAt',
};

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, page: 1, limit: 10 });
  const [exporting, setExporting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const canEdit = user?.role === 'admin' || user?.role === 'hr';
  const canDelete = user?.role === 'admin';
  const canCreate = user?.role === 'admin' || user?.role === 'hr';

  const fetchEmployees = async (targetPage = page, targetFilters = filters) => {
    try {
      setLoading(true);
      setError('');

      const params = {
        ...targetFilters,
        page: targetPage,
        limit: 10,
      };

      Object.keys(params).forEach((key) => {
        if (params[key] === '') {
          delete params[key];
        }
      });

      const { data } = await employeeApi.getAll(params);
      setEmployees(data.data || []);
      setPagination(data.pagination || { total: 0, totalPages: 1, page: 1, limit: 10 });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this employee?');
    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);
      await employeeApi.remove(id);
      await fetchEmployees();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setDeletingId('');
    }
  };

  const handleEdit = (id) => {
    navigate(`/employees/edit/${id}`);
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const applyFilters = (event) => {
    event.preventDefault();
    setPage(1);
    fetchEmployees(1, filters);
  };

  const handleExportCsv = async () => {
    try {
      setExporting(true);
      const params = { ...filters };
      Object.keys(params).forEach((key) => {
        if (params[key] === '') {
          delete params[key];
        }
      });
      const response = await employeeApi.exportCsv(params);
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'employees-report.csv';
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  return (
    <section>
      <div className="page-heading">
        <h1>Employees</h1>
        <div className="actions-row">
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv} disabled={exporting}>
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          {canCreate && (
            <button type="button" className="btn btn-primary" onClick={() => navigate('/employees/add')}>
              Add Employee
            </button>
          )}
        </div>
      </div>

      <form className="filter-grid" onSubmit={applyFilters}>
        <input
          name="search"
          placeholder="Search name/email/role"
          value={filters.search}
          onChange={handleFilterChange}
        />
        <input
          name="department"
          placeholder="Department"
          value={filters.department}
          onChange={handleFilterChange}
        />
        <input
          name="minSalary"
          type="number"
          min="0"
          placeholder="Min Salary"
          value={filters.minSalary}
          onChange={handleFilterChange}
        />
        <input
          name="maxSalary"
          type="number"
          min="0"
          placeholder="Max Salary"
          value={filters.maxSalary}
          onChange={handleFilterChange}
        />
        <select name="sort" value={filters.sort} onChange={handleFilterChange}>
          <option value="-createdAt">Newest</option>
          <option value="createdAt">Oldest</option>
          <option value="salary">Salary Low to High</option>
          <option value="-salary">Salary High to Low</option>
          <option value="name">Name A-Z</option>
          <option value="-name">Name Z-A</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Apply
        </button>
      </form>

      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p className="alert">Loading employees...</p>}

      {!loading && employees.length === 0 && <p className="alert">No employees found.</p>}

      {!loading && employees.length > 0 && (
        <>
          <div className="table-wrap desktop-only">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Joining Date</th>
                  {(canEdit || canDelete) && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee._id}>
                    <td>
                      <div className="employee-inline">
                        {employee.profilePhoto ? (
                          <img
                            src={`http://localhost:5000${employee.profilePhoto}`}
                            alt={employee.name}
                            className="avatar"
                          />
                        ) : (
                          <div className="avatar placeholder">{employee.name?.charAt(0).toUpperCase()}</div>
                        )}
                        <span>{employee.name}</span>
                      </div>
                    </td>
                    <td>{employee.email}</td>
                    <td>{employee.role}</td>
                    <td>{employee.department}</td>
                    <td>${Number(employee.salary).toLocaleString()}</td>
                    <td>{new Date(employee.joiningDate).toLocaleDateString()}</td>
                    {(canEdit || canDelete) && (
                      <td>
                        <div className="actions-row">
                          {canEdit && (
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={() => handleEdit(employee._id)}
                            >
                              Edit
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              className="btn btn-danger"
                              onClick={() => handleDelete(employee._id)}
                              disabled={deletingId === employee._id}
                            >
                              {deletingId === employee._id ? 'Deleting...' : 'Delete'}
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mobile-only cards-grid">
            {employees.map((employee) => (
              <EmployeeCard
                key={employee._id}
                employee={employee}
                onEdit={handleEdit}
                onDelete={handleDelete}
                deleting={deletingId === employee._id}
                canEdit={canEdit}
                canDelete={canDelete}
              />
            ))}
          </div>

          <div className="pagination-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={pagination.page <= 1}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} employees)
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setPage((prev) => Math.min(prev + 1, pagination.totalPages))}
              disabled={pagination.page >= pagination.totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export default EmployeeList;
