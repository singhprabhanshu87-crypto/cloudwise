import './globals.css';
import Navbar from '../components/Navbar';

export const metadata = {
  title: 'CloudWise',
  description: 'Helps a startup decide how to run its workload on the cloud.',
};

// Root layout wraps every page with the Navbar and a notice banner.
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
