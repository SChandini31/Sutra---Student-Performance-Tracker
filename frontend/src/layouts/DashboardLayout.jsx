import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function DashboardLayout() {
  const { role } = useAuth();
  const navigate = useNavigate();

  return (
    <section className="dash-wrapper">
      <header className="dash-header">
        <div>
          <h1 className="dash-title">
            {role ? `${role} dashboard` : "Dashboard"}
          </h1>
          <p className="dash-subtitle">
            Manage your information and activities
          </p>
        </div>

        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </header>

      <div className="dash-card animate-in">
        <Outlet />
      </div>

      <style>{`
        .dash-wrapper {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px 16px 48px;
        }

        .dash-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          gap: 20px;
        }

        .dash-title {
          font-size: 28px;
          font-weight: 700;
          color: #0f172a;
          text-transform: capitalize;
          margin: 0;
          letter-spacing: -0.5px;
        }

        .dash-subtitle {
          margin-top: 6px;
          font-size: 14px;
          color: #64748b;
          font-weight: 400;
        }

        .btn-back {
          padding: 10px 16px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          color: #475569;
          transition: all 0.2s ease;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .btn-back:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
        }

        .dash-card {
          background: #ffffff;
          border-radius: 10px;
          padding: 32px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0, 0, 0, 0.04);
        }

        .animate-in {
          animation: fadeUp 0.4s ease-out both;
        }

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .dash-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
          }

          .dash-title {
            font-size: 24px;
          }

          .btn-back {
            align-self: flex-end;
          }
        }
      `}</style>
    </section>
  );
}
