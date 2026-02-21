function EmployeeCard({ employee, onEdit, onDelete, deleting, canEdit, canDelete }) {
  return (
    <article className="employee-card">
      <div className="employee-card-header">
        <div className="employee-inline">
          {employee.profilePhoto ? (
            <img src={`http://localhost:5000${employee.profilePhoto}`} alt={employee.name} className="avatar" />
          ) : (
            <div className="avatar placeholder">{employee.name?.charAt(0).toUpperCase()}</div>
          )}
          <div>
            <h3>{employee.name}</h3>
            <span>{employee.role}</span>
          </div>
        </div>
      </div>
      <p>
        <strong>Email:</strong> {employee.email}
      </p>
      <p>
        <strong>Department:</strong> {employee.department}
      </p>
      <p>
        <strong>Salary:</strong> ${Number(employee.salary).toLocaleString()}
      </p>
      <p>
        <strong>Joining Date:</strong> {new Date(employee.joiningDate).toLocaleDateString()}
      </p>
      {(canEdit || canDelete) && (
        <div className="card-actions">
          {canEdit && (
            <button type="button" className="btn btn-secondary" onClick={() => onEdit(employee._id)}>
              Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => onDelete(employee._id)}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default EmployeeCard;
