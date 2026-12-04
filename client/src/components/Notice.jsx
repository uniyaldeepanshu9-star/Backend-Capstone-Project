import React from 'react';
export default function Notice({ message, error }) {
  return message ? <p className={error ? 'notice error' : 'notice'}>{message}</p> : null;
}
