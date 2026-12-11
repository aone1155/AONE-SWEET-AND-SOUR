import React from 'https://esm.sh/react@19.3.1';
export default function DrawerBrand() {
  return React.createElement(React.Fragment, null,
    React.createElement('span', { className: 'brand-sweet' }, 'Sweet'),
    React.createElement('span', { className: 'brand-and' }, '&'),
    React.createElement('span', { className: 'brand-sour' }, 'Sour')
  );
}
