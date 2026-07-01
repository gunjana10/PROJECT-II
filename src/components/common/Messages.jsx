import React from 'react';

const Messages = ({ errorMessage, setErrorMessage, successMessage, setSuccessMessage }) => {
  return (
    <>
      {errorMessage && (
        <div className="error-message-popup">
          {errorMessage}
          <button onClick={() => setErrorMessage('')}>×</button>
        </div>
      )}
      
      {successMessage && (
        <div className="success-message-popup">
          {successMessage}
          <button onClick={() => setSuccessMessage('')}>×</button>
        </div>
      )}
    </>
  );
};

export default Messages;