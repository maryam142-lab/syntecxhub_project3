import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeApi, getApiErrorMessage } from '../services/api';

const initialState = {
  name: '',
  email: '',
  role: '',
  salary: '',
  department: '',
  joiningDate: '',
  profilePhoto: null,
};

const validateForm = (formData) => {
  const errors = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!formData.name.trim()) errors.name = 'Name is required';
  if (!formData.email.trim()) errors.email = 'Email is required';
  else if (!emailRegex.test(formData.email)) errors.email = 'Enter a valid email address';
  if (!formData.role.trim()) errors.role = 'Role is required';
  if (!formData.department.trim()) errors.department = 'Department is required';
  if (!formData.joiningDate) errors.joiningDate = 'Joining date is required';

  const salaryValue = Number(formData.salary);
  if (!formData.salary) errors.salary = 'Salary is required';
  else if (Number.isNaN(salaryValue) || salaryValue <= 0) {
    errors.salary = 'Salary must be a positive number';
  }

  return errors;
};

function AddEmployee() {
  const [formData, setFormData] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value, files } = event.target;

    if (name === 'profilePhoto') {
      setFormData((prev) => ({ ...prev, profilePhoto: files?.[0] || null }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formErrors = validateForm(formData);
    setErrors(formErrors);
    setServerError('');

    if (Object.keys(formErrors).length > 0) {
      return;
    }

    try {
      setSubmitting(true);

      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('email', formData.email);
      payload.append('role', formData.role);
      payload.append('salary', formData.salary);
      payload.append('department', formData.department);
      payload.append('joiningDate', formData.joiningDate);

      if (formData.profilePhoto) {
        payload.append('profilePhoto', formData.profilePhoto);
      }

      await employeeApi.create(payload);
      navigate('/employees');
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1 className="form-title">Add Employee</h1>
      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <label>
          Name
          <input name="name" value={formData.name} onChange={handleChange} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>

        <label>
          Email
          <input name="email" type="email" value={formData.email} onChange={handleChange} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>

        <label>
          Role
          <input name="role" value={formData.role} onChange={handleChange} />
          {errors.role && <span className="field-error">{errors.role}</span>}
        </label>

        <label>
          Salary
          <input name="salary" type="number" min="1" value={formData.salary} onChange={handleChange} />
          {errors.salary && <span className="field-error">{errors.salary}</span>}
        </label>

        <label>
          Department
          <input name="department" value={formData.department} onChange={handleChange} />
          {errors.department && <span className="field-error">{errors.department}</span>}
        </label>

        <label>
          Joining Date
          <input
            name="joiningDate"
            type="date"
            value={formData.joiningDate}
            onChange={handleChange}
          />
          {errors.joiningDate && <span className="field-error">{errors.joiningDate}</span>}
        </label>

        <label>
          Profile Photo
          <input name="profilePhoto" type="file" accept="image/*" onChange={handleChange} />
        </label>

        {serverError && <p className="alert alert-error">{serverError}</p>}

        <div className="actions-row">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Employee'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/employees')}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default AddEmployee;
