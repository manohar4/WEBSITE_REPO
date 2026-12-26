import React from 'react';

export default function Button({ variant = 'default', className = '', ...props }) {
  return <button className={`ui-button ui-button-${variant} ${className}`.trim()} {...props} />;
}
