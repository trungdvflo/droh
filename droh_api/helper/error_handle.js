const _removeErrorPrefix = errMessage => {
  const removeErrorRegex = /^.+Error\:/gm;
  if (removeErrorRegex.test(errMessage)) {
    return errMessage.split(removeErrorRegex)[1].trim();
  }
  return errMessage;
};

const _duplicateHandle = errMessage => {
  const errorRegex = /^.+index\:(.*_1).+\{.+\"(.*)\"/gm;
  if (errorRegex.test(errMessage)) {
    const errorChunks = errMessage.split(errorRegex);
    if (errorChunks instanceof Array && errorChunks.length === 4) {
      const dupField = errorChunks[1].toString().trim();
      const dupValue = errorChunks[2].toString().trim();
      return {
        dupField,
        dupValue
      };
    }
  }
  return errMessage;
};

module.exports = error => {
  if (typeof error === 'object') {
    if (error === null) {
      return {
        name: 'CanNotDetectError',
        status: 500,
        message: 'Lỗi không xác định !'
      };
    } else if (error.hasOwnProperty('name')) {
      // Xử lý lỗi validate trong mongoose
      if (error.name === 'ValidationError') {
        if (
          error.hasOwnProperty('errors') &&
          typeof error.errors === 'object' &&
          error.errors !== null &&
          Object.keys(error.errors).length
        ) {
          const firstErrorName = Object.keys(error.errors)[0];
          if (
            typeof error['errors'][firstErrorName] === 'object' &&
            error['errors'][firstErrorName] !== null &&
            error['errors'][firstErrorName].hasOwnProperty('message')
          ) {
            error.message = error['errors'][firstErrorName]['message'];
            error.status = error.status || 400;
          }
        }
      } else if (error.name === 'MongoError') {
        // Check lỗi theo code
        if (error.hasOwnProperty('code') && error.code === 11000 && error.hasOwnProperty('errmsg')) {
          // Lỗi duplicate
          const errorDetect = _duplicateHandle(error.errmsg);
          if (
            typeof errorDetect === 'object' &&
            errorDetect !== null &&
            errorDetect.hasOwnProperty('dupField') &&
            errorDetect.hasOwnProperty('dupValue')
          ) {
            error.message = `Giá trị ${errorDetect.dupValue} của trường ${errorDetect.dupField} đã tồn tại !`;
            error.status = error.status || 400;
          }
        }
      }
    } else {
      // Xử lý các lỗi khác
      error.message = _removeErrorPrefix(error.message);
      error.status = error.status || 500;
    }
  }
  return error;
};
