import { Outlet } from 'react-router-dom';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MarketingLayout() {
  return (
    <div className="page-shell grid-noise">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}