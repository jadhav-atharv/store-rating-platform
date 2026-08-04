import { Navbar } from '../common/Navbar';
import { ToastContainer } from '../common/Toast';

export const DashboardLayout = ({ children, title }) => {
  return (
    <div className="app-container">
      <Navbar />
      <div className="main-content">
        <header className="header">
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>{title}</h1>
          {/* User profile dropdown or other header items could go here */}
        </header>
        <main className="content-area">
          {children}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};
