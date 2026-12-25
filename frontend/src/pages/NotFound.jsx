import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";
import "../styles/Settings.css";

function NotFound() {
  return (
    <div className="not-found-page">
      <div className="card not-found-card fade-in">
        <span className="sidebar-brand-mark" style={{ width: 44, height: 44 }}>
          <BookOpen size={21} strokeWidth={2.2} />
        </span>
        <div className="not-found-code tabular">404</div>
        <h1>Page not found</h1>
        <p>
          We couldn&apos;t find the page you&apos;re looking for. It may have been
          moved or removed.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
