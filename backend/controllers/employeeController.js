const { Parser } = require('json2csv');
const Employee = require('../models/Employee');
const AuditLog = require('../models/AuditLog');
const { formatMongooseError } = require('../utils/errorFormatter');

const editableFields = ['name', 'email', 'role', 'salary', 'department', 'joiningDate'];

const normalizePayload = (body) => {
  const payload = { ...body };

  if (payload.salary !== undefined && payload.salary !== '') {
    payload.salary = Number(payload.salary);
  }

  if (payload.joiningDate) {
    payload.joiningDate = new Date(payload.joiningDate);
  }

  return payload;
};

const buildFilters = (query) => {
  const filters = { isDeleted: false };

  if (query.department) {
    filters.department = { $regex: query.department, $options: 'i' };
  }

  if (query.search) {
    const searchRegex = { $regex: query.search, $options: 'i' };
    filters.$or = [{ name: searchRegex }, { email: searchRegex }, { role: searchRegex }];
  }

  if (query.minSalary || query.maxSalary) {
    filters.salary = {};

    if (query.minSalary) {
      filters.salary.$gte = Number(query.minSalary);
    }

    if (query.maxSalary) {
      filters.salary.$lte = Number(query.maxSalary);
    }
  }

  return filters;
};

const buildSort = (sort) => {
  const allowedSorts = new Set(['name', 'salary', 'joiningDate', 'createdAt']);

  if (!sort) {
    return { createdAt: -1 };
  }

  const sortField = sort.startsWith('-') ? sort.slice(1) : sort;
  if (!allowedSorts.has(sortField)) {
    return { createdAt: -1 };
  }

  return { [sortField]: sort.startsWith('-') ? -1 : 1 };
};

const getChanges = (existing, next) => {
  const changes = {};

  editableFields.forEach((field) => {
    if (next[field] === undefined) {
      return;
    }

    const oldValue = existing[field] instanceof Date ? existing[field].toISOString() : existing[field];
    const newValue = next[field] instanceof Date ? next[field].toISOString() : next[field];

    if (String(oldValue) !== String(newValue)) {
      changes[field] = { from: oldValue, to: newValue };
    }
  });

  return changes;
};

const logAudit = async ({ employeeId, action, performedBy, changes = {} }) => {
  await AuditLog.create({ employeeId, action, performedBy, changes });
};

const createEmployee = async (req, res) => {
  try {
    const payload = normalizePayload(req.body);

    if (req.file) {
      payload.profilePhoto = `/uploads/${req.file.filename}`;
    }

    payload.updatedBy = req.user._id;

    const employee = await Employee.create(payload);

    await logAudit({
      employeeId: employee._id,
      action: 'create',
      performedBy: req.user._id,
      changes: payload,
    });

    return res.status(201).json(employee);
  } catch (error) {
    return res.status(400).json({ message: formatMongooseError(error) });
  }
};

const getEmployees = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.max(Number(req.query.limit) || 10, 1);
    const skip = (page - 1) * limit;

    const filters = buildFilters(req.query);
    const sort = buildSort(req.query.sort);

    const [employees, total] = await Promise.all([
      Employee.find(filters).sort(sort).skip(skip).limit(limit),
      Employee.countDocuments(filters),
    ]);

    return res.status(200).json({
      data: employees,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (_error) {
    return res.status(500).json({ message: 'Failed to fetch employees' });
  }
};

const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    return res.status(200).json(employee);
  } catch (error) {
    return res.status(400).json({ message: formatMongooseError(error) });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const existing = await Employee.findOne({ _id: req.params.id, isDeleted: false });

    if (!existing) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const payload = normalizePayload(req.body);

    if (req.file) {
      payload.profilePhoto = `/uploads/${req.file.filename}`;
    }

    payload.updatedBy = req.user._id;

    const changes = getChanges(existing, payload);

    const employee = await Employee.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    await logAudit({
      employeeId: employee._id,
      action: req.file ? 'upload_photo' : 'update',
      performedBy: req.user._id,
      changes,
    });

    return res.status(200).json(employee);
  } catch (error) {
    return res.status(400).json({ message: formatMongooseError(error) });
  }
};

const uploadEmployeePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Photo file is required' });
    }

    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { profilePhoto: `/uploads/${req.file.filename}`, updatedBy: req.user._id },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    await logAudit({
      employeeId: employee._id,
      action: 'upload_photo',
      performedBy: req.user._id,
      changes: { profilePhoto: employee.profilePhoto },
    });

    return res.status(200).json(employee);
  } catch (error) {
    return res.status(400).json({ message: formatMongooseError(error) });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true, deletedAt: new Date(), updatedBy: req.user._id },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    await logAudit({
      employeeId: employee._id,
      action: 'delete',
      performedBy: req.user._id,
      changes: { isDeleted: true, deletedAt: employee.deletedAt },
    });

    return res.status(200).json({ message: 'Employee deleted successfully' });
  } catch (error) {
    return res.status(400).json({ message: formatMongooseError(error) });
  }
};

const getDashboardAnalytics = async (_req, res) => {
  try {
    const [summary] = await Employee.aggregate([
      { $match: { isDeleted: false } },
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                totalEmployees: { $sum: 1 },
                totalSalaryExpense: { $sum: '$salary' },
              },
            },
          ],
          employeesPerDepartment: [
            {
              $group: {
                _id: '$department',
                count: { $sum: 1 },
              },
            },
            { $sort: { count: -1 } },
          ],
          recentHires: [{ $sort: { joiningDate: -1 } }, { $limit: 5 }],
        },
      },
    ]);

    const totals = summary?.totals?.[0] || { totalEmployees: 0, totalSalaryExpense: 0 };

    return res.status(200).json({
      totalEmployees: totals.totalEmployees,
      totalSalaryExpense: totals.totalSalaryExpense,
      employeesPerDepartment: summary?.employeesPerDepartment || [],
      recentHires: summary?.recentHires || [],
    });
  } catch (_error) {
    return res.status(500).json({ message: 'Failed to fetch dashboard analytics' });
  }
};

const exportEmployeesCsv = async (req, res) => {
  try {
    const filters = buildFilters(req.query);
    const employees = await Employee.find(filters).sort({ createdAt: -1 });

    const parser = new Parser({
      fields: ['name', 'email', 'role', 'department', 'salary', 'joiningDate', 'profilePhoto'],
    });
    const csv = parser.parse(employees.map((item) => item.toObject()));

    res.header('Content-Type', 'text/csv');
    res.attachment('employees-report.csv');
    return res.status(200).send(csv);
  } catch (_error) {
    return res.status(500).json({ message: 'Failed to export CSV' });
  }
};

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  uploadEmployeePhoto,
  deleteEmployee,
  getDashboardAnalytics,
  exportEmployeesCsv,
};
