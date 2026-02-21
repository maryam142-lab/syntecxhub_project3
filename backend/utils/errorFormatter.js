const formatMongooseError = (error) => {
  if (error?.code === 11000) {
    return 'Email already exists';
  }

  if (error?.name === 'ValidationError' && error.errors) {
    return Object.values(error.errors)
      .map((item) => item.message)
      .join(', ');
  }

  if (error?.name === 'CastError') {
    return 'Invalid employee id';
  }

  return error?.message || 'Something went wrong';
};

module.exports = { formatMongooseError };
