const errorHandler = (err, req, res, next) => {
  console.error(err);
  let status = 500;
  let message = 'Internal Server Error';

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    status = 400;
    message = err.errors && err.errors[0] ? err.errors[0].message : 'Invalid input';
  } else if (err.name === 'SequelizeDatabaseError' || err.name === 'SequelizeForeignKeyConstraintError') {
    status = 400;
    message = 'Invalid Input';
  } else if (err.name === 'BadRequest') {
    status = 400;
    message = 'Bad Request';
  } else if (err.name === 'PromptRequired') {
    status = 400;
    message = 'Prompt is required';
  } else if (err.name === 'RentDaysInvalid') {
    status = 400;
    message = 'rentDays must be at least 1';
  } else if (err.name === 'EquipmentUnavailable') {
    status = 400;
    message = 'Equipment is not available';
  } else if (err.name === 'EquipmentAlreadyRented') {
    status = 400;
    message = 'Equipment is already rented';
  } else if (err.name === 'PaymentTransactionRequired') {
    status = 400;
    message = 'Create a payment transaction first';
  } else if (err.name === 'PaymentDetailsMismatch') {
    status = 400;
    message = 'Payment details do not match this rental';
  } else if (err.name === 'PaymentIncomplete') {
    status = 400;
    message = 'Payment has not been completed';
  } else if (err.name === 'Unauthorized' || err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'You need to login first';
  } else if (err.name === 'LoginError') {
    status = 401;
    message = 'Invalid email or password';
  } else if (err.name === 'PaymentOwnerMismatch') {
    status = 403;
    message = 'This payment belongs to another user';
  } else if (err.name === 'Forbidden') {
    status = 403;
    message = 'You have no access';
  } else if (err.name === 'NotFound') {
    status = 404;
    message = 'Data not found';
  }

  res.status(status).json({ message });
};

module.exports = errorHandler;
