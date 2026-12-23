import React from 'react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={ fontFamily: 'sans-serif', margin: 0 }>
        <header style={ padding: '1rem 2rem', background: '#0f172a', color: '#fff' }>
          <h2>DTC Healthcare - Admin Portal</h2>
        </header>
        <main style={ padding: '2rem' }>{children}</main>
      </body>
    </html>
  );
}
